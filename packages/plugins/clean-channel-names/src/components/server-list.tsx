import EntityPickerSheet from '@unbound-plugins/shared/entities/entity-picker-sheet';
import { openPage } from '@unbound-plugins/shared/navigation/open-page';
import { openSheet } from '@unbound-plugins/shared/action-sheets/open-sheet';
import EntityRow from '@unbound-plugins/shared/entities/entity-row';
import useEntity from '@unbound-plugins/shared/entities/use-entity';
import { Discord } from '@unbound-app/api/metro/components';
import { assets, storage } from '@unbound-app/api';
import { messages } from '@unbound-app/i18n';

import { addServer, readOverrides } from '~/lib/overrides';

import { ServerPage } from './server-page';

const SHEET_KEY = 'clean-channel-names-server-picker';

function ServerRow({ guildId, enabled }: { guildId: string; enabled: boolean }) {
	const navigation = Discord.useNavigation();
	const guild = useEntity('guild', guildId);
	const status = enabled ? messages.SERVER_CUSTOM : messages.SERVER_DISABLED;
	// A server the user left keeps its row, so it can be removed.
	const name = guild?.name ?? guildId;

	return (
		<EntityRow
			entity={guild && { ...guild, detail: status }}
			id={guildId}
			unknownLabel={status}
			onPress={() => openPage(navigation, name, () => <ServerPage guildId={guildId} />)}
		/>
	);
}

/**
 * @description The added servers, each opening its override, and a row to add one.
 * @returns The group.
 */
export function ServerList() {
	const overrides = readOverrides(storage.useBucket(addon.id));

	function openPicker() {
		openSheet(SHEET_KEY, EntityPickerSheet, {
			kind: 'guild',
			labels: {
				title: messages.ADD_SERVER,
				search: messages.SEARCH_SERVERS,
				noResults: messages.NO_SERVERS,
				unknown: messages.UNKNOWN_SERVER,
			},
			exclude: Object.keys(overrides),
			onPick: addServer,
		});
	}

	return (
		<Discord.TableRowGroup
			title={messages.SERVERS}
			description={messages.SERVERS_SUBTITLE}
			hasIcons
		>
			{Object.entries(overrides).map(([guildId, { enabled }]) => (
				<ServerRow key={guildId} guildId={guildId} enabled={enabled} />
			))}
			<Discord.TableRow
				label={messages.ADD_SERVER}
				icon={<Discord.TableRow.Icon source={assets.getIdByName('PlusSmallIcon')} />}
				onPress={openPicker}
			/>
		</Discord.TableRowGroup>
	);
}

export default ServerList;
