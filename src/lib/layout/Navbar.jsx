/** Topbar dashboard: tanggal/shift hari ini + aksi cepat. data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA). */
import { Menu, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import Breadcrumb from './Breadcrumb.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import LangToggle from './LangToggle.jsx';
import Button from '../components/Button.jsx';
import { ui, useUi } from '../stores/ui.js';
import { i18n, t } from '../i18n/index.js';
import { link } from '../utils/paths.js';
import { formatDate } from '../utils/format.js';
import { REF_DATE } from '../data/dummy.js';

export default function Navbar() {
	const { desktop, collapsed, mobileOpen } = useUi();
	return (
		<header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-page/90 px-3 backdrop-blur-md sm:px-5 lg:px-6">
			<button
				type="button"
				data-testid="sidebar-toggle"
				className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg"
				aria-controls="app-sidebar"
				aria-expanded={desktop ? !collapsed : mobileOpen}
				aria-label={t('a11y.toggleSidebar')}
				onClick={() => ui.toggleSidebar()}
			>
				<Menu className="size-5 lg:hidden" aria-hidden="true" />
				<PanelLeftClose className="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
				<PanelLeftOpen className="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
			</button>

			<Breadcrumb className="flex-1" />

			<p className="hidden shrink-0 text-sm text-muted xl:block">
				<span className="font-semibold text-fg">{formatDate(REF_DATE, 'full', i18n.intl)}</span>
				{`, ${t('shell.shift')}`}
			</p>
			<div className="hidden shrink-0 items-center gap-2 md:flex">
				<Button href={link('/dashboard/listing?tambah=1')} size="sm" variant="outline">
					<Plus className="size-3.5" aria-hidden="true" />
					{t('shell.quickListing')}
				</Button>
				<Button href={link('/dashboard/jadwal-survei?tambah=1')} size="sm">
					<Plus className="size-3.5" aria-hidden="true" />
					{t('shell.quickSurvey')}
				</Button>
			</div>

			<div className="flex shrink-0 items-center gap-0.5">
				<LangToggle />
				<ThemeToggle />
			</div>
		</header>
	);
}
