/**
 * Grafik SVG buatan sendiri. Warna dari token --c1..--c5 (ikut tema gelap). Lebar viewBox 360 supaya huruf tetap terbaca di HP.
 * Sparkline, Gauge, StackedBars, Donut, HBars, Funnel, Heatmap.
 */
import { useId, useState } from 'react';

const FUNNEL = [
	['var(--primary)', 'var(--primary-fg)'],
	['var(--accent)', 'var(--accent-fg)'],
	['var(--sand-deep)', 'var(--fg)'],
	['var(--clay)', 'var(--page)']
];
export const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

/** @param {{ data: number[], color?: string, width?: number, height?: number, className?: string, ariaLabel: string }} props */
export function Sparkline({ data, color = 'var(--c1)', width = 96, height = 32, className = '', ariaLabel }) {
	const id = useId();
	const max = Math.max(...data);
	const min = Math.min(...data);
	const span = Math.max(1, max - min);
	const pts = data.map((v, i) => [(i / (data.length - 1)) * (width - 4) + 2, height - 4 - ((v - min) / span) * (height - 8)]);
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
	const last = pts[pts.length - 1];
	return (
		<svg viewBox={`0 0 ${width} ${height}`} className={`h-8 w-24 shrink-0 ${className}`} role="img" aria-label={ariaLabel}>
			<defs>
				<linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={color} stopOpacity="0.28" />
					<stop offset="1" stopColor={color} stopOpacity="0" />
				</linearGradient>
			</defs>
			<path d={`${d} L${width - 2} ${height} L2 ${height} Z`} fill={`url(#${id})`} />
			<path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx={last[0]} cy={last[1]} r="2.8" fill={color} />
		</svg>
	);
}

/** Gauge setengah lingkaran. @param {{ value: number, max: number, display: string, label: string, ariaLabel: string, color?: string }} props */
export function Gauge({ value, max, display, label, ariaLabel, color = 'var(--c1)' }) {
	const r = 90;
	const cx = 130;
	const cy = 118;
	const frac = Math.max(0, Math.min(1, value / max));
	const arc = (f) => {
		const a = Math.PI * (1 - f);
		return `${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`;
	};
	return (
		<svg viewBox="0 0 260 150" className="mx-auto h-auto w-full max-w-[17rem]" role="img" aria-label={ariaLabel}>
			<path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--line)" strokeWidth="18" strokeLinecap="round" />
			{frac > 0 && <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${arc(frac)}`} fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" />}
			{[0, 0.25, 0.5, 0.75, 1].map((f) => {
				const a = Math.PI * (1 - f);
				return <line key={f} x1={cx + (r - 24) * Math.cos(a)} y1={cy - (r - 24) * Math.sin(a)} x2={cx + (r - 30) * Math.cos(a)} y2={cy - (r - 30) * Math.sin(a)} stroke="var(--muted)" strokeWidth="1.5" />;
			})}
			<text x={cx} y={cy - 18} textAnchor="middle" className="fill-fg text-[32px] font-semibold">
				{display}
			</text>
			<text x={cx} y={cy + 6} textAnchor="middle" className="fill-muted text-[12px]">
				{label}
			</text>
		</svg>
	);
}

/** Batang bertumpuk. data: [{ label, values: number[] }]. @param {{ data: { label: string, values: number[] }[], series: string[], format: (v:number)=>string, ariaLabel: string, height?: number }} props */
export function StackedBars({ data, series, format, ariaLabel, height = 200 }) {
	const [hover, setHover] = useState(/** @type {number | null} */ (null));
	const W = 360;
	const pad = { t: 22, r: 6, b: 26, l: 40 };
	const innerW = W - pad.l - pad.r;
	const innerH = height - pad.t - pad.b;
	const totals = data.map((d) => d.values.reduce((s, v) => s + v, 0));
	const m = Math.max(1, ...totals);
	const mag = 10 ** Math.floor(Math.log10(m));
	const max = Math.ceil((m * 1.05) / (mag / 2)) * (mag / 2);
	const slot = innerW / data.length;
	const bw = Math.min(30, slot * 0.6);
	return (
		<div>
			<svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full select-none" role="img" aria-label={ariaLabel}>
				{[0, 0.5, 1].map((f) => (
					<g key={f}>
						<line x1={pad.l} x2={W - pad.r} y1={pad.t + innerH * (1 - f)} y2={pad.t + innerH * (1 - f)} stroke="var(--line)" strokeDasharray={f === 0 ? undefined : '2 4'} />
						<text x={pad.l - 6} y={pad.t + innerH * (1 - f)} dy="0.32em" textAnchor="end" className="fill-muted text-[10px] tabular-nums">
							{format(max * f)}
						</text>
					</g>
				))}
				{data.map((d, i) => {
					let y = pad.t + innerH;
					const x = pad.l + slot * i + (slot - bw) / 2;
					return (
						<g key={d.label} role="presentation" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} opacity={hover == null || hover === i ? 1 : 0.5}>
							<rect x={pad.l + slot * i} y={pad.t} width={slot} height={innerH} fill="transparent" />
							{d.values.map((v, si) => {
								const h = (v / max) * innerH;
								y -= h;
								return <rect key={series[si]} x={x} y={y} width={bw} height={Math.max(0, h - 1)} rx={si === d.values.length - 1 ? 5 : 1} fill={COLORS[si]} />;
							})}
							{hover === i && (
								<text x={x + bw / 2} y={y - 6} textAnchor="middle" className="fill-fg text-[11px] font-semibold tabular-nums">
									{format(totals[i])}
								</text>
							)}
							<text x={x + bw / 2} y={height - 8} textAnchor="middle" className="fill-muted text-[10px]">
								{d.label}
							</text>
						</g>
					);
				})}
			</svg>
			<Legend items={series.map((s, i) => ({ label: s, color: COLORS[i] }))} />
		</div>
	);
}

export function Legend({ items }) {
	return (
		<ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
			{items.map((it) => (
				<li key={it.label} className="inline-flex items-center gap-1.5">
					<span className="size-2.5 rounded-full" style={{ background: it.color }} aria-hidden="true"></span>
					{it.label}
				</li>
			))}
		</ul>
	);
}

/** Donat. @param {{ data: { label: string, value: number }[], centerValue: string, centerLabel: string, ariaLabel: string, format?: (v:number)=>string }} props */
export function Donut({ data, centerValue, centerLabel, ariaLabel, format = (v) => String(v) }) {
	const [hover, setHover] = useState(/** @type {number | null} */ (null));
	const total = data.reduce((s, d) => s + d.value, 0) || 1;
	const r = 52;
	const c = 2 * Math.PI * r;
	let acc = 0;
	return (
		<div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:flex-nowrap">
			<svg viewBox="0 0 140 140" className="size-36 shrink-0" role="img" aria-label={ariaLabel}>
				<g transform="rotate(-90 70 70)">
					<circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="18" />
					{data.map((d, i) => {
						const len = (d.value / total) * c;
						const el = (
							<circle
								key={d.label}
								cx="70"
								cy="70"
								r={r}
								fill="none"
								stroke={COLORS[i]}
								strokeWidth={hover === i ? 21 : 18}
								strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
								strokeDashoffset={-acc}
								onPointerEnter={() => setHover(i)}
								onPointerLeave={() => setHover(null)}
							/>
						);
						acc += len;
						return el;
					})}
				</g>
				<text x="70" y="68" textAnchor="middle" className="fill-fg text-[20px] font-semibold">
					{hover == null ? centerValue : `${Math.round((data[hover].value / total) * 100)}%`}
				</text>
				<text x="70" y="84" textAnchor="middle" className="fill-muted text-[9px]">
					{hover == null ? centerLabel : data[hover].label}
				</text>
			</svg>
			<ul className="grid min-w-0 flex-1 grid-cols-1 gap-1.5 text-sm">
				{data.map((d, i) => (
					<li key={d.label} className="flex items-center gap-2" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
						<span className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[i] }} aria-hidden="true"></span>
						<span className="min-w-0 flex-1 truncate text-muted">{d.label}</span>
						<span className="font-semibold tabular-nums">{format(d.value)}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

/** Bar horizontal peringkat. @param {{ data: { label: string, value: number }[], format?: (v:number)=>string, ariaLabel: string, color?: string }} props */
export function HBars({ data, format = (v) => String(v), ariaLabel, color = 'var(--c2)' }) {
	const max = Math.max(1, ...data.map((d) => d.value));
	return (
		<ul className="grid grid-cols-1 gap-2.5" role="img" aria-label={ariaLabel}>
			{data.map((d, i) => (
				<li key={d.label} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm">
					<span className="truncate text-muted">{d.label}</span>
					<span className="h-3 overflow-hidden rounded-full bg-surface-2">
						<span className="block h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? 'var(--c1)' : color }}></span>
					</span>
					<span className="min-w-[2.5rem] text-right font-semibold tabular-nums">{format(d.value)}</span>
				</li>
			))}
		</ul>
	);
}

/** Funnel horizontal. @param {{ steps: { label: string, value: number }[], ariaLabel: string }} props */
export function Funnel({ steps, ariaLabel }) {
	const max = Math.max(1, steps[0]?.value ?? 1);
	return (
		<ol className="grid grid-cols-1 gap-1.5" role="img" aria-label={ariaLabel}>
			{steps.map((s, i) => (
				<li key={s.label} className="flex items-center gap-3">
					<div className="flex h-9 items-center justify-end rounded-r-2xl pr-3 text-sm font-semibold tabular-nums" style={{ width: `${Math.max(14, (s.value / max) * 100)}%`, background: FUNNEL[Math.min(i, 3)][0], color: FUNNEL[Math.min(i, 3)][1] }}>
						{s.value}
					</div>
					<span className="shrink-0 text-xs text-muted">{s.label}</span>
				</li>
			))}
		</ol>
	);
}

/** Heatmap hari x jam. @param {{ rows: string[], cols: string[], values: number[][], ariaLabel: string, unit: string }} props */
export function Heatmap({ rows, cols, values, ariaLabel, unit }) {
	const max = Math.max(1, ...values.flat());
	return (
		<div role="img" aria-label={ariaLabel} className="overflow-hidden">
			<div className="grid gap-1" style={{ gridTemplateColumns: `2rem repeat(${cols.length}, minmax(0, 1fr))` }}>
				<span></span>
				{cols.map((c, ci) => (
					<span key={ci} className="text-center text-[10px] text-muted tabular-nums">
						{c}
					</span>
				))}
				{rows.map((r, ri) => (
					<div key={r} className="contents">
						<span className="self-center text-[11px] text-muted">{r}</span>
						{values[ri].map((v, ci) => (
							<span
								key={ci}
								title={`${r} ${cols[ci]}: ${v} ${unit}`}
								className="aspect-square rounded-md"
								style={{ background: v === 0 ? 'var(--surface-2)' : `color-mix(in oklab, var(--c1) ${20 + (v / max) * 80}%, var(--surface))` }}
							></span>
						))}
					</div>
				))}
			</div>
		</div>
	);
}
