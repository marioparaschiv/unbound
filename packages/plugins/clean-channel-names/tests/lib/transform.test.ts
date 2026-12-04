import { describe, expect, test } from 'bun:test';

import { transformChannelName, type NameTransforms } from '~/lib/transform';

const simple: NameTransforms = {
	clean: 'simple',
	keptCharacters: '│, ┃, ・, ︙',
	spaces: true,
	casing: 'none',
};
const advanced: NameTransforms = { ...simple, clean: 'advanced' };
const off: NameTransforms = { ...simple, clean: 'off', spaces: false };

describe('transform channel names', () => {
	test('cleans with the chosen cleaning', () => {
		expect(transformChannelName('💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ', simple)).toBe('general chat');
		expect(transformChannelName('💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ', advanced)).toBe('💬┃general chat');
		expect(transformChannelName('💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ', off)).toBe('💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ');
	});

	test('keeps dashes when asked', () => {
		expect(transformChannelName('📢・news-and-info', { ...simple, spaces: false })).toBe(
			'news-and-info',
		);
		expect(transformChannelName('📢・news-and-info', { ...advanced, spaces: false })).toBe(
			'📢・news-and-info',
		);
	});

	test('replaces dashes with spaces without cleaning', () => {
		expect(transformChannelName('-a--b-', { ...off, spaces: true })).toBe('a b');
	});

	test('collapses and trims whitespace', () => {
		expect(transformChannelName('  a 　  b ', off)).toBe('a b');
	});

	test('uppercases only the first letter in title case', () => {
		expect(transformChannelName('💬 hELLO World', { ...off, casing: 'title' })).toBe(
			'💬 Hello world',
		);
	});

	test('uppercases each word, after spaces and hyphens', () => {
		expect(transformChannelName('💬hELLO wORLD-éTÉ 2b', { ...off, casing: 'capitalize' })).toBe(
			'💬Hello World-Été 2b',
		);
	});

	test('capitalizes after cleaning', () => {
		expect(transformChannelName('┃🎮┃gaming-talk', { ...simple, casing: 'capitalize' })).toBe(
			'Gaming Talk',
		);
	});
});
