import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, UserRound, UserRoundGroup, University } from 'lucide-react';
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
} from '../components/social-icons';
import { Button } from '../components/button';
import { Separator } from '../components/separator';

type WhatsAppChannel = {
    name: string;
    description: string;
    href: string;
    type: 'group' | 'entity' | 'user';
};

type InstagramChannel = {
    name: string;
    description: string;
    href: string;
    username: string;
};

type PlatformData = {
    id: string,
    title: string;
    description: string;
    icon: React.ReactNode;
    content: React.ReactNode;
};

const whatsappChannels: WhatsAppChannel[] = [];

const instagramChannels: InstagramChannel[] = [];

function WhatsAppCard({ channel }: { channel: WhatsAppChannel }) {
    const { name, description, href, type } = channel;
    const iconMap = {
        group: <UserRoundGroup aria-hidden="true" className="h-6 w-6" />,
        entity: <University aria-hidden="true" className="h-6 w-6" />,
        user: <UserRound aria-hidden="true" className="h-6 w-6" />
    };
    const icon = iconMap[type] || iconMap.user;

    return (
        <article className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-md dark:border-slate-800 dark:bg-neutral-800">
            <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-green-500" />
            <div className="flex h-full flex-col p-6 sm:p-7">
                <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300">
                        {icon}
                    </span>
                    <div>
                        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-green-600 dark:text-green-400">
                            {type === 'group' ? 'Grupo/comunidade' : 'Contato'}
                        </p>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{name}</h3>
                    </div>
                </div>
                <p className="mt-5 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {description}
                </p>
                <Button
                    size="md"
                    variant="outline"
                    className="mt-6 w-full border-green-200 text-green-700 hover:border-green-500 hover:bg-green-50 hover:text-green-700 dark:border-green-900 dark:text-green-300 dark:hover:border-green-500 dark:hover:bg-green-950 dark:hover:text-green-300"
                    icon={ArrowUpRight}
                    iconPosition="right"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {type === 'group' ? 'Entrar no grupo' : type === 'entity' ? 'Acessar perfil' : 'Conversar'}
                </Button>
            </div>
        </article>
    );
}

function InstagramCard({ channel }: { channel: InstagramChannel }) {
    const { name, description, href, username } = channel;
    return (
        <article className="group flex overflow-hidden rounded-xl bg-neutral-100 text-slate-900 shadow-sm transition duration-300 dark:bg-neutral-800 dark:text-white">
            <div aria-hidden="true" className="w-1.5 bg-gradient-to-b from-amber-400 via-pink-500 to-purple-700" />
            <div className="w-full p-4">
                <div className="flex items-center gap-2 px-4 pt-4">
                    <h3 className="text-lg font-bold">{name}</h3>
                </div>
                <p className="text-sm/5 mx-4 my-2 text-slate-600 dark:text-slate-300">
                    {description}
                </p>
                <Button
                    variant="outline"
                    // className="mx-4 mt-3 hover:-translate-y-1"
                    className="mx-5 my-6 border-2 border-neutral-300 text-purple-700 hover:-translate-y-1 hover:bg-transparent hover:border-purple-500 hover:text-purple-500 dark:border-neutral-700 dark:text-purple-300 dark:hover:border-purple-500 dark:hover:text-purple-500 dark:hover:bg-transparent"
                    icon={ArrowUpRight}
                    iconPosition="right"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Acessar perfil
                </Button>
                <div className="relative aspect-4/5 mx-4 my-5 overflow-hidden rounded-2xl">
                    <iframe
                        src={`https://www.instagram.com/${username}/embed`}
                        title={`Perfil do Instagram ${name}`}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="encrypted-media; picture-in-picture; web-share"
                        className="min-h-100 aspect-4/5 rounded-xl border-0 bg-white"
                    />
                </div>
            </div>
        </article>
    );
}

const platformSections = [
    {
        id: 'whatsapp',
        title: 'Comunidade no WhatsApp',
        description: 'Converse e fique por dentro das novidades da comunidade.',
        icon: (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-500 text-white">
                <WhatsAppIcon aria-hidden="true" className="h-8 w-8" />
            </span>
        ),
        content: (
            whatsappChannels && whatsappChannels.length > 0 &&
            <div className="grid gap-5 md:grid-cols-2">
                {whatsappChannels.map((channel) => (
                    <WhatsAppCard key={channel.href} channel={channel} />
                ))}
            </div>
        )
    },
    {
        id: 'instagram',
        title: 'Perfis no Instagram',
        description: 'Acompanhe os perfis da comunidade e da instituição.',
        icon: (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-700 text-white">
                <InstagramIcon aria-hidden="true" className="h-8 w-8" />
            </span>
        ),
        content: (
            instagramChannels && instagramChannels.length > 0 &&
            <div className="grid gap-5 sm:grid-cols-2">
                {instagramChannels.map((channel) => (
                    <InstagramCard key={channel.href} channel={channel} />
                ))}
            </div>
        )
    },
];

function renderPlatformSection({ data }: { data: PlatformData }) {
    if (data.content)
        return (
            <section key={data.id} aria-labelledby={`${data.id}-heading`} className="scroll-mt-24">
                <Separator/>
                <div className="mb-6 mt-8 flex items-start gap-4">
                    {data.icon}
                    <div>
                        <h2 id={`${data.id}-heading`} className="text-2xl font-bold text-slate-900 dark:text-white">
                            {data.title}
                        </h2>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">{data.description}</p>
                    </div>
                </div>
                {data.content}
            </section>
        )
}

export default function CanaisPage() {
    return (
        <main className="flex flex-1 flex-col items-center px-5 py-8 text-foreground sm:px-6 sm:py-12">
            <section className="w-full max-w-5xl">
                <Link
                    href="/"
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
                            Conecte-se com a comunidade, tire dúvidas e acompanhe novidades da Fatec Campinas.
                        </p>
                        <nav aria-label="Navegação pelos canais" className="mt-7 flex flex-wrap gap-3">
                            <a href="#whatsapp" className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 transition hover:-translate-y-0.5 hover:border-green-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:border-green-900 dark:bg-slate-900 dark:text-green-300">
                                <WhatsAppIcon aria-hidden="true" className="h-4 w-4" />
                                WhatsApp
                            </a>
                            <a href="#instagram" className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-semibold text-pink-700 transition hover:-translate-y-0.5 hover:border-pink-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-pink-500 dark:border-pink-900 dark:bg-slate-900 dark:text-pink-300">
                                <InstagramIcon aria-hidden="true" className="h-4 w-4" />
                                Instagram
                            </a>
                        </nav>
                    </div>
                </div>

                <div className="mt-12 space-y-14">
                    {platformSections.map((section) => (
                        renderPlatformSection({ data: section })
                    ))}
                </div>
            </section>
        </main>
    );
}
