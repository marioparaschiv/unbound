import { formatIdList, parseIdList } from '@unbound-plugins/shared/entities/id-list';
import EntityList from '@unbound-plugins/shared/entities/entity-list';
import { settings, useSetting } from '@unbound-app/settings';
import { messages } from '@unbound-app/i18n';
import { ui } from '@unbound-app/api';

import { CHANNEL_TYPE_KEYS, type Casing, type CleanMode, type SectionKey } from '~/lib/transform';
import { TransformPage } from '~/components/transform-page';
import { casingOptions } from '~/components/casing-options';
import { cleanOptions } from '~/components/clean-options';
import { SectionRows } from '~/components/section-rows';
import { ServerList } from '~/components/server-list';

function GlobalTransformPage({ section }: { section: SectionKey }) {
	const value = useSetting(section);

	return (
		<TransformPage
			section={section}
			value={value}
			onChange={(changes) => Object.assign(settings[section], changes)}
		/>
	);
}

function SettingsPanel() {
	const spaces = useSetting('spaces');
	const kept = useSetting('kept');
	const keptCharacters = useSetting('keptCharacters');
	const clean = useSetting('clean');
	const casing = useSetting('casing');

	return (
		<ui.Page>
			<ui.RadioRow
				title={messages.CLEAN}
				description={messages.GLOBAL_DESCRIPTION}
				value={clean}
				options={cleanOptions()}
				onChange={(next) => {
					settings.clean = next as CleanMode;
				}}
			/>
			<ui.Section>
				<ui.SwitchRow
					label={messages.SPACES}
					subLabel={messages.SPACES_SUBTITLE}
					value={spaces}
					onValueChange={(next: boolean) => {
						settings.spaces = next;
					}}
				/>
				<ui.InputRow
					label={messages.KEPT_CHARACTERS}
					subLabel={messages.KEPT_CHARACTERS_SUBTITLE}
					value={keptCharacters}
					onChange={(next) => {
						settings.keptCharacters = next;
					}}
				/>
			</ui.Section>
			<ui.RadioRow
				title={messages.CASING}
				description={messages.GLOBAL_DESCRIPTION}
				value={casing}
				options={casingOptions()}
				onChange={(next) => {
					settings.casing = next as Casing;
				}}
			/>
			<SectionRows
				title={messages.CHANNEL_KINDS}
				keys={Object.values(CHANNEL_TYPE_KEYS)}
				renderPage={(section) => <GlobalTransformPage section={section} />}
			/>
			<EntityList
				kind='channel'
				title={messages.KEPT}
				description={messages.KEPT_SUBTITLE}
				value={parseIdList(kept)}
				labels={{
					add: messages.ADD_CHANNEL,
					title: messages.ADD_CHANNEL,
					search: messages.SEARCH_CHANNELS,
					noResults: messages.NO_CHANNELS,
					unknown: messages.UNKNOWN_CHANNEL,
					remove: messages.REMOVE_CHANNEL,
				}}
				onChange={(ids) => {
					settings.kept = formatIdList(ids);
				}}
			/>
			<ServerList />
		</ui.Page>
	);
}

export default SettingsPanel;
