import { settings } from '@unbound-app/settings';
import { storage } from '@unbound-app/api';

import {
	CHANNEL_TYPE_KEYS,
	DEFAULT_TRANSFORMS,
	type ChannelTransforms,
	type HyphenMode,
	type NameTransforms,
	type SectionKey,
} from './transform';

/** The sections a server can override: group DMs belong to no server. */
export type ServerSectionKey = Exclude<SectionKey, 'groupDm'>;

export const SERVER_SECTION_KEYS: readonly ServerSectionKey[] = [
	'guildText',
	'guildVoice',
	'guildForum',
	'mediaChannel',
	'guildCategory',
	'announcementThread',
	'publicThread',
	'privateThread',
];

/** What a server the user added does instead of the settings of each kind of channel. */
export type ServerOverride = {
	/** `false` shows the server's channel names unchanged. */
	enabled: boolean;
	/** The server's own transforms, used while `enabled`; a missing section follows the global one. */
	transforms: Partial<Record<ServerSectionKey, ChannelTransforms>>;
};

/** The added servers, by id. */
export type ServerOverrides = Record<string, ServerOverride>;

// Saved in the plugin's Bucket beside the settings, whose schema cannot describe a map.
const KEY = 'servers';

// Voice and stage channel names already use spaces.
const VOICE_TYPES = new Set([2, 13]);

/**
 * @description Reads the added servers.
 * @param bucket The plugin's Bucket; a component passes the one `storage.useBucket` returned, to re-render with it.
 * @returns The servers' overrides, by server id.
 */
export function readOverrides(bucket = storage.getBucket(addon.id)): ServerOverrides {
	return bucket.get(KEY, {}) as ServerOverrides;
}

function write(overrides: ServerOverrides): void {
	storage.getBucket(addon.id).set(KEY, overrides);
}

function update(guildId: string, change: (override: ServerOverride) => ServerOverride): void {
	const overrides = readOverrides();
	const override = overrides[guildId];

	if (override) write({ ...overrides, [guildId]: change(override) });
}

function globalTransforms(key: SectionKey): ChannelTransforms {
	const { clean, keptCharacters, hyphens, casing } = settings[key];

	return { clean, keptCharacters, hyphens, casing };
}

/**
 * @description Adds a server, with a copy of the global settings as its own, so nothing changes until they are edited.
 * A server already added keeps its override.
 * @param guildId The server's id.
 */
export function addServer(guildId: string): void {
	const overrides = readOverrides();

	if (overrides[guildId]) return;

	const transforms = Object.fromEntries(
		SERVER_SECTION_KEYS.map((key) => [key, globalTransforms(key)]),
	);

	write({ ...overrides, [guildId]: { enabled: true, transforms } });
}

/**
 * @description Removes a server, which follows the global settings again.
 * @param guildId The server's id.
 */
export function removeServer(guildId: string): void {
	const { [guildId]: _removed, ...rest } = readOverrides();

	write(rest);
}

/**
 * @description Turns the cleaning of an added server on or off. Its own transforms are kept either way.
 * @param guildId The server's id.
 * @param enabled Whether to clean the server's channel names.
 */
export function setServerEnabled(guildId: string, enabled: boolean): void {
	update(guildId, (override) => ({ ...override, enabled }));
}

/**
 * @description Reads the transforms an added server applies to one kind of channel.
 * @param override The server's override.
 * @param key The kind of channel.
 * @returns The server's own transforms, or the global ones when it has none for this kind.
 */
export function serverTransforms(
	override: ServerOverride,
	key: ServerSectionKey,
): ChannelTransforms {
	const own = override.transforms[key];

	return own ? { ...DEFAULT_TRANSFORMS, ...own } : globalTransforms(key);
}

/**
 * @description Changes the transforms of one kind of channel in an added server.
 * @param guildId The server's id.
 * @param key The kind of channel.
 * @param changes The transforms to change.
 */
export function setServerTransforms(
	guildId: string,
	key: ServerSectionKey,
	changes: Partial<ChannelTransforms>,
): void {
	update(guildId, (override) => ({
		...override,
		transforms: {
			...override.transforms,
			[key]: { ...serverTransforms(override, key), ...changes },
		},
	}));
}

function resolveSpaces(hyphens: HyphenMode, type: number | undefined): boolean {
	if (VOICE_TYPES.has(type ?? -1) || hyphens === 'spaces') return true;
	if (hyphens === 'dashes') return false;

	return settings.spaces;
}

/**
 * @description Picks the transforms of a channel: its server's override when it has one, else the global settings.
 * @param type The channel's Discord type.
 * @param guildId The channel's server; none for a DM.
 * @returns The transforms, with the global cleaning, characters to keep, Dashes as spaces and letter case filled in where
 * the kind of channel follows them, or `undefined` when the server shows its names unchanged.
 */
export function resolveTransforms(
	type: number | undefined,
	guildId: string | null | undefined,
): NameTransforms | undefined {
	const override = guildId ? readOverrides()[guildId] : undefined;

	if (override && !override.enabled) return undefined;

	const key = CHANNEL_TYPE_KEYS[type as keyof typeof CHANNEL_TYPE_KEYS];

	let own = DEFAULT_TRANSFORMS;

	if (key) {
		own =
			override && key !== 'groupDm' ? serverTransforms(override, key) : globalTransforms(key);
	}

	return {
		clean: own.clean === 'global' ? settings.clean : own.clean,
		keptCharacters: own.keptCharacters.trim() || settings.keptCharacters,
		spaces: resolveSpaces(own.hyphens, type),
		casing: own.casing === 'global' ? settings.casing : own.casing,
	};
}
