import { Separator } from '../../components/separator';
import {
    SOCIAL_PLATFORM_LABELS,
    SOCIAL_PLATFORMS,
    type SocialPlatform,
    type UnidadeSocialChannel,
} from '@/lib/unidade-social';
import { SocialChannelCard } from './social-channel-card';
import { SOCIAL_PLATFORM_METADATA } from './social-platforms';

export type SocialChannelSection = {
    id: SocialPlatform;
    channels: UnidadeSocialChannel[];
};

export function groupChannelsByPlatform(channels: UnidadeSocialChannel[]): SocialChannelSection[] {
    const groupedChannels = new Map<SocialPlatform, UnidadeSocialChannel[]>();

    for (const channel of channels) {
        const platformChannels = groupedChannels.get(channel.platform) ?? [];
        platformChannels.push(channel);
        groupedChannels.set(channel.platform, platformChannels);
    }

    return SOCIAL_PLATFORMS.flatMap((platform) => {
        const platformChannels = groupedChannels.get(platform);
        return platformChannels ? [{ id: platform, channels: platformChannels }] : [];
    });
}

export function SocialChannelNavigation({ sections }: { sections: SocialChannelSection[] }) {
    return (
        <nav aria-label="Navegação pelos canais" className="mt-7 flex flex-wrap gap-3">
            {sections.map((section) => {
                const Icon = SOCIAL_PLATFORM_METADATA[section.id].Icon;
                return (
                    <a
                        key={section.id}
                        href={`#${section.id}`}
                        className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-300"
                    >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                        {SOCIAL_PLATFORM_LABELS[section.id]}
                    </a>
                );
            })}
        </nav>
    );
}

export function SocialChannelSections({ sections }: { sections: SocialChannelSection[] }) {
    return (
        <div className="mt-12 space-y-14">
            {sections.map((section) => {
                const metadata = SOCIAL_PLATFORM_METADATA[section.id];
                const Icon = metadata.Icon;

                return (
                    <section
                        key={section.id}
                        id={section.id}
                        aria-labelledby={`${section.id}-heading`}
                        className="scroll-mt-24"
                    >
                        <Separator />
                        <div className="mb-6 mt-8 flex items-start gap-4">
                            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${metadata.iconStyle}`}>
                                <Icon aria-hidden="true" className="h-8 w-8" />
                            </span>
                            <div>
                                <h2 id={`${section.id}-heading`} className="text-2xl font-bold text-slate-900 dark:text-white">
                                    {metadata.title}
                                </h2>
                                <p className="mt-1 text-slate-600 dark:text-slate-400">{metadata.description}</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            {section.channels.map((channel) => (
                                <SocialChannelCard key={channel.id} channel={channel} />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
