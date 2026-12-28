import Image from 'next/image';
import { ArrowRight, HeartHandshake, Info } from 'lucide-react';
import studentsImage from '@/assets/images/students-looking-at-smatphone.webp';
import { Button } from '../button';

type AdoptionRegistrationStatus = 'registered' | 'not-registered' | 'unavailable';

type Props = Readonly<{
    isAuthenticated: boolean;
    adoptionRegistrationStatus: AdoptionRegistrationStatus;
}>;

export function BannerAdocao({ isAuthenticated, adoptionRegistrationStatus }: Props) {
    const CTA = !isAuthenticated ?
        {
            btn: "Criar meu cadastro",
            href: "/cadastro",
            description: "Crie sua conta de estudante para dar o primeiro passo."
        } :
        adoptionRegistrationStatus === 'unavailable' ?
            {
                btn: "Consultar inscrição",
                href: "/adocao/cadastro",
                description: "Não foi possível verificar sua inscrição. Acesse para consultar seus dados.",
                isError: true,
            } :
            adoptionRegistrationStatus === 'registered' ?
                {
                    btn: "Ver minha inscrição",
                    href: "/adocao/cadastro",
                    description: "Veja os seus dados e o progresso da sua participação no programa."
                } :
                {
                    btn: "Inscrição",
                    href: "/adocao/cadastro",
                    description: "Complete sua inscrição como calouro ou veterano."
                }

    return (
        <section
            aria-labelledby="banner-adocao-title"
            className="relative isolate my-4 w-full flex justify-center overflow-hidden px-3 sm:px-10 bg-gradient-to-br from-indigo-100 via-white to-violet-100 dark:from-indigo-950 dark:via-neutral-900 dark:to-violet-950"

        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-12 h-48 w-48 rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-500/10"
            />

            <div className="max-w-3xl relative flex flex-col items-start sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl py-9 px-4 sm:p-9">
                    <div className="border-2 w-min mb-2 aspect-square p-1 rounded-full text-indigo-700 dark:text-indigo-400">
                        <HeartHandshake strokeWidth={1.2} size={36}/>
                    </div>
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

                    <div className="mt-6 gap-3 flex flex-col items-start">
                        <Button href="/adocao" size="sm" icon={Info} variant="outline">
                            Saiba mais
                        </Button>
                        <Button href={ CTA.href } size="md" icon={ArrowRight} iconPosition="right">
                            { CTA.btn }
                        </Button>
                        {adoptionRegistrationStatus === 'registered' && (
                            <Button
                                href="/adocao/solicitacoes"
                                size="sm"
                                variant="outline"
                                icon={ArrowRight}
                                iconPosition="right"
                            >
                                Acessar solicitações
                            </Button>
                        )}
                        <span
                            role={'isError' in CTA && CTA.isError ? 'alert' : undefined}
                            className="text-xs text-slate-600 dark:text-slate-400"
                        >
                            { CTA.description }
                        </span>
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="w-full md:w-1/3 sm:w-1/2 flex items-end justify-center px-6 sm:pl-0 sm:pt-6"
                >
                    <Image
                        src={studentsImage}
                        alt=""
                        className="h-auto w-full object-contain max-h-50"
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    />
                </div>
            </div>
        </section>
    );
}