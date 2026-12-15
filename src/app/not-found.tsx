import type { Metadata } from 'next';
import { ArrowLeft, SearchX } from 'lucide-react';
import { Button } from '@/app/components/button';

export const metadata: Metadata = {
    title: 'Página não encontrada',
    description: 'A página que você está procurando não existe ou foi movida.',
};

export default function NotFound() {
    return (
        <main className="flex w-full flex-1 items-center justify-center bg-background px-6 py-16 text-foreground">
            <section className="w-full max-w-xl rounded-3xl border border-neutral-200 bg-neutral-100 p-8 text-center shadow-sm dark:border-neutral-700 dark:bg-neutral-800 sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100 dark:bg-neutral-900 dark:text-indigo-300 dark:ring-indigo-900">
                    <SearchX aria-hidden="true" className="h-8 w-8" strokeWidth={1.5} />
                </div>
                <p className="mt-6 text-2xl font-bold text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                    404
                </p>
                <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                    Não encontramos essa página
                </h1>
                <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600 dark:text-slate-300">
                    O endereço pode estar incorreto ou a página pode ter sido movida. Que tal voltar
                    para o início?
                </p>
                <div className="mt-8 flex justify-center">
                    <Button href="/" icon={ArrowLeft}>
                        Voltar ao início
                    </Button>
                </div>
            </section>
        </main>
    );
}
