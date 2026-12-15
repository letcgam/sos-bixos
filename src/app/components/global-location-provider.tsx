'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import type { GlobalLocationDirectory } from '@/lib/supabase-admin';
import { parseUnidadeId } from '@/lib/unidade-social';

const STORAGE_KEY = 'sos-bixos-location-selection';

export type GlobalLocationSelection =
    | { tipo: 'instituicao'; id: number }
    | { tipo: 'unidade'; id: number };

type GlobalLocationContextValue = {
    selection: GlobalLocationSelection | null;
    authenticatedSelection: GlobalLocationSelection | null;
    isReady: boolean;
    isSelectorOpen: boolean;
    setSelectorOpen: (isOpen: boolean) => void;
    setSelection: (selection: GlobalLocationSelection | null) => void;
    directory: GlobalLocationDirectory;
    directoryError: string | null;
    storageError: string | null;
};

const GlobalLocationContext = createContext<GlobalLocationContextValue | null>(null);

function isValidSelection(
    selection: unknown,
    directory: GlobalLocationDirectory,
): selection is GlobalLocationSelection {
    if (!selection || typeof selection !== 'object' || !('tipo' in selection) || !('id' in selection)) {
        return false;
    }

    const candidate = selection as { tipo: unknown; id: unknown };
    if (typeof candidate.id !== 'number' || !Number.isSafeInteger(candidate.id) || candidate.id <= 0) {
        return false;
    }

    if (candidate.tipo === 'instituicao') {
        return directory.instituicoes.some(({ id }) => id === candidate.id);
    }

    if (candidate.tipo === 'unidade') {
        return directory.unidades.some(({ id }) => id === candidate.id);
    }

    return false;
}

function getSelectionFromUrl(directory: GlobalLocationDirectory): GlobalLocationSelection | null {
    const params = new URLSearchParams(window.location.search);
    const unitId = parseUnidadeId(params.get('unidade'));
    if (unitId !== null) {
        const unitSelection = { tipo: 'unidade' as const, id: unitId };
        if (isValidSelection(unitSelection, directory)) return unitSelection;
    }

    const institutionParam = params.get('instituicao');
    const institutionId = institutionParam && /^[1-9]\d*$/.test(institutionParam)
        ? Number(institutionParam)
        : null;
    if (institutionId !== null && Number.isSafeInteger(institutionId)) {
        const institutionSelection = { tipo: 'instituicao' as const, id: institutionId };
        if (isValidSelection(institutionSelection, directory)) return institutionSelection;
    }

    return null;
}

export function GlobalLocationProvider({
    children,
    directory,
    directoryError,
    authenticatedSelection,
}: Readonly<{
    children: ReactNode;
    directory: GlobalLocationDirectory;
    directoryError: string | null;
    authenticatedSelection: GlobalLocationSelection | null;
}>) {
    const [selection, setSelectionState] = useState<GlobalLocationSelection | null>(null);
    const [storageError, setStorageError] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [isSelectorOpen, setSelectorOpen] = useState(false);

    const setSelection = useCallback((nextSelection: GlobalLocationSelection | null) => {
        if (nextSelection && !isValidSelection(nextSelection, directory)) {
            console.error('Attempted to set an invalid institution/unit selection:', nextSelection);
            setStorageError('A instituição ou unidade selecionada não está disponível.');
            return;
        }

        setSelectionState(nextSelection);
        setStorageError(null);
        try {
            if (nextSelection) {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSelection));
            } else {
                window.localStorage.removeItem(STORAGE_KEY);
            }
        } catch (error) {
            console.error('Failed to persist global institution/unit selection:', error);
            setStorageError('Não foi possível salvar sua seleção neste navegador.');
        }
    }, [directory]);

    useEffect(() => {
        const frameId = window.requestAnimationFrame(() => {
            let savedValue: string | null = null;
            let resolvedSelection: GlobalLocationSelection | null = null;
            let shouldPersistUrlSelection = false;
            try {
                savedValue = window.localStorage.getItem(STORAGE_KEY);
            } catch (error) {
                console.error('Failed to read saved global institution/unit selection:', error);
                setStorageError('Não foi possível ler sua seleção salva neste navegador.');
            }

            if (savedValue) {
                try {
                    const savedSelection: unknown = JSON.parse(savedValue);
                    if (isValidSelection(savedSelection, directory)) {
                        resolvedSelection = savedSelection;
                    } else {
                        console.warn('Saved institution/unit selection is no longer valid.');
                    }
                } catch (error) {
                    console.error('Failed to parse saved global institution/unit selection:', error);
                }

                if (!resolvedSelection) {
                    try {
                        window.localStorage.removeItem(STORAGE_KEY);
                    } catch (error) {
                        console.error('Failed to remove invalid global institution/unit selection:', error);
                        setStorageError('Não foi possível atualizar a seleção salva neste navegador.');
                    }
                }
            }

            if (!resolvedSelection) {
                resolvedSelection = getSelectionFromUrl(directory);
                shouldPersistUrlSelection = resolvedSelection !== null;
            }

            if (resolvedSelection) {
                setSelectionState(resolvedSelection);
                if (shouldPersistUrlSelection) {
                    try {
                        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resolvedSelection));
                    } catch (error) {
                        console.error('Failed to save institution/unit selection from the entry URL:', error);
                        setStorageError('A seleção do link não pôde ser salva neste navegador.');
                    }
                }
            }

            setIsReady(true);
        });

        return () => window.cancelAnimationFrame(frameId);
    }, [directory]);

    useEffect(() => {
        function handleStorage(event: StorageEvent) {
            if (event.key !== STORAGE_KEY && event.key !== null) return;

            if (!event.newValue) {
                setSelectionState(null);
                return;
            }

            try {
                const nextSelection: unknown = JSON.parse(event.newValue);
                setSelectionState(isValidSelection(nextSelection, directory) ? nextSelection : null);
            } catch (error) {
                console.error('Failed to read updated global institution/unit selection:', error);
                setStorageError('Não foi possível atualizar a seleção deste navegador.');
            }
        }

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [directory]);

    const verifiedAuthenticatedSelection = authenticatedSelection
        && isValidSelection(authenticatedSelection, directory)
        ? authenticatedSelection
        : null;

    const value = useMemo(() => ({
        selection,
        authenticatedSelection: verifiedAuthenticatedSelection,
        isReady,
        isSelectorOpen,
        setSelectorOpen,
        setSelection,
        directory,
        directoryError,
        storageError,
    }), [selection, verifiedAuthenticatedSelection, isReady, isSelectorOpen, setSelection, directory, directoryError, storageError]);

    return (
        <GlobalLocationContext.Provider value={value}>
            {children}
        </GlobalLocationContext.Provider>
    );
}

export function useGlobalLocation() {
    const context = useContext(GlobalLocationContext);
    if (!context) {
        throw new Error('useGlobalLocation must be used within GlobalLocationProvider');
    }
    return context;
}
