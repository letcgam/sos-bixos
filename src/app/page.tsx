import { CentralComunicacao } from './components/home/central-comunicacoes';
import { parseUnidadeId } from '@/lib/unidade-social';

type HomePageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

export default async function Home({ searchParams }: HomePageProps) {
    const { unidade } = await searchParams;
    const unidadeId = parseUnidadeId(unidade);

    return (
        <main className="flex flex-col items-center justify-center gap-6 bg-background px-6 text-foreground">
            {<CentralComunicacao unidadeId={unidadeId} />}
        </main>
    );
}