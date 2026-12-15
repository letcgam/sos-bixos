'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { University } from 'lucide-react';
import { Button } from '@/app/components/button';
import { Select, type SelectOption } from '@/app/components/select';
import { useGlobalLocation } from '@/app/components/global-location-provider';
import type { UnidadeDirectoryOption } from '@/lib/supabase-admin';
import { parseUnidadeId } from '@/lib/unidade-social';

export function UnidadeSearch({ unidades }: { unidades: UnidadeDirectoryOption[] }) {
    const router = useRouter();
    const { setSelection } = useGlobalLocation();
    const [estado, setEstado] = useState<string | null>(null);
    const [cidade, setCidade] = useState<string | null>(null);
    const estados: SelectOption[] = [...new Set(unidades.map((unidade) => unidade.estado))]
        .map((value) => ({ value, label: value }));
    const cidades: SelectOption[] = [...new Set(
        unidades
            .filter((unidade) => unidade.estado === estado)
            .map((unidade) => unidade.cidade),
    )]
        .map((value) => ({ value, label: value }));
    const unidadesFiltradas = unidades.filter((unidade) => (
        unidade.estado === estado && unidade.cidade === cidade
    ));

    function handleUnidadeChange(value: string | null) {
        const unidadeId = parseUnidadeId(value);
        if (unidadeId !== null) {
            setSelection({ tipo: 'unidade', id: unidadeId });
            router.push(`/canais?unidade=${unidadeId}`);
        }
    }

    return (
        <section className="mt-12 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-neutral-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Encontre sua unidade
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Selecione o estado e a cidade para ver as unidades disponíveis.
            </p>
            {unidades.length === 0 ? (
                <p className="mt-5 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-neutral-950 dark:text-slate-300">
                    Não há unidades com estado e cidade cadastrados.
                </p>
            ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Select
                        label="Estado"
                        options={estados}
                        value={estado}
                        onChange={(value) => {
                            setEstado(value);
                            setCidade(null);
                        }}
                        placeholder="Selecione um estado"
                    />
                    <Select
                        label="Cidade"
                        options={cidades}
                        value={cidade}
                        onChange={setCidade}
                        isDisabled={!estado}
                        placeholder="Selecione uma cidade"
                    />
                </div>
            )}
            {unidades.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {estado && cidade ? `Unidades em ${cidade}, ${estado}` : 'Unidades'}
                    </h3>
                    {!estado || !cidade ? (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                            Selecione um estado e uma cidade para exibir as unidades.
                        </p>
                    ) : unidadesFiltradas.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                            Não há unidades nesta cidade.
                        </p>
                    ) : (
                        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                            {unidadesFiltradas.map((unidade) => {
                                const logoUrl = unidade.logoUrl || unidade.instituicaoLogoUrl;

                                return (
                                    <li key={unidade.id}>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full justify-start rounded-xl text-left"
                                            onClick={() => handleUnidadeChange(String(unidade.id))}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-neutral-950"
                                                >
                                                    {logoUrl ? (
                                                        <Image
                                                            src={logoUrl}
                                                            alt=""
                                                            width={48}
                                                            height={48}
                                                            unoptimized
                                                            className="h-full w-full object-contain"
                                                        />
                                                    ) : (
                                                        <University className="h-6 w-6 text-slate-500 dark:text-slate-400" />
                                                    )}
                                                </span>
                                                <span>{unidade.nome}</span>
                                            </span>
                                        </Button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}
        </section>
    );
}
