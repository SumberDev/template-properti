/** Beranda panel: pola "Agenda dan Grafik". Kiri linimasa hari ini, kanan tumpukan grafik ringkas. Tanpa paragraf penjelasan. */
import { useMemo } from 'react';
import { TrendingUp, TrendingDown, CalendarClock, Users, Handshake, FileSignature, KeyRound, Camera, Phone } from 'lucide-react';
import Card from '../../lib/components/Card.jsx';
import Badge from '../../lib/components/Badge.jsx';
import { Sparkline, Gauge, StackedBars, Donut, HBars, Funnel, Heatmap } from '../../lib/charts/Charts.jsx';
import { makeListings, makeProspects, makeSurveys, makeDeals, makeCommissions, SOURCES, PAY_METHODS } from '../../lib/data/estate.js';
import { createRng } from '../../lib/data/dummy.js';
import { formatRupiahShort, formatPercent } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { i18n, t, tm } from '../../lib/i18n/index.js';

const listings = makeListings();
const prospects = makeProspects();
const surveys = makeSurveys();
const deals = makeDeals();
const commissions = makeCommissions();

const KIND_ICON = { rapat: Users, survei: CalendarClock, telepon: Phone, ajb: FileSignature, serah: KeyRound, foto: Camera };
const AGENDA = [
	['08.30', 'rapat', 'Briefing pagi, pembagian leads', 'Rina Kusuma', 'selesai'],
	['09.30', 'survei', 'Rumah 2 Lantai Taman Kenanga, Wulan Hakim', 'Dimas Prakoso', 'selesai'],
	['10.30', 'telepon', 'Tindak lanjut KPR Teguh Permana', 'Rina Kusuma', 'selesai'],
	['11.30', 'survei', 'Apartemen Dahlia Residence, Gilang Hidayat', 'Maya Lestari', 'dijadwalkan'],
	['13.00', 'ajb', 'AJB Rumah Griya Asri, Notaris Hartono', 'Bayu Santoso', 'dijadwalkan'],
	['14.00', 'survei', 'Ruko Jl. Ceger Raya, Eko Firmansyah', 'Hadi Wijaya', 'dijadwalkan'],
	['15.30', 'serah', 'Kunci Rumah Puri Cempaka, Fitri Utami', 'Rina Kusuma', 'dijadwalkan'],
	['16.30', 'foto', 'Foto listing Rumah Bukit Senja', 'Anisa Rahmawati', 'dijadwalkan']
];
const NOW_AFTER = 2; // "sekarang" ada setelah entri ke-3 (11.20)

function Kpi({ label, value, delta, spark, color }) {
	const up = delta >= 0;
	return (
		<div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 sm:px-5">
			<div className="min-w-0">
				<p className="truncate text-xs text-muted">{label}</p>
				<p className="text-2xl leading-tight font-semibold tabular-nums">{value}</p>
				<p className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${up ? 'text-ok' : 'text-bad'}`}>
					{up ? <TrendingUp className="size-3.5" aria-hidden="true" /> : <TrendingDown className="size-3.5" aria-hidden="true" />}
					{`${up ? '+' : ''}${formatPercent(delta, i18n.intl)}`}
				</p>
			</div>
			<Sparkline data={spark} color={color} ariaLabel={label} />
		</div>
	);
}

export default function Dashboard() {
	const days = tm('dash.home.days');

	const data = useMemo(() => {
		const rng = createRng(77);
		const stageCount = (...st) => prospects.filter((p) => st.includes(p.stage)).length;
		const heat = Array.from({ length: 6 }, () => Array(8).fill(0));
		for (const s of surveys) {
			const d = new Date(s.at);
			const day = d.getDay() - 1;
			const h = d.getHours() - 9;
			if (day >= 0 && day < 6 && h >= 0 && h < 8) heat[day][h] += 1;
		}
		return {
			active: listings.filter((l) => l.status === 'tersedia').length,
			fresh: prospects.filter((p) => p.stage === 'baru').length,
			planned: surveys.filter((s) => s.status === 'dijadwalkan').length,
			paid: commissions.filter((c) => c.status === 'cair').reduce((s, c) => s + c.amount, 0),
			sparks: [0, 1, 2, 3].map(() => Array.from({ length: 12 }, () => rng.int(8, 30))),
			funnel: [stageCount('baru', 'survei', 'negosiasi', 'closing'), stageCount('survei', 'negosiasi', 'closing'), stageCount('negosiasi', 'closing'), stageCount('closing')],
			heat,
			week: Array.from({ length: 7 }, () => [rng.money(6000000, 26000000, 500000), rng.money(1000000, 9000000, 500000)]),
			pay: PAY_METHODS.map((m) => deals.filter((d) => d.payment === m).length),
			src: SOURCES.map((s) => ({ key: s, value: prospects.filter((p) => p.source === s).length })).sort((a, b) => b.value - a.value)
		};
	}, []);

	const weekLabels = tm('dash.home.weekDays');
	const heatCols = ['9', '10', '11', '12', '13', '14', '15', '16'];
	const mShort = (v) => formatRupiahShort(v, i18n.intl).replace('Rp ', '');

	return (
		<>
			<title>{`${t('nav.dashboard')} | ${t('brand.name')}`}</title>
			<h1 className="mb-5 font-display text-3xl leading-tight sm:text-4xl">{t('nav.dashboard')}</h1>

			<div className="mb-6 grid grid-cols-1 divide-y divide-line overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-[var(--shadow-card)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
				<Kpi label={t('dash.home.kpi.listing')} value={data.active} delta={0.12} spark={data.sparks[0]} color="var(--c1)" />
				<Kpi label={t('dash.home.kpi.leads')} value={data.fresh} delta={0.18} spark={data.sparks[1]} color="var(--c2)" />
				<Kpi label={t('dash.home.kpi.survey')} value={data.planned} delta={-0.06} spark={data.sparks[2]} color="var(--c4)" />
				<Kpi label={t('dash.home.kpi.commission')} value={formatRupiahShort(data.paid, i18n.intl)} delta={0.09} spark={data.sparks[3]} color="var(--c1)" />
			</div>

			<div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr]">
				<div className="grid min-w-0 grid-cols-1 gap-6 content-start">
					<Card title={t('dash.home.agenda')}>
						<ol className="relative grid grid-cols-1" aria-label={t('dash.home.agenda')}>
							{AGENDA.map(([time, kind, title, who, status], i) => {
								const Icon = KIND_ICON[kind];
								return (
									<li key={time} className="relative">
										<div className="grid grid-cols-[3.4rem_1fr] gap-x-3 pb-5 sm:grid-cols-[3.8rem_1fr]">
											<p className="pt-0.5 text-right text-sm font-semibold tabular-nums">{time}</p>
											<div className="relative min-w-0 border-l-2 border-line pl-5">
												<span className={`absolute top-0.5 -left-[0.6rem] grid size-[1.15rem] place-items-center rounded-full ring-4 ring-surface ${status === 'selesai' ? 'bg-ok text-page' : 'bg-primary text-primary-fg'}`}>
													<Icon className="size-3" aria-hidden="true" />
												</span>
												<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
													<p className="min-w-0 text-[15px] font-medium">{title}</p>
													<Badge tone={STATUS_TONE[status]} dot>
														{t(`status.${status}`)}
													</Badge>
												</div>
												<p className="mt-0.5 text-xs text-muted">{`${t(`dash.home.kind.${kind}`)}, ${who}`}</p>
											</div>
										</div>
										{i === NOW_AFTER && (
											<div className="absolute right-0 -bottom-0.5 left-0 flex items-center gap-2 text-[11px] font-bold text-bad" aria-hidden="true">
												<span className="w-[3.4rem] text-right tabular-nums sm:w-[3.8rem]">{'11.20'}</span>
												<span className="size-2 rounded-full bg-bad"></span>
												<span className="h-px flex-1 bg-bad"></span>
												<span>{t('dash.home.now')}</span>
											</div>
										)}
									</li>
								);
							})}
						</ol>
					</Card>

					<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
						<Card title={t('dash.home.funnel')}>
							<Funnel ariaLabel={t('dash.home.funnel')} steps={['baru', 'survei', 'negosiasi', 'closing'].map((k, i) => ({ label: t(`status.${k}`), value: data.funnel[i] }))} />
						</Card>
						<Card title={t('dash.home.heat')}>
							<Heatmap rows={days} cols={heatCols} values={data.heat} ariaLabel={t('dash.home.heat')} unit={t('unit.survei')} />
						</Card>
					</div>
				</div>

				<div className="grid min-w-0 grid-cols-1 gap-6 content-start">
					<Card title={t('dash.home.target')}>
						<Gauge value={7} max={12} display="7/12" label={t('dash.home.targetLabel')} ariaLabel={t('dash.home.target')} />
					</Card>
					<Card title={t('dash.home.week')}>
						<StackedBars
							data={weekLabels.map((l, i) => ({ label: l, values: data.week[i] }))}
							series={[t('deal.jual'), t('deal.sewa')]}
							format={mShort}
							ariaLabel={t('dash.home.week')}
						/>
					</Card>
					<Card title={t('dash.home.pay')}>
						<Donut data={PAY_METHODS.map((m, i) => ({ label: t(`pay.${m}`), value: data.pay[i] }))} centerValue={String(deals.length)} centerLabel={t('nav.transaksi')} ariaLabel={t('dash.home.pay')} />
					</Card>
					<Card title={t('dash.home.sources')}>
						<HBars data={data.src.map((s) => ({ label: t(`source.${s.key}`), value: s.value }))} ariaLabel={t('dash.home.sources')} />
					</Card>
				</div>
			</div>
		</>
	);
}
