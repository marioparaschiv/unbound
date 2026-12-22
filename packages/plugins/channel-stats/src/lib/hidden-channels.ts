// Discord documents the flag and parent_id for Gateway obfuscated channels.
const CHANNEL_OBFUSCATED = 1 << 17;
const GUILD_CATEGORY = 4;

export type GuildChannel = {
	id: string;
	type: number;
	name?: string;
	flags?: number;
	parent_id?: string | null;
	position?: number;
};

type CategoryCount = {
	name: string;
	count: number;
};

function isObfuscated(channel: GuildChannel) {
	return ((channel.flags ?? 0) & CHANNEL_OBFUSCATED) !== 0;
}

/**
 * @description Counts obfuscated channel records in visible categories and at the server root.
 */
export function hiddenChannelCounts(channels: readonly GuildChannel[]) {
	const counts = new Map<string, number>();
	let uncategorized = 0;

	for (const channel of channels) {
		if (channel.type === GUILD_CATEGORY || !isObfuscated(channel)) continue;

		if (channel.parent_id) {
			counts.set(channel.parent_id, (counts.get(channel.parent_id) ?? 0) + 1);
		} else {
			uncategorized += 1;
		}
	}

	const categories = channels
		.filter((channel) => channel.type === GUILD_CATEGORY && !isObfuscated(channel))
		.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
	const sections: CategoryCount[] = [];

	for (const { id, name } of categories) {
		const count = counts.get(id);

		if (name && count) sections.push({ name, count });
	}

	return { sections, uncategorized };
}
