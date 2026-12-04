import { flux, startPlugin, stopPlugin } from '@unbound-app/api/testing';
import { settings } from '@unbound-app/settings';
import { beforeEach, describe, expect, test } from 'bun:test';

import { DEFAULT_TRANSFORMS } from '~/lib/transform';

type Channel = { id: string; type: number; name: string };

const FANCY = '💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ';

let text: Channel;
let voice: Channel;
let group: Channel;

beforeEach(() => {
	text = { id: '1', type: 0, name: FANCY };
	voice = { id: '2', type: 2, name: 'ｌｏｕｎｇｅ-room' };
	group = { id: '3', type: 3, name: '𝓯𝓻𝓲𝓮𝓷𝓭𝓼' };

	const channels: Record<string, Channel> = { '1': text, '2': voice };

	flux.seed({
		Channel: {
			getChannel: (id: string) => channels[id],
			getMutablePrivateChannels: () => ({ '3': group }),
		},
		GuildChannel: {
			getChannels: () => ({ VOCAL: [{ channel: voice }], count: 1 }),
		},
	});
});

// The stores the plugin patched, read the way Discord reads them.
async function read() {
	const { flux: api } = await import('@unbound-app/api');
	const channels = api.getStore('Channel') as unknown as {
		getChannel(id: string): Channel;
		getMutablePrivateChannels(): Record<string, Channel>;
	};
	const guildChannels = api.getStore('GuildChannel') as unknown as {
		getChannels(guildId: string): unknown;
	};

	return { channels, guildChannels };
}

describe('channel names', () => {
	test('cleans names with spaces by default', async () => {
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general chat');
		await stopPlugin();
	});

	test('keeps dashes in text channels only without Dashes as spaces', async () => {
		settings.spaces = false;
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general-chat');
		expect(channels.getChannel('2').name).toBe('lounge room');
		await stopPlugin();
	});

	test('cleans the channels of every patched getter', async () => {
		await startPlugin();
		const { channels, guildChannels } = await read();

		channels.getMutablePrivateChannels();
		guildChannels.getChannels('guild');

		expect(group.name).toBe('friends');
		expect(voice.name).toBe('lounge room');
		await stopPlugin();
	});

	test('shows the original names of the kept channels, live', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		settings.kept = '1';

		expect(text.name).toBe(FANCY);
		await stopPlugin();
	});

	test('applies the settings of the kind of channel, live', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		channels.getChannel('2');
		settings.guildText.clean = 'advanced';
		settings.guildText.casing = 'capitalize';
		settings.guildText.hyphens = 'dashes';

		expect(text.name).toBe('💬┃General-Chat');
		await stopPlugin();
	});

	test('overrides Dashes as spaces for one kind of channel', async () => {
		settings.spaces = false;
		settings.guildCategory.hyphens = 'spaces';
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		expect(text.name).toBe('general-chat');

		text.type = 4;
		settings.spaces = true;
		settings.guildCategory.hyphens = 'dashes';
		expect(text.name).toBe('general-chat');

		settings.guildCategory.hyphens = 'global';
		expect(text.name).toBe('general chat');
		await stopPlugin();
	});

	test('always shows spaces in voice channels', async () => {
		settings.spaces = false;
		settings.guildVoice.hyphens = 'dashes';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('2').name).toBe('lounge room');
		await stopPlugin();
	});

	test('applies the global cleaning to every kind of channel, live', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		channels.getChannel('2');
		settings.clean = 'advanced';

		expect(text.name).toBe('💬┃general chat');
		expect(voice.name).toBe('lounge room');
		await stopPlugin();
	});

	test('prefers the cleaning of the kind of channel to the global one', async () => {
		settings.clean = 'off';
		settings.guildText.clean = 'simple';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general chat');
		expect(channels.getChannel('2').name).toBe('ｌｏｕｎｇｅ room');
		await stopPlugin();
	});

	// 5 is an announcement channel, which has no settings.
	test('gives the global cleaning to the kinds of channel without settings', async () => {
		text.type = 5;
		settings.clean = 'advanced';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('💬┃general chat');
		await stopPlugin();
	});

	test('applies the global letter case to every kind of channel, live', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		channels.getChannel('2');
		settings.casing = 'title';

		expect(text.name).toBe('General chat');
		expect(voice.name).toBe('Lounge room');
		await stopPlugin();
	});

	test('prefers the letter case of the kind of channel to the global one', async () => {
		settings.casing = 'capitalize';
		settings.guildVoice.casing = 'none';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('General Chat');
		expect(channels.getChannel('2').name).toBe('lounge room');
		await stopPlugin();
	});

	// 13 is a stage channel, which has no settings.
	test('gives the global letter case to the kinds of channel without settings', async () => {
		text.type = 13;
		settings.casing = 'capitalize';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('General Chat');
		await stopPlugin();
	});

	test('leaves the characters as written when cleaning is off', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		settings.guildText.clean = 'off';
		settings.guildText.hyphens = 'dashes';

		expect(text.name).toBe(FANCY);
		await stopPlugin();
	});

	test('shows the original name while its settings are open', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		expect(text.name).toBe('general chat');

		await flux.dispatch({ type: 'CHANNEL_SETTINGS_INIT', channelId: '1' } as never);
		expect(text.name).toBe(FANCY);

		await flux.dispatch({ type: 'CHANNEL_SETTINGS_CLOSE' });
		expect(text.name).toBe('general chat');
		await stopPlugin();
	});

	test('cleans a name Discord writes to the record', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		text.name = '𝗻𝗲𝘄𝘀';

		expect(text.name).toBe('news');
		await stopPlugin();
	});

	test('patches the record a channel update names', async () => {
		await startPlugin();

		await flux.dispatch({ type: 'CHANNEL_UPDATES', channels: [{ id: '1' }] } as never);

		expect(text.name).toBe('general chat');
		await stopPlugin();
	});

	test('patches the record a channel creation names', async () => {
		await startPlugin();

		await flux.dispatch({ type: 'CHANNEL_CREATE', channel: { id: '2' } } as never);

		expect(voice.name).toBe('lounge room');
		await stopPlugin();
	});

	test.each(['getMutableGuildChannelsForGuild', 'getMutableBasicGuildChannelsForGuild'])(
		'cleans the channels %s returns',
		async (getter) => {
			flux.seed({ Channel: { [getter]: () => ({ '1': text }) } });
			await startPlugin();
			const { channels } = await read();

			(channels as unknown as Record<string, (guildId: string) => void>)[getter]?.('guild');

			expect(text.name).toBe('general chat');
			await stopPlugin();
		},
	);

	test('starts when Discord lacks the optional getters', async () => {
		flux.seed({
			Channel: { getMutablePrivateChannels: undefined },
			GuildChannel: { getChannels: undefined },
		});
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general chat');
		await stopPlugin();
	});

	test.each([
		[0, 'guildText'],
		[2, 'guildVoice'],
		[3, 'groupDm'],
		[4, 'guildCategory'],
		[10, 'announcementThread'],
		[11, 'publicThread'],
		[12, 'privateThread'],
		[15, 'guildForum'],
		[16, 'mediaChannel'],
	] as const)('gives a channel of type %i the %s settings', async (type, section) => {
		text.type = type;
		text.name = 'a-b';
		settings[section].casing = 'capitalize';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('A B');
		await stopPlugin();
	});

	// settings.ts spells out every section, so check none drifted from the others.
	test.each([
		'guildText',
		'guildVoice',
		'guildForum',
		'mediaChannel',
		'guildCategory',
		'announcementThread',
		'publicThread',
		'privateThread',
		'groupDm',
	] as const)('starts the %s settings with the default transforms', (section) => {
		expect({ ...settings[section] }).toEqual(DEFAULT_TRANSFORMS);
	});

	// 5 is an announcement channel and 13 a stage channel, which have no settings.
	test.each([5, 13])('only cleans the names of type %i', async (type) => {
		text.type = type;
		settings.guildText.casing = 'capitalize';
		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general chat');
		await stopPlugin();
	});

	test('applies a setting changed while the channel settings were open', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		await flux.dispatch({ type: 'CHANNEL_SETTINGS_INIT', channelId: '1' } as never);
		settings.spaces = false;
		expect(text.name).toBe(FANCY);

		await flux.dispatch({ type: 'CHANNEL_SETTINGS_CLOSE' });
		expect(text.name).toBe('general-chat');
		await stopPlugin();
	});

	test('keeps the other channels cleaned while one is edited', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		channels.getChannel('2');
		await flux.dispatch({ type: 'CHANNEL_SETTINGS_INIT', channelId: '1' } as never);

		expect(voice.name).toBe('lounge room');
		await stopPlugin();
	});

	test('cleans again after a restart, forgetting the channel being edited', async () => {
		await startPlugin();
		await flux.dispatch({ type: 'CHANNEL_SETTINGS_INIT', channelId: '1' } as never);
		await stopPlugin();

		await startPlugin();
		const { channels } = await read();

		expect(channels.getChannel('1').name).toBe('general chat');
		await stopPlugin();
	});

	test('gives back the latest name of a record on stop', async () => {
		await startPlugin();
		const { channels } = await read();

		channels.getChannel('1');
		channels.getChannel('1');
		text.name = '𝗻𝗲𝘄𝘀';
		await stopPlugin();

		expect(text.name).toBe('𝗻𝗲𝘄𝘀');
		expect(Object.getOwnPropertyDescriptor(text, 'name')?.value).toBe('𝗻𝗲𝘄𝘀');
	});
});
