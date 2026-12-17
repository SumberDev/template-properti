/**
 * Panel penutup dengan "kursor cair": jejak warna lembut (Canvas 2D + blur CSS) mengikuti kursor.
 * Hanya di desktop berkursor halus tanpa reduced-motion; selain itu gradien statis. Berhenti saat tidak terlihat.
 * Teks selalu berada di kartu solid di atas kanvas.
 */
import { useEffect, useRef } from 'react';

export default function FluidPanel({ children, className = '' }) {
	const hostRef = useRef(/** @type {HTMLDivElement | null} */ (null));
	const cvRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));

	useEffect(() => {
		const host = hostRef.current;
		const cv = cvRef.current;
		if (!host || !cv) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
			cv.hidden = true;
			return;
		}
		const ctx = cv.getContext('2d');
		if (!ctx) return;
		let blobs = /** @type {{ x: number, y: number, r: number, life: number, c: number }[]} */ ([]);
		let raf = 0;
		let visible = false;
		let last = /** @type {{ x: number, y: number } | null} */ (null);
		let cIdx = 0;
		let colors = ['#c2693d', '#5a8f78', '#d8b878'];
		const readColors = () => {
			const s = getComputedStyle(document.documentElement);
			colors = ['--c1', '--c2', '--c3'].map((v) => s.getPropertyValue(v).trim() || '#c2693d');
		};
		readColors();
		const mo = new MutationObserver(readColors);
		mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

		const size = () => {
			cv.width = host.clientWidth;
			cv.height = host.clientHeight;
		};
		size();
		const ro = new ResizeObserver(size);
		ro.observe(host);

		const draw = () => {
			raf = 0;
			ctx.clearRect(0, 0, cv.width, cv.height);
			for (const b of blobs) {
				b.life -= 0.012;
				b.r *= 0.996;
				ctx.globalAlpha = Math.max(0, b.life) * 0.75;
				ctx.fillStyle = colors[b.c];
				ctx.beginPath();
				ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
				ctx.fill();
			}
			blobs = blobs.filter((b) => b.life > 0);
			if (blobs.length && visible) raf = requestAnimationFrame(draw);
		};
		const add = (x, y, speed) => {
			blobs.push({ x, y, r: 24 + Math.min(40, speed * 0.5), life: 1, c: cIdx++ % 3 });
			if (blobs.length > 70) blobs.shift();
			if (!raf && visible) raf = requestAnimationFrame(draw);
		};
		/** @param {PointerEvent} e */
		const onMove = (e) => {
			const r = host.getBoundingClientRect();
			const x = e.clientX - r.left;
			const y = e.clientY - r.top;
			if (last) {
				const dx = x - last.x;
				const dy = y - last.y;
				const d = Math.hypot(dx, dy);
				const n = Math.min(6, Math.floor(d / 18));
				for (let i = 1; i <= n; i++) add(last.x + (dx * i) / (n + 1), last.y + (dy * i) / (n + 1), d);
				if (d > 6) add(x, y, d);
			}
			last = { x, y };
		};
		const onLeave = () => {
			last = null;
		};
		const io = new IntersectionObserver(([en]) => {
			visible = en.isIntersecting;
			if (!visible) {
				cancelAnimationFrame(raf);
				raf = 0;
			}
		});
		io.observe(host);
		host.addEventListener('pointermove', onMove);
		host.addEventListener('pointerleave', onLeave);
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			ro.disconnect();
			mo.disconnect();
			host.removeEventListener('pointermove', onMove);
			host.removeEventListener('pointerleave', onLeave);
		};
	}, []);

	return (
		<div
			ref={hostRef}
			className={`relative isolate overflow-hidden rounded-[2rem] ${className}`}
			style={{ background: 'radial-gradient(circle at 12% 18%, var(--c3) 0, transparent 42%), radial-gradient(circle at 88% 82%, var(--c2) 0, transparent 46%), radial-gradient(circle at 70% 12%, var(--c1) 0, transparent 34%), var(--sand)' }}
		>
			<canvas ref={cvRef} className="pointer-events-none absolute inset-0 -z-10 size-full opacity-80 blur-[18px]" aria-hidden="true"></canvas>
			{children}
		</div>
	);
}
