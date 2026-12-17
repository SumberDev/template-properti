/** Prospek dan Leads: papan 4 tahap (baru, survei, negosiasi, closing) atau daftar tabel. */
import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, LayoutPanelLeft, Rows3 } from 'lucide-react';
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
import { Sparkline, HBars, COLORS } from '../../lib/charts/Charts.jsx';
import { makeProspects, STAGES, SOURCES, AREAS, agentNames } from '../../lib/data/estate.js';
import { formatRupiah, formatRupiahShort, formatRelative } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { opts, filterOpts, plain } from '../../lib/utils/opts.js';
import { useCrud } from '../../lib/utils/crud.js';
import { i18n, t } from '../../lib/i18n/index.js';

const initial = makeProspects();
const EMPTY = { name: '', phone: '', source: 'whatsapp', interest: 'rumah', area: AREAS[0], budget: '', stage: 'baru', agent: agentNames[0] };
const INTERESTS = ['rumah', 'apartemen', 'ruko', 'tanah'];
const STAGE_COLOR = { baru: 'var(--c3)', survei: 'var(--c2)', negosiasi: 'var(--c1)', closing: 'var(--c4)' };

export default function Prospek() {
	const crud = useCrud(initial, {
		empty: EMPTY,
		prefix: 'PRS',
		toForm: (r) => ({ name: r.name, phone: r.phone, source: r.source, interest: r.interest, area: r.area, budget: String(r.budget), stage: r.stage, agent: r.agent }),
		validate: (f) => {
			const e = {};
			if (f.name.trim().length < 3) e.name = t('validation.required');
			if (!/^0\d{2,3}[- ]?\d{3,4}[- ]?\d{3,5}$/.test(f.phone.trim())) e.phone = t('validation.phone');
			if (!(Number(f.budget) > 0)) e.budget = t('validation.positive');
			return e;
		},
		build: (f) => ({ ...f, budget: Number(f.budget), lastContact: new Date('2026-12-01T09:00:00+07:00').toISOString() })
	});
	const [view, setView] = useState('board');
	const [q, setQ] = useState('');
	const [stage, setStage] = useState('all');

	const filtered = crud.rows.filter((r) => (stage === 'all' || r.stage === stage) && (!q.trim() || `${r.name} ${r.area} ${r.agent}`.toLowerCase().includes(q.trim().toLowerCase())));
	const stat = useMemo(() => {
		const list = crud.rows;
		const old = list.filter((p) => p.stage !== 'closing' && Date.now() > 0 && new Date('2026-12-01').getTime() - new Date(p.lastContact).getTime() > 7 * 86400000).length;
		return {
			byStage: STAGES.map((s) => ({ label: t(`status.${s}`), value: list.filter((p) => p.stage === s).length })),
			pot: list.filter((p) => p.stage === 'negosiasi' || p.stage === 'closing').reduce((s, p) => s + p.budget, 0),
			old,
			open: list.filter((p) => p.stage !== 'closing').length,
			src: SOURCES.map((s) => ({ label: t(`source.${s}`), value: list.filter((p) => p.source === s).length })).sort((a, b) => b.value - a.value).slice(0, 3)
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [crud.rows, i18n.locale]);

	const columns = [
		{ key: 'name', label: t('dash.prospek.col.name'), sortable: true },
		{ key: 'source', label: t('dash.prospek.col.source'), hideBelow: 'lg' },
		{ key: 'interest', label: t('dash.prospek.col.interest'), hideBelow: 'md' },
		{ key: 'budget', label: t('dash.prospek.col.budget'), sortable: true, align: 'right' },
		{ key: 'stage', label: t('dash.prospek.col.stage'), sortable: true },
		{ key: 'lastContact', label: t('dash.prospek.col.last'), sortable: true, hideBelow: 'lg' }
	];
	const cell = (r, col) => {
		switch (col.key) {
			case 'name':
				return (
					<>
						<span className="block font-semibold">{r.name}</span>
						<span className="block text-xs text-muted tabular-nums">{r.phone}</span>
					</>
				);
			case 'source':
				return t(`source.${r.source}`);
			case 'interest':
				return `${t(`type.${r.interest}`)}, ${r.area}`;
			case 'budget':
				return <span className="font-semibold tabular-nums">{formatRupiah(r.budget)}</span>;
			case 'stage':
				return (
					<Badge tone={STATUS_TONE[r.stage]} dot>
						{t(`status.${r.stage}`)}
					</Badge>
				);
			case 'lastContact':
				return <span className="text-muted">{formatRelative(r.lastContact, i18n.intl, new Date('2026-12-01T09:00:00+07:00'))}</span>;
			default:
				return r[col.key];
		}
	};
	const rowActions = (r) => (
		<div className="inline-flex gap-1">
			<Button variant="ghost" size="icon" className="size-10" aria-label={t('action.edit')} title={t('action.edit')} onClick={() => crud.openEdit(r)}>
				<Pencil className="size-4" aria-hidden="true" />
			</Button>
			<Button variant="ghost" size="icon" className="size-10 text-bad" aria-label={t('action.delete')} title={t('action.delete')} onClick={() => crud.askDelete({ id: r.id, name: r.name })}>
				<Trash2 className="size-4" aria-hidden="true" />
			</Button>
		</div>
	);

	return (
		<>
			<title>{`${t('nav.prospek')} | ${t('brand.name')}`}</title>
			<PageHeader
				title={t('nav.prospek')}
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('dash.prospek.add')}
					</Button>
				}
			/>
			<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile label={t('dash.prospek.s.stage')} value={stat.open} sub={t('dash.prospek.s.open')}>
					<SegBar parts={stat.byStage.map((p, i) => ({ ...p, color: Object.values(STAGE_COLOR)[i] }))} />
				</Tile>
				<Tile label={t('dash.prospek.s.pot')} value={formatRupiahShort(stat.pot, i18n.intl)} sub={t('dash.prospek.s.potSub')}>
					<Sparkline data={[12, 14, 13, 17, 16, 21, 24]} color="var(--c2)" ariaLabel={t('dash.prospek.s.pot')} className="!w-full" width={160} />
				</Tile>
				<Tile label={t('dash.prospek.s.cold')} value={stat.old} sub={t('dash.prospek.s.coldSub')}>
					<Meter value={stat.old} max={Math.max(1, stat.open)} color="var(--c4)" label={t('dash.prospek.s.cold')} />
				</Tile>
				<Tile label={t('dash.prospek.s.src')} value={stat.src[0]?.label} sub={`${stat.src[0]?.value} ${t('unit.lead')}`}>
					<HBars data={stat.src} ariaLabel={t('dash.prospek.s.src')} color="var(--c3)" />
				</Tile>
			</div>

			<Card>
				<div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div role="tablist" className="inline-flex w-fit rounded-full bg-surface-2 p-1">
						{[
							['board', LayoutPanelLeft, 'dash.prospek.board'],
							['list', Rows3, 'dash.prospek.list']
						].map(([id, Icon, key]) => (
							<button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ${view === id ? 'bg-surface text-fg shadow' : 'text-muted'}`}>
								<Icon className="size-4" aria-hidden="true" />
								{t(key)}
							</button>
						))}
					</div>
					{view === 'board' && (
						<div className="relative w-full sm:max-w-xs">
							<Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
							<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('dash.prospek.search')} aria-label={t('dash.prospek.search')} className="h-11 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm outline-none focus:border-primary" />
						</div>
					)}
				</div>

				{view === 'board' ? (
					<div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-4">
						{STAGES.map((s) => {
							const col = filtered.filter((p) => p.stage === s);
							return (
								<section key={s} aria-label={t(`status.${s}`)} className="w-72 shrink-0 snap-start rounded-[1.25rem] bg-surface-2 p-3 sm:w-auto">
									<header className="mb-3 flex items-center justify-between px-1">
										<h2 className="font-sans text-sm font-semibold">
											<span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: STAGE_COLOR[s] }}></span>
											{t(`status.${s}`)}
										</h2>
										<span className="text-xs font-semibold text-muted tabular-nums">{col.length}</span>
									</header>
									<ul className="grid max-h-[26rem] grid-cols-1 gap-2 overflow-y-auto pr-0.5">
										{col.map((p) => (
											<li key={p.id}>
												<button type="button" onClick={() => crud.openEdit(p)} className="block w-full rounded-2xl border border-line bg-surface p-3 text-left transition hover:border-primary">
													<span className="block text-sm font-semibold">{p.name}</span>
													<span className="mt-0.5 block text-xs text-muted">{`${t(`type.${p.interest}`)}, ${p.area}`}</span>
													<span className="mt-2 flex items-center justify-between gap-2 text-xs">
														<b className="font-semibold tabular-nums">{formatRupiahShort(p.budget, i18n.intl)}</b>
														<span className="truncate text-muted">{p.agent.split(' ')[0]}</span>
													</span>
												</button>
											</li>
										))}
										{col.length === 0 && <li className="rounded-2xl border border-dashed border-line p-4 text-center text-xs text-muted">{t('table.empty')}</li>}
									</ul>
								</section>
							);
						})}
					</div>
				) : (
					<DataTable
						rows={filtered}
						columns={columns}
						searchKeys={['name', 'area', 'agent', 'phone']}
						searchPlaceholder={t('dash.prospek.search')}
						pageSize={8}
						cell={cell}
						toolbar={<Select aria-label={t('dash.prospek.col.stage')} value={stage} onChange={(e) => setStage(e.target.value)} options={filterOpts(STAGES, 'status')} className="w-40" />}
						actions={rowActions}
					/>
				)}
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('dash.prospek.edit') : t('dash.prospek.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						{crud.editingId && (
							<Button
								variant="ghost"
								className="text-bad"
								onClick={() => {
									const r = crud.rows.find((x) => x.id === crud.editingId);
									crud.close();
									crud.askDelete({ id: r.id, name: r.name });
								}}
							>
								{t('action.delete')}
							</Button>
						)}
						<Button type="submit" form="prospek-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="prospek-form" onSubmit={crud.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input label={t('dash.prospek.col.name')} autoComplete="off" required {...crud.field('name')} />
					<Input label={t('form.phone')} type="tel" placeholder="0812-0000-0000" required {...crud.field('phone')} />
					<Select label={t('dash.prospek.col.source')} options={opts(SOURCES, 'source')} {...crud.field('source')} />
					<Select label={t('dash.prospek.f.interest')} options={opts(INTERESTS, 'type')} {...crud.field('interest')} />
					<Select label={t('dash.listing.col.area')} options={plain(AREAS)} {...crud.field('area')} />
					<Input label={t('dash.prospek.col.budget')} type="number" inputMode="numeric" min="0" required {...crud.field('budget')} />
					<Select label={t('dash.prospek.col.stage')} options={opts(STAGES, 'status')} {...crud.field('stage')} />
					<Select label={t('dash.listing.f.agent')} options={plain(agentNames)} {...crud.field('agent')} />
				</form>
			</Modal>
			<ConfirmModal item={crud.deleting} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
