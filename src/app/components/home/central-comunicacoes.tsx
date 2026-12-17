'use client';

import { MessagesSquare } from 'lucide-react';
import { Button } from '../button';
import { useGlobalLocation } from '@/app/components/global-location-provider';
import {
    DiscordIcon,
    FacebookIcon,
    InstagramIcon,
    TelegramIcon,
    ThreadsIcon,
    TikTokIcon,
    WhatsAppIcon,
    XIcon,
    LinkedinIcon
} from '../social-icons';

const socialIcons = [
    { name: 'WhatsApp', Icon: WhatsAppIcon },
    { name: 'Instagram', Icon: InstagramIcon },
    { name: 'Facebook', Icon: FacebookIcon },
    { name: 'X', Icon: XIcon },
    { name: 'Telegram', Icon: TelegramIcon },
    { name: 'TikTok', Icon: TikTokIcon },
    { name: 'Threads', Icon: ThreadsIcon },
    { name: 'Discord', Icon: DiscordIcon },
    { name: 'LinkedIn', Icon: LinkedinIcon },
];

const socialIconsRendered = socialIcons.map(({ name, Icon }) => (
    <Icon key={name} className="h-6 w-6" />
));

export function CentralComunicacao({ unidadeId }: Readonly<{ unidadeId: number | null }>) {
    const { selection } = useGlobalLocation();
    const channelsHref = selection?.tipo === 'unidade'
        ? `/canais?unidade=${selection.id}`
        : selection?.tipo === 'instituicao'
            ? `/canais?instituicao=${selection.id}`
            : unidadeId
                ? `/canais?unidade=${unidadeId}`
                : '/canais';

    return (
        <section
            aria-labelledby="central-comunicacao-title"
            className="relative isolate m-4 p-9 max-w-90/100 sm:max-w-3xl overflow-hidden rounded-3xl bg-indigo-100/40 dark:bg-indigo-900/40 border border-indigo-200/40 dark:border-indigo-700/40 shadow-md sm:p-12"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-indigo-100/40 blur-3xl dark:bg-indigo-500/10"
            />

            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-indigo-200 bg-white/80 text-indigo-700 shadow-sm dark:border-indigo-800 dark:bg-neutral-900/80 dark:text-indigo-300">
                    <MessagesSquare aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
                </div>
                <p className="font-semibold text-indigo-600 dark:text-indigo-300">
                    Central de comunicações
                </p>
                <h2
                    id="central-comunicacao-title"
                    className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl"
                >
                    Conecte-se!
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-700 dark:text-slate-300 sm:text-base sm:leading-7">
                    Fique por dentro de eventos, avisos acadêmicos, vagas de estágio e troque experiências com outros estudantes diretamente nos nossos canais e grupos oficiais.
                </p>
                <Button
                    href={channelsHref}
                    variant="primary"
                    className="mt-6"
                >
                    Ver canais
                </Button>

                <div className="mt-7 w-full max-w-xs overflow-hidden text-indigo-700 dark:text-indigo-300 sm:max-w-sm" aria-hidden="true">
                    <div className="social-icons-viewport w-full overflow-hidden">
                        <div className="social-icons-marquee flex w-max">
                            <div className="social-icons-marquee-group flex shrink-0 items-center gap-5 pr-5">
                                {socialIconsRendered}
                                {socialIconsRendered}
                            </div>
                            <div className="social-icons-marquee-group flex shrink-0 items-center gap-5 pr-5">
                                {socialIconsRendered}
                                {socialIconsRendered}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
