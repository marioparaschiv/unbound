import { useSetting } from '@unbound-app/settings';
import { messages } from '@unbound-app/i18n';
import { ui } from '@unbound-app/api';

import type { CasingSetting, ChannelTransforms, CleanSetting, SectionKey } from '~/lib/transform';

import { casingOptions } from './casing-options';
import { cleanOptions } from './clean-options';
import { HyphenRows } from './hyphen-rows';

type TransformPageProps = {
	section: SectionKey;
	value: ChannelTransforms;
	onChange: (changes: Partial<ChannelTransforms>) => void;
};

/**
 * @description The settings of one kind of channel, global or of a server.
 * @param props The kind of channel, its transforms and the change handler.
 * @returns The page.
 */
export function TransformPage({ section, value, onChange }: TransformPageProps) {
	const globalCharacters = useSetting('keptCharacters');
	const globalClean = useSetting('clean');
	const clean = value.clean === 'global' ? globalClean : value.clean;

	return (
		<ui.Page>
			<ui.RadioRow
				title={messages.CLEAN}
				value={value.clean}
				options={[{ value: 'global', label: messages.CLEAN_GLOBAL }, ...cleanOptions()]}
				onChange={(next) => onChange({ clean: next as CleanSetting })}
			/>
			<ui.Section>
				<ui.InputRow
					label={messages.KEPT_CHARACTERS_OVERRIDE}
					subLabel={messages.KEPT_CHARACTERS_OVERRIDE_SUBTITLE}
					value={value.keptCharacters}
					placeholder={globalCharacters}
					disabled={clean !== 'advanced'}
					onChange={(keptCharacters) => onChange({ keptCharacters })}
				/>
			</ui.Section>
			{/* Voice channel names always show spaces. */}
			{section === 'guildVoice' ? null : (
				<HyphenRows value={value.hyphens} onChange={(hyphens) => onChange({ hyphens })} />
			)}
			<ui.RadioRow
				title={messages.CASING}
				value={value.casing}
				options={[{ value: 'global', label: messages.CASING_GLOBAL }, ...casingOptions()]}
				onChange={(casing) => onChange({ casing: casing as CasingSetting })}
			/>
		</ui.Page>
	);
}

export default TransformPage;
