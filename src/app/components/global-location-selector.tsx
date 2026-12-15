'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Check, ChevronDown, MapPin, X } from 'lucide-react';
import { Button } from '@/app/components/button';
import { Select, type SelectOption } from '@/app/components/select';
import { useGlobalLocation, type GlobalLocationSelection } from './global-location-provider';

export function GlobalLocationSelector() {
    const {
        selection,
        setSelection,
        directory,
        directoryError,
        storageError,
    } = useGlobalLocation();
    const pathname = usePathname();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
    const [estado, setEstado] = useState<string | null>(null);
    const [cidade, setCidade] = useState<string | null>(null);

    const unidade = selection?.tipo === 'unidade'
        ? directory.unidades.find(({ id }) => id === selection.id)
        : null;
    const instituicaoIdSelecionada = selection?.tipo === 'instituicao'
        ? selection.id
        : unidade?.instituicaoId;
    const instituicao = instituicaoIdSelecionada
        ? directory.instituicoes.find(({ id }) => id === instituicaoIdSelecionada)
        : null;
    const selectionLabel = unidade
        ? `${unidade.nome} · ${unidade.cidade}, ${unidade.estado}`
        : instituicao
            ? instituicao.sigla ? `${instituicao.nome} (${instituicao.sigla})` : instituicao.nome
            : null;

    const unidadesNaCidade = directory.unidades.filter((unit) => (
        unit.estado === estado && unit.cidade === cidade
    ));
    const instituicoesNaCidade = directory.instituicoes.filter((institution) => (
        unidadesNaCidade.some((unit) => unit.instituicaoId === institution.id)
    ));
    const unidadesDaInstituicao = unidadesNaCidade.filter((unit) => (
        String(unit.instituicaoId) === instituicaoId
    ));
    const estados: SelectOption[] = [...new Set(directory.unidades.map(({ estado: unitState }) => unitState))]
        .map((value) => ({ value, label: value }));
    const cidades: SelectOption[] = [...new Set(
        directory.unidades
            .filter((unit) => unit.estado === estado)
            .map(({ cidade: unitCity }) => unitCity),
    )].map((value) => ({ value, label: value }));
    const instituicaoOptions: SelectOption[] = instituicoesNaCidade.map(({ id, nome, sigla }) => ({
        value: String(id),
        label: sigla ? `${nome} (${sigla})` : nome,
    }));

    function openSelector() {
        const selectedUnit = selection?.tipo === 'unidade'
            ? directory.unidades.find(({ id }) => id === selection.id)
            : selection?.tipo === 'instituicao'
                ? directory.unidades.find(({ instituicaoId: id }) => id === selection.id)
                : null;
        setInstituicaoId(selectedUnit ? String(selectedUnit.instituicaoId) : selection?.tipo === 'instituicao' ? String(selection.id) : null);
        setEstado(selectedUnit?.estado ?? null);
        setCidade(selectedUnit?.cidade ?? null);
        setIsOpen(true);
    }

    function commitSelection(nextSelection: GlobalLocationSelection) {
        setSelection(nextSelection);

        if (pathname === '/canais') {
            const params = new URLSearchParams(window.location.search);
            params.delete('unidade');
            params.delete('instituicao');
            params.set(nextSelection.tipo, String(nextSelection.id));
            const query = params.toString();
            router.replace(query ? `${pathname}?${query}` : pathname);
        }

        setIsOpen(false);
    }

    function clearSelection() {
        setSelection(null);
        const params = new URLSearchParams(window.location.search);
        params.delete('unidade');
        params.delete('instituicao');
        const query = params.toString();
        if (query !== window.location.search.replace(/^\?/, '')) {
            router.replace(query ? `${pathname}?${query}` : pathname);
        }
        setIsOpen(false);
    }

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsOpen(false);
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.documentElement.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    return (
        <>
            <div className="mx-auto w-full max-w-6xl px-4 pb-2">
                <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    onClick={openSelector}
                    className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs sm:text-sm text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-neutral-950 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/40"
                >
                    <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-medium">
                        {selectionLabel || 'Selecione sua instituição ou unidade'}
                        <span className="text-slate-500 dark:text-slate-400"> · <span className="underline">Alterar</span></span>
                    </span>
                </button>
            </div>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Fechar seleção de instituição ou unidade"
                        onClick={() => setIsOpen(false)}
                        className="absolute inset-0 cursor-default bg-slate-950/50"
                    />
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="global-location-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 shadow-xl dark:bg-neutral-900 sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 id="global-location-title" className="text-xl font-bold text-slate-950 dark:text-white">
                                    Sua instituição ou unidade
                                </h2>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                    Essa preferência fica salva neste navegador e pode ser alterada quando quiser.
                                </p>
                            </div>
                            <button
                                type="button"
                                aria-label="Fechar"
                                onClick={() => setIsOpen(false)}
                                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X aria-hidden="true" className="h-5 w-5" />
                            </button>
                        </div>

                        {[directoryError, storageError].filter((error): error is string => Boolean(error)).map((error) => (
                            <p key={error} role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                                {error}
                            </p>
                        ))}

                        <div className="mt-6 space-y-6">
                            <section aria-labelledby="location-step-title">
                                <h3 id="location-step-title" className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                    <span className="mr-2 text-indigo-600 dark:text-indigo-400">1.</span>
                                    Selecione estado e cidade
                                </h3>
                                {directory.unidades.length === 0 ? (
                                    <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-neutral-950 dark:text-slate-300">
                                        Não há unidades com estado e cidade cadastrados.
                                    </p>
                                ) : (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Select
                                            label="Estado"
                                            options={estados}
                                            value={estado}
                                            onChange={(value) => {
                                                setEstado(value);
                                                setCidade(null);
                                                setInstituicaoId(null);
                                            }}
                                            placeholder="Selecione um estado"
                                        />
                                        <Select
                                            label="Cidade"
                                            options={cidades}
                                            value={cidade}
                                            onChange={(value) => {
                                                setCidade(value);
                                                setInstituicaoId(null);
                                            }}
                                            isDisabled={!estado}
                                            placeholder="Selecione uma cidade"
                                        />
                                    </div>
                                )}
                            </section>

                            {estado && cidade && (
                                <section aria-labelledby="institution-step-title">
                                    <h3 id="institution-step-title" className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                        <span className="mr-2 text-indigo-600 dark:text-indigo-400">2.</span>
                                        Selecione uma instituição nesta cidade
                                    </h3>
                                    {instituicoesNaCidade.length === 0 ? (
                                        <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-neutral-950 dark:text-slate-300">
                                            Não encontramos instituições com unidades nesta cidade.
                                        </p>
                                    ) : (
                                        <Select
                                            label="Instituição"
                                            options={instituicaoOptions}
                                            value={instituicaoId}
                                            onChange={setInstituicaoId}
                                            placeholder="Busque e selecione uma instituição"
                                        />
                                    )}
                                </section>
                            )}

                            {estado && cidade && instituicaoId && (
                                <section aria-labelledby="unit-step-title">
                                    <h3 id="unit-step-title" className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                        <span className="mr-2 text-indigo-600 dark:text-indigo-400">3.</span>
                                        Selecione uma unidade
                                    </h3>
                                    <div className="space-y-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            icon={Check}
                                            onClick={() => {
                                                const id = Number(instituicaoId);
                                                if (Number.isSafeInteger(id) && id > 0) {
                                                    commitSelection({ tipo: 'instituicao', id });
                                                }
                                            }}
                                        >
                                            Usar somente esta instituição
                                        </Button>
                                        {unidadesDaInstituicao.length === 0 ? (
                                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                                Não há unidades desta instituição nesta cidade.
                                            </p>
                                        ) : (
                                            <ul className="grid gap-2 sm:grid-cols-2">
                                                {unidadesDaInstituicao.map((unit) => (
                                                    <li key={unit.id}>
                                                        <Button
                                                            type="button"
                                                            variant={selection?.tipo === 'unidade' && selection.id === unit.id ? 'primary' : 'outline'}
                                                            className="w-full justify-start rounded-xl text-left"
                                                            onClick={() => commitSelection({ tipo: 'unidade', id: unit.id })}
                                                        >
                                                            <span className="flex flex-col items-start">
                                                                <span>{unit.nome}</span>
                                                                <span className="text-xs opacity-75">
                                                                    {unit.cidade}, {unit.estado}
                                                                </span>
                                                            </span>
                                                        </Button>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </section>
                            )}
                        </div>

                        {selection && (
                            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-700">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={clearSelection}
                                >
                                    Limpar seleção
                                </Button>
                            </div>
                        )}
                    </section>
                </div>
            )}
        </>
    );
}
