import type { SponsorshipState } from '@unbound-app/contracts/sponsors';

import type { sponsorship } from '~/db/schema';
import { DAY_MS } from '~/lib/calendar-date';

export type Sponsorship = typeof sponsorship.$inferSelect;

/** Days sponsor perks outlast a sponsorship unless `SPONSOR_PERK_GRACE_DAYS` says otherwise. */
export const DEFAULT_PERK_GRACE_DAYS = 7;

/** The price of the one-time lifetime tier, in cents; a one-time payment this large keeps sponsor status for good. */
export const LIFETIME_TIER_CENTS = 3000;

export type SponsoringStanding =
	| { kind: 'active'; sponsorship: Sponsorship }
	| { kind: 'grace'; sponsorship: Sponsorship; until: Date };

export type SponsorStanding =
	| { kind: 'none' }
	| { kind: 'processing'; sponsorship: Sponsorship }
	| SponsoringStanding
	| { kind: 'lapsed'; sponsorship: Sponsorship };

const ENDS_AT: Record<
	Exclude<SponsorshipState, 'processing'>,
	(row: Sponsorship) => Date | null
> = {
	active: () => null,
	pending_cancellation: (row) => row.endsAt,
	cancelled: (row) => row.endsAt ?? row.updatedAt,
};

/**
 * @description Converts a grace period in days to the milliseconds {@link standingOf} takes.
 * @param days The grace period, `SPONSOR_PERK_GRACE_DAYS`.
 * @returns The grace period in milliseconds.
 */
export function perkGraceMs(days: number): number {
	return days * DAY_MS;
}

/**
 * @description Derives a sponsor's standing at a moment from their stored sponsorship.
 * @param row The sponsorship, or `undefined` when there is none.
 * @param now The moment to judge at.
 * @param graceMs How long perks outlast the end of a sponsorship.
 * @returns The standing.
 */
export function standingOf(
	row: Sponsorship | undefined,
	now: Date,
	graceMs: number,
): SponsorStanding {
	if (!row) {
		return { kind: 'none' };
	}

	if (row.state === 'processing') {
		return { kind: 'processing', sponsorship: row };
	}

	const endsAt = ENDS_AT[row.state](row);

	if (!endsAt || now < endsAt) {
		return { kind: 'active', sponsorship: row };
	}

	const until = new Date(endsAt.getTime() + graceMs);

	if (now < until) {
		return { kind: 'grace', sponsorship: row, until };
	}

	return { kind: 'lapsed', sponsorship: row };
}

/**
 * @description Narrows a standing to one that still carries perks.
 * @param standing The standing.
 * @returns Whether the sponsor is active or within the grace period.
 */
export function isSponsoring(standing: SponsorStanding): standing is SponsoringStanding {
	return standing.kind === 'active' || standing.kind === 'grace';
}

/**
 * @description Checks whether a sponsor ever paid the one-time lifetime tier, which outlasts their sponsorship.
 * @param standing The standing, lapsed ones included.
 * @returns Whether their largest one-time payment reaches the lifetime tier.
 */
export function isLifetimeSponsor(standing: SponsorStanding): boolean {
	return (
		standing.kind !== 'none' && standing.sponsorship.largestOneTimeCents >= LIFETIME_TIER_CENTS
	);
}

/**
 * @description Checks whether a standing holds sponsor status: sponsoring now, in grace, or a lifetime sponsor.
 * @param standing The standing.
 * @returns Whether they count as a sponsor.
 */
export function hasSponsorStatus(standing: SponsorStanding): boolean {
	return isSponsoring(standing) || isLifetimeSponsor(standing);
}

export default {
	DEFAULT_PERK_GRACE_DAYS,
	LIFETIME_TIER_CENTS,
	perkGraceMs,
	standingOf,
	isSponsoring,
	isLifetimeSponsor,
	hasSponsorStatus,
};
