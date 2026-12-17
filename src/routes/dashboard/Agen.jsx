/** Agen dan Komisi: dua tab (agen, catatan komisi), masing-masing tabel dengan cari/urut/paginasi + form modal. */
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
import Tile, { Meter } from '../../lib/components/Tile.jsx';
import { HBars, Sparkline } from '../../lib/charts/Charts.jsx';
import { makeAgents, makeCommissions, AREAS, BRANCHES, agentNames } from '../../lib/data/estate.js';
import { formatRupiah, formatRupiahShort, formatDate } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { opts, filterOpts, plain } from '../../lib/utils/opts.js';
import { useCrud } from '../../lib/utils/crud.js';
import { i18n, t } from '../../lib/i18n/index.js';

const agentsInit = makeAgents();
const commInit = makeCommissions();
const COMM_STATUS = ['cair', 'diproses', 'menunggu'];
const A_EMPTY = { name: '', phone: '', area: AREAS[0], branch: BRANCHES[0], status: 'aktif' };
const C_EMPTY = { agent: agentNames[0], deal: '', price: '', rate: '0.02', status: 'menunggu' };

export default function Agen() {
	const [tab, setTab] = useState('agents');
	const agents = useCrud(agentsInit, {
		empty: A_EMPTY,
		prefix: 'AGN',
		toForm: (r) => ({ name: r.name, phone: r.phone, area: r.area, branch: r.branch, status: r.status }),
		validate: (f) => {
			const e = {};
			if (f.name.trim().length < 3) e.name = t('validation.required');
			if (!/^0\d{2,3}[- ]?\d{3,4}[- ]?\d{3,5}$/.test(f.phone.trim())) e.phone = t('validation.phone');
			return e;
		},
		build: (f) => ({ ...f, listings: 0, closing: 0, commission: 0 })
	});
	const comms = useCrud(commInit, {
		empty: C_EMPTY,
		prefix: 'KMS',
		listenParam: false,
		toForm: (r) => ({ agent: r.agent, deal: r.deal, price: String(r.price), rate: String(r.rate), status: r.status }),
		validate: (f) => {
			const e = {};
			if (f.deal.trim().length < 3) e.deal = t('validation.required');
			if (!(Number(f.price) > 0)) e.price = t('validation.positive');
			return e;
		},
		build: (f) => ({ ...f, price: Number(f.price), rate: Number(f.rate), amount: Math.round((Number(f.price) * Number(f.rate) * 0.5) / 100000) * 100000, date: new Date('2026-12-01T09:00:00+07:00').toISOString() })
	});
	const [cs, setCs] = useState('all');
	const crud = tab === 'agents' ? agents : comms;

	const stat = useMemo(() => {
		const paid = comms.rows.filter((c) => c.status === 'cair').reduce((s, c) => s + c.amount, 0);
		const wait = comms.rows.filter((c) => c.status !== 'cair').reduce((s, c) => s + c.amount, 0);
		return {
			paid,
			wait,
			top: [...agents.rows].sort((a, b) => b.closing - a.closing).slice(0, 4).map((a) => ({ label: a.name.split(' ')[0], value: a.closing })),
			active: agents.rows.filter((a) => a.status === 'aktif').length,
			leave: agents.rows.filter((a) => a.status === 'cuti').length
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [agents.rows, comms.rows, i18n.locale]);

	const aCols = [
		{ key: 'name', label: t('dash.agen.col.name'), sortable: true },
		{ key: 'branch', label: t('dash.agen.col.branch'), hideBelow: 'lg' },
		{ key: 'listings', label: t('dash.agen.col.listings'), sortable: true, align: 'right', hideBelow: 'md' },
		{ key: 'closing', label: t('dash.agen.col.closing'), sortable: true, align: 'right' },
		{ key: 'commission', label: t('dash.agen.col.commission'), sortable: true, align: 'right' },
		{ key: 'status', label: t('dash.listing.col.status'), sortable: true }
	];
	const maxComm = Math.max(1, ...agents.rows.map((a) => a.commission));
	const aCell = (r, col) => {
		switch (col.key) {
			case 'name':
				return (
					<>
						<span className="block font-semibold">{r.name}</span>
						<span className="block text-xs text-muted">{r.area}</span>
					</>
				);
			case 'branch':
				return `${t('shell.branchPrefix')} ${r.branch}`;
			case 'commission':
				return (
					<div className="ml-auto w-32">
						<span className="block font-semibold tabular-nums">{formatRupiahShort(r.commission, i18n.intl)}</span>
						<Meter value={r.commission} max={maxComm} label={t('dash.agen.col.commission')} />
					</div>
				);
			case 'status':
				return (
					<Badge tone={STATUS_TONE[r.status]} dot>
						{t(`status.${r.status}`)}
					</Badge>
				);
			default:
				return <span className="tabular-nums">{r[col.key]}</span>;
		}
	};
	const cCols = [
		{ key: 'id', label: t('dash.agen.col.id'), sortable: true, hideBelow: 'md' },
		{ key: 'agent', label: t('dash.agen.col.name'), sortable: true },
		{ key: 'deal', label: t('dash.agen.col.deal'), hideBelow: 'lg' },
		{ key: 'price', label: t('dash.agen.col.price'), sortable: true, align: 'right', hideBelow: 'lg' },
		{ key: 'amount', label: t('dash.agen.col.amount'), sortable: true, align: 'right' },
		{ key: 'status', label: t('dash.listing.col.status'), sortable: true }
	];
	const cCell = (r, col) => {
		switch (col.key) {
			case 'id':
				return <span className="font-mono text-xs">{r.id}</span>;
			case 'agent':
				return (
					<>
						<span className="block font-semibold">{r.agent}</span>
						<span className="block text-xs text-muted">{formatDate(r.date, 'medium', i18n.intl)}</span>
					</>
				);
			case 'price':
				return <span className="tabular-nums">{formatRupiah(r.price)}</span>;
			case 'amount':
				return <span className="font-semibold tabular-nums">{formatRupiah(r.amount)}</span>;
			case 'status':
				return (
					<Badge tone={STATUS_TONE[r.status]} dot>
						{t(`status.${r.status}`)}
					</Badge>
				);
			default:
				return r[col.key];
		}
	};
	const actions = (c, nameOf) => (r) => (
		<div className="inline-flex gap-1">
			<Button variant="ghost" size="icon" className="size-10" aria-label={t('action.edit')} title={t('action.edit')} onClick={() => c.openEdit(r)}>
				<Pencil className="size-4" aria-hidden="true" />
			</Button>
			<Button variant="ghost" size="icon" className="size-10 text-bad" aria-label={t('action.delete')} title={t('action.delete')} onClick={() => c.askDelete({ id: r.id, name: nameOf(r) })}>
				<Trash2 className="size-4" aria-hidden="true" />
			</Button>
		</div>
	);

	return (
		<>
			<title>{`${t('nav.agen')} | ${t('brand.name')}`}</title>
			<PageHeader
				title={t('nav.agen')}
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{tab === 'agents' ? t('dash.agen.addAgent') : t('dash.agen.addComm')}
					</Button>
				}
			/>
			<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile label={t('dash.agen.s.paid')} value={formatRupiahShort(stat.paid, i18n.intl)} sub={t('dash.agen.s.paidSub')}>
					<Sparkline data={[18, 24, 22, 30, 28, 36, 41]} ariaLabel={t('dash.agen.s.paid')} className="!w-full" width={160} />
				</Tile>
				<Tile label={t('dash.agen.s.wait')} value={formatRupiahShort(stat.wait, i18n.intl)} sub={t('dash.agen.s.waitSub')}>
					<Meter value={stat.wait} max={Math.max(1, stat.wait + stat.paid)} color="var(--c4)" label={t('dash.agen.s.wait')} />
				</Tile>
				<Tile label={t('dash.agen.s.top')} className="col-span-2 row-span-1 lg:col-span-1">
					<HBars data={stat.top} ariaLabel={t('dash.agen.s.top')} />
				</Tile>
				<Tile className="col-span-2 lg:col-span-1" label={t('dash.agen.s.active')} value={`${stat.active}/${agents.rows.length}`} sub={t('dash.agen.s.activeSub', { n: stat.leave })}>
					<Meter value={stat.active} max={Math.max(1, agents.rows.length)} color="var(--c2)" label={t('dash.agen.s.active')} />
				</Tile>
			</div>

			<Card>
				<div role="tablist" className="mb-4 inline-flex w-fit rounded-full bg-surface-2 p-1">
					{[
						['agents', 'dash.agen.tabAgents'],
						['comm', 'dash.agen.tabComm']
					].map(([id, key]) => (
						<button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 rounded-full px-4 text-sm font-semibold ${tab === id ? 'bg-surface text-fg shadow' : 'text-muted'}`}>
							{t(key)}
						</button>
					))}
				</div>
				{tab === 'agents' ? (
					<DataTable rows={agents.rows} columns={aCols} searchKeys={['name', 'area', 'branch']} searchPlaceholder={t('dash.agen.search')} pageSize={8} cell={aCell} actions={actions(agents, (r) => r.name)} />
				) : (
					<DataTable
						rows={comms.rows.filter((r) => cs === 'all' || r.status === cs)}
						columns={cCols}
						searchKeys={['agent', 'id', 'deal']}
						searchPlaceholder={t('dash.agen.search')}
						pageSize={8}
						cell={cCell}
						toolbar={<Select aria-label={t('dash.listing.col.status')} value={cs} onChange={(e) => setCs(e.target.value)} options={filterOpts(COMM_STATUS, 'status')} className="w-40" />}
						actions={actions(comms, (r) => r.id)}
					/>
				)}
			</Card>

			<Modal
				open={agents.open}
				onClose={agents.close}
				title={agents.editingId ? t('dash.agen.editAgent') : t('dash.agen.addAgent')}
				footer={
					<>
						<Button variant="outline" onClick={agents.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="agent-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="agent-form" onSubmit={agents.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input label={t('dash.agen.col.name')} required {...agents.field('name')} />
					<Input label={t('form.phone')} type="tel" placeholder="0812-0000-0000" required {...agents.field('phone')} />
					<Select label={t('dash.listing.col.area')} options={plain(AREAS)} {...agents.field('area')} />
					<Select label={t('dash.agen.col.branch')} options={plain(BRANCHES)} {...agents.field('branch')} />
					<Select className="sm:col-span-2" label={t('dash.listing.col.status')} options={opts(['aktif', 'cuti'], 'status')} {...agents.field('status')} />
				</form>
			</Modal>
			<Modal
				open={comms.open}
				onClose={comms.close}
				title={comms.editingId ? t('dash.agen.editComm') : t('dash.agen.addComm')}
				footer={
					<>
						<Button variant="outline" onClick={comms.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="comm-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="comm-form" onSubmit={comms.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Select label={t('dash.agen.col.name')} options={plain(agentNames)} {...comms.field('agent')} />
					<Input label={t('dash.agen.col.deal')} required {...comms.field('deal')} />
					<Input label={t('dash.agen.col.price')} type="number" inputMode="numeric" min="0" required {...comms.field('price')} />
					<Select label={t('dash.agen.f.rate')} options={[{ value: '0.015', label: '1,5%' }, { value: '0.02', label: '2%' }, { value: '0.025', label: '2,5%' }]} {...comms.field('rate')} />
					<Select className="sm:col-span-2" label={t('dash.listing.col.status')} options={opts(COMM_STATUS, 'status')} {...comms.field('status')} />
				</form>
			</Modal>
			<ConfirmModal item={agents.deleting} onCancel={agents.cancelDelete} onConfirm={agents.confirmDelete} />
			<ConfirmModal item={comms.deleting} onCancel={comms.cancelDelete} onConfirm={comms.confirmDelete} />
		</>
	);
}
