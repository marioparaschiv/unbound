import { useSetting } from '@unbound-app/settings';
import { messages } from '@unbound-app/i18n';
import { ui } from '@unbound-app/api';

import type { HyphenMode } from '~/lib/transform';

type HyphenRowsProps = {
	value: HyphenMode;
	onChange: (hyphens: HyphenMode) => void;
};

/**
 * @description The Dashes as spaces switch of one kind of channel. It shows the global setting until it is changed, which
 * overrides it here; a row then appears to follow the global setting again.
 * @param props The kind of channel's dash setting and the change handler.
 * @returns The group.
 */
export function HyphenRows({ value, onChange }: HyphenRowsProps) {
	const globalSpaces = useSetting('spaces');
	const follows = value === 'global';

	return (
		<ui.Section>
			<ui.SwitchRow
				label={messages.SPACES}
				subLabel={follows ? messages.HYPHENS_FOLLOWS : messages.HYPHENS_OVERRIDES}
				value={follows ? globalSpaces : value === 'spaces'}
				onValueChange={(spaces: boolean) => onChange(spaces ? 'spaces' : 'dashes')}
			/>
			{follows ? null : (
				<ui.ButtonRow label={messages.HYPHENS_RESET} onPress={() => onChange('global')} />
			)}
		</ui.Section>
	);
}

export default HyphenRows;
