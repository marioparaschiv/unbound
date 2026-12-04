import { parseIdList } from '@unbound-plugins/shared/entities/id-list';

import { transformChannelName, type NameTransforms } from './transform';

const MAX_NAMES = 5000;

/** Cleans names and parses the kept list once per distinct input, since Discord reads channel names thousands of times. */
export type NameCache = {
	clean(name: string, transforms: NameTransforms): string;
	isKept(id: string, kept: string): boolean;
};

// Only the advanced cleaning reads the characters to keep. NUL never appears in a setting or a channel name.
function cacheKey(name: string, { clean, keptCharacters, spaces, casing }: NameTransforms): string {
	const characters = clean === 'advanced' ? keptCharacters : '';

	return [clean, spaces ? 1 : 0, casing, characters, name].join('\0');
}

/**
 * @description Creates a cache for cleaned channel names and the kept channel list.
 * @returns The cache.
 */
export function createNameCache(): NameCache {
	const names = new Map<string, string>();
	let keptSource: string | undefined;
	let keptIds = new Set<string>();

	return {
		clean(name, transforms) {
			const key = cacheKey(name, transforms);
			const cached = names.get(key);

			if (cached !== undefined) return cached;

			if (names.size >= MAX_NAMES) names.clear();

			const value = transformChannelName(name, transforms);

			names.set(key, value);

			return value;
		},
		isKept(id, kept) {
			if (kept !== keptSource) {
				keptSource = kept;
				keptIds = new Set(parseIdList(kept));
			}

			return keptIds.has(id);
		},
	};
}

export default createNameCache;
