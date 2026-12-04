import { defineSettings, setting } from '@unbound-app/settings/schema';

// One section per kind of channel, all with the same settings, which the panel in src/settings.tsx draws. Keep every
// section written out here: the build only reads the message keys inside `defineSettings(...)`, so a shared helper
// would make it report them as unused and stop checking that they exist.
export default defineSettings({
	spaces: setting.boolean({ default: true, title: 'SPACES', subtitle: 'SPACES_SUBTITLE' }),
	kept: setting.string({ default: '', hidden: true }),
	// The cleaning every section follows while it is set to follow it.
	clean: setting.choice({
		default: 'simple',
		title: 'CLEAN',
		displayAs: 'radio',
		options: {
			simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
			advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
			off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
		},
	}),
	// The list every section's advanced cleaning follows while its own is empty.
	// The letter case every section follows while it is set to follow it.
	casing: setting.choice({
		default: 'none',
		title: 'CASING',
		displayAs: 'radio',
		options: {
			none: 'CASING_NONE',
			title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
			capitalize: { title: 'CASING_CAPITALIZE', subtitle: 'CASING_CAPITALIZE_SUBTITLE' },
		},
	}),
	keptCharacters: setting.string({
		default: '│, ┃, ・, ︙',
		title: 'KEPT_CHARACTERS',
		subtitle: 'KEPT_CHARACTERS_SUBTITLE',
	}),
	guildText: setting.section(
		{ title: 'GUILD_TEXT', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	guildVoice: setting.section(
		{ title: 'GUILD_VOICE', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	guildForum: setting.section(
		{ title: 'GUILD_FORUM', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	mediaChannel: setting.section(
		{ title: 'MEDIA_CHANNEL', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	guildCategory: setting.section(
		{ title: 'GUILD_CATEGORY', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	announcementThread: setting.section(
		{ title: 'ANNOUNCEMENT_THREAD', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	publicThread: setting.section(
		{ title: 'PUBLIC_THREAD', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	privateThread: setting.section(
		{ title: 'PRIVATE_THREAD', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
	groupDm: setting.section(
		{ title: 'GROUP_DM', displayAs: 'collapsible' },
		{
			clean: setting.choice({
				default: 'global',
				title: 'CLEAN',
				displayAs: 'radio',
				options: {
					global: 'CLEAN_GLOBAL',
					simple: { title: 'CLEAN_SIMPLE', subtitle: 'CLEAN_SIMPLE_SUBTITLE' },
					advanced: { title: 'CLEAN_ADVANCED', subtitle: 'CLEAN_ADVANCED_SUBTITLE' },
					off: { title: 'CLEAN_OFF', subtitle: 'CLEAN_OFF_SUBTITLE' },
				},
			}),
			keptCharacters: setting.string({
				default: '',
				title: 'KEPT_CHARACTERS_OVERRIDE',
				subtitle: 'KEPT_CHARACTERS_OVERRIDE_SUBTITLE',
			}),
			// Drawn as a switch that overrides Dashes as spaces once changed.
			hyphens: setting.choice({
				default: 'global',
				hidden: true,
				options: { global: 'HYPHENS_FOLLOWS', spaces: 'SPACES', dashes: 'HYPHENS_DASHES' },
			}),
			casing: setting.choice({
				default: 'global',
				title: 'CASING',
				displayAs: 'radio',
				options: {
					global: 'CASING_GLOBAL',
					none: 'CASING_NONE',
					title: { title: 'CASING_TITLE', subtitle: 'CASING_TITLE_SUBTITLE' },
					capitalize: {
						title: 'CASING_CAPITALIZE',
						subtitle: 'CASING_CAPITALIZE_SUBTITLE',
					},
				},
			}),
		},
	),
});
