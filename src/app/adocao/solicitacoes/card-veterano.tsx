import { ArrowRight, Clock3, MapPin, PartyPopper, Users } from 'lucide-react';
import { Button } from '@/app/components/button';
import { type AvailableVeteran } from '@/lib/supabase-admin';
import { ResumoVeterano } from './resumo-veterano';

export default function CardVeterano({
    veterano,
    showRequestLink = false,
    limitAboutSection = false,
}: {
    veterano: AvailableVeteran;
    showRequestLink?: boolean;
    limitAboutSection?: boolean;
}) {
    const statusConfig = {
        pendente: {
            label: 'Solicitação pendente',
            className: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200',
            buttonLabel: 'Ver andamento da solicitação',
        },
        aceito: {
            label: 'Adoção aceita!',
            className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200',
            buttonLabel: 'Ver detalhes da adoção',
            icon: PartyPopper,
        },
        adotado_por_outro: {
            label: 'Adoção aceita por outro veterano',
            className: 'bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-slate-200',
            buttonLabel: 'Ver status da solicitação',
        },
    } satisfies Record<
        Exclude<AvailableVeteran['statusSolicitacao'], null>,
        {
            label: string;
            className: string;
            buttonLabel: string;
            icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
        }
    >;

    const status = veterano.statusSolicitacao
        ? statusConfig[veterano.statusSolicitacao]
        : null;

    const interessesEmComum = new Set(veterano.interessesEmComum);

    const interessesOrdenados = [
        ...veterano.interesses.filter((interesse) => interessesEmComum.has(interesse)),
        ...veterano.interesses.filter((interesse) => !interessesEmComum.has(interesse)),
    ];

    const interesseItems = interessesOrdenados.map((interest, index) => (
        <li
            key={`${veterano.perfilId}-${interest}-${index}`}
            className={
                veterano.interessesEmComum.includes(interest)
                    ? "rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                    : "rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-neutral-800 dark:text-slate-200"
            }
        >
            {interest}
        </li>
    ));

    return (
        <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900">
            <header className="flex items-start justify-between gap-4">
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white">
                    {veterano.nome}
                </h3>

                <div className="flex flex-wrap items-center justify-end gap-2">
                    {status && (
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}>
                            {status.label}
                        </span>
                    )}

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                        <Users aria-hidden="true" className="h-4 w-4" />
                        {veterano.vagasRestantes === null
                            ? 'Sem limite'
                            : `${veterano.vagasRestantes} ${veterano.vagasRestantes === 1 ? 'vaga' : 'vagas'}`}
                    </span>
                </div>
            </header>

            <dl className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2">
                    <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <div>
                        <dt className="sr-only">Unidade e curso</dt>
                        <dd>{veterano.curso} · {veterano.unidade}</dd>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <div>
                        <dt className="sr-only">Turno</dt>
                        <dd>{veterano.turnoLabel}</dd>
                    </div>
                </div>
            </dl>

            {veterano.interesses.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Interesses
                    </h4>
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {interesseItems}
                    </ul>
                </div>
            )}

            {veterano.resumo && (
                <ResumoVeterano
                    resumo={veterano.resumo}
                    limitado={limitAboutSection}
                />
            )}

            {
                showRequestLink &&
                <Button
                    href={`/adocao/solicitacoes/${encodeURIComponent(veterano.perfilId)}`}
                    size="sm"
                    icon={ArrowRight}
                    iconPosition="right"
                    className="mt-5"
                >
                    {status?.buttonLabel || 'Solicitar adoção'}
                </Button>
            }

        </article>
    )
}
