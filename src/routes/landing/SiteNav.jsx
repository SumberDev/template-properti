/** Navbar website: menempel di atas, berisi menu, tombol aksi pelanggan, toggle bahasa & tema, dan tautan kecil "Masuk staf". */
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from '../../lib/layout/Logo.jsx';
import ThemeToggle from '../../lib/layout/ThemeToggle.jsx';
import LangToggle from '../../lib/layout/LangToggle.jsx';
import Button from '../../lib/components/Button.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

const MENU = [
	['listing', '#listing'],
	['fees', '#biaya'],
	['agents', '#agen'],
	['reviews', '#ulasan'],
	['area', '#wilayah'],
	['faq', '#faq']
];

export default function SiteNav() {
	const [open, setOpen] = useState(false);
	return (
		<header className="sticky top-0 z-50 h-14 border-b border-line bg-page/95 backdrop-blur-md">
			<div className="mx-auto flex h-full max-w-7xl items-center gap-1 px-2.5 sm:gap-2 sm:px-6">
				<Logo href={link('/')} className="mr-auto [&_span>span:last-child]:hidden sm:[&_span>span:last-child]:block" />
				<nav className="mr-2 hidden items-center gap-1 lg:flex" aria-label={t('a11y.siteNav')}>
					{MENU.map(([k, href]) => (
						<a key={k} href={href} className="rounded-full px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-fg">
							{t(`landing.site.menu.${k}`)}
						</a>
					))}
				</nav>
				<AppLink href={link('/login')} className="hidden px-2 text-xs text-muted underline-offset-4 hover:text-fg hover:underline md:inline">
					{t('landing.site.staff')}
				</AppLink>
				<LangToggle className="min-w-11 justify-center !px-2 [&>svg]:hidden sm:[&>svg]:block" />
				<ThemeToggle />
				<Button href="#survei" size="sm" className="h-10 px-3.5 sm:h-11 sm:px-5">
					<span className="sm:hidden">{t('landing.site.ctaShort')}</span>
					<span className="hidden sm:inline">{t('landing.site.cta')}</span>
				</Button>
				<button
					type="button"
					className="grid size-11 shrink-0 place-items-center rounded-full text-fg hover:bg-surface-2 lg:hidden"
					aria-label={open ? t('landing.site.closeMenu') : t('landing.site.openMenu')}
					aria-expanded={open}
					onClick={() => setOpen((v) => !v)}
				>
					{open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
				</button>
			</div>
			{open && (
				<nav className="absolute inset-x-0 top-full border-b border-line bg-page px-4 pt-2 pb-4 shadow-xl lg:hidden" aria-label={t('a11y.siteNav')}>
					<ul className="grid grid-cols-2 gap-1">
						{MENU.map(([k, href]) => (
							<li key={k}>
								<a href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-2xl px-3 text-[15px] hover:bg-surface-2">
									{t(`landing.site.menu.${k}`)}
								</a>
							</li>
						))}
					</ul>
					<AppLink href={link('/login')} className="mt-2 flex min-h-11 items-center rounded-2xl px-3 text-sm text-muted hover:bg-surface-2">
						{t('landing.site.staff')}
					</AppLink>
				</nav>
			)}
		</header>
	);
}
