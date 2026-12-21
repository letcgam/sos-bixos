'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Check, Eraser, MapPin, X } from 'lucide-react';
import { Button } from '@/app/components/button';
import { Select, type SelectOption } from '@/app/components/select';
import { useGlobalLocation, type GlobalLocationSelection } from './global-location-provider';

const SELECTION_CONFIRMATION_DELAY = 1000;

export function GlobalLocationSelector() {
    const {
        selection,
        authenticatedSelection,
        isSelectorOpen,
        setSelectorOpen,
        setSelection,
        directory,
        directoryError,
        storageError,
    } = useGlobalLocation();
    const pathname = usePathname();
    const router = useRouter();
    const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
    const [estado, setEstado] = useState<string | null>(null);
    const [cidade, setCidade] = useState<string | null>(null);
    const [menuPortalTarget, setMenuPortalTarget] = useState<HTMLElement | null>(null);
    const [pendingSelection, setPendingSelection] = useState<GlobalLocationSelection | null>(null);
    const selectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearSelectionTimer = useCallback(() => {
        if (selectionTimerRef.current !== null) {
            clearTimeout(selectionTimerRef.current);
            selectionTimerRef.current = null;
        }
    }, []);

    const cancelSelectionConfirmation = useCallback(() => {
        clearSelectionTimer();
        setPendingSelection(null);
    }, [clearSelectionTimer]);

    const closeSelector = useCallback(() => {
        cancelSelectionConfirmation();
        setSelectorOpen(false);
    }, [cancelSelectionConfirmation, setSelectorOpen]);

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
        ? [
            instituicao?.nome,
            unidade.nome,
            [unidade.cidade, unidade.estado].filter(Boolean).join(', '),
        ].filter(Boolean).join(' · ')
        : instituicao
            ? instituicao.sigla ? `${instituicao.nome} (${instituicao.sigla})` : instituicao.nome
            : null;

    const unidadesComLocalizacao = directory.unidades.filter((unit) => unit.estado && unit.cidade);
    const unidadesNaCidade = unidadesComLocalizacao.filter((unit) => (
        unit.estado === estado && unit.cidade === cidade
    ));
    const instituicoesNaCidade = directory.instituicoes.filter((institution) => (
        unidadesNaCidade.some((unit) => unit.instituicaoId === institution.id)
    ));
    const unidadesDaInstituicao = unidadesNaCidade.filter((unit) => (
        String(unit.instituicaoId) === instituicaoId
    ));
    const estados: SelectOption[] = [...new Set(unidadesComLocalizacao.map(({ estado: unitState }) => unitState))]
        .map((value) => ({ value, label: value }));
    const cidades: SelectOption[] = [...new Set(
        unidadesComLocalizacao
            .filter((unit) => unit.estado === estado)
            .map(({ cidade: unitCity }) => unitCity),
    )].map((value) => ({ value, label: value }));
    const instituicaoOptions: SelectOption[] = instituicoesNaCidade.map(({ id, nome, sigla }) => ({
        value: String(id),
        label: sigla ? `${nome} (${sigla})` : nome,
    }));
    const authenticatedUnit = authenticatedSelection?.tipo === 'unidade'
        ? directory.unidades.find(({ id }) => id === authenticatedSelection.id)
        : null;
    const authenticatedInstitutionId = authenticatedSelection?.tipo === 'instituicao'
        ? authenticatedSelection.id
        : authenticatedUnit?.instituicaoId;
    const authenticatedInstitution = authenticatedInstitutionId
        ? directory.instituicoes.find(({ id }) => id === authenticatedInstitutionId)
        : null;
    const authenticatedLocationLabel = authenticatedUnit
        ? [
            authenticatedInstitution?.nome,
            authenticatedUnit.nome,
            [authenticatedUnit.cidade, authenticatedUnit.estado].filter(Boolean).join(', '),
        ].filter(Boolean).join(' · ')
        : authenticatedInstitution?.nome ?? null;

    function openSelector() {
        cancelSelectionConfirmation();
        const selectedUnit = selection?.tipo === 'unidade'
            ? directory.unidades.find(({ id }) => id === selection.id)
            : selection?.tipo === 'instituicao'
                ? directory.unidades.find(({ instituicaoId: id }) => id === selection.id)
                : null;
        setInstituicaoId(selectedUnit ? String(selectedUnit.instituicaoId) : selection?.tipo === 'instituicao' ? String(selection.id) : null);
        setEstado(selectedUnit?.estado ?? null);
        setCidade(selectedUnit?.cidade ?? null);
        setMenuPortalTarget(document.body);
        setSelectorOpen(true);
    }

    const commitSelection = useCallback((nextSelection: GlobalLocationSelection) => {
        setSelection(nextSelection);

        if (pathname === '/canais') {
            const params = new URLSearchParams(window.location.search);
            params.delete('unidade');
            params.delete('instituicao');
            params.set(nextSelection.tipo, String(nextSelection.id));
            const query = params.toString();
            router.replace(query ? `${pathname}?${query}` : pathname);
        }

        closeSelector();
    }, [closeSelector, pathname, router, setSelection]);

    const confirmSelection = useCallback((nextSelection: GlobalLocationSelection) => {
        clearSelectionTimer();
        setPendingSelection(nextSelection);
        selectionTimerRef.current = setTimeout(() => {
            selectionTimerRef.current = null;
            commitSelection(nextSelection);
        }, SELECTION_CONFIRMATION_DELAY);
    }, [clearSelectionTimer, commitSelection]);

    function clearSelection() {
        setSelection(null);
        const params = new URLSearchParams(window.location.search);
        params.delete('unidade');
        params.delete('instituicao');
        const query = params.toString();
        if (query !== window.location.search.replace(/^\?/, '')) {
            router.replace(query ? `${pathname}?${query}` : pathname);
        }
        closeSelector();
    }

    useEffect(() => {
        if (!isSelectorOpen) return;

        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') closeSelector();
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.documentElement.style.overflow = previousOverflow;
        };
    }, [closeSelector, isSelectorOpen]);

    useEffect(() => clearSelectionTimer, [clearSelectionTimer]);

    return (
        <>
            <div className="mx-auto w-full max-w-6xl px-4 pb-2">
                <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={isSelectorOpen}
                    onClick={openSelector}
                    className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs sm:text-sm text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-neutral-950 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/40"
                >
                    <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-medium">
                        {selectionLabel || 'Selecione sua instituição ou unidade'}
                        {selectionLabel && (<span className="text-slate-500 dark:text-slate-400"> · <span className="underline">Alterar</span></span>)}
                    </span>
                </button>
            </div>

            {isSelectorOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
                    <button
                        type="button"
                        aria-label="Fechar seleção de instituição ou unidade"
                        onClick={closeSelector}
                        className="absolute inset-0 cursor-default bg-slate-950/50"
                    />
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="global-location-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 shadow-xl dark:bg-neutral-900 sm:p-7 border border-neutral-600"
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
                                onClick={closeSelector}
                                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X aria-hidden="true" className="h-5 w-5" />
                            </button>
                        </div>

                        {pendingSelection && (
                            <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                                Seleção feita. Fechando esta janela...
                            </p>
                        )}

                        {[directoryError, storageError].filter((error): error is string => Boolean(error)).map((error) => (
                            <p key={error} role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                                {error}
                            </p>
                        ))}

                        {selection && (
                            <div className="my-6 border-b border-slate-200 pb-4 dark:border-slate-700">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={clearSelection}
                                    size="sm"
                                    icon={Eraser}
                                >
                                    Limpar seleção
                                </Button>
                            </div>
                        )}

                        {authenticatedSelection && authenticatedLocationLabel && (
                            <section className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
                                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                                    Localização do seu perfil
                                </h3>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                    {authenticatedLocationLabel}
                                </p>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        pendingSelection?.tipo === authenticatedSelection.tipo
                                            && pendingSelection.id === authenticatedSelection.id
                                            ? 'primary'
                                            : 'outline'
                                    }
                                    icon={Check}
                                    className={`mt-3 ${pendingSelection?.tipo === authenticatedSelection.tipo
                                        && pendingSelection.id === authenticatedSelection.id
                                        ? 'location-selection-confirmation'
                                        : ''}`}
                                    onClick={() => confirmSelection(authenticatedSelection)}
                                >
                                    Usar localização do meu perfil
                                </Button>
                            </section>
                        )}

                        <div className="mt-6 space-y-6">
                            <section aria-labelledby="location-step-title">
                                <h3 id="location-step-title" className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                    <span className="mr-2 text-indigo-600 dark:text-indigo-400">1.</span>
                                    Selecione estado e cidade
                                </h3>
                                {unidadesComLocalizacao.length === 0 ? (
                                    <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-neutral-950 dark:text-slate-300">
                                        Não há unidades com estado e cidade cadastrados.
                                    </p>
                                ) : (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Select
                                            label="Estado"
                                            options={estados}
                                            menuPortalTarget={menuPortalTarget}
                                            value={estado}
                                            onChange={(value) => {
                                                cancelSelectionConfirmation();
                                                setEstado(value);
                                                setCidade(null);
                                                setInstituicaoId(null);
                                            }}
                                            placeholder="Selecione um estado"
                                        />
                                        <Select
                                            label="Cidade"
                                            options={cidades}
                                            menuPortalTarget={menuPortalTarget}
                                            value={cidade}
                                            onChange={(value) => {
                                                cancelSelectionConfirmation();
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
                                            menuPortalTarget={menuPortalTarget}
                                            value={instituicaoId}
                                            onChange={(value) => {
                                                cancelSelectionConfirmation();
                                                setInstituicaoId(value);
                                            }}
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
                                            variant={
                                                pendingSelection?.tipo === 'instituicao'
                                                    && pendingSelection.id === Number(instituicaoId)
                                                    ? 'primary'
                                                    : 'outline'
                                            }
                                            icon={Check}
                                            className={
                                                pendingSelection?.tipo === 'instituicao'
                                                    && pendingSelection.id === Number(instituicaoId)
                                                    ? 'location-selection-confirmation'
                                                    : ''
                                            }
                                            onClick={() => {
                                                const id = Number(instituicaoId);
                                                if (Number.isSafeInteger(id) && id > 0) {
                                                    confirmSelection({ tipo: 'instituicao', id });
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
                                                {unidadesDaInstituicao.map((unit) => {
                                                    const isSelected = selection?.tipo === 'unidade'
                                                        && selection.id === unit.id;
                                                    const isPending = pendingSelection?.tipo === 'unidade'
                                                        && pendingSelection.id === unit.id;

                                                    return (
                                                        <li key={unit.id}>
                                                            <Button
                                                                type="button"
                                                                aria-pressed={isSelected || isPending}
                                                                variant={isSelected || isPending ? 'primary' : 'outline'}
                                                                className={`w-full justify-start rounded-xl text-left ${isPending ? 'location-selection-confirmation' : ''}`}
                                                                onClick={() => confirmSelection({ tipo: 'unidade', id: unit.id })}
                                                            >
                                                                <span className="flex flex-col items-start">
                                                                    <span>{unit.nome}</span>
                                                                    <span className="text-xs opacity-75">
                                                                        {unit.cidade}, {unit.estado}
                                                                    </span>
                                                                </span>
                                                            </Button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                </section>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}
