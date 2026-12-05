import type { ComponentType, SVGProps } from 'react';
import {
    DiscordIcon,
    FacebookIcon,
    InstagramIcon,
    LinkedinIcon,
    TelegramIcon,
    ThreadsIcon,
    TikTokIcon,
    WhatsAppIcon,
    XIcon,
} from '../../components/social-icons';
import type { SocialPlatform } from '@/lib/unidade-social';

type SocialPlatformMetadata = {
    title: string;
    description: string;
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    accent: string;
    iconStyle: string;
};

export const SOCIAL_PLATFORM_METADATA: Record<SocialPlatform, SocialPlatformMetadata> = {
    whatsapp: {
        title: 'Canais no WhatsApp',
        description: 'Converse e fique por dentro das novidades da comunidade.',
        Icon: WhatsAppIcon,
        accent: 'bg-green-500',
        iconStyle: 'bg-green-500 text-white',
    },
    instagram: {
        title: 'Perfis no Instagram',
        description: 'Acompanhe os perfis e conteúdos da unidade.',
        Icon: InstagramIcon,
        accent: 'bg-gradient-to-b from-amber-400 via-pink-500 to-purple-700',
        iconStyle: 'bg-gradient-to-br from-amber-400 via-pink-500 to-purple-700 text-white',
    },
    facebook: {
        title: 'Perfis no Facebook',
        description: 'Acompanhe as publicações da unidade.',
        Icon: FacebookIcon,
        accent: 'bg-blue-600',
        iconStyle: 'bg-blue-600 text-white',
    },
    x: {
        title: 'Perfis no X',
        description: 'Acompanhe as publicações da unidade.',
        Icon: XIcon,
        accent: 'bg-neutral-900 dark:bg-neutral-100',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    telegram: {
        title: 'Canais no Telegram',
        description: 'Entre nos canais de comunicação da unidade.',
        Icon: TelegramIcon,
        accent: 'bg-sky-500',
        iconStyle: 'bg-sky-500 text-white',
    },
    tiktok: {
        title: 'Perfis no TikTok',
        description: 'Acompanhe os vídeos da unidade.',
        Icon: TikTokIcon,
        accent: 'bg-gradient-to-b from-cyan-400 via-white to-rose-400',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    threads: {
        title: 'Perfis no Threads',
        description: 'Acompanhe as publicações da unidade.',
        Icon: ThreadsIcon,
        accent: 'bg-neutral-900 dark:bg-neutral-100',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    discord: {
        title: 'Comunidades no Discord',
        description: 'Participe das conversas da comunidade.',
        Icon: DiscordIcon,
        accent: 'bg-indigo-500',
        iconStyle: 'bg-indigo-500 text-white',
    },
    linkedin: {
        title: 'Perfis no LinkedIn',
        description: 'Acompanhe as novidades profissionais da unidade.',
        Icon: LinkedinIcon,
        accent: 'bg-blue-700',
        iconStyle: 'bg-blue-700 text-white',
    },
};
