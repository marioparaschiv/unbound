import { useSetting } from '@unbound-app/settings';
import { messages } from '@unbound-app/i18n';
import { ui } from '@unbound-app/api';

import type { Casing, ChannelTransforms, CleanMode, HyphenMode } from '~/lib/transform';

type TransformPageProps = {
	value: ChannelTransforms;
	onChange: (changes: Partial<ChannelTransforms>) => void;
};

/**
 * @description The settings of one kind of channel, global or of a server.
 * @param props The transforms and the change handler.
 * @returns The page.
 */
export function TransformPage({ value, onChange }: TransformPageProps) {
	const globalCharacters = useSetting('keptCharacters');

	return (
		<ui.Page>
			<ui.RadioRow
				title={messages.CLEAN}
				value={value.clean}
				options={[
					{
						value: 'simple',
						label: messages.CLEAN_SIMPLE,
						subLabel: messages.CLEAN_SIMPLE_SUBTITLE,
					},
					{
						value: 'advanced',
						label: messages.CLEAN_ADVANCED,
						subLabel: messages.CLEAN_ADVANCED_SUBTITLE,
					},
					{
						value: 'off',
						label: messages.CLEAN_OFF,
						subLabel: messages.CLEAN_OFF_SUBTITLE,
					},
				]}
				onChange={(clean) => onChange({ clean: clean as CleanMode })}
			/>
			<ui.Section>
				<ui.InputRow
					label={messages.KEPT_CHARACTERS_OVERRIDE}
					subLabel={messages.KEPT_CHARACTERS_OVERRIDE_SUBTITLE}
					value={value.keptCharacters}
					placeholder={globalCharacters}
					disabled={value.clean !== 'advanced'}
					onChange={(keptCharacters) => onChange({ keptCharacters })}
				/>
			</ui.Section>
			<ui.RadioRow
				title={messages.HYPHENS}
				value={value.hyphens}
				options={[
					{
						value: 'global',
						label: messages.HYPHENS_GLOBAL,
						subLabel: messages.HYPHENS_GLOBAL_SUBTITLE,
					},
					{ value: 'spaces', label: messages.HYPHENS_SPACES },
					{ value: 'dashes', label: messages.HYPHENS_DASHES },
				]}
				onChange={(hyphens) => onChange({ hyphens: hyphens as HyphenMode })}
			/>
			<ui.RadioRow
				title={messages.CASING}
				value={value.casing}
				options={[
					{ value: 'none', label: messages.CASING_NONE },
					{
						value: 'title',
						label: messages.CASING_TITLE,
						subLabel: messages.CASING_TITLE_SUBTITLE,
					},
					{
						value: 'capitalize',
						label: messages.CASING_CAPITALIZE,
						subLabel: messages.CASING_CAPITALIZE_SUBTITLE,
					},
				]}
				onChange={(casing) => onChange({ casing: casing as Casing })}
			/>
		</ui.Page>
	);
}

export default TransformPage;
