/** Papan listing: tab Dijual / Disewa / Tanah dan ruko, daftar bertitik ala papan menu, foto mengikuti baris yang dipilih. */
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Photo from './Photo.jsx';
import { KavlingArt } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';

export default function Board() {
	const tabs = tm('landing.board.tabs');
	const [tab, setTab] = useState(0);
	const [row, setRow] = useState(0);
	const current = tabs[tab];
	const active = current.rows[Math.min(row, current.rows.length - 1)];

	return (
		<section id="listing" className="px-4 pt-6 pb-20 sm:px-6 sm:pb-28">
			<div className="mx-auto max-w-7xl">
				<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
					<div className="max-w-xl">
						<h2 className="text-3xl leading-tight sm:text-5xl">{t('landing.board.title')}</h2>
						<p className="mt-3 text-muted">{t('landing.board.lead')}</p>
					</div>
					<div role="tablist" className="flex flex-wrap gap-2">
						{tabs.map((tb, i) => (
							<button
								key={tb.id}
								type="button"
								role="tab"
								aria-selected={tab === i}
								onClick={() => {
									setTab(i);
									setRow(0);
								}}
								className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition ${tab === i ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface text-fg hover:border-primary'}`}
							>
								{tb.label}
							</button>
						))}
					</div>
				</div>

				<div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
					<figure className="min-w-0 lg:sticky lg:top-24 lg:self-start">
						<div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-line bg-sand sm:aspect-[3/2]">
							{active.photo !== 'kavling' ? <Photo name={active.photo} alt={active.alt} sizes="(min-width: 1024px) 48vw, 100vw" /> : <KavlingArt label={active.alt} a={active.where === 'Serpong' ? 10 : 12} b={active.where === 'Serpong' ? 12 : 25} />}
							<figcaption className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-2xl bg-surface px-4 py-3 shadow-lg">
								<p className="font-display text-lg leading-tight text-fg">{active.price}</p>
								<p className="mt-0.5 text-sm text-muted">{`${active.where}, ${active.spec}`}</p>
							</figcaption>
						</div>
						{active.photo === 'kavling' && <p className="mt-2 text-xs text-muted">{t('landing.board.landSize')}</p>}
					</figure>

					<div className="min-w-0">
						<ul className="grid grid-cols-1" role="tabpanel">
							{current.rows.map((r, i) => (
								<li key={r.name} className="border-b border-line first:border-t">
									<button type="button" onClick={() => setRow(i)} aria-pressed={row === i} className={`block w-full px-3 py-4 text-left transition sm:px-4 ${row === i ? 'bg-primary-soft' : 'hover:bg-surface-2'}`}>
										<span className="flex items-baseline gap-3">
											<span className="min-w-0 font-display text-lg leading-snug sm:text-xl">{r.name}</span>
											<span className="sd-leader"></span>
											<span className="text-sm font-semibold whitespace-nowrap tabular-nums sm:text-base">{r.price}</span>
										</span>
										<span className="mt-1 block text-sm text-muted">{`${r.where}, ${r.spec}`}</span>
									</button>
								</li>
							))}
						</ul>
						<a href="#survei" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
							{t('landing.board.cta')}
							<ArrowRight className="size-4" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
		</section>
	);
}
