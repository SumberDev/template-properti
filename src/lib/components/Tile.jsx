/** Petak ringkasan kecil di atas daftar: label, angka, keterangan satu baris, dan visual mini (children). */
export default function Tile({ label, value, sub, children, className = '' }) {
	return (
		<div className={`flex min-w-0 flex-col justify-between gap-3 rounded-[1.25rem] border border-line bg-surface p-4 shadow-[var(--shadow-card)] ${className}`}>
			<div className="min-w-0">
				<p className="truncate text-xs font-medium text-muted">{label}</p>
				<p className="mt-1 text-2xl leading-none font-semibold tabular-nums sm:text-[1.7rem]">{value}</p>
				{sub && <p className="mt-1.5 truncate text-xs text-muted tabular-nums">{sub}</p>}
			</div>
			{children && <div className="min-w-0">{children}</div>}
		</div>
	);
}

/** Batang progres tipis. @param {{ value: number, max: number, color?: string, label: string }} props */
export function Meter({ value, max, color = 'var(--c1)', label }) {
	return (
		<div role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label} className="h-2 overflow-hidden rounded-full bg-surface-2">
			<div className="h-full rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }}></div>
		</div>
	);
}

/** Batang bersegmen (komposisi). @param {{ parts: { value: number, color: string, label: string }[] }} props */
export function SegBar({ parts }) {
	const total = parts.reduce((s, p) => s + p.value, 0) || 1;
	return (
		<div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(', ')}>
			{parts.map((p) => (
				<span key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} className="min-w-1 first:rounded-l-full last:rounded-r-full"></span>
			))}
		</div>
	);
}
