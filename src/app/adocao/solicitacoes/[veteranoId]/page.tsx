import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, Clock3, MapPin } from 'lucide-react';
import { Button } from '@/app/components/button';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    getAdoptionRegistration,
    getAvailableVeterans,
} from '@/lib/supabase-admin';
import { SolicitarAdocaoForm } from '../solicitar-adocao-form';

export const metadata: Metadata = {
    title: 'Solicitar adoção | Adote um Bixo',
    description: 'Envie uma solicitação de adoção a um veterano.',
};

type RequestAdoptionPageProps = Readonly<{
    params: Promise<{ veteranoId: string }>;
}>;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function RequestAdoptionPage({
    params,
}: RequestAdoptionPageProps) {
    const { veteranoId } = await params;
    if (!uuidPattern.test(veteranoId)) notFound();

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
    if (registration.papel !== 'calouro') redirect('/adocao/solicitacoes');

    const veteranResult = await getAvailableVeterans(user.id, registration, veteranoId);

    if (veteranResult.error) {
        return (
            <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
                <section className="mx-auto max-w-3xl">
                    <p
                        role="alert"
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                        {veteranResult.error}
                    </p>
                    <Button href="/adocao/solicitacoes" size="sm" variant="outline" icon={ArrowLeft} className="mt-4">
                        Voltar aos veteranos
                    </Button>
                </section>
            </main>
        );
    }

    const veteran = veteranResult.data?.[0];
    if (!veteran) {
        return (
            <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
                <section className="mx-auto max-w-3xl">
                    <p className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-300">
                        Este veterano não está mais disponível para solicitações.
                    </p>
                    <Button href="/adocao/solicitacoes" size="sm" variant="outline" icon={ArrowLeft} className="mt-4">
                        Voltar aos veteranos
                    </Button>
                </section>
            </main>
        );
    }

    return (
        <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
            <section className="mx-auto max-w-3xl">
                <Button href="/adocao/solicitacoes" size="sm" variant="outline" icon={ArrowLeft}>
                    Voltar aos veteranos
                </Button>

                <header className="mt-7">
                    <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Programa Adote um Bixo
                    </p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                        Solicitar adoção
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        Revise o perfil e envie uma mensagem opcional ao veterano.
                    </p>
                </header>

                <article className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900 sm:p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                                {veteran.nome}
                            </h2>
                            <dl className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300">
                                <div className="flex items-start gap-2">
                                    <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                    <div>
                                        <dt className="sr-only">Unidade e curso</dt>
                                        <dd>{veteran.curso} · {veteran.unidade}</dd>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                    <div>
                                        <dt className="sr-only">Turno</dt>
                                        <dd>{veteran.turnoLabel}</dd>
                                    </div>
                                </div>
                            </dl>
                        </div>
                        <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                            {veteran.vagasRestantes === null
                                ? 'Sem limite'
                                : `${veteran.vagasRestantes} ${veteran.vagasRestantes === 1 ? 'vaga' : 'vagas'}`}
                        </span>
                    </div>

                    {veteran.resumo && (
                        <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                            {veteran.resumo}
                        </p>
                    )}

                    {veteran.interesses.length > 0 && (
                        <div className="mt-5">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Interesses
                            </h3>
                            <ul className="mt-2 flex flex-wrap gap-2">
                                {veteran.interesses.map((interest, index) => (
                                    <li
                                        key={`${veteran.perfilId}-${interest}-${index}`}
                                        className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-neutral-800 dark:text-slate-200"
                                    >
                                        {interest}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {veteran.interessesEmComum.length > 0 && (
                        <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-indigo-700 dark:border-neutral-700 dark:text-indigo-300">
                            Interesses em comum: {veteran.interessesEmComum.join(', ')}
                        </p>
                    )}

                    {veteran.statusSolicitacao ? (
                        <p
                            role="status"
                            className="mt-5 border-t border-slate-200 pt-4 text-sm font-medium text-indigo-700 dark:border-neutral-700 dark:text-indigo-300"
                        >
                            {veteran.statusSolicitacao === 'pendente'
                                ? 'Você já enviou uma solicitação; aguarde a resposta.'
                                : 'Sua adoção com este veterano já foi aceita.'}
                        </p>
                    ) : (
                        <SolicitarAdocaoForm veteranId={veteran.perfilId} />
                    )}
                </article>
            </section>
        </main>
    );
}
