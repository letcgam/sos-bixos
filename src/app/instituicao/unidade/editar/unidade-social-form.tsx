'use client';

import { useActionState, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { updateUnidadeSocialChannelsAction } from '@/app/actions/unidade';
import { Button } from '@/app/components/button';
import { Input } from '@/app/components/input';
import {
    isSocialPlatform,
    SOCIAL_PLATFORM_LABELS,
    SOCIAL_PLATFORMS,
    type SocialPlatform,
    type UnidadeSocialChannel,
    type WhatsAppChannelType,
} from '@/lib/unidade-social';

type ChannelFormValue = Omit<UnidadeSocialChannel, 'id'> & { key: string };

const EMPTY_CHANNEL: ChannelFormValue = {
    key: '',
    platform: 'whatsapp',
    name: '',
    description: '',
    url: '',
    username: '',
    type: null,
};

const WHATSAPP_CHANNEL_TYPES: { value: WhatsAppChannelType | ''; label: string }[] = [
    { value: '', label: 'Não especificado' },
    { value: 'group', label: 'Grupo/comunidade' },
    { value: 'entity', label: 'Perfil da instituição' },
    { value: 'user', label: 'Contato' },
];

export function UnidadeSocialForm({
    channels: initialChannels,
}: Readonly<{ channels: UnidadeSocialChannel[] }>) {
    const [state, formAction, isPending] = useActionState(
        updateUnidadeSocialChannelsAction,
        null,
    );
    const [channels, setChannels] = useState<ChannelFormValue[]>(
        initialChannels.map((channel, index) => ({
            key: channel.id ? `channel-${channel.id}` : `channel-${index}`,
            platform: channel.platform,
            name: channel.name,
            description: channel.description,
            url: channel.url,
            username: channel.username,
            type: channel.type,
        })),
    );

    function updateChannel(index: number, patch: Partial<ChannelFormValue>) {
        setChannels((current) => current.map((channel, channelIndex) => (
            channelIndex === index ? { ...channel, ...patch } : channel
        )));
    }

    return (
        <section className="mt-8 border-t border-slate-200 pt-7 dark:border-slate-800">
            <div className="mb-5">
                <h2 className="text-xl font-semibold">Redes sociais e canais</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Cadastre os links públicos desta unidade. Você pode adicionar até 20 canais.
                </p>
            </div>

            <form action={formAction} className="space-y-5">
                {channels.map((channel, index) => (
                    <fieldset
                        key={channel.key}
                        className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"
                    >
                        <legend className="sr-only">Canal {index + 1}</legend>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor={`social-platform-${index}`} className="text-sm font-medium">
                                Plataforma
                            </label>
                            <select
                                id={`social-platform-${index}`}
                                name="platform"
                                value={channel.platform}
                                disabled={isPending}
                                onChange={(event) => {
                                    const platform = event.currentTarget.value;
                                    if (isSocialPlatform(platform)) {
                                        updateChannel(index, {
                                            platform,
                                            type: platform === 'whatsapp' ? channel.type : null,
                                            username: platform === 'instagram' ? channel.username : '',
                                        });
                                    }
                                }}
                                className="min-h-10 rounded-full border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-neutral-900 dark:text-slate-100"
                            >
                                {SOCIAL_PLATFORMS.map((platform: SocialPlatform) => (
                                    <option key={platform} value={platform}>
                                        {SOCIAL_PLATFORM_LABELS[platform]}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Input
                            label="Nome do canal"
                            name="name"
                            value={channel.name}
                            maxLength={200}
                            disabled={isPending}
                            onChange={(event) => updateChannel(index, { name: event.currentTarget.value })}
                        />
                        <Input
                            label="URL"
                            name="url"
                            type="url"
                            value={channel.url}
                            maxLength={2048}
                            placeholder="https://..."
                            disabled={isPending}
                            onChange={(event) => updateChannel(index, { url: event.currentTarget.value })}
                        />
                        <Input
                            label="Descrição (opcional)"
                            name="description"
                            value={channel.description}
                            maxLength={500}
                            disabled={isPending}
                            onChange={(event) => updateChannel(index, { description: event.currentTarget.value })}
                        />

                        {channel.platform === 'instagram' ? (
                            <Input
                                label="Usuário do Instagram para incorporação (opcional)"
                                name="username"
                                value={channel.username}
                                maxLength={100}
                                disabled={isPending}
                                onChange={(event) => updateChannel(index, { username: event.currentTarget.value })}
                            />
                        ) : (
                            <input type="hidden" name="username" value="" />
                        )}

                        {channel.platform === 'whatsapp' ? (
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor={`social-type-${index}`} className="text-sm font-medium">
                                    Tipo de canal
                                </label>
                                <select
                                    id={`social-type-${index}`}
                                    name="type"
                                    value={channel.type ?? ''}
                                    disabled={isPending}
                                    onChange={(event) => {
                                        const type = event.currentTarget.value;
                                        const selectedType = WHATSAPP_CHANNEL_TYPES.find(
                                            (option) => option.value === type,
                                        )?.value ?? '';
                                        updateChannel(index, {
                                            type: selectedType || null,
                                        });
                                    }}
                                    className="min-h-10 rounded-full border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-neutral-900 dark:text-slate-100"
                                >
                                    {WHATSAPP_CHANNEL_TYPES.map(({ value, label }) => (
                                        <option key={value || 'none'} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <input type="hidden" name="type" value="" />
                        )}

                        <div className="flex items-end sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setChannels((current) => current.filter((_, channelIndex) => (
                                    channelIndex !== index
                                )))}
                                disabled={isPending}
                                className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-950/50"
                            >
                                <Trash2 aria-hidden="true" className="h-4 w-4" />
                                Remover canal
                            </button>
                        </div>
                    </fieldset>
                ))}

                {state && 'error' in state && (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                    >
                        {state.error}
                    </p>
                )}
                {state && 'success' in state && (
                    <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">
                        Canais salvos.
                    </p>
                )}

                <div className="flex flex-wrap justify-between gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        icon={Plus}
                        onClick={() => setChannels((current) => (
                            current.length < 20
                                ? [...current, { ...EMPTY_CHANNEL, key: crypto.randomUUID() }]
                                : current
                        ))}
                        disabled={isPending || channels.length >= 20}
                    >
                        Adicionar canal
                    </Button>
                    <Button type="submit" icon={Save} disabled={isPending}>
                        {isPending ? 'Salvando...' : 'Salvar canais'}
                    </Button>
                </div>
            </form>
        </section>
    );
}
