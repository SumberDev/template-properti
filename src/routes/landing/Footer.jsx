import Logo from '../../lib/layout/Logo.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { Wave } from './art.jsx';
import { t, tm } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

export default function Footer() {
	return (
		<footer className="bg-surface-2">
			<div className="text-page">
				<Wave variant={0} className="rotate-180" />
			</div>
			<div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
				<div className="min-w-0">
					<Logo href={link('/')} />
					<p className="mt-4 max-w-xs font-display text-lg leading-snug">{t('landing.footer.tag')}</p>
				</div>
				<div>
					<h2 className="font-sans text-sm font-semibold">{t('landing.footer.visit')}</h2>
					<p className="mt-3 text-sm leading-relaxed text-muted">{t('landing.visit.address')}</p>
					<p className="mt-2 text-sm text-muted">{tm('landing.visit.hoursText')[0]}</p>
				</div>
				<div>
					<h2 className="font-sans text-sm font-semibold">{t('landing.footer.contact')}</h2>
					<p className="mt-3 text-sm text-muted tabular-nums">{t('landing.visit.telText')}</p>
					<p className="mt-1 text-sm text-muted">{t('landing.footer.email')}</p>
				</div>
				<div>
					<h2 className="font-sans text-sm font-semibold">{t('landing.footer.social')}</h2>
					<ul className="mt-3 grid grid-cols-1 gap-1 text-sm text-muted">
						{tm('landing.footer.socials').map((s) => (
							<li key={s}>{s}</li>
						))}
					</ul>
				</div>
			</div>
			<div className="border-t border-line">
				<div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<p>{t('landing.footer.legal')}</p>
					<p className="flex flex-wrap items-center gap-x-4 gap-y-1">
						<AppLink href={link('/login')} className="inline-flex min-h-8 items-center underline-offset-4 hover:underline">
							{t('landing.site.staff')}
						</AppLink>
						<a href="https://sumberdev.com" className="inline-flex min-h-8 items-center underline-offset-4 hover:underline">
							{t('landing.footer.credit')}
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}
