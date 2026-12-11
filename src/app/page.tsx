import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { CentralComunicacao } from './components/home/central-comunicacoes';
import { BannerAdocao } from './components/home/banner-adocao';
import { parseUnidadeId } from '@/lib/unidade-social';

type HomePageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

export default async function Home({ searchParams }: HomePageProps) {
    const { unidade } = await searchParams;
    const unidadeId = parseUnidadeId(unidade);
    const supabase = createClient(await cookies());
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <main className="flex flex-col items-center justify-center gap-6 bg-background px-6 text-foreground">
            <BannerAdocao isAuthenticated={Boolean(user)} />
            {<CentralComunicacao unidadeId={unidadeId} />}

        </main>
    );
}