import Link from 'next/link';
import type { ComponentType, SVGProps } from 'react';
import { ArrowLeft, ArrowUpRight, UserRound, UserRoundGroup, University } from 'lucide-react';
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
} from '../components/social-icons';
import { Button } from '../components/button';
import { Separator } from '../components/separator';
import { getUnidadeSocialChannels } from '@/lib/supabase-admin';
import {
    parseUnidadeId,
    SOCIAL_PLATFORM_LABELS,
    SOCIAL_PLATFORMS,
    type SocialPlatform,
    type UnidadeSocialChannel,
} from '@/lib/unidade-social';

type CanaisPageProps = {
    searchParams: Promise<{ unidade?: string | string[] }>;
};

type PlatformMetadata = {
    title: string;
    description: string;
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    accent: string;
    iconStyle: string;
};

const platformMetadata: Record<SocialPlatform, PlatformMetadata> = {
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

function getWhatsAppTypeLabel(type: UnidadeSocialChannel['type']): string {
    if (type === 'group') return 'Grupo/comunidade';
    if (type === 'entity') return 'Perfil da instituição';
    if (type === 'user') return 'Contato';
    return 'WhatsApp';
}

function SocialChannelCard({ channel }: { channel: UnidadeSocialChannel }) {
    const metadata = platformMetadata[channel.platform];
    const Icon = metadata.Icon;
    const whatsappIcon = channel.platform === 'whatsapp' && channel.type
        ? channel.type === 'group'
            ? <UserRoundGroup aria-hidden="true" className="h-10 w-10" />
            : channel.type === 'entity'
                ? <University aria-hidden="true" className="h-10 w-10" />
                : <UserRound aria-hidden="true" className="h-10 w-10" />
        : <Icon aria-hidden="true" className="h-10 w-10" />;

    return (
        <article className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-neutral-800">
            <div aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${metadata.accent}`} />
            <div className="flex h-full flex-col p-6">
                <div className="flex items-center gap-4">
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${metadata.iconStyle}`}>
                        {whatsappIcon}
                    </span>
                    <div>
                        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            {channel.platform === 'whatsapp'
                                ? getWhatsAppTypeLabel(channel.type)
                                : SOCIAL_PLATFORM_LABELS[channel.platform]}
                        </p>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{channel.name}</h3>
                    </div>
                </div>
                {channel.description && (
                    <p className="mt-5 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {channel.description}
                    </p>
                )}
                <Button
                    size="md"
                    variant="outline"
                    className="mt-6 w-full"
                    icon={ArrowUpRight}
                    iconPosition="right"
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {channel.platform === 'whatsapp'
                        ? channel.type === 'group' ? 'Entrar no grupo' : 'Acessar canal'
                        : 'Acessar perfil'}
                </Button>

                {channel.platform === 'instagram' && channel.username && (
                    <div className="relative mt-5 aspect-4/5 overflow-hidden rounded-2xl">
                        <iframe
                            src={`https://www.instagram.com/${encodeURIComponent(channel.username)}/embed`}
                            title={`Perfil do Instagram ${channel.name}`}
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="encrypted-media; picture-in-picture; web-share"
                            className="min-h-100 aspect-4/5 rounded-xl border-0 bg-white"
                        />
                    </div>
                )}
            </div>
        </article>
    );
}

export default async function CanaisPage({ searchParams }: CanaisPageProps) {
    const { unidade } = await searchParams;
    const unidadeId = parseUnidadeId(unidade);
    const result = unidadeId ? await getUnidadeSocialChannels(unidadeId) : null;
    const channels = result?.data ?? [];
    const error = result && result.data === null ? result.error : null;
    const sections = SOCIAL_PLATFORMS
        .map((platform) => ({
            id: platform,
            ...platformMetadata[platform],
            channels: channels.filter((channel) => channel.platform === platform),
        }))
        .filter((section) => section.channels.length > 0);

    return (
        <main className="flex flex-1 flex-col items-center px-5 py-8 text-foreground sm:px-6 sm:py-12">
            <section className="w-full max-w-5xl">
                <Link
                    href={unidadeId ? `/?unidade=${unidadeId}` : '/'}
                    className="mb-6 inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:text-indigo-300"
                >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Voltar ao início
                </Link>

                <div className="relative overflow-hidden rounded-[2rem] border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/70 to-pink-50/60 px-6 py-9 sm:px-10 sm:py-11 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
                    <div aria-hidden="true" className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-700/10" />
                    <div aria-hidden="true" className="absolute -bottom-24 left-1/3 h-44 w-44 rounded-full bg-pink-300/20 blur-3xl dark:bg-pink-700/10" />
                    <div className="relative">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">
                            Faça parte
                        </p>
                        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
                            Encontre a gente por aí
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg dark:text-slate-300">
                            Conecte-se com a comunidade e acompanhe as novidades da sua unidade.
                        </p>
                        {sections.length > 0 && (
                            <nav aria-label="Navegação pelos canais" className="mt-7 flex flex-wrap gap-3">
                                {sections.map((section) => (
                                    <a
                                        key={section.id}
                                        href={`#${section.id}`}
                                        className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-300"
                                    >
                                        <section.Icon aria-hidden="true" className="h-4 w-4" />
                                        {SOCIAL_PLATFORM_LABELS[section.id]}
                                    </a>
                                ))}
                            </nav>
                        )}
                    </div>
                </div>

                <div className="mt-12 space-y-14">
                    {!unidadeId ? (
                        <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 dark:border-slate-800 dark:bg-neutral-900 dark:text-slate-300">
                            Informe o ID da unidade na URL inicial, por exemplo <code>/?unidade=1</code>, para visualizar os canais.
                        </p>
                    ) : error ? (
                        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-5 py-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                            {error}
                        </p>
                    ) : sections.length === 0 ? (
                        <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 dark:border-slate-800 dark:bg-neutral-900 dark:text-slate-300">
                            Ainda não há canais cadastrados para esta unidade.
                        </p>
                    ) : (
                        sections.map((section) => (
                            <section
                                key={section.id}
                                id={section.id}
                                aria-labelledby={`${section.id}-heading`}
                                className="scroll-mt-24"
                            >
                                <Separator />
                                <div className="mb-6 mt-8 flex items-start gap-4">
                                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${section.iconStyle}`}>
                                        <section.Icon aria-hidden="true" className="h-8 w-8" />
                                    </span>
                                    <div>
                                        <h2 id={`${section.id}-heading`} className="text-2xl font-bold text-slate-900 dark:text-white">
                                            {section.title}
                                        </h2>
                                        <p className="mt-1 text-slate-600 dark:text-slate-400">{section.description}</p>
                                    </div>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    {section.channels.map((channel) => (
                                        <SocialChannelCard key={channel.id} channel={channel} />
                                    ))}
                                </div>
                            </section>
                        ))
                    )}
                </div>
            </section>
        </main>
    );
}
