import { Clock3, MapPin, Users } from 'lucide-react';
import type { AdoptionRegistration } from '@/lib/supabase-admin';
import { getAvailableVeterans } from '@/lib/supabase-admin';
import { SolicitarAdocaoForm } from './solicitar-adocao-form';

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
                    {result.data.map((veteran) => (
                        <li key={veteran.perfilId}>
                            <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900">
                                <header className="flex items-start justify-between gap-4">
                                    <h3 className="text-xl font-semibold text-slate-950 dark:text-white">
                                        {veteran.nome}
                                    </h3>
                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                                        <Users aria-hidden="true" className="h-4 w-4" />
                                        {veteran.vagasRestantes === null
                                            ? 'Sem limite'
                                            : `${veteran.vagasRestantes} ${veteran.vagasRestantes === 1 ? 'vaga' : 'vagas'}`}
                                    </span>
                                </header>

                                <dl className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300">
                                    <div className="flex items-start gap-2">
                                        <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                        <div>
                                            <dt className="sr-only">Unidade e curso</dt>
                                            <dd>{veteran.curso} · {veteran.unidade}</dd>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                        <div>
                                            <dt className="sr-only">Turno</dt>
                                            <dd>{veteran.turnoLabel}</dd>
                                        </div>
                                    </div>
                                </dl>

                                {veteran.resumo && (
                                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                                        {veteran.resumo}
                                    </p>
                                )}

                                {veteran.interesses.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                            Interesses
                                        </h4>
                                        <ul className="mt-2 flex flex-wrap gap-2">
                                            {veteran.interesses.map((interest, index) => (
                                                <li
                                                    key={`${veteran.perfilId}-${interest}-${index}`}
                                                    className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-neutral-800 dark:text-slate-200"
                                                >
                                                    {interest}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {veteran.interessesEmComum.length > 0 && (
                                    <p className="mt-4 border-t border-slate-200 pt-3 text-sm text-indigo-700 dark:border-neutral-700 dark:text-indigo-300">
                                        Interesses em comum: {veteran.interessesEmComum.join(', ')}
                                    </p>
                                )}

                                {veteran.statusSolicitacao ? (
                                    <p
                                        role="status"
                                        className="mt-5 border-t border-slate-200 pt-4 text-sm font-medium text-indigo-700 dark:border-neutral-700 dark:text-indigo-300"
                                    >
                                        {veteran.statusSolicitacao === 'pendente'
                                            ? 'Solicitação enviada; aguardando resposta.'
                                            : 'Adoção aceita.'}
                                    </p>
                                ) : (
                                    <SolicitarAdocaoForm veteranId={veteran.perfilId} />
                                )}
                            </article>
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
