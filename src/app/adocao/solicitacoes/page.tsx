import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Button } from '@/app/components/button';
import { getAdoptionRegistration } from '@/lib/supabase-admin';
import { requireAuthenticatedUser } from '@/lib/auth';
import { ListaVeteranos } from './lista-veteranos';
// import { SolicitacoesRecebidas } from './solicitacoes-recebidas';

export const metadata: Metadata = {
    title: 'Adoção | Adote um Bixo',
    description: 'Encontre conexões e acompanhe solicitações do programa Adote um Bixo.',
};

export default async function AdoptionRequestsPage() {
    const user = await requireAuthenticatedUser();
    const registrationResult = await getAdoptionRegistration(user.id);

    if (registrationResult.error) {
        return (
            <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
                <section className="mx-auto max-w-3xl">
                    <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <p>{registrationResult.error}</p>
                        <Button href="/adocao/cadastro" size="sm" variant="outline" className="mt-3 w-min">
                            Ver minha inscrição
                        </Button>
                    </div>
                </section>
            </main>
        );
    }

    const registration = registrationResult.data;
    if (!registration?.ativo) {
        redirect('/adocao/cadastro');
    }

    const isCalouro = registration.papel === 'calouro';

    return (
        <main className="min-h-[70vh] bg-slate-50 px-5 py-10 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 sm:py-14">
            <section className="mx-auto max-w-5xl">
                <header className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Programa Adote um Bixo
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                            {isCalouro ? 'Encontre um veterano' : 'Solicitações de calouros'}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
                            {isCalouro
                                ? 'Confira as conexões disponíveis para você.'
                                : 'Acompanhe aqui os pedidos de adoção recebidos.'}
                        </p>
                    </div>
                    <Button href="/adocao/cadastro" size="sm" variant="outline">
                        Editar inscrição
                    </Button>
                </header>

                {isCalouro
                    ? (
                        <ListaVeteranos
                            calouroId={user.id}
                            calouroRegistration={registration}
                        />
                    )
                    :   null
                    // <SolicitacoesRecebidas veteranId={user.id} />
                }
            </section>
        </main>
    );
}
