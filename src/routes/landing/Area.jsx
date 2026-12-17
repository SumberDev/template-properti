/** Wilayah yang dilayani: peta ilustrasi + daftar kawasan dengan harga rumah mulai. */
import { useState } from 'react';
import { MapArt } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';

export default function Area() {
	const items = tm('landing.area.items');
	const [on, setOn] = useState(0);
	return (
		<section id="wilayah" className="px-4 py-16 sm:px-6 sm:py-24">
			<div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
				<div className="min-w-0">
					<MapArt label={t('landing.area.mapLabel')} active={on} onPick={setOn} />
					<ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
						<li className="inline-flex items-center gap-2">
							<span className="h-1 w-6 rounded-full bg-clay" aria-hidden="true"></span>
							{t('landing.area.toll')}
						</li>
						<li className="inline-flex items-center gap-2">
							<span className="w-6 border-t-4 border-dotted border-accent" aria-hidden="true"></span>
							{t('landing.area.rail')}
						</li>
					</ul>
				</div>
				<div className="min-w-0">
					<h2 className="text-3xl leading-tight sm:text-4xl">{t('landing.area.title')}</h2>
					<p className="mt-3 text-muted">{t('landing.area.lead')}</p>
					<ul className="mt-6 grid grid-cols-1">
						{items.map(([name, price], i) => (
							<li key={name} className="border-b border-line first:border-t">
								<button type="button" onClick={() => setOn(i)} aria-pressed={on === i} className={`flex min-h-14 w-full items-center gap-3 px-2 text-left transition sm:px-3 ${on === i ? 'bg-primary-soft' : 'hover:bg-surface-2'}`}>
									<span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums ${on === i ? 'bg-primary text-primary-fg' : 'bg-surface-2 text-muted'}`}>{i + 1}</span>
									<span className="min-w-0 flex-1 font-display text-lg">{name}</span>
									<span className="text-right text-sm text-muted">
										{t('landing.area.from')} <b className="font-semibold text-fg tabular-nums">{price}</b>
									</span>
								</button>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
