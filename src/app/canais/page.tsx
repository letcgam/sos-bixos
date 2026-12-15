import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import {
    getUnidadeDirectory,
    getUnidadeIdForUser,
    getInstitutionSocialChannels,
    getUnidadeSocialChannels,
    type UnidadeDirectoryOption,
} from '@/lib/supabase-admin';
import { parseUnidadeId } from '@/lib/unidade-social';
import { CanaisPageView } from './components/canais-page-view';

type CanaisPageProps = {
    searchParams: Promise<{ unidade?: string | string[]; instituicao?: string | string[] }>;
};

export default async function CanaisPage({ searchParams }: CanaisPageProps) {
    const { unidade, instituicao } = await searchParams;
    const supabase = createClient(await cookies());
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    let unidadeId: number | null = parseUnidadeId(unidade);
    const instituicaoId: number | null = unidadeId === null
        ? parseUnidadeId(instituicao)
        : null;
    let error: string | null = null;

    if (unidadeId === null && instituicaoId === null && authError && authError.name !== 'AuthSessionMissingError') {
        console.error('Failed to resolve the current user for channel listing:', authError);
        error = 'Não foi possível verificar sua sessão. Tente novamente.';
    } else if (unidadeId === null && instituicaoId === null && user) {
        const userUnit = await getUnidadeIdForUser(user.id);
        unidadeId = userUnit.unidadeId;
        error = userUnit.error;
    }

    if (unidadeId === null && !error) {
        unidadeId = parseUnidadeId(unidade);
    }

    let unidades: UnidadeDirectoryOption[] = [];
    if (unidadeId === null && instituicaoId === null && !error && user) {
        const directory = await getUnidadeDirectory();
        unidades = directory.data ?? [];
        error = directory.error;
    }

    const result = unidadeId
        ? await getUnidadeSocialChannels(unidadeId)
        : instituicaoId
            ? await getInstitutionSocialChannels(instituicaoId)
            : null;

    return (
        <CanaisPageView
            unidadeId={unidadeId}
            instituicaoId={instituicaoId}
            isAuthenticated={Boolean(user)}
            channels={result?.data ?? []}
            error={error ?? (result && result.data === null ? result.error : null)}
            unidades={unidades}
        />
    );
}
