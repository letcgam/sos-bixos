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
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    accent: string;
    iconStyle: string;
};

export const SOCIAL_PLATFORM_METADATA: Record<SocialPlatform, SocialPlatformMetadata> = {
    whatsapp: {
        Icon: WhatsAppIcon,
        accent: 'bg-green-500',
        iconStyle: 'bg-green-500 text-white',
    },
    instagram: {
        Icon: InstagramIcon,
        accent: 'bg-gradient-to-b from-amber-400 via-pink-500 to-purple-700',
        iconStyle: 'bg-gradient-to-br from-amber-400 via-pink-500 to-purple-700 text-white',
    },
    facebook: {
        Icon: FacebookIcon,
        accent: 'bg-blue-600',
        iconStyle: 'bg-blue-600 text-white',
    },
    x: {
        Icon: XIcon,
        accent: 'bg-neutral-900 dark:bg-neutral-100',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    telegram: {
        Icon: TelegramIcon,
        accent: 'bg-sky-500',
        iconStyle: 'bg-sky-500 text-white',
    },
    tiktok: {
        Icon: TikTokIcon,
        accent: 'bg-gradient-to-b from-cyan-400 via-white to-rose-400',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    threads: {
        Icon: ThreadsIcon,
        accent: 'bg-neutral-900 dark:bg-neutral-100',
        iconStyle: 'bg-neutral-900 text-white dark:bg-neutral-700',
    },
    discord: {
        Icon: DiscordIcon,
        accent: 'bg-indigo-500',
        iconStyle: 'bg-indigo-500 text-white',
    },
    linkedin: {
        Icon: LinkedinIcon,
        accent: 'bg-blue-700',
        iconStyle: 'bg-blue-700 text-white',
    },
};
