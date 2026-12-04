// NFKC already turns the mathematical, fullwidth and circled letters into plain ones; small capitals have no
// compatibility form, so they are mapped here.
const SMALL_CAPS: Record<string, string> = {
	ᴀ: 'a',
	ʙ: 'b',
	ᴄ: 'c',
	ᴅ: 'd',
	ᴇ: 'e',
	ғ: 'f',
	ꜰ: 'f',
	ɢ: 'g',
	ʜ: 'h',
	ɪ: 'i',
	ᴊ: 'j',
	ᴋ: 'k',
	ʟ: 'l',
	ᴍ: 'm',
	ɴ: 'n',
	ᴏ: 'o',
	ᴘ: 'p',
	ǫ: 'q',
	ʀ: 'r',
	ꜱ: 's',
	ᴛ: 't',
	ᴜ: 'u',
	ᴠ: 'v',
	ᴡ: 'w',
	ʏ: 'y',
	ᴢ: 'z',
};

// Code point ranges kept: Latin text, currency symbols, emoji and what composes them. Everything else goes.
const KEPT_RANGES: readonly (readonly [number, number])[] = [
	[0x0000, 0x024f],
	[0x2000, 0x206f],
	[0x20a0, 0x20cf],
	[0x2122, 0x2122],
	[0x2300, 0x23ff],
	[0x25a0, 0x25ff],
	[0x2600, 0x27bf],
	[0x2b00, 0x2bff],
	[0x3000, 0x303f],
	[0xfe00, 0xfe0f],
	[0x1f000, 0x1ffff],
	[0xe0000, 0xe01ff],
];

// The vertical forms of punctuation, such as ︙. NFKC would write them out as the punctuation, so they go first.
const VERTICAL_FORMS = /[︐-︙︰-﹏]/g;

function isKept(character: string): boolean {
	const point = character.codePointAt(0) ?? 0;

	return KEPT_RANGES.some(([start, end]) => point >= start && point <= end);
}

/**
 * @description Cleans a channel name more finely than `cleanChannelName`: decorative letters become plain ones, while
 * emoji, punctuation and the characters to keep stay as written. Other writing systems go.
 * @param name The channel's name.
 * @param keptCharacters The characters to keep, such as `│, ┃`; commas and spaces only separate them.
 * @returns The clean name, or the original when cleaning would leave nothing.
 */
export function advancedCleanChannelName(name: string, keptCharacters: string): string {
	const chosen = new Set(keptCharacters.replace(/[,\s]/g, ''));
	let result = '';
	// The characters since the last chosen one, normalized together so combining marks compose.
	let pending = '';

	function flush() {
		for (const raw of pending.replace(VERTICAL_FORMS, '').normalize('NFKC')) {
			const character = SMALL_CAPS[raw] ?? raw;

			// A character that normalizes to a chosen one stays as the chosen one.
			if (chosen.has(raw)) result += raw;
			else if (isKept(character)) result += character;
		}

		pending = '';
	}

	for (const character of name) {
		if (chosen.has(character)) {
			flush();
			result += character;
		} else {
			pending += character;
		}
	}

	flush();

	return result || name;
}
