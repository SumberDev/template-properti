/** Transaksi: booking fee, KPR/tunai, progres berkas (booking, pemberkasan, bank, AJB, balik nama, kunci). */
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
import { makeDeals, PAY_METHODS, DEAL_STEPS, agentNames } from '../../lib/data/estate.js';
import { formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { opts, filterOpts, plain } from '../../lib/utils/opts.js';
import { useCrud } from '../../lib/utils/crud.js';
import { i18n, t } from '../../lib/i18n/index.js';

const initial = makeDeals();
const DEAL_STATUS = ['berjalan', 'selesai', 'batal'];
const EMPTY = { buyer: '', listing: '', price: '', fee: '', payment: 'kpr', step: '0', agent: agentNames[0], status: 'berjalan' };

function Steps({ step }) {
	return (
		<div className="min-w-[8.5rem]" role="img" aria-label={`${t(`step.${DEAL_STEPS[step]}`)}, ${step + 1}/6`}>
			<div className="flex gap-1">
				{DEAL_STEPS.map((s, i) => (
					<span key={s} className="h-2 flex-1 rounded-full" style={{ background: i <= step ? (step === 5 ? 'var(--c2)' : 'var(--c1)') : 'var(--line)' }}></span>
				))}
			</div>
			<span className="mt-1 block text-xs text-muted">{t(`step.${DEAL_STEPS[step]}`)}</span>
		</div>
	);
}

export default function Transaksi() {
	const crud = useCrud(initial, {
		empty: EMPTY,
		prefix: 'TRX',
		toForm: (r) => ({ buyer: r.buyer, listing: r.listing, price: String(r.price), fee: String(r.fee), payment: r.payment, step: String(r.step), agent: r.agent, status: r.status }),
		validate: (f) => {
			const e = {};
			if (f.buyer.trim().length < 3) e.buyer = t('validation.required');
			if (f.listing.trim().length < 3) e.listing = t('validation.required');
			if (!(Number(f.price) > 0)) e.price = t('validation.positive');
			if (!(Number(f.fee) > 0)) e.fee = t('validation.positive');
			return e;
		},
		build: (f) => ({ ...f, price: Number(f.price), fee: Number(f.fee), step: Number(f.step), date: new Date('2026-12-01T09:00:00+07:00').toISOString() })
	});
	const [pay, setPay] = useState('all');
	const [status, setStatus] = useState('all');
	const rows = crud.rows.filter((r) => (pay === 'all' || r.payment === pay) && (status === 'all' || r.status === status));

	const stat = useMemo(() => {
		const list = crud.rows;
		const run = list.filter((r) => r.status === 'berjalan');
		return {
			run: run.length,
			value: run.reduce((s, r) => s + r.price, 0),
			fee: list.reduce((s, r) => s + r.fee, 0),
			byPay: PAY_METHODS.map((m) => ({ label: t(`pay.${m}`), value: list.filter((r) => r.payment === m).length })),
			bySteps: DEAL_STEPS.map((_, i) => run.filter((r) => r.step === i).length)
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [crud.rows, i18n.locale]);
	const maxStep = Math.max(1, ...stat.bySteps);

	const columns = [
		{ key: 'buyer', label: t('dash.trx.col.buyer'), sortable: true },
		{ key: 'price', label: t('dash.trx.col.price'), sortable: true, align: 'right' },
		{ key: 'payment', label: t('dash.trx.col.pay'), hideBelow: 'lg' },
		{ key: 'step', label: t('dash.trx.col.step'), sortable: true, hideBelow: 'md' },
		{ key: 'status', label: t('dash.listing.col.status'), sortable: true }
	];
	const cell = (r, col) => {
		switch (col.key) {
			case 'buyer':
				return (
					<>
						<span className="block font-semibold">{r.buyer}</span>
						<span className="block max-w-[15rem] truncate text-xs text-muted">{`${r.id}, ${r.listing}`}</span>
					</>
				);
			case 'price':
				return (
					<>
						<span className="block font-semibold whitespace-nowrap tabular-nums">{formatRupiah(r.price)}</span>
						<span className="block text-xs text-muted tabular-nums">{`${t('dash.trx.fee')} ${formatRupiahShort(r.fee, i18n.intl)}`}</span>
					</>
				);
			case 'payment':
				return t(`pay.${r.payment}`);
			case 'step':
				return <Steps step={r.step} />;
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

	return (
		<>
			<title>{`${t('nav.transaksi')} | ${t('brand.name')}`}</title>
			<PageHeader
				title={t('nav.transaksi')}
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('dash.trx.add')}
					</Button>
				}
			/>
			<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile label={t('dash.trx.s.run')} value={stat.run} sub={formatRupiahShort(stat.value, i18n.intl)}>
					<Meter value={stat.run} max={Math.max(1, crud.rows.length)} color="var(--c1)" label={t('dash.trx.s.run')} />
				</Tile>
				<Tile label={t('dash.trx.s.pay')} value={`${stat.byPay[0].value} ${t('pay.kpr')}`} sub={stat.byPay.slice(1).map((p) => `${p.label} ${p.value}`).join(', ')}>
					<SegBar parts={stat.byPay.map((p, i) => ({ ...p, color: COLORS[i] }))} />
				</Tile>
				<Tile label={t('dash.trx.s.fee')} value={formatRupiahShort(stat.fee, i18n.intl)} sub={t('dash.trx.s.feeSub')}>
					<Sparkline data={[8, 11, 9, 14, 13, 17, 19]} color="var(--c2)" ariaLabel={t('dash.trx.s.fee')} className="!w-full" width={160} />
				</Tile>
				<Tile label={t('dash.trx.s.steps')} className="col-span-2 lg:col-span-1">
					<div className="flex h-14 items-end gap-1.5" role="img" aria-label={t('dash.trx.s.steps')}>
						{stat.bySteps.map((n, i) => (
							<span key={DEAL_STEPS[i]} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${t(`step.${DEAL_STEPS[i]}`)}: ${n}`}>
								<span className="text-[10px] font-semibold tabular-nums">{n}</span>
								<span className="w-full rounded-t-md" style={{ height: `${6 + (n / maxStep) * 30}px`, background: i === 5 ? 'var(--c2)' : 'var(--c1)', opacity: 0.45 + i * 0.11 }}></span>
							</span>
						))}
					</div>
				</Tile>
			</div>

			<Card>
				<DataTable
					rows={rows}
					columns={columns}
					searchKeys={['buyer', 'listing', 'id', 'agent']}
					searchPlaceholder={t('dash.trx.search')}
					pageSize={8}
					cell={cell}
					toolbar={
						<>
							<Select aria-label={t('dash.trx.col.pay')} value={pay} onChange={(e) => setPay(e.target.value)} options={filterOpts(PAY_METHODS, 'pay')} className="w-40" />
							<Select aria-label={t('dash.listing.col.status')} value={status} onChange={(e) => setStatus(e.target.value)} options={filterOpts(DEAL_STATUS, 'status')} className="w-36" />
						</>
					}
					actions={(r) => (
						<div className="inline-flex gap-1">
							<Button variant="ghost" size="icon" className="size-10" aria-label={t('action.edit')} title={t('action.edit')} onClick={() => crud.openEdit(r)}>
								<Pencil className="size-4" aria-hidden="true" />
							</Button>
							<Button variant="ghost" size="icon" className="size-10 text-bad" aria-label={t('action.delete')} title={t('action.delete')} onClick={() => crud.askDelete({ id: r.id, name: r.buyer })}>
								<Trash2 className="size-4" aria-hidden="true" />
							</Button>
						</div>
					)}
				/>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('dash.trx.edit') : t('dash.trx.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="trx-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="trx-form" onSubmit={crud.save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Input label={t('dash.trx.col.buyer')} required {...crud.field('buyer')} />
					<Input label={t('dash.trx.f.listing')} required {...crud.field('listing')} />
					<Input label={t('dash.trx.col.price')} type="number" inputMode="numeric" min="0" required {...crud.field('price')} />
					<Input label={t('dash.trx.fee')} type="number" inputMode="numeric" min="0" required {...crud.field('fee')} />
					<Select label={t('dash.trx.col.pay')} options={opts(PAY_METHODS, 'pay')} {...crud.field('payment')} />
					<Select label={t('dash.trx.col.step')} options={DEAL_STEPS.map((s, i) => ({ value: String(i), label: t(`step.${s}`) }))} {...crud.field('step')} />
					<Select label={t('dash.listing.f.agent')} options={plain(agentNames)} {...crud.field('agent')} />
					<Select label={t('dash.listing.col.status')} options={opts(DEAL_STATUS, 'status')} {...crud.field('status')} />
				</form>
			</Modal>
			<ConfirmModal item={crud.deleting} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
