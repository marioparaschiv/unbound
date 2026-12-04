import { storage } from '@unbound-app/api';
import { afterEach, describe, expect, test } from 'bun:test';

import { CURRENCIES } from '~/lib/prices';
import { refreshRates, savedRates } from '~/lib/rates';

const bucket = storage.getBucket();
const realFetch = globalThis.fetch;

const rows = (quotes: string[]) =>
	quotes.map((quote, index) => ({
		date: '2026-12-03',
		base: 'EUR',
		quote,
		rate: quote === 'EUR' ? 1 : index + 1,
	}));

function stubFetch(handler: (url: string) => Response) {
	const calls: string[] = [];

	globalThis.fetch = (async (input: RequestInfo | URL) => {
		const url = String(input);
		calls.push(url);
		return handler(url);
	}) as typeof fetch;

	return calls;
}

afterEach(() => {
	globalThis.fetch = realFetch;
});

describe('exchange rates from Frankfurter v2', () => {
	test('fetches the supported currencies and saves them as a rates map', async () => {
		const shuffled = rows(CURRENCIES)
			.map((row, index) => ({ ...row, date: index % 2 ? '2026-12-04' : '2026-12-03' }))
			.reverse();
		const calls = stubFetch(
			() =>
				new Response(JSON.stringify(shuffled), {
					status: 200,
					headers: { 'Content-Type': 'application/json' },
				}),
		);

		await refreshRates();

		expect(calls).toHaveLength(1);
		expect(calls[0]).toStartWith('https://api.frankfurter.dev/v2/rates?base=EUR&quotes=');
		expect(new URL(calls[0]!).searchParams.get('quotes')?.split(',')).toEqual(CURRENCIES);

		const saved = savedRates();

		expect(saved?.base).toBe('EUR');
		expect(saved?.rates.EUR).toBe(1);
		expect(saved?.rates.SAR).toBe(25);
		expect(saved?.rates.USD).toBe(30);
		expect(Object.keys(saved?.rates ?? {})).toHaveLength(CURRENCIES.length);
	});

	test('saves nothing when a currency is missing from the response', async () => {
		stubFetch(
			() =>
				new Response(JSON.stringify(rows(CURRENCIES.filter((code) => code !== 'SAR'))), {
					status: 200,
					headers: { 'Content-Type': 'application/json' },
				}),
		);

		await refreshRates();

		expect(savedRates()).toBeUndefined();
	});

	test('saves nothing when the response is not an array', async () => {
		stubFetch(
			() =>
				new Response(JSON.stringify({ base: 'EUR', rates: { USD: 1.1 } }), {
					status: 200,
					headers: { 'Content-Type': 'application/json' },
				}),
		);

		await refreshRates();

		expect(savedRates()).toBeUndefined();
	});

	test('keeps the saved rates when a response is malformed', async () => {
		const fetchedAt = Date.now() - 13 * 60 * 60 * 1000;

		bucket.set('rates', { base: 'EUR', rates: { EUR: 1, USD: 1.1 }, fetchedAt });
		stubFetch(
			() =>
				new Response(
					JSON.stringify([...rows(CURRENCIES), { ...rows(['SAR'])[0] }]),
					{ status: 200, headers: { 'Content-Type': 'application/json' } },
				),
		);

		await refreshRates();

		const saved = savedRates();

		expect(saved?.rates.USD).toBe(1.1);
		expect(saved?.fetchedAt).toBe(fetchedAt);
	});

	test('keeps the saved rates when the request fails', async () => {
		const fetchedAt = Date.now() - 13 * 60 * 60 * 1000;

		bucket.set('rates', { base: 'EUR', rates: { EUR: 1, USD: 1.1 }, fetchedAt });
		stubFetch(() => new Response('unavailable', { status: 500 }));

		await refreshRates();

		const saved = savedRates();

		expect(saved?.rates.USD).toBe(1.1);
		expect(saved?.fetchedAt).toBe(fetchedAt);
	});

	test('reads a fresh cache saved by the v1 format but refreshes it for missing currencies', async () => {
		bucket.set('rates', { base: 'EUR', rates: { USD: 1.1 }, fetchedAt: Date.now() });

		const calls = stubFetch(
			() =>
				new Response(JSON.stringify(rows(CURRENCIES)), {
					status: 200,
					headers: { 'Content-Type': 'application/json' },
				}),
		);

		expect(savedRates()?.rates.USD).toBe(1.1);

		await refreshRates();

		expect(calls).toHaveLength(1);

		const saved = savedRates();

		expect(saved?.rates.SAR).toBe(25);
		expect(Object.keys(saved?.rates ?? {})).toHaveLength(CURRENCIES.length);
	});

	test('does not fetch when the saved cache is fresh and complete', async () => {
		const rates = Object.fromEntries(
			CURRENCIES.map((currency, index) => [currency, currency === 'EUR' ? 1 : index + 1]),
		);

		bucket.set('rates', { base: 'EUR', rates, fetchedAt: Date.now() });

		const calls = stubFetch(() => {
			throw new Error('fetch should not be called');
		});

		await refreshRates();

		expect(calls).toHaveLength(0);
		expect(savedRates()?.rates.SAR).toBe(25);
	});
});
