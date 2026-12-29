import { ArrowRight } from 'lucide-react';
import { Button } from '@/app/components/button';
import {
    getReceivedAdoptionRequests,
    type ReceivedAdoptionRequest,
} from '@/lib/supabase-admin';

type SolicitacoesRecebidasProps = {
    veteranId: string;
};

const statusConfig: Record<
    ReceivedAdoptionRequest['status'],
    { label: string; className: string }
> = {
    pendente: {
        label: 'Pendente',
        className: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200',
    },
    aceito: {
        label: 'Aceita',
        className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200',
    },
    recusado: {
        label: 'Recusada',
        className: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200',
    },
    finalizado: {
        label: 'Finalizada',
        className: 'bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-slate-200',
    },
    adotado_por_outro: {
        label: 'Calouro adotado por outra pessoa',
        className: 'bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-slate-200',
    },
};

const requestDateFormatter = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

export async function SolicitacoesRecebidas({
    veteranId,
}: SolicitacoesRecebidasProps) {
    const result = await getReceivedAdoptionRequests(veteranId);

    if (result.error) {
        return (
            <p
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
                {result.error}
            </p>
        );
    }

    if (!result.data?.length) {
        return (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-300">
                Você ainda não recebeu solicitações de adoção.
            </p>
        );
    }

    return (
        <ul className="grid gap-4">
            {result.data.map((solicitacao) => {
                const status = statusConfig[solicitacao.status];

                return (
                    <li key={solicitacao.id}>
                        <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900">
                            <header className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                                        {solicitacao.calouroNome}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        <time dateTime={solicitacao.criadoEm}>
                                            {requestDateFormatter.format(new Date(solicitacao.criadoEm))}
                                        </time>
                                    </p>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}>
                                    {status.label}
                                </span>
                            </header>

                            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-neutral-700">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Mensagem do calouro
                                </h3>
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                                    {solicitacao.mensagem || 'O calouro não deixou uma mensagem.'}
                                </p>
                            </div>

                            <Button
                                href={`/adocao/solicitacoes/recebidas/${solicitacao.id}`}
                                size="sm"
                                variant="outline"
                                icon={ArrowRight}
                                iconPosition="right"
                                className="mt-5"
                            >
                                Ver detalhes
                            </Button>
                        </article>
                    </li>
                );
            })}
        </ul>
    );
}
