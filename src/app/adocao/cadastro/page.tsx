import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { Button } from '@/app/components/button';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    getActiveAdoptionsCount,
    getAdoptionRegistration,
    getStaffProfileEditor,
    getStudentSignupOptions,
} from '@/lib/supabase-admin';
import { AdoptionRegistrationForm } from './registration-form';

export const metadata: Metadata = {
    title: 'Inscrição | Programa Adote um Bixo',
    description: 'Inscreva-se como calouro ou veterano no Programa Adote um Bixo.',
};

type AdoptionRegistrationPageProps = Readonly<{
    searchParams: Promise<{ salvo?: string | string[] }>;
}>;

export default async function AdoptionRegistrationPage({
    searchParams,
}: AdoptionRegistrationPageProps) {
    const { salvo } = await searchParams;
    const saveSuccessToken = typeof salvo === 'string' ? salvo : null;
    const user = await requireAuthenticatedUser();
    const [optionsResult, profileResult, registrationResult] = await Promise.all([
        getStudentSignupOptions(),
        getStaffProfileEditor(user.id),
        getAdoptionRegistration(user.id),
    ]);
    const activeAdoptionsResult = registrationResult.data?.ativo
        && registrationResult.data.papel === 'veterano'
        ? await getActiveAdoptionsCount(user.id)
        : { data: 0, error: null };

    const loadError = optionsResult.error
        ?? profileResult.error
        ?? registrationResult.error
        ?? activeAdoptionsResult.error;
    const hasAcademicOptions = Boolean(
        optionsResult.data
        && optionsResult.data.unidades.length > 0
        && optionsResult.data.cursos.length > 0,
    );

    return (
        <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
            <section className="mx-auto max-w-3xl">
                <header>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-600 ring-1 ring-indigo-100 dark:bg-neutral-900 dark:text-indigo-300 dark:ring-indigo-900">
                        <HeartHandshake aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Programa Adote um Bixo
                    </p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                        {registrationResult.data?.ativo ? 'Minha inscrição' : 'Faça a sua inscrição'}
                    </h1>
                    <p className="my-3 max-w-2xl text-sm leading-6 text-slate-700 dark:text-slate-300 sm:text-base">
                        A participação é voluntária. Escolha como deseja participar e informe 
                        suas preferências para ajudar o sistema a sugerir conexões compatíveis.&nbsp;
                        <Link href="/adocao" className="default-link">Saiba mais sobre o projeto.</Link>
                    </p>
                </header>

                {
                    registrationResult.data?.ativo &&
                    registrationResult.data.papel === 'calouro' &&
                    <Button
                        href="/adocao/solicitacoes"
                        size="sm"
                        variant="outline"
                        icon={ArrowRight}
                        iconPosition="right"
                        className="mt-4"
                    >
                        Acompanhar minhas solicitações
                    </Button>
                }

                {loadError ? (
                    <div role="alert" className="mt-7 rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <p>{loadError}</p>
                        <Button href="/painel" size="sm" variant="outline" className="mt-3">
                            Voltar ao painel
                        </Button>
                    </div>
                ) : !hasAcademicOptions ? (
                    <p role="alert" className="mt-7 rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        Ainda não há unidades e cursos disponíveis para inscrição no programa.
                    </p>
                ) : optionsResult.data
                    && profileResult.data
                    && registrationResult.data !== undefined ? (
                        <AdoptionRegistrationForm
                            key={saveSuccessToken ?? 'registration'}
                            options={optionsResult.data}
                            profileLocation={{
                                unidadeId: profileResult.data.unidadeId,
                                cursoId: profileResult.data.cursoId,
                            }}
                            registration={registrationResult.data}
                            activeAdoptionsCount={activeAdoptionsResult.data ?? 0}
                            showSaveSuccess={saveSuccessToken !== null}
                        />
                    ) : null}
            </section>
        </main>
    );
}
