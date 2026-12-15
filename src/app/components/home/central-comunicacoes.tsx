'use client';

import { Logo } from '../logo';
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
                                    ))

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
        <div className="w-full flex flex-col items-center bg-neutral-50 dark:bg-neutral-900 p-6 rounded-xl shadow-md">
            <Logo isSquare={true} turnOIntoIcon={true} />
            <h1 className="text-4xl sm:text-5xl my-4">Conecte-se!</h1>
            <p className="text-md sm:text-lg sm:text-center text-slate-700 dark:text-slate-300 max-w-lg">
                Fique por dentro de eventos, avisos acadêmicos, vagas de estágio e troque experiências com outros estudantes diretamente nos nossos canais e grupos oficiais.
            </p>
            <Button
                href={channelsHref}
                variant="primary"
                className="mt-5"
            >
                Ver canais
            </Button>

            <div className="social-icons-viewport mt-6 w-full max-w-xs overflow-hidden text-indigo-800 dark:text-indigo-400" aria-hidden="true">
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
    );
}
