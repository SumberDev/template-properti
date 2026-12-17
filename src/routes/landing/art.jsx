/** Ilustrasi SVG buatan sendiri: gelombang bukit pasir, avatar agen, map berkas, denah kavling, peta kawasan, panorama cadangan. */
import { tm } from '../../lib/i18n/index.js';

/** Gelombang pembatas antar bagian. Warna = currentColor (isi bagian di bawahnya). */
export function Wave({ className = '', flip = false, variant = 0 }) {
	const d = [
		'M0 40 C 180 0, 320 70, 520 36 S 900 4, 1100 38 S 1340 60, 1440 24 L1440 80 L0 80 Z',
		'M0 30 C 220 70, 380 6, 640 40 S 1000 76, 1220 30 S 1380 8, 1440 34 L1440 80 L0 80 Z'
	][variant];
	return (
		<svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-10 w-full sm:h-16 ${flip ? 'rotate-180' : ''} ${className}`} aria-hidden="true">
			<path d={d} fill="currentColor" />
		</svg>
	);
}

const PEOPLE = [
	{ skin: '#c98f68', hair: '#2a1d17', shirt: 'var(--c2)', style: 'hijab' },
	{ skin: '#b87d55', hair: '#1f1713', shirt: 'var(--c1)', style: 'short' },
	{ skin: '#d4a077', hair: '#2b2018', shirt: 'var(--c4)', style: 'short2' },
	{ skin: '#c4895f', hair: '#33231a', shirt: 'var(--c1)', style: 'long' }
];

/** Avatar ilustrasi agen. @param {{ index: number, label: string, className?: string }} props */
export function Avatar({ index, label, className = '' }) {
	const p = PEOPLE[index % PEOPLE.length];
	return (
		<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label}>
			<rect width="120" height="120" fill="var(--sand)" />
			<circle cx="92" cy="26" r="14" fill="var(--sand-deep)" opacity="0.6" />
			<path d="M0 120 C 6 92 30 84 60 84 S 114 92 120 120 Z" fill={p.shirt} />
			<path d="M50 84 L60 100 L70 84 Z" fill="#f6ecdc" />
			<rect x="52" y="68" width="16" height="20" rx="6" fill={p.skin} />
			{p.style === 'long' && <path d="M32 52 C 30 22 90 22 88 52 L92 92 C 80 98 74 84 72 76 L48 76 C 46 84 40 98 28 92 Z" fill={p.hair} />}
			{p.style === 'hijab' && <path d="M30 56 C 28 18 92 18 90 56 C 92 80 84 96 60 96 C 36 96 28 80 30 56 Z" fill="var(--c3)" />}
			<ellipse cx="60" cy="52" rx="19" ry="22" fill={p.skin} />
			{p.style === 'hijab' && <path d="M40 46 C 44 30 76 30 80 46 C 72 40 48 40 40 46 Z" fill="var(--c3)" />}
			{p.style === 'short' && <path d="M40 48 C 38 24 82 22 80 48 C 76 38 66 34 60 34 C 52 34 44 38 40 48 Z" fill={p.hair} />}
			{p.style === 'short2' && <path d="M39 50 C 36 20 84 20 81 50 C 78 40 74 32 60 32 C 46 32 42 40 39 50 Z" fill={p.hair} />}
			{p.style === 'long' && <path d="M40 48 C 42 28 78 28 80 48 C 70 38 50 38 40 48 Z" fill={p.hair} />}
			<circle cx="52" cy="54" r="1.8" fill="#2a1d17" />
			<circle cx="68" cy="54" r="1.8" fill="#2a1d17" />
			<path d="M53 64 Q60 70 67 64" fill="none" stroke="#7a4a35" strokeWidth="2" strokeLinecap="round" />
		</svg>
	);
}

/** Map berkas dengan empat tab. @param {{ label: string }} props */
export function FolderArt({ label }) {
	const tags = tm('landing.fees.folder.tags');
	return (
		<svg viewBox="0 0 360 260" className="h-auto w-full" role="img" aria-label={label}>
			<ellipse cx="180" cy="240" rx="150" ry="10" fill="var(--clay)" opacity="0.18" />
			{tags.map((tag, i) => (
				<g key={tag}>
					<path d={`M${28 + i * 80} 70 h66 q8 0 8 8 v16 h-82 v-16 q0 -8 8 -8 z`} fill={['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'][i]} />
					<text x={28 + i * 80 + 33} y="90" textAnchor="middle" className="text-[13px] font-bold" fill={i === 2 ? 'var(--fg)' : 'var(--page)'}>
						{tag}
					</text>
				</g>
			))}
			<rect x="28" y="94" width="304" height="140" rx="16" fill="var(--sand-deep)" />
			<rect x="52" y="64" width="240" height="120" rx="6" fill="var(--surface)" transform="rotate(-2 172 124)" />
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x="70" y={84 + i * 18} width={i === 0 ? 120 : 190 - i * 14} height="6" rx="3" fill="var(--line)" transform="rotate(-2 172 124)" />
			))}
			<circle cx="262" cy="118" r="16" fill="none" stroke="var(--c1)" strokeWidth="3" transform="rotate(-2 172 124)" />
			<path d="M254 118 l6 6 l11 -12" fill="none" stroke="var(--c1)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-2 172 124)" />
			<path d="M28 120 q0 -12 14 -12 h276 q14 0 14 12 v102 q0 12 -14 12 h-276 q-14 0 -14 -12 z" fill="var(--sand)" />
			<rect x="150" y="168" width="60" height="22" rx="11" fill="var(--c1)" opacity="0.9" />
			<circle cx="180" cy="179" r="5" fill="var(--page)" />
		</svg>
	);
}

/** Denah kavling dengan ukuran sisi. @param {{ label: string, a?: number, b?: number }} props */
export function KavlingArt({ label, a = 10, b = 12 }) {
	return (
		<svg viewBox="0 0 360 260" className="size-full" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
			<rect width="360" height="260" fill="var(--sand)" />
			{Array.from({ length: 10 }, (_, i) => (
				<line key={`h${i}`} x1="0" x2="360" y1={i * 28} y2={i * 28} stroke="var(--sand-deep)" strokeWidth="1" opacity="0.6" />
			))}
			{Array.from({ length: 14 }, (_, i) => (
				<line key={`v${i}`} y1="0" y2="260" x1={i * 28} x2={i * 28} stroke="var(--sand-deep)" strokeWidth="1" opacity="0.6" />
			))}
			<rect x="0" y="206" width="360" height="54" fill="var(--c4)" opacity="0.9" />
			<line x1="0" x2="360" y1="233" y2="233" stroke="var(--sand)" strokeWidth="3" strokeDasharray="16 12" />
			<path d="M96 40 L262 52 L248 192 L84 186 Z" fill="var(--surface)" stroke="var(--c1)" strokeWidth="4" strokeLinejoin="round" />
			<path d="M96 40 L262 52 L248 192 L84 186 Z" fill="var(--c2)" opacity="0.18" />
			<g className="text-[15px] font-bold tabular-nums" fill="var(--fg)">
				<text x="180" y="38" textAnchor="middle">{`${b} m`}</text>
				<text x="268" y="124" textAnchor="start">{`${a} m`}</text>
				<text x="166" y="212" textAnchor="middle">{`${b} m`}</text>
				<text x="76" y="118" textAnchor="end">{`${a} m`}</text>
			</g>
			<g transform="translate(316 48)">
				<circle r="18" fill="var(--surface)" stroke="var(--line)" />
				<path d="M0 -12 L6 6 L0 2 L-6 6 Z" fill="var(--c1)" />
			</g>
		</svg>
	);
}

const PINS = [
	[150, 118],
	[212, 92],
	[112, 188],
	[166, 246],
	[292, 214],
	[334, 148]
];

/** Peta sederhana kawasan. @param {{ label: string, active?: number, onPick?: (i:number)=>void }} props */
export function MapArt({ label, active = 0, onPick }) {
	return (
		<svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label={label}>
			<rect width="400" height="300" rx="28" fill="var(--sand)" />
			<path d="M-10 66 C 90 40, 150 110, 230 70 S 360 40, 410 80" fill="none" stroke="var(--info)" strokeWidth="12" opacity="0.28" strokeLinecap="round" />
			{[40, 90, 150, 215, 270, 330].map((x) => (
				<path key={x} d={`M${x} 0 L${x + 30} 300`} stroke="var(--sand-deep)" strokeWidth="2" opacity="0.7" />
			))}
			{[60, 120, 180, 240].map((y) => (
				<path key={y} d={`M0 ${y} C 120 ${y + 14}, 260 ${y - 14}, 400 ${y + 6}`} stroke="var(--sand-deep)" strokeWidth="2" fill="none" opacity="0.7" />
			))}
			<path d="M0 262 C 120 220, 200 250, 270 190 S 360 120, 410 110" fill="none" stroke="var(--c4)" strokeWidth="9" strokeLinecap="round" />
			<path d="M0 262 C 120 220, 200 250, 270 190 S 360 120, 410 110" fill="none" stroke="var(--sand)" strokeWidth="2" strokeDasharray="10 9" />
			<path d="M20 20 C 90 130, 140 150, 200 170 S 300 270, 330 300" fill="none" stroke="var(--c2)" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
			{PINS.map(([x, y], i) => (
				<g key={i} transform={`translate(${x} ${y})`} onClick={() => onPick?.(i)} className="cursor-pointer" role="presentation">
					{i === active && <circle r="22" fill="var(--c1)" opacity="0.25" />}
					<path d="M0 6 C -14 -8 -14 -22 0 -22 C 14 -22 14 -8 0 6 Z" transform="translate(0 -4)" fill={i === active ? 'var(--c1)' : 'var(--c4)'} />
					<text y="-14" textAnchor="middle" className="text-[11px] font-bold" fill="var(--page)">
						{i + 1}
					</text>
				</g>
			))}
		</svg>
	);
}

/** Panorama cadangan bila WebGL tidak ada: bukit pasir + rumah bergaris. */
export function HouseFallback() {
	return (
		<svg viewBox="0 0 800 500" className="size-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
			<path d="M0 360 C 160 300, 280 330, 420 320 S 680 280, 800 330 L800 500 L0 500 Z" fill="var(--sand)" />
			<path d="M0 410 C 200 360, 360 400, 520 380 S 720 360, 800 390 L800 500 L0 500 Z" fill="var(--sand-deep)" opacity="0.8" />
			<g transform="translate(250 190)">
				<rect x="0" y="90" width="300" height="100" rx="6" fill="var(--surface)" />
				<rect x="20" y="10" width="210" height="90" rx="6" fill="var(--surface)" />
				<path d="M0 12 L125 -52 L250 12 Z" fill="var(--c1)" />
				{[40, 100, 160].map((x) => (
					<rect key={x} x={x} y="34" width="40" height="36" rx="3" fill="var(--c2)" opacity="0.5" />
				))}
				{[24, 200].map((x) => (
					<rect key={x} x={x} y="118" width="50" height="40" rx="3" fill="var(--c2)" opacity="0.5" />
				))}
				<rect x="128" y="122" width="44" height="68" rx="4" fill="var(--c4)" />
				<circle cx="330" cy="150" r="7" fill="var(--c3)" />
			</g>
			<g fill="var(--c2)" opacity="0.85">
				<circle cx="190" cy="270" r="40" />
				<circle cx="226" cy="290" r="28" />
			</g>
		</svg>
	);
}
