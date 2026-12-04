import { describe, expect, test } from 'bun:test';

import { advancedCleanChannelName } from '~/lib/advanced-clean';

// The characters to keep of the default settings.
const KEPT = '│, ┃, ・, ︙';

describe('advanced clean channel names', () => {
	test.each([
		['𝑳𝒊𝒌𝒆-𝑻𝒉𝒊𝒔', 'Like-This'],
		['𝕘𝕖𝕟𝕖𝕣𝕒𝕝', 'general'],
		['ⓖⓔⓝⓔⓡⓐⓛ', 'general'],
		['ɢᴇɴᴇʀᴀʟ', 'general'],
		['꒰general꒱', 'general'],
		['été-€', 'été-€'],
		['👩‍💻 dev', '👩‍💻 dev'],
	])('turns the decorative letters of %s into plain ones', (name, expected) => {
		expect(advancedCleanChannelName(name, KEPT)).toBe(expected);
	});

	test.each(['💬|general', '💬│general', '💬┃general', '💬・general', '💬︙general'])(
		'keeps the separator of %s',
		(name) => {
			expect(advancedCleanChannelName(name, KEPT)).toBe(name);
		},
	);

	test.each(['💬│general', '💬┃general', '💬・general', '💬︙general'])(
		'removes the separator of %s once it is no longer kept',
		(name) => {
			expect(advancedCleanChannelName(name, '')).toBe('💬general');
		},
	);

	test.each([
		['『, 』, 𝕏', '『𝕏』-𝗮', '『𝕏』-a'],
		['꒰꒱', '꒰𝗮꒱', '꒰a꒱'],
		[' ж ,,', 'ж-д', 'ж-'],
		['é', 'é-𝗮', 'é-a'],
		['・', '💬･general', '💬・general'],
	])('keeps the characters of "%s" in %s', (keptCharacters, name, expected) => {
		expect(advancedCleanChannelName(name, keptCharacters)).toBe(expected);
	});

	test('keeps names cleaning would empty', () => {
		expect(advancedCleanChannelName('꒰꒱', KEPT)).toBe('꒰꒱');
	});
});
