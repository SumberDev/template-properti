/** Jadwal Survei: strip (hari ini, heatmap jam, hasil kunjungan, kehadiran) + tabel jadwal. */
import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../lib/components/PageHeader.jsx';
import Card from '../../lib/components/Card.jsx';
import DataTable from '../../lib/components/DataTable.jsx';
import Badge from '../../lib/components/Badge.jsx';
import Button from '../../lib/components/Button.jsx';
import Modal from '../../lib/components/Modal.jsx';
import Input from '../../lib/components/Input.jsx';
import Select from '../../lib/components/Select.jsx';
import ConfirmModal from '../../lib/components/ConfirmModal.jsx';
import Tile, { SegBar, Meter } from '../../lib/components/Tile.jsx';
import { Heatmap, COLORS } from '../../lib/charts/Charts.jsx';
import { makeSurveys, SURVEY_STATUSES, SURVEY_RESULTS, agentNames } from '../../lib/data/estate.js';
import { REF_DATE } from '../../lib/data/dummy.js';
import { formatDateTime } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { opts, filterOpts, plain } from '../../lib/utils/opts.js';
import { useCrud } from '../../lib/utils/crud.js';
import { i18n, t, tm } from '../../lib/i18n/index.js';

const initial = makeSurveys();
const dayKey = (d) => new Date(d).toDateString();
const toLocalInput = (iso) => {
	const d = new Date(iso);
	const p = (n) => String(n).padStart(2, '0');
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const EMPTY = { customer: '', listing: '', agent: agentNames[0], at: '', status: 'dijadwalkan' };

export default function JadwalSurvei() {
	const crud = useCrud(initial, {
		empty: EMPTY,
		prefix: 'SRV',
		toForm: (r) => ({ customer: r.customer, listing: r.listing, agent: r.agent, at: toLocalInput(r.at), status: r.status }),
		validate: (f) => {
			const e = {};
			if (f.customer.trim().length < 3) e.customer = t('validation.required');
			if (f.listing.trim().length < 3) e.listing = t('validation.required');
			if (!f.at) e.at = t('validation.date');
			return e;
		},
		build: (f) => ({ ...f, at: new Date(f.at).toISOString(), area: '', result: f.status === 'selesai' ? 'menimbang' : 'belum' })
	});
	const [range, setRange] = useState('all');
	const [status, setStatus] = useState('all');
	const today = dayKey(REF_DATE);

	const rows = crud.rows.filter((r) => {
		const d = new Date(r.at);
		const diff = (d.getTime() - REF_DATE.getTime()) / 86400000;
		const okRange = range === 'all' || (range === 'today' && dayKey(r.at) === today) || (range === 'week' && diff > -1 && diff <= 6) || (range === 'past' && diff <= -1);
		return okRange && (status === 'all' || r.status === status);
	});

	const stat = useMemo(() => {
		const list = crud.rows;
		const todayList = list.filter((r) => dayKey(r.at) === today);
		const heat = Array.from({ length: 6 }, () => Array(8).fill(0));
		for (const s of list) {
			const d = new Date(s.at);
			const day = d.getDay() - 1;
			const h = d.getHours() - 9;
			if (day >= 0 && day < 6 && h >= 0 && h < 8) heat[day][h] += 1;
		}
		const done = list.filter((r) => ['selesai', 'tidakHadir'].includes(r.status));
		return {
			todayTotal: todayList.length,
			todayDone: todayList.filter((r) => r.status === 'selesai').length,
			heat,
			results: SURVEY_RESULTS.slice(0, 3).map((k) => ({ label: t(`status.${k}`), value: list.filter((r) => r.result === k).length })),
			attend: done.length ? Math.round((done.filter((r) => r.status === 'selesai').length / done.length) * 100) : 0,
			ok: done.filter((r) => r.status === 'selesai').length,
			total: done.length
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [crud.rows, i18n.locale]);

	const columns = [
		{ key: 'at', label: t('dash.survei.col.at'), sortable: true },
		{ key: 'customer', label: t('dash.survei.col.customer'), sortable: true },
		{ key: 'listing', label: t('dash.survei.col.listing'), hideBelow: 'md' },
		{ key: 'agent', label: t('dash.listing.f.agent'), hideBelow: 'lg' },
		{ key: 'status', label: t('dash.listing.col.status'), sortable: true },
		{ key: 'result', label: t('dash.survei.col.result'), hideBelow: 'lg' }
	];
	const cell = (r, col) => {
		switch (col.key) {
			case 'at':
				return <span className="whitespace-nowrap tabular-nums">{formatDateTime(r.at, i18n.intl)}</span>;
			case 'customer':
				return <span className="font-semibold">{r.customer}</span>;
			case 'listing':
				return <span className="block max-w-[16rem] truncate">{r.listing}</span>;
			case 'status':
				return (
					<Badge tone={STATUS_TONE[r.status]} dot>
						{t(`status.${r.status}`)}
					</Badge>
				);
			case 'result':
				return <Badge tone={STATUS_TONE[r.result]}>{t(`status.${r.result}`)}</Badge>;
			default:
				return r[col.key];
		}
	};

	return (
		<>
			<title>{`${t('nav.survei')} | ${t('brand.name')}`}</title>
			<PageHeader
				title={t('nav.survei')}
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('dash.survei.add')}
					</Button>
				}
			/>
			<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile label={t('dash.survei.s.today')} value={`${stat.todayDone}/${stat.todayTotal}`} sub={t('dash.survei.s.todaySub')}>
					<Meter value={stat.todayDone} max={Math.max(1, stat.todayTotal)} color="var(--c2)" label={t('dash.survei.s.today')} />
				</Tile>
				<Tile label={t('dash.survei.s.heat')} className="col-span-2 lg:col-span-1">
					<Heatmap rows={tm('dash.home.days')} cols={['9', '', '', '12', '', '', '', '16']} values={stat.heat} ariaLabel={t('dash.survei.s.heat')} unit={t('unit.survei')} />
				</Tile>
				<Tile label={t('dash.survei.s.result')} value={stat.results[0].value} sub={`${t('status.minatTinggi')}`}>
					<SegBar parts={stat.results.map((p, i) => ({ ...p, color: [COLORS[1], COLORS[2], COLORS[3]][i] }))} />
				</Tile>
				<Tile label={t('dash.survei.s.attend')} value={`${stat.attend}%`} sub={t('dash.survei.s.attendSub', { ok: stat.ok, total: stat.total })}>
					<Meter value={stat.attend} max={100} color="var(--c1)" label={t('dash.survei.s.attend')} />
				</Tile>
			</div>

			<Card>
				<DataTable
					rows={rows}
					columns={columns}
					searchKeys={['customer', 'listing', 'agent']}
					searchPlaceholder={t('dash.survei.search')}
					pageSize={8}
					cell={cell}
					toolbar={
						<>
							<Select
								aria-label={t('dash.survei.col.at')}
								value={range}
								onChange={(e) => setRange(e.target.value)}
								options={[
									{ value: 'all', label: t('table.all') },
									{ value: 'today', label: t('dash.survei.range.today') },
									{ value: 'week', label: t('dash.survei.range.week') },
									{ value: 'past', label: t('dash.survei.range.past') }
								]}
								className="w-40"
							/>
							<Select aria-label={t('dash.listing.col.status')} value={status} onChange={(e) => setStatus(e.target.value)} options={filterOpts(SURVEY_STATUSES, 'status')} className="w-40" />
						</>
					}
					actions={(r) => (
						<div className="inline-flex gap-1">
							<Button variant="ghost" size="icon" className="size-10" aria-label={t('action.edit')} title={t('action.edit')} onClick={() => crud.openEdit(r)}>
								<Pencil className="size-4" aria-hidden="true" />
							</Button>
							<Button variant="ghost" size="icon" className="size-10 text-bad" aria-label={t('action.delete')} title={t('action.delete')} onClick={() => crud.askDelete({ id: r.id, name: r.customer })}>
								<Trash2 className="size-4" aria-hidden="true" />
							</Button>
						</div>
					)}
				/>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('dash.survei.edit') : t('dash.survei.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="survei-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="survei-form" onSubmit={crud.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input label={t('dash.survei.col.customer')} required {...crud.field('customer')} />
					<Input label={t('dash.survei.col.listing')} required {...crud.field('listing')} />
					<Input label={t('dash.survei.col.at')} type="datetime-local" required {...crud.field('at')} />
					<Select label={t('dash.listing.f.agent')} options={plain(agentNames)} {...crud.field('agent')} />
					<Select className="sm:col-span-2" label={t('dash.listing.col.status')} options={opts(SURVEY_STATUSES, 'status')} {...crud.field('status')} />
				</form>
			</Modal>
			<ConfirmModal item={crud.deleting} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
