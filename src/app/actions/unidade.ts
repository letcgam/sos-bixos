'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuthenticatedUser } from '@/lib/auth';
import { isStaffRole } from '@/lib/profile-role';
import {
    isHttpUrl,
    isSocialPlatform,
    type UnidadeSocialChannel,
    type WhatsAppChannelType,
} from '@/lib/unidade-social';
import {
    deleteUnidadeImage,
    getUnidadeEditor,
    updateUnidadeForUser,
    updateUnidadeSocialChannelsForUser,
    uploadUnidadeImage,
} from '@/lib/supabase-admin';

export type UpdateUnidadeState = { error: string } | null;
export type UpdateUnidadeSocialChannelsState = { error: string } | { success: true } | null;

const ESTADOS_BRASILEIROS = new Set([
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
    'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
    'SP', 'SE', 'TO',
]);

function getTextField(formData: FormData, name: string): string | null {
    const value = formData.get(name);
    return typeof value === 'string' ? value.trim() : null;
}

function isWhatsAppChannelType(value: string): value is WhatsAppChannelType {
    return value === 'group' || value === 'entity' || value === 'user';
}

export async function updateUnidadeAction(
    _previousState: UpdateUnidadeState,
    formData: FormData,
): Promise<UpdateUnidadeState> {
    const user = await requireAuthenticatedUser();
    if (!isStaffRole(user.funcao)) {
        redirect('/instituicao');
    }

    const nome = getTextField(formData, 'nome');
    const cidade = getTextField(formData, 'cidade');
    const estado = getTextField(formData, 'estado');
    const endereco = getTextField(formData, 'endereco');
    const removerLogo = getTextField(formData, 'removerLogo') === 'true';
    const logoValue = formData.get('logo');

    if (
        nome === null
        || cidade === null
        || estado === null
        || endereco === null
        || !(logoValue instanceof File)
    ) {
        return { error: 'Confira os dados informados e tente novamente.' };
    }

    if (!nome || nome.length > 200 || cidade.length > 150 || endereco.length > 1000) {
        return { error: 'Confira o nome, a cidade, o estado e o endereço informados.' };
    }

    if (estado && !ESTADOS_BRASILEIROS.has(estado)) {
        return { error: 'Selecione uma sigla válida para o estado.' };
    }

    const currentUnit = await getUnidadeEditor(user.id);
    if (!currentUnit.data) {
        return { error: currentUnit.error };
    }

    let logoUrl: string | undefined = removerLogo ? '' : undefined;
    if (logoValue.size > 0) {
        const upload = await uploadUnidadeImage(currentUnit.data.id, logoValue);
        if (upload.url === null) {
            return { error: upload.error };
        }
        logoUrl = upload.url;
    }

    const result = await updateUnidadeForUser(user.id, {
        nome,
        cidade,
        estado,
        endereco,
        ...(logoUrl !== undefined ? { logoUrl } : {}),
    });

    if (result.error) {
        if (logoUrl && logoUrl !== currentUnit.data.logoUrl) {
            await deleteUnidadeImage(logoUrl, currentUnit.data.id);
        }
        return { error: result.error };
    }

    if (logoUrl !== undefined && currentUnit.data.logoUrl) {
        await deleteUnidadeImage(currentUnit.data.logoUrl, currentUnit.data.id);
    }

    revalidatePath('/instituicao');
    revalidatePath('/painel');
    redirect('/instituicao');
}

export async function updateUnidadeSocialChannelsAction(
    _previousState: UpdateUnidadeSocialChannelsState,
    formData: FormData,
): Promise<UpdateUnidadeSocialChannelsState> {
    const user = await requireAuthenticatedUser();
    if (!isStaffRole(user.funcao)) {
        redirect('/instituicao');
    }

    const values = {
        platform: formData.getAll('platform'),
        name: formData.getAll('name'),
        description: formData.getAll('description'),
        url: formData.getAll('url'),
        username: formData.getAll('username'),
        type: formData.getAll('type'),
    };
    const rowCount = values.platform.length;

    if (
        rowCount > 20
        || Object.values(values).some((fieldValues) => fieldValues.length !== rowCount)
    ) {
        return { error: 'Confira os canais informados e tente novamente.' };
    }

    const channels: Omit<UnidadeSocialChannel, 'id'>[] = [];
    for (let index = 0; index < rowCount; index += 1) {
        const platformValue = values.platform[index];
        const nameValue = values.name[index];
        const descriptionValue = values.description[index];
        const urlValue = values.url[index];
        const usernameValue = values.username[index];
        const typeValue = values.type[index];
        if (
            typeof platformValue !== 'string'
            || typeof nameValue !== 'string'
            || typeof descriptionValue !== 'string'
            || typeof urlValue !== 'string'
            || typeof usernameValue !== 'string'
            || typeof typeValue !== 'string'
        ) {
            return { error: 'Confira os canais informados e tente novamente.' };
        }

        const platform = platformValue.trim();
        const name = nameValue.trim();
        const description = descriptionValue.trim();
        const url = urlValue.trim();
        const username = usernameValue.trim();
        const rawType = typeValue.trim();

        if (!name && !description && !url && !username && !rawType) {
            continue;
        }

        if (
            !isSocialPlatform(platform)
            || !name
            || name.length > 200
            || description.length > 500
            || !isHttpUrl(url)
            || url.length > 2048
            || username.length > 100
            || (username !== '' && platform !== 'instagram')
            || (rawType !== '' && !isWhatsAppChannelType(rawType))
            || (rawType !== '' && platform !== 'whatsapp')
        ) {
            return { error: 'Confira o nome, a plataforma e a URL de cada canal.' };
        }

        channels.push({
            platform,
            name,
            description,
            url,
            username,
            type: rawType === '' ? null : rawType,
        });
    }

    const result = await updateUnidadeSocialChannelsForUser(user.id, channels);
    if (result.error) {
        return { error: result.error };
    }

    revalidatePath('/canais');
    revalidatePath('/instituicao/unidade/editar');
    return { success: true };
}
