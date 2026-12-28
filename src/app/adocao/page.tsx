import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import {
    ArrowLeft,
    ArrowRight,
    Baby,
    GraduationCap,
    HeartHandshake,
    SlidersHorizontal,
    Users,
} from 'lucide-react';
import { Button } from '@/app/components/button';
import { createClient } from '@/utils/supabase/server';
import { getAdoptionRegistration } from '@/lib/supabase-admin';

export const metadata: Metadata = {
    title: 'Programa Adote um Bixo',
    description: 'Conheça como funciona o programa de adoção entre veteranos e calouros.',
};

const steps = [
    {
        icon: Users,
        title: 'Faça sua inscrição',
        text: 'Calouros e veteranos podem participar voluntariamente. Cada pessoa escolhe a forma como deseja participar do programa.',
    },
    {
        icon: SlidersHorizontal,
        title: 'Informe suas preferências',
        text: 'Curso, unidade e turno ajudam o sistema a indicar perfis compatíveis. Interesses em comum também ajudam a melhorar a ordem das sugestões.',
    },
    {
        icon: HeartHandshake,
        title: 'Escolha e confirme',
        text: 'O sistema sugere possibilidades, mas o calouro escolhe quem deseja conhecer e o veterano precisa confirmar a adoção.',
    },
];

export default async function AdocaoPage() {
    const supabase = createClient(await cookies());
    const { data: { user } } = await supabase.auth.getUser();
    const signupHref = user ? '/adocao/cadastro' : '/cadastro';
    const registrationResult = user ? await getAdoptionRegistration(user.id) : null;
    const hasActiveRegistration = registrationResult?.data?.ativo === true;
    const requestsLabel = registrationResult?.data?.papel === 'veterano'
        ? 'Ver solicitações recebidas'
        : 'Encontrar veteranos';
    const adoptionRegistrationCTA = !user
        ? 'Criar meu cadastro'
        : registrationResult?.error
            ? 'Consultar inscrição'
            : registrationResult?.data?.ativo
                ? 'Ver minha inscrição'
                : 'Participar do programa';

    return (
        <main className="w-full bg-background px-6 py-10 text-foreground sm:py-14">
            <div className="mx-auto max-w-5xl">
                <section className="overflow-hidden pb-8 border-b border-indigo-300">
                    <div className="max-w-3xl">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full text-indigo-600 ring-1 ring-indigo-100 dark:bg-neutral-900 dark:text-indigo-300 dark:ring-indigo-900">
                            <HeartHandshake aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
                        </div>
                        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Programa Adote um Bixo
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                            Acolhimento de aluno para aluno
                        </h1>
                        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700 dark:text-slate-300 sm:text-lg">
                            O programa aproxima calouros e veteranos para compartilhar experiências,
                            tirar dúvidas e tornar a chegada à instituição mais tranquila.
                        </p>
                        <div className="mt-7 flex flex-col items-start gap-3">
                            <Button href={signupHref} size="lg" icon={ArrowRight} iconPosition="right">
                                {adoptionRegistrationCTA}
                            </Button>
                            {hasActiveRegistration && (
                                <Button
                                    href="/adocao/solicitacoes"
                                    size="sm"
                                    variant="outline"
                                    icon={ArrowRight}
                                    iconPosition="right"
                                >
                                    {requestsLabel}
                                </Button>
                            )}
                        </div>
                    </div>
                </section>

                <section aria-labelledby="como-funciona" className="py-12 sm:py-16">
                    <h2 id="como-funciona" className="text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                        Como funciona
                    </h2>
                    <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-4">
                        {steps.map(({ icon: Icon, title, text }, index) => (
                            <li
                                key={title}
                                className={`relative grid grid-cols-[40px_1fr] gap-4 md:flex md:flex-col md:gap-0 ${
                                    index < steps.length - 1
                                        ? 'after:absolute after:left-5 after:top-10 after:-bottom-8 after:w-px after:bg-indigo-200 after:content-[""] dark:after:bg-indigo-800 md:after:left-[calc(50%+20px)] md:after:top-5 md:after:-bottom-auto md:after:h-px md:after:w-[calc(100%-4px)]'
                                        : ''
                                }`}
                            >
                                <div className="z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-indigo-50 text-indigo-600 dark:border-neutral-900 dark:bg-indigo-950 dark:text-indigo-300 md:mx-auto">
                                    <Icon aria-hidden="true" className="h-5 w-5" />
                                </div>
                                <article className="rounded-2xl border border-slate-200 bg-slate-100 p-5 dark:border-neutral-700 dark:bg-neutral-800 md:mt-4 md:flex-1 md:p-6">
                                    <p className="mb-1 text-xs font-semibold tracking-wider text-indigo-600 dark:text-indigo-400">
                                        Etapa {index + 1}
                                    </p>
                                    <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
                                </article>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="grid gap-6 rounded-3xl border border-slate-400 bg-white p-6 dark:border-neutral-500 dark:bg-neutral-900 sm:p-8 md:grid-cols-2">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                            <Baby aria-hidden="true" className="h-6 w-6" />
                            <h2 className="text-xl font-bold text-slate-950 dark:text-white">Para calouros</h2>
                        </div>
                        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                            Inscreva-se voluntariamente e encontre veteranos inscritos no programa.
                            Você pode escolher a pessoa com quem acredita que terá mais afinidade.
                        </p>
                    </div>
                    <hr className="md:hidden border-neutral-500"/>
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                            <GraduationCap aria-hidden="true" className="h-6 w-6" />
                            <h2 className="text-xl font-bold text-slate-950 dark:text-white">Para veteranos</h2>
                        </div>
                        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                            Informe quantos calouros você pode acompanhar e confirme cada adoção.
                            Somente veteranos inscritos aparecem nas sugestões para calouros.
                        </p>
                    </div>
                </section>

                <section className="pt-12 text-center sm:pt-16">
                    <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
                        Pronto para participar?
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
                        A participação é voluntária, e a escolha considera critérios que ajudam a
                        criar conexões mais alinhadas.
                    </p>
                    <div className="mt-6 flex flex-col items-center gap-3">
                        <Button href={signupHref} size="lg" icon={ArrowRight} iconPosition="right">
                            {adoptionRegistrationCTA}
                        </Button>
                        {
                            hasActiveRegistration &&
                            <Button
                                href={hasActiveRegistration ? '/adocao/solicitacoes' : signupHref}
                                icon={ArrowRight}
                                iconPosition="right"
                                variant="outline"
                            >
                                {requestsLabel}
                            </Button>
                        }
                        <Button href="/" size="sm" variant="ghost" icon={ArrowLeft} className="mt-8">
                            Voltar ao início
                        </Button>
                    </div>
                </section>
            </div>
        </main>
    );
}
