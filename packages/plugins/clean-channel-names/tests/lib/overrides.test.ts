import { flux, startPlugin, stopPlugin } from '@unbound-app/api/testing';
import { settings } from '@unbound-app/settings';
import { beforeEach, describe, expect, test } from 'bun:test';

import {
	addServer,
	readOverrides,
	removeServer,
	setServerEnabled,
	setServerTransforms,
} from '~/lib/overrides';

type Channel = { id: string; type: number; guild_id: string | null; name: string };

const FANCY = '💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-chat';

let here: Channel;
let elsewhere: Channel;

beforeEach(() => {
	here = { id: '1', type: 0, guild_id: '100', name: FANCY };
	elsewhere = { id: '2', type: 0, guild_id: '200', name: FANCY };

	const channels: Record<string, Channel> = { '1': here, '2': elsewhere };

	flux.seed({
		Channel: { getChannel: (id: string) => channels[id] },
		GuildChannel: {},
	});
});

// Starts the plugin and has it patch both channels, as Discord reading them would.
async function start() {
	await startPlugin();

	const { flux: api } = await import('@unbound-app/api');
	const store = api.getStore('Channel');

	store.getChannel('1');
	store.getChannel('2');
}

describe('server overrides', () => {
	test('leaves the names of a disabled server unchanged, live', async () => {
		await start();
		expect(here.name).toBe('general chat');

		addServer('100');
		setServerEnabled('100', false);

		expect(here.name).toBe(FANCY);
		expect(elsewhere.name).toBe('general chat');
		await stopPlugin();
	});

	test('applies the settings of the server instead of the global ones', async () => {
		await start();
		addServer('100');
		setServerTransforms('100', 'guildText', { clean: 'advanced', hyphens: 'dashes' });
		settings.guildText.casing = 'capitalize';

		expect(here.name).toBe('💬┃general-chat');
		expect(elsewhere.name).toBe('General Chat');
		await stopPlugin();
	});

	test('starts a server from a copy of the global settings', async () => {
		await start();
		settings.guildText.clean = 'advanced';
		addServer('100');
		settings.guildText.clean = 'simple';

		expect(here.name).toBe('💬┃general chat');
		expect(elsewhere.name).toBe('general chat');
		await stopPlugin();
	});

	test('follows the global cleaning while the server follows it', async () => {
		await start();
		addServer('100');
		setServerTransforms('100', 'guildVoice', { clean: 'off' });
		settings.clean = 'advanced';

		expect(here.name).toBe('💬┃general chat');
		await stopPlugin();
	});

	test('follows the global letter case while the server follows it', async () => {
		await start();
		addServer('100');
		settings.casing = 'capitalize';

		expect(here.name).toBe('General Chat');
		await stopPlugin();
	});

	test('follows Dashes as spaces while the server follows it', async () => {
		await start();
		addServer('100');
		settings.spaces = false;

		expect(here.name).toBe('general-chat');
		await stopPlugin();
	});

	test('follows the global characters to keep until a kind of channel has its own', async () => {
		here.name = '꒰general꒱';
		elsewhere.name = '꒰general꒱';
		settings.guildText.clean = 'advanced';
		await start();
		addServer('100');

		settings.keptCharacters = '꒰';
		expect(here.name).toBe('꒰general');
		expect(elsewhere.name).toBe('꒰general');

		settings.guildText.keptCharacters = '꒱';
		expect(elsewhere.name).toBe('general꒱');
		expect(here.name).toBe('꒰general');

		setServerTransforms('100', 'guildText', { keptCharacters: '꒰, ꒱' });
		expect(here.name).toBe('꒰general꒱');

		settings.guildText.keptCharacters = '';
		expect(elsewhere.name).toBe('꒰general');
		await stopPlugin();
	});

	test('keeps the settings of a server added twice', async () => {
		await start();
		addServer('100');
		setServerEnabled('100', false);
		addServer('100');

		expect(readOverrides()['100']?.enabled).toBe(false);
		await stopPlugin();
	});

	test('follows the global settings once the server is removed', async () => {
		await start();
		addServer('100');
		setServerEnabled('100', false);
		removeServer('100');

		expect(here.name).toBe('general chat');
		expect(readOverrides()).toEqual({});
		await stopPlugin();
	});
});
