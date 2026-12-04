import { advancedCleanChannelName } from './advanced-clean';
import { cleanChannelName } from './clean';

/** How fancy characters go: the simple cleaning, the advanced one, or none. */
export type CleanMode = 'simple' | 'advanced' | 'off';

/** The cleaning of one kind of channel: the global cleaning, or its own. */
export type CleanSetting = 'global' | CleanMode;

/** What dashes between words become: what Dashes as spaces says, or its override, spaces or dashes. */
export type HyphenMode = 'global' | 'spaces' | 'dashes';

/** How names are capitalized. */
export type Casing = 'none' | 'title' | 'capitalize';

/** The letter case of one kind of channel: the global letter case, or its own. */
export type CasingSetting = 'global' | Casing;

/** The settings of one kind of channel, global or of a server. */
export type ChannelTransforms = {
	clean: CleanSetting;
	/** The characters the advanced cleaning keeps; an empty list follows the global one. */
	keptCharacters: string;
	hyphens: HyphenMode;
	casing: CasingSetting;
};

/** The transforms applied to one name, with the global settings resolved. */
export type NameTransforms = {
	clean: CleanMode;
	/** The characters the advanced cleaning keeps, such as `│, ┃`. Commas and spaces only separate them. */
	keptCharacters: string;
	/** Whether dashes between words become spaces. */
	spaces: boolean;
	casing: Casing;
};

/** The settings of the channel types that have no section, such as announcement and stage channels. */
export const DEFAULT_TRANSFORMS: ChannelTransforms = {
	clean: 'global',
	keptCharacters: '',
	hyphens: 'global',
	casing: 'global',
};

/** The settings section of each Discord channel type that has one. */
export const CHANNEL_TYPE_KEYS = {
	0: 'guildText',
	2: 'guildVoice',
	3: 'groupDm',
	4: 'guildCategory',
	10: 'announcementThread',
	11: 'publicThread',
	12: 'privateThread',
	15: 'guildForum',
	16: 'mediaChannel',
} as const;

/** The name of a settings section. */
export type SectionKey = (typeof CHANNEL_TYPE_KEYS)[keyof typeof CHANNEL_TYPE_KEYS];

// Only the first letter of the name is uppercase.
function toTitleCase(value: string): string {
	return value.toLowerCase().replace(/\p{L}/u, (letter) => letter.toUpperCase());
}

// The first letter of the name, and each letter after a space or a hyphen, is uppercase.
function capitalize(value: string): string {
	return value
		.toLowerCase()
		.replace(
			/(^\P{L}*|[\s-])(\p{L})/gu,
			(_match, before: string, letter: string) => before + letter.toUpperCase(),
		);
}

function cleanFancy(name: string, { clean, keptCharacters, spaces }: NameTransforms): string {
	if (clean === 'simple') return cleanChannelName(name, { spaces });

	const next = clean === 'advanced' ? advancedCleanChannelName(name, keptCharacters) : name;

	return spaces ? next.replace(/-/g, ' ') : next;
}

/**
 * @description Transforms a channel name: cleans it, replaces its dashes, then capitalizes it. Runs of whitespace always
 * collapse to one space.
 * @param name The channel's name.
 * @param transforms The transforms of the channel.
 * @returns The new name, or the original when nothing would be left.
 */
export function transformChannelName(name: string, transforms: NameTransforms): string {
	let next = cleanFancy(name, transforms).replace(/\s+/g, ' ').trim();

	if (transforms.casing === 'title') next = toTitleCase(next);
	else if (transforms.casing === 'capitalize') next = capitalize(next);

	return next || name;
}
