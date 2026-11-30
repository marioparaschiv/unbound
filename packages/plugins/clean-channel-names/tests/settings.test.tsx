import { flux, render, startPlugin, stopPlugin } from '@unbound-app/api/testing';
import { describe, expect, test } from 'bun:test';

import { addServer } from '~/lib/overrides';

describe('settings panel', () => {
	test('lists the kept channels and the added servers', async () => {
		const guilds = { '100': { id: '100', name: 'Zebra', icon: null } };

		flux.seed({
			Channel: { getChannel: () => undefined },
			GuildChannel: {},
			Guild: { getGuilds: () => guilds, getGuild: (id: string) => guilds[id as '100'] },
		});
		await startPlugin();
		addServer('100');

		const { Discord } = await import('@unbound-app/api/metro/components');
		Object.assign(Discord, { useNavigation: () => ({ push: () => {} }) });

		const { SettingsPanel } = await import('~/index');
		const panel = render(<SettingsPanel />);

		expect(panel.text()).toContain('Add channel');
		expect(panel.text()).toContain('Zebra');
		expect(panel.text()).toContain('Custom settings');
		expect(panel.text()).toContain('Add server');
		await stopPlugin();
	});
});
