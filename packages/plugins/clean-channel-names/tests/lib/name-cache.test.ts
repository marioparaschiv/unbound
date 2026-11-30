import { describe, expect, test } from 'bun:test';

import type { NameTransforms } from '~/lib/transform';

import { createNameCache } from '~/lib/name-cache';

const simple: NameTransforms = {
	clean: 'simple',
	keptCharacters: '',
	spaces: false,
	casing: 'none',
};

describe('name cache', () => {
	test('cleans like transformChannelName and returns the same value again', () => {
		const cache = createNameCache();

		expect(cache.clean('📢・ɴᴇᴡꜱ-ᴀɴᴅ-ɪɴꜰᴏ', simple)).toBe('news-and-info');
		expect(cache.clean('📢・ɴᴇᴡꜱ-ᴀɴᴅ-ɪɴꜰᴏ', { ...simple, spaces: true })).toBe('news and info');
		expect(cache.clean('📢・ɴᴇᴡꜱ-ᴀɴᴅ-ɪɴꜰᴏ', simple)).toBe('news-and-info');
	});

	test('cleans again when the characters to keep change', () => {
		const cache = createNameCache();
		const advanced: NameTransforms = { ...simple, clean: 'advanced' };

		expect(cache.clean('💬┃news', { ...advanced, keptCharacters: '┃' })).toBe('💬┃news');
		expect(cache.clean('💬┃news', advanced)).toBe('💬news');
	});

	test('rereads the kept list when it changes', () => {
		const cache = createNameCache();

		expect(cache.isKept('1', '1, 2')).toBe(true);
		expect(cache.isKept('3', '1, 2')).toBe(false);
		expect(cache.isKept('3', '3')).toBe(true);
		expect(cache.isKept('1', '3')).toBe(false);
	});
});
