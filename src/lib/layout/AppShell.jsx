/** Kerangka dashboard: sidebar + topbar + konten, plus palet pencarian (Ctrl K). Layout route /dashboard. */
import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Search, CornerDownLeft } from 'lucide-react';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { NAV } from '../config/nav.js';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';
import { useGoto } from '../utils/navigation.js';

function Palette({ open, onClose }) {
	const goto = useGoto();
	const [q, setQ] = useState('');
	const items = NAV.filter((i) => t(i.label).toLowerCase().includes(q.trim().toLowerCase()));
	const go = (href) => {
		onClose();
		setQ('');
		goto(link(href));
	};
	return (
		<Modal open={open} onClose={onClose} title={t('shell.search')} size="sm">
			<div className="relative">
				<Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
				<input
					autoFocus
					value={q}
					onChange={(e) => setQ(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === 'Enter' && items[0]) go(items[0].href);
					}}
					placeholder={t('shell.searchPlaceholder')}
					aria-label={t('shell.search')}
					className="h-11 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm outline-none focus:border-primary"
				/>
			</div>
			<ul className="mt-3 grid grid-cols-1 gap-1">
				{items.map((i, idx) => (
					<li key={i.href}>
						<button type="button" onClick={() => go(i.href)} className="flex min-h-11 w-full items-center justify-between rounded-2xl px-3 text-left text-sm hover:bg-surface-2">
							<span>{t(i.label)}</span>
							{idx === 0 && <CornerDownLeft className="size-4 text-muted" aria-hidden="true" />}
						</button>
					</li>
				))}
				{items.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">{t('table.empty')}</li>}
			</ul>
		</Modal>
	);
}

export default function AppShell() {
	const { pathname } = useLocation();
	const [palette, setPalette] = useState(false);
	const [branch, setBranch] = useState('Bintaro');

	useEffect(() => {
		ui.closeMobile();
	}, [pathname]);

	useEffect(() => {
		const onKey = (e) => {
			if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				setPalette(true);
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, []);

	return (
		<>
			<a href="#main" className="sr-only z-[60] rounded-full bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2">
				{t('a11y.skipToContent')}
			</a>
			<div className="flex min-h-dvh">
				<Sidebar onSearch={() => setPalette(true)} branch={branch} onBranch={setBranch} />
				<div className="flex min-w-0 flex-1 flex-col">
					<Navbar />
					<main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
						<div className="mx-auto w-full max-w-7xl">
							<Suspense fallback={null}>
								<Outlet context={{ branch }} />
							</Suspense>
						</div>
					</main>
				</div>
			</div>
			<Palette open={palette} onClose={() => setPalette(false)} />
		</>
	);
}
