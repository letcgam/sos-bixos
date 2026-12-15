import { ArrowUpRight, UserRound, UserRoundGroup, University } from 'lucide-react';
import { Button } from '../../components/button';
import { SOCIAL_PLATFORM_LABELS, type UnidadeSocialChannel } from '@/lib/unidade-social';
import { SOCIAL_PLATFORM_METADATA } from './social-platforms';

function getWhatsAppTypeLabel(type: UnidadeSocialChannel['type']): string {
    if (type === 'group') return 'Grupo/comunidade';
    if (type === 'entity') return 'Perfil da instituição';
    if (type === 'user') return 'Contato';
    return 'WhatsApp';
}

function getChannelActionLabel(channel: UnidadeSocialChannel): string {
    if (channel.platform !== 'whatsapp') return 'Acessar perfil';
    return channel.type === 'group' ? 'Entrar no grupo' : 'Acessar canal';
}

export function SocialChannelCard({ channel }: { channel: UnidadeSocialChannel }) {
    const metadata = SOCIAL_PLATFORM_METADATA[channel.platform];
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
                {channel.unidade && (
                    <p className="mt-4 w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        Unidade {channel.unidade.nome}
                    </p>
                )}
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
                    {getChannelActionLabel(channel)}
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
