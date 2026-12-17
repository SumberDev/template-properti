/** Listing Properti: strip ringkasan, tabel dengan cari/filter/urut/paginasi, form di modal, konfirmasi hapus. */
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
import { Sparkline, COLORS } from '../../lib/charts/Charts.jsx';
import { makeListings, LISTING_TYPES, LISTING_STATUSES, AREAS, agentNames } from '../../lib/data/estate.js';
import { formatRupiah, formatRupiahShort, formatDate } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { opts, filterOpts, plain } from '../../lib/utils/opts.js';
import { useCrud } from '../../lib/utils/crud.js';
import { i18n, t } from '../../lib/i18n/index.js';
import Photo from '../landing/Photo.jsx';

const initial = makeListings();
const EMPTY = { title: '', type: 'rumah', deal: 'jual', price: '', lt: '', lb: '', area: AREAS[0], agent: agentNames[0], status: 'tersedia' };

export default function Listing() {
	const crud = useCrud(initial, {
		empty: EMPTY,
		prefix: 'LST',
		toForm: (r) => ({ title: r.title, type: r.type, deal: r.deal, price: String(r.price), lt: String(r.lt), lb: String(r.lb), area: r.area, agent: r.agent, status: r.status }),
		validate: (f) => {
			const e = {};
			if (f.title.trim().length < 5) e.title = t('validation.required');
			if (!(Number(f.price) > 0)) e.price = t('validation.positive');
			return e;
		},
		build: (f) => ({ ...f, price: Number(f.price), lt: Number(f.lt) || 0, lb: Number(f.lb) || 0, bed: 3, photo: 'foto-03', listedAt: new Date('2026-12-01T09:00:00+07:00').toISOString() })
	});
	const [type, setType] = useState('all');
	const [status, setStatus] = useState('all');
	const rows = crud.rows.filter((r) => (type === 'all' || r.type === type) && (status === 'all' || r.status === status));

	const stat = useMemo(() => {
		const list = crud.rows;
		const sale = list.filter((l) => l.deal === 'jual' && l.type !== 'tanah');
		return {
			byStatus: LISTING_STATUSES.map((s) => ({ label: t(`status.${s}`), value: list.filter((l) => l.status === s).length })),
			byType: LISTING_TYPES.map((s) => ({ label: t(`type.${s}`), value: list.filter((l) => l.type === s).length })),
			avg: sale.length ? sale.reduce((s, l) => s + l.price, 0) / sale.length : 0,
			stale: list.filter((l) => l.status === 'tersedia' && new Date('2026-12-01').getTime() - new Date(l.listedAt).getTime() > 60 * 86400000).length,
			avail: list.filter((l) => l.status === 'tersedia').length
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [crud.rows, i18n.locale]);

	const columns = [
		{ key: 'title', label: t('dash.listing.col.title'), sortable: true },
		{ key: 'type', label: t('dash.listing.col.type'), hideBelow: 'lg' },
		{ key: 'price', label: t('dash.listing.col.price'), sortable: true, align: 'right' },
		{ key: 'size', label: t('dash.listing.col.size'), hideBelow: 'md', align: 'right' },
		{ key: 'area', label: t('dash.listing.col.area'), sortable: true, hideBelow: 'lg' },
		{ key: 'status', label: t('dash.listing.col.status'), sortable: true }
	];
	function cell(r, col) {
		switch (col.key) {
			case 'title':
				return (
					<div className="flex min-w-0 items-center gap-3">
						<span className="hidden size-11 shrink-0 overflow-hidden rounded-xl sm:block">
							<Photo name={r.photo} alt="" sizes="44px" />
						</span>
						<span className="min-w-0">
							<span className="block max-w-[15rem] truncate font-semibold">{r.title}</span>
							<span className="block text-xs text-muted">{`${r.id}, ${t(`deal.${r.deal}`)}`}</span>
						</span>
					</div>
				);
			case 'type':
				return t(`type.${r.type}`);
			case 'price':
				return (
					<span className="font-semibold whitespace-nowrap tabular-nums">
						{formatRupiah(r.price)}
						{r.deal === 'sewa' && <span className="text-xs font-normal text-muted">{` / ${t('unit.bulan')}`}</span>}
					</span>
				);
			case 'size':
				return <span className="text-muted tabular-nums">{r.type === 'tanah' ? `${r.lt}` : r.lt ? `${r.lt} / ${r.lb}` : `${r.lb}`}</span>;
			case 'status':
				return (
					<Badge tone={STATUS_TONE[r.status]} dot>
						{t(`status.${r.status}`)}
					</Badge>
				);
			default:
				return r[col.key];
		}
	}

	return (
		<>
			<title>{`${t('nav.listing')} | ${t('brand.name')}`}</title>
			<PageHeader
				title={t('nav.listing')}
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('dash.listing.add')}
					</Button>
				}
			/>
			<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile label={t('dash.listing.s.status')} value={stat.avail} sub={t('dash.listing.s.available')}>
					<SegBar parts={stat.byStatus.map((p, i) => ({ ...p, color: COLORS[i] }))} />
				</Tile>
				<Tile label={t('dash.listing.s.type')} value={crud.rows.length} sub={stat.byType.map((p) => `${p.label} ${p.value}`).join(', ')}>
					<SegBar parts={stat.byType.map((p, i) => ({ ...p, color: COLORS[i] }))} />
				</Tile>
				<Tile label={t('dash.listing.s.avg')} value={formatRupiahShort(stat.avg, i18n.intl)} sub={t('dash.listing.s.avgSub')}>
					<Sparkline data={[2.1, 2.2, 2.15, 2.3, 2.28, 2.4, 2.46]} ariaLabel={t('dash.listing.s.avg')} className="!w-full" width={160} />
				</Tile>
				<Tile label={t('dash.listing.s.stale')} value={stat.stale} sub={t('dash.listing.s.staleSub', { n: stat.avail })}>
					<Meter value={stat.stale} max={Math.max(1, stat.avail)} color="var(--c4)" label={t('dash.listing.s.stale')} />
				</Tile>
			</div>

			<Card>
				<DataTable
					rows={rows}
					columns={columns}
					searchKeys={['title', 'id', 'area', 'agent']}
					searchPlaceholder={t('dash.listing.search')}
					pageSize={8}
					cell={cell}
					toolbar={
						<>
							<Select aria-label={t('dash.listing.col.type')} value={type} onChange={(e) => setType(e.target.value)} options={filterOpts(LISTING_TYPES, 'type')} className="w-36" />
							<Select aria-label={t('dash.listing.col.status')} value={status} onChange={(e) => setStatus(e.target.value)} options={filterOpts(LISTING_STATUSES, 'status')} className="w-36" />
						</>
					}
					actions={(r) => (
						<div className="inline-flex gap-1">
							<Button variant="ghost" size="icon" className="size-10" aria-label={t('action.edit')} title={t('action.edit')} onClick={() => crud.openEdit(r)}>
								<Pencil className="size-4" aria-hidden="true" />
							</Button>
							<Button variant="ghost" size="icon" className="size-10 text-bad" aria-label={t('action.delete')} title={t('action.delete')} onClick={() => crud.askDelete({ id: r.id, name: r.title })}>
								<Trash2 className="size-4" aria-hidden="true" />
							</Button>
						</div>
					)}
				/>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('dash.listing.edit') : t('dash.listing.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="listing-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="listing-form" onSubmit={crud.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input className="sm:col-span-2" label={t('dash.listing.col.title')} required {...crud.field('title')} />
					<Select label={t('dash.listing.col.type')} options={opts(LISTING_TYPES, 'type')} {...crud.field('type')} />
					<Select label={t('dash.listing.f.deal')} options={opts(['jual', 'sewa'], 'deal')} {...crud.field('deal')} />
					<Input className="sm:col-span-2" label={t('dash.listing.col.price')} type="number" inputMode="numeric" min="0" required {...crud.field('price')} />
					<Input label={t('dash.listing.f.lt')} type="number" inputMode="numeric" min="0" {...crud.field('lt')} />
					<Input label={t('dash.listing.f.lb')} type="number" inputMode="numeric" min="0" {...crud.field('lb')} />
					<Select label={t('dash.listing.col.area')} options={plain(AREAS)} {...crud.field('area')} />
					<Select label={t('dash.listing.f.agent')} options={plain(agentNames)} {...crud.field('agent')} />
					<Select className="sm:col-span-2" label={t('dash.listing.col.status')} options={opts(LISTING_STATUSES, 'status')} {...crud.field('status')} />
				</form>
			</Modal>
			<ConfirmModal item={crud.deleting} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
