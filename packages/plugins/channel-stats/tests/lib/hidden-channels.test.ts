import { describe, expect, test } from 'bun:test';

import { hiddenChannelCounts } from '~/lib/hidden-channels';

const OBFUSCATED = 1 << 17;

describe('hiddenChannelCounts', () => {
	test('counts only flagged placeholders and uses the order of visible categories', () => {
		expect(
			hiddenChannelCounts([
				{ id: 'later', type: 4, name: 'Later', position: 2 },
				{ id: 'first', type: 4, name: 'First', position: 1 },
				{ id: 'visible', type: 0, parent_id: 'first', name: 'Visible', flags: 1 },
				{ id: 'hidden-a', type: 0, parent_id: 'first', flags: OBFUSCATED | 1 },
				{ id: 'hidden-b', type: 2, parent_id: 'first', flags: OBFUSCATED },
				{ id: 'hidden-c', type: 0, parent_id: 'later', flags: OBFUSCATED },
				{ id: 'root', type: 0, parent_id: null, flags: OBFUSCATED },
				{ id: 'root-no-parent', type: 0, flags: OBFUSCATED },
			]),
		).toEqual({
			sections: [
				{ name: 'First', count: 2 },
				{ name: 'Later', count: 1 },
			],
			uncategorized: 2,
		});
	});

	test('does not list hidden categories or guess where unknown parents belong', () => {
		expect(
			hiddenChannelCounts([
				{ id: 'private', type: 4, name: 'Private category', flags: OBFUSCATED },
				{ id: 'hidden-a', type: 0, parent_id: 'private', flags: OBFUSCATED },
				{ id: 'hidden-b', type: 0, parent_id: 'missing', flags: OBFUSCATED },
			]),
		).toEqual({ sections: [], uncategorized: 0 });
	});
});
