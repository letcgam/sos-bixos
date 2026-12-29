'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
    ADOPTION_INTERESTS,
    ADOPTION_CAPACITY_LIMIT,
    ADOPTION_UNLIMITED_CAPACITY_LABEL,
    isAdoptionRole,
    isAdoptionShift,
} from '@/lib/adocao';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    resolveReceivedAdoptionRequest,
    cancelAdoptionRegistration,
    createAdoptionRequest,
    saveAdoptionRegistration,
} from '@/lib/supabase-admin';

export type AdoptionRegistrationActionState = {
    intent: 'save' | 'cancel';
    error?: string;
} | null;

export type AdoptionRequestActionState = {
    status: 'success' | 'error';
    message: string;
} | null;

export type AdoptionDecisionActionState = {
    status: 'success' | 'error';
    message: string;
} | null;

function getTextField(formData: FormData, name: string): string | null {
    const value = formData.get(name);
    return typeof value === 'string' ? value.trim() : null;
}

export async function requestAdoptionAction(
    _previousState: AdoptionRequestActionState,
    formData: FormData,
): Promise<AdoptionRequestActionState> {
    const user = await requireAuthenticatedUser();
    const veteranId = getTextField(formData, 'veteranoId');
    const rawMessage = formData.get('mensagemSolicitacao');

    if (!veteranId) {
        return { status: 'error', message: 'Não foi possível identificar o veterano selecionado.' };
    }
    if (rawMessage !== null && typeof rawMessage !== 'string') {
        return { status: 'error', message: 'Confira a mensagem informada.' };
    }

    const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';
    if (message.length > 500) {
        return { status: 'error', message: 'A mensagem deve ter até 500 caracteres.' };
    }

    const result = await createAdoptionRequest(user.id, veteranId, message);
    if (result.error) {
        return { status: 'error', message: result.error };
    }

    revalidatePath('/adocao/solicitacoes');
    revalidatePath(`/adocao/solicitacoes/${veteranId}`);
    return { status: 'success', message: 'Solicitação enviada ao veterano.' };
}

export async function decideAdoptionRequestAction(
    _previousState: AdoptionDecisionActionState,
    formData: FormData,
): Promise<AdoptionDecisionActionState> {
    const user = await requireAuthenticatedUser();
    const requestIdValue = getTextField(formData, 'solicitacaoId');
    const decisionValue = getTextField(formData, 'decisao');

    if (!requestIdValue || !/^\d+$/.test(requestIdValue)) {
        return { status: 'error', message: 'A solicitação selecionada é inválida.' };
    }

    const requestId = Number(requestIdValue);
    if (!Number.isSafeInteger(requestId) || requestId <= 0) {
        return { status: 'error', message: 'A solicitação selecionada é inválida.' };
    }

    if (decisionValue !== 'aceito' && decisionValue !== 'recusado') {
        return { status: 'error', message: 'Escolha se deseja aceitar ou recusar a solicitação.' };
    }

    const result = await resolveReceivedAdoptionRequest(user.id, requestId, decisionValue);
    if (result.error) {
        return { status: 'error', message: result.error };
    }

    revalidatePath('/adocao/solicitacoes');
    revalidatePath(`/adocao/solicitacoes/recebidas/${requestId}`);
    return {
        status: 'success',
        message: decisionValue === 'aceito'
            ? 'A solicitação foi aceita. As outras solicitações pendentes deste calouro foram encerradas.'
            : 'A solicitação foi recusada.',
    };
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
        redirect('/adocao/cadastro');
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
    const capacityIsUnlimited = capacidadeValue === ADOPTION_UNLIMITED_CAPACITY_LABEL;
    const parsedCapacity = capacityIsUnlimited ? null : getPositiveInteger(capacidadeValue);
    const hasCapacityInput = capacityIsUnlimited || parsedCapacity !== null;
    const capacidadeCalouros = parsedCapacity !== null && parsedCapacity > ADOPTION_CAPACITY_LIMIT
        ? null
        : parsedCapacity;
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
        (papel === 'veterano' && !hasCapacityInput)
        || resumo.length > 500
        || outrosInteresses.length > 300
    ) {
        return {
            intent: 'save',
            error: papel === 'veterano' && !hasCapacityInput
                ? 'Informe quantos calouros você pode acompanhar.'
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
    redirect(`/adocao/cadastro?salvo=${randomUUID()}`);
}
