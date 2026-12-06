'use client';

import { useState } from 'react';
import { SocialChannelCard } from './social-channel-card';
import {
    SOCIAL_PLATFORM_LABELS,
    SOCIAL_PLATFORMS,
    type SocialPlatform,
    type UnidadeSocialChannel,
} from '@/lib/unidade-social';
import { SOCIAL_PLATFORM_METADATA } from './social-platforms';

export function SocialChannelGrid({ channels }: { channels: UnidadeSocialChannel[] }) {
    const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([]);
    const selectedPlatformSet = new Set(selectedPlatforms);
    const availablePlatforms = SOCIAL_PLATFORMS.filter((platform) => (
        channels.some((channel) => channel.platform === platform)
    ));
    const visibleChannels = selectedPlatformSet.size === 0
        ? channels
        : channels.filter((channel) => selectedPlatformSet.has(channel.platform));

    function togglePlatform(platform: SocialPlatform) {
        setSelectedPlatforms((current) => (
            current.includes(platform)
                ? current.filter((selectedPlatform) => selectedPlatform !== platform)
                : [...current, platform]
        ));
    }

    return (
        <section className="mt-12" aria-labelledby="channels-heading">
            <h2 id="channels-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
                Canais da unidade
            </h2>
            <nav aria-label="Filtrar canais por plataforma" className="my-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    aria-pressed={selectedPlatformSet.size === 0}
                    onClick={() => setSelectedPlatforms([])}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        selectedPlatformSet.size === 0
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-neutral-900 dark:text-slate-300'
                    }`}
                >
                    Todas
                </button>
                {availablePlatforms.map((platform) => {
                    const Icon = SOCIAL_PLATFORM_METADATA[platform].Icon;
                    const isSelected = selectedPlatformSet.has(platform);

                    return (
                        <button
                            key={platform}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => togglePlatform(platform)}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                isSelected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-neutral-900 dark:text-slate-300'
                            }`}
                        >
                            <Icon aria-hidden="true" className="h-4 w-4" />
                            {SOCIAL_PLATFORM_LABELS[platform]}
                        </button>
                    );
                })}
            </nav>
            <div className="grid gap-5 md:grid-cols-2">
                {visibleChannels.map((channel) => (
                    <SocialChannelCard key={channel.id} channel={channel} />
                ))}
            </div>
        </section>
    );
}
