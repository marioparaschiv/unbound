import type { RadioRowProps } from '@unbound-app/api/ui';
import { messages } from '@unbound-app/i18n';

/**
 * @description The cleanings a radio group offers, read at render so they follow the user's locale.
 * @returns The simple cleaning, the advanced one and none, in that order.
 */
export function cleanOptions(): RadioRowProps['options'] {
	return [
		{ value: 'simple', label: messages.CLEAN_SIMPLE, subLabel: messages.CLEAN_SIMPLE_SUBTITLE },
		{
			value: 'advanced',
			label: messages.CLEAN_ADVANCED,
			subLabel: messages.CLEAN_ADVANCED_SUBTITLE,
		},
		{ value: 'off', label: messages.CLEAN_OFF, subLabel: messages.CLEAN_OFF_SUBTITLE },
	];
}

export default cleanOptions;
