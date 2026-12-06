import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { getUnidadeIdForUser, getUnidadeSocialChannels } from '@/lib/supabase-admin';
import { parseUnidadeId } from '@/lib/unidade-social';
import { CanaisPageView } from './components/canais-page-view';

type CanaisPageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

export default async function CanaisPage({ searchParams }: CanaisPageProps) {
    const { unidade } = await searchParams;
    const supabase = createClient(await cookies());
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    let unidadeId: number | null = null;
    let error: string | null = null;

    if (authError && authError.name !== 'AuthSessionMissingError') {
        console.error('Failed to resolve the current user for channel listing:', authError);
        error = 'Não foi possível verificar sua sessão. Tente novamente.';
    } else if (user) {
        const userUnit = await getUnidadeIdForUser(user.id);
        unidadeId = userUnit.unidadeId;
        error = userUnit.error;
    } else {
        unidadeId = parseUnidadeId(unidade);
    }

    const result = unidadeId ? await getUnidadeSocialChannels(unidadeId) : null;

    return (
        <CanaisPageView
            unidadeId={unidadeId}
            channels={result?.data ?? []}
            error={error ?? (result && result.data === null ? result.error : null)}
        />
    );
}
