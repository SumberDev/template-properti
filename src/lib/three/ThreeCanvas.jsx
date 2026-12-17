/**
 * Wrapper Three.js yang AMAN untuk performa. Jangan pernah import 'three' di luar src/lib/three/scenes/.
 *
 * <ThreeCanvas
 *   load={() => import('../lib/three/scenes/hero.js')}
 *   label={t('landing.hero.visualLabel')}
 *   fallback={<div className="...gradien statis..." />}
 *   className="aspect-square w-full"
 * />
 *
 * Perilaku:
 * - Scene di-import dinamis SETELAH halaman idle (chunk terpisah, tidak masuk JS awal).
 * - DPR dibatasi 1.5. Loop berhenti saat di luar layar atau tab tersembunyi.
 * - prefers-reduced-motion: render 1 frame statis, tanpa animasi.
 * - WebGL software (tanpa GPU): 1 frame statis supaya CPU tidak terbebani.
 * - Tanpa WebGL / gagal load: tampilkan prop `fallback`.
 * - Warna diambil dari token tema dan diperbarui saat tema berganti.
 *
 * Kontrak modul scene (export default):
 *   (canvas, { context, width, height, dpr, colors, reducedMotion }) => {
 *     render(timeSeconds), resize(width, height), setColors(colors), dispose(), pointer?(x, y)
 *   }
 */
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../stores/theme.js';
import { readThemeColors } from './colors.js';

/** WebGL ada tapi hanya lewat renderer software (SwiftShader/llvmpipe)? */
function isSoftwareGL() {
	const probe = document.createElement('canvas');
	const gl = /** @type {WebGLRenderingContext | null} */ (probe.getContext('webgl', { failIfMajorPerformanceCaveat: true }));
	if (!gl) return true;
	gl.getExtension('WEBGL_lose_context')?.loseContext();
	return false;
}

/** @param {{ load: () => Promise<{ default: Function }>, label: string, className?: string, maxDpr?: number, fallback?: import('react').ReactNode }} props */
export default function ThreeCanvas({ load, label, className = '', maxDpr = 1.5, fallback = null }) {
	/** @type {['loading' | 'ready' | 'static' | 'fallback', Function]} */
	const [status, setStatus] = useState('loading');
	const boxRef = useRef(/** @type {HTMLDivElement | null} */ (null));
	const canvasRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));
	const instanceRef = useRef(/** @type {any} */ (null));
	const requestFrameRef = useRef(() => {});
	const loadRef = useRef(load);
	const { dark } = useTheme();

	useEffect(() => {
		const cv = canvasRef.current;
		const host = boxRef.current;
		if (!cv || !host) return;
		let disposed = false;
		let raf = 0;
		let inView = false;
		let pageVisible = !document.hidden;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let animate = !reduced;
		const t0 = performance.now();

		const loop = () => {
			raf = 0;
			const instance = instanceRef.current;
			if (!instance || disposed) return;
			instance.render((performance.now() - t0) / 1000);
			if (animate && inView && pageVisible) raf = requestAnimationFrame(loop);
		};
		const requestFrame = () => {
			if (!raf && instanceRef.current) raf = requestAnimationFrame(loop);
		};
		requestFrameRef.current = requestFrame;

		const io = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			if (inView) requestFrame();
		});
		io.observe(host);

		const onVis = () => {
			pageVisible = !document.hidden;
			if (pageVisible) requestFrame();
		};
		document.addEventListener('visibilitychange', onVis);

		const ro = new ResizeObserver(() => {
			if (!instanceRef.current) return;
			instanceRef.current.resize(host.clientWidth, host.clientHeight);
			requestFrame();
		});
		ro.observe(host);

		/** @param {PointerEvent} e */
		const onPointer = (e) => {
			const instance = instanceRef.current;
			if (!instance?.pointer || !animate) return;
			const r = host.getBoundingClientRect();
			instance.pointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
		};
		window.addEventListener('pointermove', onPointer, { passive: true });

		const start = async () => {
			if (disposed) return;
			try {
				const software = isSoftwareGL();
				const context = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
				if (!context) {
					setStatus('fallback');
					return;
				}
				const mod = await loadRef.current();
				if (disposed) return;
				const dpr = Math.min(window.devicePixelRatio || 1, software ? 1 : maxDpr);
				instanceRef.current = mod.default(cv, {
					context,
					width: host.clientWidth,
					height: host.clientHeight,
					dpr,
					colors: readThemeColors(),
					reducedMotion: reduced
				});
				if (software) animate = false;
				setStatus(animate ? 'ready' : 'static');
				requestFrame();
			} catch (err) {
				console.warn('[ThreeCanvas] 3D dimatikan:', err);
				setStatus('fallback');
			}
		};

		const idle = /** @type {any} */ (window).requestIdleCallback;
		const idleId = idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 1200);

		return () => {
			disposed = true;
			if (idle) /** @type {any} */ (window).cancelIdleCallback(idleId);
			else clearTimeout(idleId);
			cancelAnimationFrame(raf);
			io.disconnect();
			ro.disconnect();
			document.removeEventListener('visibilitychange', onVis);
			window.removeEventListener('pointermove', onPointer);
			instanceRef.current?.dispose();
			instanceRef.current = null;
			requestFrameRef.current = () => {};
		};
	}, [maxDpr]);

	// Tema berganti -> perbarui warna scene (kelas .dark sudah terpasang saat efek ini jalan).
	useEffect(() => {
		const instance = instanceRef.current;
		if (!instance) return;
		instance.setColors(readThemeColors());
		requestFrameRef.current();
	}, [dark]);

	return (
		<div ref={boxRef} className={`relative ${className}`} data-three-state={status} role="img" aria-label={label}>
			{(status === 'fallback' || status === 'loading') && <div className="absolute inset-0">{fallback}</div>}
			<canvas
				ref={canvasRef}
				className={`absolute inset-0 size-full transition-opacity duration-200 ${status === 'ready' || status === 'static' ? 'opacity-100' : 'opacity-0'}`}
				aria-hidden="true"
			></canvas>
		</div>
	);
}
