import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { CentralComunicacao } from './components/home/central-comunicacoes';
import { BannerAdocao } from './components/home/banner-adocao';
import { parseUnidadeId } from '@/lib/unidade-social';
import { getAdoptionRegistration } from '@/lib/supabase-admin';

type HomePageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

export default async function Home({ searchParams }: Readonly<HomePageProps>) {
    const { unidade } = await searchParams;
    const unidadeId = parseUnidadeId(unidade);
    const supabase = createClient(await cookies());
    const { data: { user } } = await supabase.auth.getUser();
    const registrationResult = user ? await getAdoptionRegistration(user.id) : null;
    const adoptionRegistrationStatus = !user
        ? 'not-registered'
        : registrationResult?.error
            ? 'unavailable'
            : registrationResult?.data?.ativo
                ? 'registered'
                : 'not-registered';

    return (
        <main className="flex flex-col items-center justify-center py-4 bg-background text-foreground">
            <BannerAdocao
                isAuthenticated={Boolean(user)}
                adoptionRegistrationStatus={adoptionRegistrationStatus}
            />
            {<CentralComunicacao unidadeId={unidadeId} />}
        </main>
    );
}