'use client';

import { useActionState } from 'react';
import { Send } from 'lucide-react';
import { requestAdoptionAction } from '@/app/actions/adocao';
import { Button } from '@/app/components/button';
import { Textarea } from '@/app/components/textarea';

export function SolicitarAdocaoForm({ veteranId }: Readonly<{ veteranId: string }>) {
    const [state, formAction, isPending] = useActionState(requestAdoptionAction, null);

    if (state?.status === 'success') {
        return (
            <p
                role="status"
                className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
                {state.message}
            </p>
        );
    }

    return (
        <form action={formAction} className="mt-5 border-t border-slate-200 pt-4 dark:border-neutral-700">
            <input type="hidden" name="veteranoId" value={veteranId} />
            <Textarea
                name="mensagemSolicitacao"
                label="Mensagem para o veterano (opcional)"
                placeholder="Conte brevemente por que gostaria de conversar."
                helperText="Até 500 caracteres."
                maxLength={500}
                disabled={isPending}
                rows={3}
            />
            {state?.status === 'error' && (
                <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
                    {state.message}
                </p>
            )}
            <div className="mt-4 flex justify-end">
                <Button
                    type="submit"
                    size="sm"
                    icon={Send}
                    disabled={isPending}
                >
                    {isPending ? 'Enviando...' : 'Enviar solicitação'}
                </Button>
            </div>
        </form>
    );
}
