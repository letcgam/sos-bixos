import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/app/components/button';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    getAdoptionRegistration,
    getReceivedAdoptionRequestDetails,
    type ReceivedAdoptionRequest,
} from '@/lib/supabase-admin';
import { ResponderSolicitacaoForm } from '../../responder-solicitacao-form';

export const metadata: Metadata = {
    title: 'Detalhes da solicitação | Adote um Bixo',
    description: 'Revise os detalhes da solicitação de adoção recebida.',
};

type ReceivedAdoptionRequestPageProps = Readonly<{
    params: Promise<{ solicitacaoId: string }>;
}>;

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

export default async function ReceivedAdoptionRequestPage({
    params,
}: ReceivedAdoptionRequestPageProps) {
    const { solicitacaoId } = await params;
    if (!/^[1-9]\d*$/.test(solicitacaoId)) notFound();

    const requestId = Number(solicitacaoId);
    if (!Number.isSafeInteger(requestId)) notFound();

    const user = await requireAuthenticatedUser();
    const registrationResult = await getAdoptionRegistration(user.id);

    if (registrationResult.error) {
        return (
            <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
                <section className="mx-auto max-w-3xl">
                    <p
                        role="alert"
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                        {registrationResult.error}
                    </p>
                </section>
            </main>
        );
    }

    const registration = registrationResult.data;
    if (!registration?.ativo) redirect('/adocao/cadastro');
    if (registration.papel !== 'veterano') redirect('/adocao/solicitacoes');

    const result = await getReceivedAdoptionRequestDetails(user.id, requestId);

    if (result.error) {
        return (
            <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
                <section className="mx-auto max-w-3xl">
                    <p
                        role="alert"
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                        {result.error}
                    </p>
                    <Button href="/adocao/solicitacoes" size="sm" variant="outline" icon={ArrowLeft} className="mt-4">
                        Voltar às solicitações
                    </Button>
                </section>
            </main>
        );
    }

    const solicitacao = result.data;
    if (!solicitacao) notFound();

    const status = statusConfig[solicitacao.status];
    const nomeCompleto = [solicitacao.calouroNome, solicitacao.calouro.sobrenome]
        .filter(Boolean)
        .join(' ');

    return (
        <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
            <section className="mx-auto max-w-3xl">
                <Button href="/adocao/solicitacoes" size="sm" variant="outline" icon={ArrowLeft}>
                    Voltar às solicitações
                </Button>

                <header className="mt-7 border-b border-slate-200 pb-6 dark:border-slate-800">
                    <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Programa Adote um Bixo
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Solicitação de adoção
                        </h1>
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}>
                            {status.label}
                        </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        Recebida{' '}
                        <time dateTime={solicitacao.criadoEm}>
                            {requestDateFormatter.format(new Date(solicitacao.criadoEm))}
                        </time>
                    </p>
                </header>

                <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900">
                    <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                        {nomeCompleto}
                    </h2>

                    <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Curso</dt>
                            <dd className="mt-1 font-medium text-slate-800 dark:text-slate-100">
                                {solicitacao.calouro.curso}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Unidade</dt>
                            <dd className="mt-1 font-medium text-slate-800 dark:text-slate-100">
                                {solicitacao.calouro.unidade}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Turno</dt>
                            <dd className="mt-1 font-medium text-slate-800 dark:text-slate-100">
                                {solicitacao.calouro.turnoLabel}
                            </dd>
                        </div>
                    </dl>

                    {solicitacao.calouro.interesses.length > 0 && (
                        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-neutral-700">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Interesses
                            </h3>
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {solicitacao.calouro.interesses.map((interesse) => (
                                    <li
                                        key={interesse}
                                        className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                                    >
                                        {interesse}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {solicitacao.calouro.resumo && (
                        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-neutral-700">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Sobre o calouro
                            </h3>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                                {solicitacao.calouro.resumo}
                            </p>
                        </div>
                    )}

                    <div className="mt-6 border-t border-slate-200 pt-5 dark:border-neutral-700">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Mensagem da solicitação
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                            {solicitacao.mensagem || 'O calouro não deixou uma mensagem.'}
                        </p>
                    </div>

                    {solicitacao.status === 'pendente' ? (
                        <ResponderSolicitacaoForm requestId={solicitacao.id} />
                    ) : (
                        <p
                            role="status"
                            className="mt-6 border-t border-slate-200 pt-5 text-sm font-medium text-slate-600 dark:border-neutral-700 dark:text-slate-300"
                        >
                            {solicitacao.status === 'adotado_por_outro'
                                ? 'O calouro já foi adotado por outra pessoa; esta solicitação foi encerrada.'
                                : 'Esta solicitação já foi respondida.'}
                        </p>
                    )}
                </article>
            </section>
        </main>
    );
}
