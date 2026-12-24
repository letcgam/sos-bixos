'use client';

import { useActionState } from 'react';
import { Check, X } from 'lucide-react';
import { decideAdoptionRequestAction } from '@/app/actions/adocao';
import { Button } from '@/app/components/button';

type ResponderSolicitacaoFormProps = {
    requestId: number;
};

export function ResponderSolicitacaoForm({
    requestId,
}: ResponderSolicitacaoFormProps) {
    const [state, formAction, isPending] = useActionState(
        decideAdoptionRequestAction,
        null,
    );

    return (
        <form action={formAction} className="mt-6 border-t border-slate-200 pt-5 dark:border-neutral-700">
            <input type="hidden" name="solicitacaoId" value={requestId} />

            {state?.status === 'success' && (
                <p
                    role="status"
                    className="mb-4 text-sm text-emerald-700 dark:text-emerald-300"
                >
                    {state.message}
                </p>
            )}
            {state?.status === 'error' && (
                <p
                    role="alert"
                    className="mb-4 text-sm text-red-700 dark:text-red-300"
                >
                    {state.message}
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-3">
                <Button
                    type="submit"
                    name="decisao"
                    value="recusado"
                    size="sm"
                    variant="outline"
                    icon={X}
                    disabled={isPending}
                >
                    Recusar
                </Button>
                <Button
                    type="submit"
                    name="decisao"
                    value="aceito"
                    size="sm"
                    icon={Check}
                    disabled={isPending}
                >
                    {isPending ? 'Salvando...' : 'Aceitar adoção'}
                </Button>
            </div>
        </form>
    );
}
