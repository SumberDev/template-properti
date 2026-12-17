/** Logo Griya Senja: atap pelana + matahari terbenam. Nama dari i18n `brand.name`. */
import AppLink from '../components/AppLink.jsx';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';

export function LogoMark({ className = 'size-9' }) {
	return (
		<svg viewBox="0 0 40 40" className={className} aria-hidden="true">
			<rect width="40" height="40" rx="12" fill="var(--primary)" />
			<circle cx="27" cy="14" r="4.2" fill="var(--primary-fg)" opacity="0.55" />
			<path d="M7.5 22.5 20 11.5l12.5 11" fill="none" stroke="var(--primary-fg)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M11.5 21v9h17v-9" fill="none" stroke="var(--primary-fg)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M17.5 30v-5.5h5V30" fill="var(--primary-fg)" />
		</svg>
	);
}

/** @param {{ href?: string, compact?: boolean, className?: string }} props */
export default function Logo({ href = link('/'), compact = false, className = '' }) {
	return (
		<AppLink href={href} className={`flex min-w-0 items-center gap-2.5 text-fg ${className}`}>
			<LogoMark />
			<span className={`flex min-w-0 flex-col leading-none ${compact ? 'sr-only' : ''}`}>
				<span className="truncate font-display text-lg">{t('brand.name')}</span>
				<span className="mt-1 truncate text-[11px] font-medium tracking-[0.18em] text-muted">{t('brand.kind')}</span>
			</span>
		</AppLink>
	);
}
