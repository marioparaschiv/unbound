import { storage } from '@unbound-app/api';

import type { Rates } from '~/lib/convert';
import { CURRENCIES } from '~/lib/prices';

const RATES_URL = `https://api.frankfurter.dev/v2/rates?base=EUR&quotes=${CURRENCIES.join(',')}`;
const KEY = 'rates';
const MAX_AGE = 12 * 60 * 60 * 1000;

type StoredRates = Rates & { fetchedAt: number };

const bucket = storage.getBucket();

let loading: Promise<void> | undefined;

function readRates(value: unknown, fetchedAt: number): StoredRates | undefined {
	const body = value as { base?: unknown; rates?: unknown } | null;

	if (typeof body?.base !== 'string' || typeof body.rates !== 'object' || !body.rates)
		return undefined;

	const rates = Object.fromEntries(
		Object.entries(body.rates).filter(
			(entry): entry is [string, number] => typeof entry[1] === 'number' && entry[1] > 0,
		),
	);

	return Object.keys(rates).length ? { base: body.base, rates, fetchedAt } : undefined;
}

function parseRates(value: unknown): Rates | undefined {
	if (!Array.isArray(value) || !value.length) return undefined;

	const rates: Record<string, number> = {};

	for (const row of value) {
		if (typeof row !== 'object' || !row) return undefined;

		const { base, quote, rate, date } = row as {
			base?: unknown;
			quote?: unknown;
			rate?: unknown;
			date?: unknown;
		};

		if (
			base !== 'EUR' ||
			typeof quote !== 'string' ||
			!CURRENCIES.includes(quote) ||
			typeof rate !== 'number' ||
			!Number.isFinite(rate) ||
			rate <= 0 ||
			typeof date !== 'string' ||
			!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
			quote in rates
		)
			return undefined;

		rates[quote] = rate;
	}

	return CURRENCIES.every((currency) => currency in rates) && rates.EUR === 1
		? { base: 'EUR', rates }
		: undefined;
}

/**
 * @description The saved exchange rates, from Frankfurter, which blends reference rates from central banks worldwide.
 * @returns The rates, or `undefined` before they first load.
 */
export function savedRates(): StoredRates | undefined {
	const saved = bucket.get(KEY, null) as { fetchedAt?: unknown } | null;

	return typeof saved?.fetchedAt === 'number' ? readRates(saved, saved.fetchedAt) : undefined;
}

async function fetchRates(): Promise<void> {
	try {
		const response = await fetch(RATES_URL, { headers: { Accept: 'application/json' } });

		if (!response.ok) {
			logger.warn(
				`Failed to load exchange rates from ${RATES_URL}: HTTP ${response.status}.`,
			);
			return;
		}

		const fresh = parseRates(await response.json());

		if (fresh) bucket.set(KEY, { ...fresh, fetchedAt: Date.now() });
		else
			logger.warn(
				`Failed to load exchange rates from ${RATES_URL}: the response was incomplete.`,
			);
	} catch (error) {
		logger.error(`Failed to load exchange rates from ${RATES_URL}:`, error);
	}
}

/**
 * @description Downloads fresh rates when the saved ones are missing, older than twelve hours, or missing a
 * supported currency, as a cache saved before one was added would be.
 * @returns A promise that settles once the rates are as fresh as they can be.
 */
export function refreshRates(): Promise<void> {
	const saved = savedRates();
	const complete =
		saved &&
		CURRENCIES.every((currency) => currency === saved.base || currency in saved.rates);

	if (saved && complete && Date.now() - saved.fetchedAt < MAX_AGE) return Promise.resolve();

	loading ??= fetchRates().finally(() => {
		loading = undefined;
	});

	return loading;
}

export default { savedRates, refreshRates };
