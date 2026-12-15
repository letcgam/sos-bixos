export const SOCIAL_PLATFORMS = [
    'whatsapp',
    'instagram',
    'facebook',
    'x',
    'telegram',
    'tiktok',
    'threads',
    'discord',
    'linkedin',
] as const;

export type SocialPlatform = typeof SOCIAL_PLATFORMS[number];
export type WhatsAppChannelType = 'group' | 'entity' | 'user';

export type UnidadeSocialChannel = {
    id?: number;
    platform: SocialPlatform;
    name: string;
    description: string;
    url: string;
    username: string;
    type: WhatsAppChannelType | null;
    unidade?: {
        id: number;
        nome: string;
    };
};

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
    whatsapp: 'WhatsApp',
    instagram: 'Instagram',
    facebook: 'Facebook',
    x: 'X',
    telegram: 'Telegram',
    tiktok: 'TikTok',
    threads: 'Threads',
    discord: 'Discord',
    linkedin: 'LinkedIn',
};

export function isSocialPlatform(value: unknown): value is SocialPlatform {
    return typeof value === 'string'
        && SOCIAL_PLATFORMS.some((platform) => platform === value);
}

export function parseUnidadeId(value: unknown): number | null {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const unidadeId = Number(value);
    return Number.isSafeInteger(unidadeId) ? unidadeId : null;
}

export function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
    } catch {
        return false;
    }
}
