import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/app/components/button';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    getAdoptionRegistration,
    getAvailableVeterans,
} from '@/lib/supabase-admin';
import CardVeterano from '../card-veterano';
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

    const veterano = veteranResult.data?.[0];
    if (!veterano) {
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
                    <p className="my-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        Revise o perfil e envie uma mensagem opcional ao veterano.
                    </p>
                </header>

                <CardVeterano veterano={veterano} limitAboutSection={false} />

                {veterano.statusSolicitacao ? (
                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-neutral-700">
                        <p
                            role="status"
                            className="text-sm font-medium text-indigo-700 dark:text-indigo-300"
                        >
                            {veterano.statusSolicitacao === 'pendente'
                                ? 'Você já enviou uma solicitação; aguarde a resposta.'
                                : veterano.statusSolicitacao === 'aceito'
                                    ? 'Sua adoção com este veterano já foi aceita.'
                                    : 'Sua adoção já foi aceita por outro veterano; esta solicitação foi encerrada.'}
                        </p>
                        <Button
                            href="/adocao/solicitacoes"
                            size="sm"
                            variant="outline"
                            className="mt-3"
                        >
                            Acompanhar solicitações
                        </Button>
                    </div>
                ) : (
                    <SolicitarAdocaoForm veteranId={veterano.perfilId} />
                )}
            </section>
        </main>
    );
}
