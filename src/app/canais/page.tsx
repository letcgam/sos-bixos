import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, MessageCircle } from 'lucide-react';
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

type WhatsAppChannel = {
    name: string;
    description: string;
    href: string;
};

type InstagramChannel = {
    name: string;
    description: string;
    href: string;
    username: string;
};

const whatsappChannels: WhatsAppChannel[] = [];

const instagramChannels: InstagramChannel[] = [];

function WhatsAppCard({ channel }: { channel: WhatsAppChannel }) {
    const { name, description, href } = channel;
    return (
        <article
            className="group relative flex min-h-64 flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
            <span aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-300/30" />
            <span aria-hidden="true" className="absolute -bottom-16 -left-12 h-44 w-44 rounded-full border border-white/20" />
            <div className="relative flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                    <MessageCircle aria-hidden="true" className="h-6 w-6" />
                </span>
                <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.16em]">
                    WHATSAPP
                </span>
            </div>
            <div className="relative mt-auto pt-8">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                    {description}
                </p>
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    Entrar na comunidade
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
            </div>
        </article>
    );
}

function InstagramCard({ channel }: { channel: InstagramChannel }) {
    const { name, description, href, username } = channel;
    return (
        <article className="group flex flex-col overflow-hidden rounded-xl bg-neutral-100 text-slate-900 shadow-sm transition duration-300 hover:shadow-md dark:bg-neutral-800 dark:text-white">
            <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-amber-400 via-pink-500 to-purple-700" />
            <div className="flex items-center gap-2 px-4 pt-4">
                <InstagramIcon aria-hidden="true" className="h-6 w-6 min-w-6" />
                <h3 className="text-lg font-semibold">{name}</h3>
            </div>
            <p className="text-sm/5 mx-4 my-2 text-slate-600 dark:text-slate-300">
                {description}
            </p>
            <Button size="sm" variant="ghost" className="mx-4 mt-3" icon={ArrowUpRight} iconPosition="right" href={href} target="_blank" rel="noopener noreferrer">
                Acessar perfil
            </Button>
            <div className="relative mx-4 my-5 overflow-hidden rounded-2xl">
                <iframe
                    src={`https://www.instagram.com/${username}/embed`}
                    title={`Perfil do Instagram ${name}`}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="encrypted-media; picture-in-picture; web-share"
                    className="h-[400px] w-full rounded-xl border-0 bg-white"
                />
            </div>
        </article>
    );
}

export default function CanaisPage() {
    return (
        <main className="flex flex-1 flex-col items-center bg-background px-6 py-12 text-foreground">
            <section className="w-full max-w-5xl">
                <Link
                    href="/"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
                >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Voltar ao início
                </Link>

                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">
                    Faça parte
                </p>
                <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Encontre a gente por aí</h1>
                <p className="mt-3 max-w-2xl text-slate-700 dark:text-slate-300">
                    Encontre a comunidade e acompanhe nossos perfis nas redes sociais.
                </p>

                <div className="mt-10 space-y-10">
                    <section aria-labelledby="whatsapp-heading">
                        <div className="mb-5">
                            <h2 id="whatsapp-heading" className="text-2xl font-semibold">Comunidade do WhatsApp</h2>
                            <p className="mt-1 text-slate-600 dark:text-slate-400">
                                Converse e fique por dentro das novidades da comunidade.
                            </p>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {whatsappChannels.map((channel) => (
                                <WhatsAppCard key={channel.href} channel={channel} />
                            ))}
                        </div>
                    </section>

                    <section aria-labelledby="instagram-heading">
                        <div className="mb-5">
                            <h2 id="instagram-heading" className="text-2xl font-semibold flex gap-3">
                                <span className="flex h-10 w-10 min-w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-700 text-white">
                                    <InstagramIcon aria-hidden="true" className="h-8 w-8" />
                                </span>
                                Instagram
                                </h2>
                            <p className="mt-1 text-slate-600 dark:text-slate-400">
                                Acompanhe os perfis da comunidade e da instituição.
                            </p>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {instagramChannels.map((channel) => (
                                <InstagramCard key={channel.href} channel={channel} />
                            ))}
                        </div>
                    </section>
                </div>
            </section>
        </main>
    );
}
