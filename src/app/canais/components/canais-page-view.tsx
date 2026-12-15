'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { MapPin } from 'lucide-react';
import type { UnidadeSocialChannel } from '@/lib/unidade-social';
import type { UnidadeDirectoryOption } from '@/lib/supabase-admin';
import { useGlobalLocation } from '@/app/components/global-location-provider';
import { Button } from '@/app/components/button';
import { SocialChannelGrid } from './social-channel-grid';
import { UnidadeSearch } from './unidade-search';

type CanaisPageViewProps = {
    unidadeId: number | null;
    instituicaoId: number | null;
    isAuthenticated: boolean;
    channels: UnidadeSocialChannel[];
    error: string | null;
    unidades: UnidadeDirectoryOption[];
};

export function CanaisPageView({
    unidadeId,
    instituicaoId,
    isAuthenticated,
    channels,
    error,
    unidades,
}: CanaisPageViewProps) {
    const { selection, isReady, setSelectorOpen } = useGlobalLocation();
    const router = useRouter();

    useEffect(() => {
        if (!selection) return;

        const params = new URLSearchParams(window.location.search);
        const selectedParam = selection.tipo;
        const otherParam = selection.tipo === 'unidade' ? 'instituicao' : 'unidade';
        if (params.get(selectedParam) === String(selection.id) && !params.has(otherParam)) return;

        params.delete(otherParam);
        params.set(selectedParam, String(selection.id));
        const query = params.toString();
        router.replace(query ? `/canais?${query}` : '/canais', { scroll: false });
    }, [selection, router]);

    useEffect(() => {
        if (
            isReady
            && !isAuthenticated
            && !selection
            && unidadeId === null
            && instituicaoId === null
        ) {
            setSelectorOpen(true);
        }
    }, [isReady, isAuthenticated, selection, unidadeId, instituicaoId, setSelectorOpen]);

    return (
        <main className="flex flex-1 flex-col items-center px-5 py-8 text-foreground sm:px-6 sm:py-12">
            <section className="w-full max-w-5xl">
                <Link
                    href={unidadeId
                        ? `/?unidade=${unidadeId}`
                        : instituicaoId
                            ? `/?instituicao=${instituicaoId}`
                            : '/'}
                    className="mb-6 inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:text-indigo-300"
                >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Voltar ao início
                </Link>

                <div className="relative overflow-hidden rounded-[2rem] border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/70 to-pink-50/60 px-6 py-9 sm:px-10 sm:py-11 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
                    <div aria-hidden="true" className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-700/10" />
                    <div aria-hidden="true" className="absolute -bottom-24 left-1/3 h-44 w-44 rounded-full bg-pink-300/20 blur-3xl dark:bg-pink-700/10" />
                    <div className="relative">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">
                            Faça parte
                        </p>
                        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
                            Encontre a gente por aí
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg dark:text-slate-300">
                            {instituicaoId
                                ? 'Conecte-se com a comunidade e acompanhe as novidades das unidades da instituição.'
                                : 'Conecte-se com a comunidade e acompanhe as novidades da sua unidade.'}
                        </p>
                    </div>
                </div>

                {error ? (
                    <p role="alert" className="mt-12 rounded-xl border border-red-300 bg-red-50 px-5 py-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                        {error}
                    </p>
                ) : unidadeId === null && instituicaoId === null ? (
                    isAuthenticated ? (
                        <UnidadeSearch unidades={unidades} />
                    ) : (
                        <section className="mt-12 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-neutral-900">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                Selecione sua instituição ou unidade
                            </h2>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                Use a seleção global no topo da página para encontrar os canais da sua instituição.
                            </p>
                            <Button
                                type="button"
                                className="mt-4"
                                icon={MapPin}
                                onClick={() => setSelectorOpen(true)}
                            >
                                Abrir seleção global
                            </Button>
                        </section>
                    )
                ) : channels.length === 0 ? (
                    <p className="mt-12 rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 dark:border-slate-800 dark:bg-neutral-900 dark:text-slate-300">
                        {instituicaoId
                            ? 'Ainda não há canais cadastrados para as unidades desta instituição.'
                            : 'Ainda não há canais cadastrados para esta unidade.'}
                    </p>
                ) : (
                    <SocialChannelGrid channels={channels} />
                )}
            </section>
        </main>
    );
}
