import { describe, expect, test } from 'bun:test';

import { cleanChannelName } from '~/lib/clean';

const spaces = { spaces: true };

describe('clean channel names', () => {
	test('turns dashes into spaces', () => {
		expect(cleanChannelName('general-chat', spaces)).toBe('general chat');
		expect(cleanChannelName('general-chat', { spaces: false })).toBe('general-chat');
	});

	test('drops emoji and decorative separators', () => {
		expect(cleanChannelName('📢・announcements', spaces)).toBe('announcements');
		expect(cleanChannelName('┃🎮┃gaming-talk', spaces)).toBe('gaming talk');
		expect(cleanChannelName('rules|info', spaces)).toBe('rules info');
	});

	test('turns decorative letters into plain ones', () => {
		expect(cleanChannelName('ɢᴇɴᴇʀᴀʟ', spaces)).toBe('general');
	});

	test('keeps names cleaning would empty', () => {
		expect(cleanChannelName('🎉', spaces)).toBe('🎉');
	});
});
