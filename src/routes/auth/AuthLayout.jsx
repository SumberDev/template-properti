/** Kerangka halaman masuk: kartu tunggal di atas bukit pasir (bukan form kiri + panel kanan). */
import { Outlet } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import Logo from '../../lib/layout/Logo.jsx';
import ThemeToggle from '../../lib/layout/ThemeToggle.jsx';
import LangToggle from '../../lib/layout/LangToggle.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

export function KeyTag() {
	return (
		<svg viewBox="0 0 120 120" className="size-20" aria-hidden="true">
			<g transform="rotate(-18 60 60)">
				<path d="M60 8 L98 36 V104 q0 8 -8 8 H30 q-8 0 -8 -8 V36 Z" fill="var(--primary)" />
				<path d="M60 16 L90 38 V100 H30 V38 Z" fill="none" stroke="var(--primary-fg)" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 5" />
				<circle cx="60" cy="40" r="7" fill="var(--page)" />
				<path d="M44 76 l16 -12 l16 12 v16 h-32 z" fill="var(--primary-fg)" opacity="0.92" />
				<rect x="55" y="80" width="10" height="12" fill="var(--primary)" />
			</g>
			<path d="M60 8 C 60 -8 40 -8 40 4" fill="none" stroke="var(--clay)" strokeWidth="3" strokeLinecap="round" />
		</svg>
	);
}

export default function AuthLayout() {
	return (
		<div className="sd-sky relative isolate flex min-h-dvh flex-col overflow-hidden">
			<svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 w-full" aria-hidden="true">
				<path d="M0 120 C 240 40, 460 150, 760 90 S 1200 30, 1440 100 L1440 300 L0 300 Z" fill="var(--sand)" />
				<path d="M0 200 C 300 140, 520 240, 820 190 S 1220 150, 1440 210 L1440 300 L0 300 Z" fill="var(--sand-deep)" opacity="0.85" />
			</svg>
			<header className="flex items-center justify-between gap-2 px-3 py-3 sm:px-8">
				<Logo href={link('/')} />
				<div className="flex items-center gap-1">
					<AppLink href={link('/')} className="mr-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-fg hover:bg-surface/70">
						<ArrowLeft className="size-4" aria-hidden="true" />
						<span className="hidden sm:inline">{t('auth.back')}</span>
						<span className="sr-only sm:hidden">{t('auth.back')}</span>
					</AppLink>
					<LangToggle />
					<ThemeToggle />
				</div>
			</header>
			<main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6">
				<div className="w-full max-w-lg rounded-[2rem] border border-line bg-surface p-6 shadow-2xl sm:p-9">
					<Outlet />
					<p className="mt-8 border-t border-line pt-4 text-center text-xs text-muted">{t('auth.demoNote')}</p>
				</div>
			</main>
		</div>
	);
}
