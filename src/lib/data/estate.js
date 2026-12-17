/** Data dummy Griya Senja Properti (deterministik). Teks label status/tipe diambil dari i18n lewat kodenya. */
import { createRng, REF_DATE, code } from './dummy.js';

const DAY = 86400000;

export const AREAS = ['Bintaro Sektor 9', 'Pondok Aren', 'Ciputat', 'Pamulang', 'Serpong', 'BSD City', 'Pondok Indah', 'Cilandak'];
export const BRANCHES = ['Bintaro', 'BSD', 'Pondok Indah'];
export const AGENTS = [
	{ id: 'AGN-01', name: 'Rina Kusuma', area: 'Bintaro Sektor 9', branch: 'Bintaro' },
	{ id: 'AGN-02', name: 'Dimas Prakoso', area: 'Pondok Aren', branch: 'Bintaro' },
	{ id: 'AGN-03', name: 'Intan Maharani', area: 'Serpong', branch: 'BSD' },
	{ id: 'AGN-04', name: 'Bayu Santoso', area: 'Ciputat', branch: 'Bintaro' },
	{ id: 'AGN-05', name: 'Maya Lestari', area: 'Pondok Indah', branch: 'Pondok Indah' },
	{ id: 'AGN-06', name: 'Hadi Wijaya', area: 'Pamulang', branch: 'Bintaro' },
	{ id: 'AGN-07', name: 'Sri Wulandari', area: 'BSD City', branch: 'BSD' },
	{ id: 'AGN-08', name: 'Fajar Nugroho', area: 'Cilandak', branch: 'Pondok Indah' },
	{ id: 'AGN-09', name: 'Anisa Rahmawati', area: 'Bintaro Sektor 9', branch: 'Bintaro' },
	{ id: 'AGN-10', name: 'Teguh Hidayat', area: 'Serpong', branch: 'BSD' },
	{ id: 'AGN-11', name: 'Putri Ayuningtyas', area: 'Pondok Indah', branch: 'Pondok Indah' },
	{ id: 'AGN-12', name: 'Eko Setiawan', area: 'BSD City', branch: 'BSD' }
];
export const agentNames = AGENTS.map((a) => a.name);

const CLUSTERS = ['Taman Kenanga', 'Griya Asri', 'Permata Jombang', 'Puri Cempaka', 'Bukit Senja', 'Lembah Hijau', 'Rawa Mekar', 'Sentra Alam', 'Dahlia Residence', 'Pesona Kemuning'];
export const LISTING_TYPES = ['rumah', 'apartemen', 'ruko', 'tanah'];
export const LISTING_STATUSES = ['tersedia', 'booking', 'terjual', 'disewa', 'draft'];
export const STAGES = ['baru', 'survei', 'negosiasi', 'closing'];
export const SOURCES = ['whatsapp', 'instagram', 'referral', 'walkin', 'portal', 'pameran'];
export const SURVEY_STATUSES = ['dijadwalkan', 'selesai', 'batal', 'tidakHadir'];
export const SURVEY_RESULTS = ['minatTinggi', 'menimbang', 'tidakCocok', 'belum'];
export const PAY_METHODS = ['kpr', 'tunai', 'bertahap'];
export const DEAL_STEPS = ['booking', 'berkas', 'bank', 'ajb', 'baliknama', 'selesai'];
export const PHOTOS = ['foto-03', 'foto-01', 'foto-09', 'foto-02', 'foto-08', 'foto-06', 'foto-05'];

const FIRST = ['Budi', 'Siti', 'Agus', 'Dewi', 'Rizky', 'Putri', 'Andi', 'Wulan', 'Fajar', 'Ayu', 'Hendra', 'Ratna', 'Dimas', 'Intan', 'Yusuf', 'Nurul', 'Bayu', 'Lestari', 'Eko', 'Rina', 'Teguh', 'Maya', 'Arif', 'Sri', 'Gilang', 'Anisa', 'Rudi', 'Fitri', 'Hadi', 'Kartika'];
const LAST = ['Santoso', 'Rahayu', 'Wijaya', 'Kusuma', 'Pratama', 'Saputra', 'Hidayat', 'Lestari', 'Nugroho', 'Setiawan', 'Wibowo', 'Siregar', 'Nasution', 'Harahap', 'Gunawan', 'Permana', 'Hakim', 'Utami', 'Purnomo', 'Firmansyah', 'Tanjung'];

const personName = (rng) => `${rng.pick(FIRST)} ${rng.pick(LAST)}`;
const phone = (rng) => `08${rng.pick(['12', '13', '21', '52', '57', '77', '81'])}-${rng.digits(4)}-${rng.digits(4)}`;

export function makeListings(count = 32, seed = 11) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const type = rng.weighted(LISTING_TYPES, [14, 7, 4, 4]);
		const deal = type === 'apartemen' ? rng.weighted(['jual', 'sewa'], [1, 2]) : rng.weighted(['jual', 'sewa'], [4, 1]);
		const lt = type === 'apartemen' ? 0 : rng.pick([60, 72, 84, 90, 105, 120, 150, 200, 300]);
		const lb = type === 'tanah' ? 0 : type === 'apartemen' ? rng.pick([36, 45, 62, 78]) : Math.round(lt * rng.float(0.5, 0.95));
		let price;
		if (deal === 'sewa') price = rng.money(2500000, type === 'ruko' ? 18000000 : 9000000, 250000);
		else if (type === 'tanah') price = Math.round((lt * rng.float(6, 14) * 1000000) / 1000000) * 1000000;
		else if (type === 'apartemen') price = rng.money(650000000, 1800000000, 5000000);
		else price = rng.money(780000000, 4200000000, 10000000);
		const status = deal === 'sewa' ? rng.weighted(['tersedia', 'disewa', 'draft'], [5, 4, 1]) : rng.weighted(['tersedia', 'booking', 'terjual', 'draft'], [8, 3, 4, 1]);
		const area = rng.pick(AREAS);
		return {
			id: code(i + 1, 'LST', 4),
			title: type === 'rumah' ? `Rumah ${rng.pick(['1', '2', '2'])} Lantai ${rng.pick(CLUSTERS)}` : type === 'apartemen' ? `Apartemen ${rng.pick(['Studio', '2 Kamar', '1 Kamar'])} ${rng.pick(CLUSTERS)}` : type === 'ruko' ? `Ruko ${rng.pick(['2', '3'])} Lantai Jl. ${rng.pick(['Jombang Raya', 'Ceger Raya', 'Cirendeu Raya', 'Boulevard Selatan'])}` : `Tanah Kavling ${rng.pick(CLUSTERS)}`,
			type,
			deal,
			price,
			lt,
			lb,
			bed: type === 'tanah' || type === 'ruko' ? 0 : rng.int(2, 5),
			area,
			status,
			agent: rng.pick(agentNames),
			photo: PHOTOS[i % PHOTOS.length],
			listedAt: new Date(REF_DATE.getTime() - rng.int(1, 120) * DAY).toISOString()
		};
	});
}

export function makeProspects(count = 34, seed = 21) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const budget = rng.money(700000000, 3500000000, 50000000);
		return {
			id: code(i + 1, 'PRS', 4),
			name: personName(rng),
			phone: phone(rng),
			source: rng.weighted(SOURCES, [8, 5, 4, 2, 6, 2]),
			interest: rng.pick(['rumah', 'rumah', 'apartemen', 'ruko', 'tanah']),
			area: rng.pick(AREAS),
			budget,
			stage: rng.weighted(STAGES, [10, 9, 6, 3]),
			agent: rng.pick(agentNames),
			lastContact: new Date(REF_DATE.getTime() - rng.int(0, 14) * DAY).toISOString()
		};
	});
}

export function makeSurveys(count = 30, seed = 31) {
	const rng = createRng(seed);
	const listings = makeListings(32, 11);
	return Array.from({ length: count }, (_, i) => {
		const offset = i % 5 === 0 ? 0 : rng.int(-9, 6);
		const hour = rng.pick([9, 10, 11, 13, 14, 15, 16]);
		const d = new Date(REF_DATE.getTime() + offset * DAY);
		d.setHours(hour, rng.pick([0, 30]), 0, 0);
		const past = offset < 0;
		const status = past ? rng.weighted(['selesai', 'batal', 'tidakHadir'], [10, 2, 2]) : offset === 0 && hour < 10 ? 'selesai' : 'dijadwalkan';
		return {
			id: code(i + 1, 'SRV', 4),
			at: d.toISOString(),
			customer: personName(rng),
			listing: rng.pick(listings).title,
			area: rng.pick(AREAS),
			agent: rng.pick(agentNames),
			status,
			result: status === 'selesai' ? rng.weighted(['minatTinggi', 'menimbang', 'tidakCocok'], [4, 5, 2]) : 'belum'
		};
	}).sort((a, b) => a.at.localeCompare(b.at));
}

export function makeDeals(count = 28, seed = 41) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const price = rng.money(750000000, 3800000000, 10000000);
		const payment = rng.weighted(PAY_METHODS, [7, 2, 1]);
		const step = rng.int(0, 5);
		return {
			id: code(i + 1, 'TRX', 4),
			buyer: personName(rng),
			listing: `${rng.pick(['Rumah 2 Lantai', 'Rumah 1 Lantai', 'Apartemen', 'Ruko', 'Tanah Kavling'])} ${rng.pick(CLUSTERS)}`,
			price,
			fee: rng.money(5000000, 25000000, 500000),
			payment,
			step,
			status: step === 5 ? 'selesai' : rng.bool(0.08) ? 'batal' : 'berjalan',
			agent: rng.pick(agentNames),
			date: new Date(REF_DATE.getTime() - rng.int(1, 100) * DAY).toISOString()
		};
	});
}

export function makeAgents() {
	const rng = createRng(51);
	return AGENTS.map((a) => {
		const closing = rng.int(1, 9);
		return { ...a, phone: phone(rng), listings: rng.int(4, 18), closing, commission: closing * rng.money(18000000, 42000000, 500000), status: rng.weighted(['aktif', 'cuti'], [10, 1]) };
	});
}

export function makeCommissions(count = 26, seed = 61) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const price = rng.money(800000000, 3600000000, 10000000);
		const rate = rng.pick([0.015, 0.02, 0.025]);
		return {
			id: code(i + 1, 'KMS', 4),
			agent: rng.pick(agentNames),
			deal: code(rng.int(1, 28), 'TRX', 4),
			price,
			rate,
			amount: Math.round((price * rate * 0.5) / 100000) * 100000,
			status: rng.weighted(['cair', 'diproses', 'menunggu'], [6, 3, 3]),
			date: new Date(REF_DATE.getTime() - rng.int(1, 60) * DAY).toISOString()
		};
	});
}
