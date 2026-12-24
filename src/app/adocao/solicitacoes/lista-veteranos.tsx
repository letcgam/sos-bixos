import type { AdoptionRegistration } from '@/lib/supabase-admin';
import { getAvailableVeterans } from '@/lib/supabase-admin';
import CardVeterano from './card-veterano';

type ListaVeteranosProps = {
    calouroId: string;
    calouroRegistration: AdoptionRegistration;
};

export async function ListaVeteranos({
    calouroId,
    calouroRegistration,
}: ListaVeteranosProps) {
    const result = await getAvailableVeterans(calouroId, calouroRegistration);

    return (
        <section aria-labelledby="lista-veteranos-heading">
            <h2 id="lista-veteranos-heading" className="sr-only">
                Veteranos disponíveis
            </h2>

            {result.error ? (
                <p
                    role="alert"
                    className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                >
                    {result.error}
                </p>
            ) : result.data?.length ? (
                <ul className="grid gap-5 md:grid-cols-2">
                    {result.data.map((veterano) => (
                        <li key={veterano.perfilId}>
                            <CardVeterano
                                veterano={veterano}
                                showRequestLink
                                limitAboutSection
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-300">
                    No momento, não há veteranos com vagas disponíveis.
                </p>
            )}
        </section>
    );
}
