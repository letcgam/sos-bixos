import { ArrowRight, HeartHandshake, Sparkles } from 'lucide-react';
import { Button } from '../button';

export function BannerAdocao({ isAuthenticated }: Readonly<{ isAuthenticated: boolean }>) {
    const signupHref = isAuthenticated ? '/adocao/cadastro' : '/cadastro';

    return (
        <section
            aria-labelledby="banner-adocao-title"
            className="relative isolate mt-6 w-full max-w-6xl overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-100 p-6 shadow-sm dark:border-indigo-900/70 dark:from-indigo-950 dark:via-neutral-900 dark:to-violet-950 sm:p-8 lg:p-10"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10"
            />

            <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
                <div className="max-w-2xl">
                    <h2
                        id="banner-adocao-title"
                        className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
                    >
                        Programa Adote um Bixo
                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 dark:text-slate-300 sm:text-base">
                        Encontre apoio, compartilhe experiências e faça parte de uma comunidade que acolhe
                        quem está chegando.
                    </p>

                    <div className="mt-6 flex flex-col items-start gap-3">
                        <Button href={signupHref} size="lg" icon={ArrowRight} iconPosition="right">
                            {isAuthenticated ? 'Inscrição' : 'Criar meu cadastro'}
                        </Button>
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                            {isAuthenticated
                                ? 'Complete sua inscrição como calouro ou veterano.'
                                : 'Crie sua conta de estudante para dar o primeiro passo.'}
                        </span>
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="hidden shrink-0 items-center justify-center rounded-full bg-white/70 p-7 text-indigo-600 shadow-sm ring-1 ring-indigo-100 dark:bg-neutral-900/70 dark:text-indigo-300 dark:ring-indigo-900 sm:flex"
                >
                    <HeartHandshake className="h-20 w-20" strokeWidth={1.5} />
                </div>
            </div>
        </section>
    );
}