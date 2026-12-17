/**
 * Layar imersif: adegan 3D memenuhi viewport (sticky) dan kamera berpindah antar stasiun mengikuti scroll.
 * Teks selalu berada di panel solid. Fallback: panorama SVG.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import ThreeCanvas from '../../lib/three/ThreeCanvas.jsx';
import Button from '../../lib/components/Button.jsx';
import Photo from './Photo.jsx';
import { HouseFallback } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';

const loadScene = () => import('../../lib/three/scenes/rumah.js');

function stepFor(p) {
	return p < 0.17 ? 0 : p < 0.5 ? 1 : p < 0.83 ? 2 : 3;
}

function Dunes() {
	return (
		<svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[52%] w-full" aria-hidden="true">
			<path d="M0 170 C 200 90, 380 190, 620 130 S 1000 60, 1200 140 S 1380 170, 1440 120 L1440 400 L0 400 Z" fill="var(--sand)" />
			<path d="M0 260 C 240 200, 420 290, 700 230 S 1100 190, 1440 250 L1440 400 L0 400 Z" fill="var(--sand-deep)" opacity="0.85" />
		</svg>
	);
}

export default function Stage() {
	const stations = tm('landing.stations');
	const [step, setStep] = useState(0);
	const stageRef = useRef(/** @type {HTMLElement | null} */ (null));

	useEffect(() => {
		let raf = 0;
		const calc = () => {
			raf = 0;
			const el = stageRef.current;
			if (!el) return;
			const r = el.getBoundingClientRect();
			const stick = el.firstElementChild ? el.firstElementChild.getBoundingClientRect().height : window.innerHeight;
			const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - stick)));
			setStep(stepFor(p));
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(calc);
		};
		calc();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			cancelAnimationFrame(raf);
		};
	}, []);

	function goTo(i) {
		const el = stageRef.current;
		if (!el) return;
		const stick = el.firstElementChild ? el.firstElementChild.getBoundingClientRect().height : window.innerHeight;
		const top = el.getBoundingClientRect().top + window.scrollY;
		const span = el.offsetHeight - stick;
		window.scrollTo({ top: top + (span * (i === 0 ? 0 : i === 1 ? 0.34 : i === 2 ? 0.67 : 1)) - (i === 0 ? 0 : -2), behavior: 'smooth' });
	}

	const panel = 'col-start-1 row-start-1 w-full max-w-[26rem] self-end rounded-[1.5rem] border border-line bg-surface p-5 shadow-2xl sd-station sm:p-6';

	return (
		<section ref={stageRef} data-stage className="sd-sky relative h-[430svh] sm:h-[460svh]">
			<div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-hidden">
				<Dunes />
				<div className="absolute inset-0">
					<ThreeCanvas load={loadScene} label={t('landing.hero.sceneLabel')} className="size-full" fallback={<HouseFallback />} />
				</div>

				<div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 grid p-2.5 sm:p-6 lg:p-10">
					<div className={`${panel} pointer-events-auto`} data-active={step === 0}>
						<h1 className="font-display text-[1.7rem] leading-[1.12] text-fg sm:text-4xl">{t('landing.hero.title')}</h1>
						<p className="mt-3 text-[15px] leading-relaxed text-muted">{t('landing.hero.text')}</p>
						<div className="mt-4 flex flex-wrap items-center gap-2.5">
							<Button href="#survei" size="lg">
								{t('landing.site.cta')}
							</Button>
							<Button href="#listing" size="lg" variant="outline">
								{t('landing.hero.listing')}
							</Button>
						</div>
						<p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
							<ArrowDown className="size-3.5" aria-hidden="true" />
							{t('landing.hero.hint')}
						</p>
					</div>

					{stations.map((s, i) => (
						<div key={s.tag} className={`${panel} ${step === i + 1 ? 'pointer-events-auto' : ''}`} data-active={step === i + 1} aria-hidden={step !== i + 1}>
							<div className="flex gap-4 sm:block">
								<div className="min-w-0 flex-1 sm:order-2">
									<span className="inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-soft-fg">{s.tag}</span>
									<h2 className="mt-2 font-display text-xl leading-snug text-fg sm:text-2xl">{s.title}</h2>
									<p className="mt-2 hidden text-sm leading-relaxed text-muted sm:block">{s.text}</p>
									<ul className="mt-3 grid grid-cols-1 gap-1.5">
										{s.rows.map(([name, price]) => (
											<li key={name} className="flex items-baseline gap-2 text-sm">
												<span className="min-w-0">{name}</span>
												<span className="sd-leader"></span>
												<span className="font-semibold whitespace-nowrap tabular-nums">{price}</span>
											</li>
										))}
									</ul>
									<a href={s.href} tabIndex={step === i + 1 ? 0 : -1} className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
										{s.link}
										<ArrowRight className="size-4" aria-hidden="true" />
									</a>
								</div>
								<div className="size-24 shrink-0 self-start overflow-hidden rounded-2xl sm:order-1 sm:mb-4 sm:aspect-[16/9] sm:size-auto">
									<Photo name={s.photo} alt={s.alt} sizes="(min-width: 640px) 26rem, 96px" />
								</div>
							</div>
						</div>
					))}
				</div>

				<div className="absolute top-[16%] right-0 z-10 flex flex-col items-center sm:top-1/2 sm:right-3 sm:-translate-y-1/2" role="group" aria-label={t('landing.hero.rail')}>
					{[t('landing.site.cta'), ...stations.map((s) => s.name)].map((name, i) => (
						<button key={name} type="button" onClick={() => goTo(i)} aria-label={t('landing.hero.railGo', { n: i + 1, name })} aria-current={step === i ? 'step' : undefined} className="grid size-11 place-items-center">
							<span className={`block rounded-full border-2 border-primary transition-all ${step === i ? 'h-6 w-2.5 bg-primary' : 'size-2.5 bg-surface'}`}></span>
						</button>
					))}
				</div>
			</div>
		</section>
	);
}
