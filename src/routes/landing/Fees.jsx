/** Biaya jasa dalam bentuk daftar bertitik + map berkas ilustrasi. */
import { FolderArt, Wave } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';

export default function Fees() {
	const rows = tm('landing.fees.rows');
	return (
		<section id="biaya" className="bg-surface-2 text-fg">
			<div className="text-page">
				<Wave variant={1} className="-mb-px rotate-180" />
			</div>
			<div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.15fr_0.85fr] lg:gap-16">
				<div className="sd-grain rounded-[2rem] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-9">
					<h2 className="text-3xl leading-tight sm:text-4xl">{t('landing.fees.title')}</h2>
					<p className="mt-3 max-w-md text-muted">{t('landing.fees.lead')}</p>
					<ul className="mt-6 grid grid-cols-1 gap-3.5">
						{rows.map(([name, price]) => (
							<li key={name} className="flex items-baseline gap-3">
								<span className="min-w-0 text-[15px]">{name}</span>
								<span className="sd-leader"></span>
								<span className={`text-right font-semibold whitespace-nowrap tabular-nums ${price === 'Gratis' || price === 'Free' ? 'text-accent' : ''}`}>{price}</span>
							</li>
						))}
					</ul>
					<p className="mt-6 border-t border-line pt-4 text-sm text-muted">{t('landing.fees.note')}</p>
				</div>
				<figure className="min-w-0">
					<FolderArt label={t('landing.fees.folder.label')} />
					<figcaption className="mt-3">
						<p className="font-display text-xl">{t('landing.fees.folder.title')}</p>
						<p className="mt-1 text-sm text-muted">{t('landing.fees.folder.caption')}</p>
					</figcaption>
				</figure>
			</div>
			<div className="text-page">
				<Wave variant={0} className="-mt-px" />
			</div>
		</section>
	);
}
