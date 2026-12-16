'use server';

import { revalidatePath } from 'next/cache';
import {
    ADOPTION_INTERESTS,
    isAdoptionRole,
    isAdoptionShift,
} from '@/lib/adocao';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    cancelAdoptionRegistration,
    saveAdoptionRegistration,
} from '@/lib/supabase-admin';

export type AdoptionRegistrationActionState = {
    intent: 'save' | 'cancel' | 'saved' | 'cancelled';
    error?: string;
    success?: string;
} | null;

function getTextField(formData: FormData, name: string): string | null {
    const value = formData.get(name);
    return typeof value === 'string' ? value.trim() : null;
}

function getPositiveInteger(value: string | null): number | null {
    if (!value || !/^\d+$/.test(value)) return null;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function manageAdoptionRegistrationAction(
    _previousState: AdoptionRegistrationActionState,
    formData: FormData,
): Promise<AdoptionRegistrationActionState> {
    const user = await requireAuthenticatedUser();
    const intent = getTextField(formData, 'intent');

    if (intent === 'cancel') {
        const result = await cancelAdoptionRegistration(user.id);
        if (result.error) return { intent: 'cancel', error: result.error };

        revalidatePath('/adocao');
        revalidatePath('/adocao/cadastro');
        return {
            intent: 'cancelled',
            success: 'Sua inscrição foi cancelada. Você pode reativá-la enviando o formulário novamente.',
        };
    }

    if (intent !== 'save') {
        return { intent: 'save', error: 'Não foi possível identificar a ação solicitada.' };
    }

    const papel = getTextField(formData, 'papel');
    const instituicaoId = getPositiveInteger(getTextField(formData, 'instituicaoId'));
    const unidadeId = getPositiveInteger(getTextField(formData, 'unidadeId'));
    const cursoId = getPositiveInteger(getTextField(formData, 'cursoId'));
    const turno = getTextField(formData, 'turno');
    const capacidadeValue = getTextField(formData, 'capacidadeCalouros');
    const capacidadeCalouros = capacidadeValue
        ? getPositiveInteger(capacidadeValue)
        : null;
    const resumoValue = formData.get('resumo');
    const outrosInteressesValue = formData.get('outrosInteresses');
    if (
        (resumoValue !== null && typeof resumoValue !== 'string')
        || (outrosInteressesValue !== null && typeof outrosInteressesValue !== 'string')
    ) {
        return { intent: 'save', error: 'Confira o resumo e os interesses informados.' };
    }
    const resumo = typeof resumoValue === 'string' ? resumoValue.trim() : '';
    const outrosInteresses = typeof outrosInteressesValue === 'string'
        ? outrosInteressesValue.trim()
        : '';
    const rawInterests = formData.getAll('interesses');
    const interesses = rawInterests.map((value) => (
        typeof value === 'string' ? value : ''
    ));

    if (
        !isAdoptionRole(papel)
        || !instituicaoId
        || !unidadeId
        || !cursoId
        || !isAdoptionShift(turno)
    ) {
        return { intent: 'save', error: 'Selecione sua forma de participação, instituição, unidade, curso e turno.' };
    }

    if (
        rawInterests.some((value) => typeof value !== 'string')
        || interesses.some((interest) => !ADOPTION_INTERESTS.includes(
            interest as typeof ADOPTION_INTERESTS[number],
        ))
        || new Set(interesses).size !== interesses.length
    ) {
        return { intent: 'save', error: 'Confira os interesses selecionados.' };
    }

    if (
        (papel === 'veterano' && !capacidadeCalouros)
        || (papel === 'veterano' && (capacidadeCalouros ?? 0) > 2147483647)
        || resumo.length > 500
        || outrosInteresses.length > 300
    ) {
        return {
            intent: 'save',
            error: papel === 'veterano' && !capacidadeCalouros
                ? 'Informe quantos calouros você pode acompanhar.'
                : papel === 'veterano' && (capacidadeCalouros ?? 0) > 2147483647
                    ? 'A quantidade de calouros excede o limite permitido.'
                : 'O resumo deve ter até 500 caracteres e os interesses adicionais até 300.',
        };
    }

    const result = await saveAdoptionRegistration(user.id, {
        papel,
        instituicaoId,
        unidadeId,
        cursoId,
        turno,
        interesses,
        outrosInteresses,
        resumo,
        capacidadeCalouros: papel === 'veterano' ? capacidadeCalouros : null,
    });

    if (result.error) return { intent: 'save', error: result.error };

    revalidatePath('/adocao');
    revalidatePath('/adocao/cadastro');
    return {
        intent: 'saved',
        success: 'Sua inscrição está ativa. Você pode atualizar os dados quando quiser.',
    };
}
