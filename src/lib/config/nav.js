/**
 * Menu sidebar dashboard. `label` = kunci i18n. Hitungan di kanan dihitung dari data dummy yang sama dengan halamannya.
 */
import { makeListings, makeProspects, makeSurveys, makeDeals, makeAgents } from '../data/estate.js';

const listings = makeListings();
const prospects = makeProspects();
const surveys = makeSurveys();
const deals = makeDeals();

/** @typedef {{ href: string, label: string, count?: number }} NavItem */
/** @type {NavItem[]} */
export const NAV = [
	{ href: '/dashboard', label: 'nav.dashboard' },
	{ href: '/dashboard/listing', label: 'nav.listing', count: listings.filter((l) => l.status === 'tersedia').length },
	{ href: '/dashboard/prospek', label: 'nav.prospek', count: prospects.filter((p) => p.stage !== 'closing').length },
	{ href: '/dashboard/jadwal-survei', label: 'nav.survei', count: surveys.filter((s) => s.status === 'dijadwalkan').length },
	{ href: '/dashboard/agen', label: 'nav.agen', count: makeAgents().length },
	{ href: '/dashboard/transaksi', label: 'nav.transaksi', count: deals.filter((d) => d.status === 'berjalan').length }
];

/** Peta href -> kunci label, dipakai breadcrumb. */
export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
