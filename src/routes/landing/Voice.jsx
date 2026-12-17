/** Ulasan bergulir satu per satu di samping foto rumah, lalu galeri "yang sudah ditempati". */
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Photo from './Photo.jsx';
import { Wave } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';

export default function Voice() {
	const items = tm('landing.voice.items');
	const gallery = tm('landing.gallery.items');
	const [i, setI] = useState(0);
	const cur = items[i];
	const go = (d) => setI((v) => (v + d + items.length) % items.length);
	const shapes = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-[1/1]', 'aspect-[4/5]'];
	return (
		<section id="ulasan" className="bg-surface-2">
			<div className="text-page">
				<Wave variant={0} className="rotate-180" />
			</div>
			<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
				<div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
					<div className="lg:col-span-5">
						<div className="mx-auto aspect-[4/5] max-w-sm overflow-hidden rounded-[2rem] border border-line lg:max-w-none">
							<Photo name="foto-09" alt={t('landing.voice.photoAlt')} sizes="(min-width: 1024px) 40vw, 90vw" />
						</div>
					</div>
					<div className="min-w-0 lg:col-span-7">
						<h2 className="text-3xl leading-tight sm:text-4xl">{t('landing.voice.title')}</h2>
						<figure className="mt-6" aria-live="polite">
							<span className="block font-display text-7xl leading-none text-primary" aria-hidden="true">
								{'“'}
							</span>
							<blockquote className="-mt-4 font-display text-xl leading-relaxed sm:text-2xl lg:text-[1.7rem]">{cur.quote}</blockquote>
							<figcaption className="mt-5">
								<span className="block font-semibold">{cur.name}</span>
								<span className="block text-sm text-muted">{cur.meta}</span>
							</figcaption>
						</figure>
						<div className="mt-6 flex items-center gap-3">
							<button type="button" onClick={() => go(-1)} aria-label={t('landing.voice.prev')} className="grid size-11 place-items-center rounded-full border border-line bg-surface hover:border-primary">
								<ChevronLeft className="size-5" aria-hidden="true" />
							</button>
							<button type="button" onClick={() => go(1)} aria-label={t('landing.voice.next')} className="grid size-11 place-items-center rounded-full border border-line bg-surface hover:border-primary">
								<ChevronRight className="size-5" aria-hidden="true" />
							</button>
							<span className="text-sm text-muted tabular-nums">{t('landing.voice.count', { n: i + 1, total: items.length })}</span>
						</div>
					</div>
				</div>

				<h3 className="mt-16 text-2xl sm:text-3xl">{t('landing.gallery.title')}</h3>
				<ul className="mt-6 grid grid-cols-2 items-start gap-4 lg:grid-cols-4">
					{gallery.map((g, k) => (
						<li key={g.photo} className={`min-w-0 ${k % 2 ? 'lg:mt-8' : ''}`}>
							<div className={`${shapes[k]} overflow-hidden rounded-[1.5rem] border border-line`}>
								<Photo name={g.photo} alt={g.alt} sizes="(min-width: 1024px) 24vw, 46vw" />
							</div>
							<p className="mt-2 text-sm text-muted">{g.cap}</p>
						</li>
					))}
				</ul>
			</div>
			<div className="text-page">
				<Wave variant={1} />
			</div>
		</section>
	);
}
