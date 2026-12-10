import { commands, flux } from '@unbound-app/api';
import type { FluxStore } from '@unbound-app/api/flux';
import { format, messages as strings } from '@unbound-app/i18n';

import { hiddenChannelCounts, type GuildChannel } from '~/lib/hidden-channels';
import { channelStats, type ChannelStats, type StatsMessage } from '~/lib/stats';

type StoredMessage = {
	author?: { id?: string; username?: string; globalName?: string | null };
	timestamp?: { valueOf(): number } | string | number;
};
type MessageStore = {
	getMessages(channelId: string): { toArray?: () => StoredMessage[] } | undefined;
};

type ChannelStore = FluxStore & {
	getMutableGuildChannelsForGuild?(guildId: string): Record<string, GuildChannel> | undefined;
};

function readMessage({ author, timestamp }: StoredMessage): StatsMessage | undefined {
	const at = timestamp === undefined ? NaN : new Date(timestamp.valueOf()).getTime();

	if (!author?.id || Number.isNaN(at)) return undefined;

	return {
		authorId: author.id,
		authorName: author.globalName || author.username || author.id,
		timestamp: at,
	};
}

function loadedMessages(channelId: string): StatsMessage[] {
	const store = flux.getStore('Message') as unknown as MessageStore;

	return (store.getMessages(channelId)?.toArray?.() ?? []).flatMap(
		(message) => readMessage(message) ?? [],
	);
}

function statsText(stats: ChannelStats): string {
	return [
		format('HEADER', { count: stats.count, since: new Date(stats.since).toLocaleDateString() }),
		strings.TOP_POSTERS,
		...stats.posters.map((poster, index) => format('POSTER', { rank: index + 1, ...poster })),
		format('BUSIEST_HOURS', {
			hours: stats.hours
				.map(({ hour, count }) =>
					format('HOUR', { hour: String(hour).padStart(2, '0'), count }),
				)
				.join(', '),
		}),
		format('PER_DAY', { count: stats.perDay }),
	].join('\n');
}

function hiddenChannelsText(guildId: string) {
	const store = flux.getStore('Channel', { lazy: false }) as ChannelStore | undefined;
	const channels = Object.values(store?.getMutableGuildChannelsForGuild?.(guildId) ?? {});
	const { sections, uncategorized } = hiddenChannelCounts(channels);
	const lines = sections.map(({ name, count }) =>
		format('HIDDEN_CHANNELS_SECTION', {
			// The reply renders Discord Markdown, so treat category names as plain text.
			name: name.replace(/[\\`*_~|<>]/g, '\\$&'),
			count,
		}),
	);

	if (uncategorized) {
		lines.unshift(
			format('HIDDEN_CHANNELS_SECTION', {
				name: strings.HIDDEN_CHANNELS_UNCATEGORIZED,
				count: uncategorized,
			}),
		);
	}

	return lines.length ? lines.join('\n') : strings.HIDDEN_CHANNELS_EMPTY;
}

/**
 * @description Adds private commands for loaded message stats and hidden channel counts.
 */
export function registerChannelStats(): void {
	commands.register({
		channelstats: {
			description: 'STATS_DESC',
			execute(_options, { channel }) {
				const stats = channelStats(loadedMessages(channel.id));

				return { content: stats ? statsText(stats) : strings.NO_MESSAGES, ephemeral: true };
			},
		},
		hiddenchannels: {
			description: 'HIDDEN_CHANNELS_DESC',
			execute(_options, { guild }) {
				return {
					content: guild
						? hiddenChannelsText(guild.id)
						: strings.HIDDEN_CHANNELS_NO_GUILD,
					ephemeral: true,
				};
			},
		},
	});
}

export default { registerChannelStats };
