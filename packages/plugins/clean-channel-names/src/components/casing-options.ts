import type { RadioRowProps } from '@unbound-app/api/ui';
import { messages } from '@unbound-app/i18n';

/**
 * @description The letter cases a radio group offers, read at render so they follow the user's locale.
 * @returns Unchanged, title case and each word capitalized, in that order.
 */
export function casingOptions(): RadioRowProps['options'] {
	return [
		{ value: 'none', label: messages.CASING_NONE },
		{ value: 'title', label: messages.CASING_TITLE, subLabel: messages.CASING_TITLE_SUBTITLE },
		{
			value: 'capitalize',
			label: messages.CASING_CAPITALIZE,
			subLabel: messages.CASING_CAPITALIZE_SUBTITLE,
		},
	];
}

export default casingOptions;
