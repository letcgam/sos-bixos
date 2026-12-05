import { getUnidadeSocialChannels } from '@/lib/supabase-admin';
import { parseUnidadeId } from '@/lib/unidade-social';
import { CanaisPageView } from './components/canais-page-view';

type CanaisPageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

export default async function CanaisPage({ searchParams }: CanaisPageProps) {
    const { unidade } = await searchParams;
    const unidadeId = parseUnidadeId(unidade);
    const result = unidadeId ? await getUnidadeSocialChannels(unidadeId) : null;

    return (
        <CanaisPageView
            unidadeId={unidadeId}
            channels={result?.data ?? []}
            error={result && result.data === null ? result.error : null}
        />
    );
}
