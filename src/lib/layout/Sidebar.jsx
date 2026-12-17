/**
 * Sidebar dashboard (pola "Cabang dan Pencarian"): pemilih cabang + kotak cari di atas, menu teks saja dengan hitungan.
 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
 */
import { useLocation } from 'react-router';
import { X, Search, ExternalLink, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import AppLink from '../components/AppLink.jsx';
import { NAV } from '../config/nav.js';
import { BRANCHES } from '../data/estate.js';
import { ui, useUi } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link, stripBase } from '../utils/paths.js';

export default function Sidebar({ onSearch, branch, onBranch }) {
	const { pathname } = useLocation();
	const { desktop, mobileOpen, sidebarState } = useUi();
	const current = stripBase(pathname);
	const isActive = (href) => (href === '/dashboard' ? current === href : current === href || current.startsWith(`${href}/`));

	return (
		<>
			{mobileOpen && !desktop && <button type="button" className="fixed inset-0 z-40 bg-fg/45 backdrop-blur-[1px] lg:hidden" aria-label={t('a11y.closeMenu')} onClick={() => ui.closeMobile()}></button>}

			<aside
				id="app-sidebar"
				data-testid="sidebar"
				data-state={sidebarState}
				inert={!desktop && !mobileOpen}
				aria-label={t('a11y.sidebar')}
				className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw] flex-col border-r border-line bg-surface transition-[translate,width] duration-200 ease-out ${
					mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
				} lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-64 lg:translate-x-0 lg:shadow-none lg:sidebar-collapsed:w-[4.5rem]`}
			>
				<div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
					<Logo href={link('/dashboard')} className="lg:sidebar-collapsed:[&>span:last-child]:sr-only" />
					<button type="button" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg lg:hidden" aria-label={t('a11y.closeMenu')} onClick={() => ui.closeMobile()}>
						<X className="size-5" aria-hidden="true" />
					</button>
				</div>

				<div className="shrink-0 space-y-2 px-4 pb-3 lg:sidebar-collapsed:hidden">
					<label className="block">
						<span className="sr-only">{t('shell.branch')}</span>
						<select
							value={branch}
							onChange={(e) => onBranch(e.target.value)}
							className="h-11 w-full rounded-2xl border border-line bg-surface-2 px-3 text-sm font-semibold text-fg outline-none focus:border-primary"
						>
							{BRANCHES.map((b) => (
								<option key={b} value={b}>
									{`${t('shell.branchPrefix')} ${b}`}
								</option>
							))}
						</select>
					</label>
					<button type="button" onClick={onSearch} className="flex h-11 w-full items-center gap-2 rounded-2xl border border-line bg-surface px-3 text-sm text-muted transition hover:border-primary">
						<Search className="size-4 shrink-0" aria-hidden="true" />
						<span className="flex-1 truncate text-left">{t('shell.search')}</span>
						<kbd data-i18n-ignore className="rounded-md border border-line px-1.5 py-0.5 text-[11px] font-semibold">{'Ctrl K'}</kbd>
					</button>
				</div>

				<nav className="flex-1 overflow-y-auto px-3 py-2" aria-label={t('a11y.mainNav')}>
					<ul className="grid grid-cols-1 gap-0.5">
						{NAV.map((item) => {
							const active = isActive(item.href);
							return (
								<li key={item.href}>
									<AppLink
										href={link(item.href)}
										title={t(item.label)}
										aria-current={active ? 'page' : undefined}
										className={`flex min-h-11 items-center gap-3 rounded-2xl px-3.5 text-[15px] transition lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0 ${
											active ? 'bg-primary-soft font-semibold text-primary-soft-fg' : 'text-muted hover:bg-surface-2 hover:text-fg'
										}`}
									>
										<span className="hidden size-8 place-items-center rounded-full bg-surface-2 font-display text-sm lg:sidebar-collapsed:grid" aria-hidden="true">
											{t(item.label).charAt(0)}
										</span>
										<span className="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{t(item.label)}</span>
										{item.count != null && <span className="text-xs font-semibold tabular-nums lg:sidebar-collapsed:hidden">{item.count}</span>}
									</AppLink>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="shrink-0 border-t border-line p-3 lg:sidebar-collapsed:hidden">
					<AppLink href={link('/')} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm text-muted hover:bg-surface-2 hover:text-fg">
						<ExternalLink className="size-4" aria-hidden="true" />
						{t('shell.viewSite')}
					</AppLink>
					<AppLink href={link('/login')} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm text-muted hover:bg-surface-2 hover:text-fg">
						<LogOut className="size-4" aria-hidden="true" />
						{t('navbar.logout')}
					</AppLink>
				</div>
			</aside>
		</>
	);
}
