/** <Badge tone="success">{t('status.tersedia')}</Badge> */
const tones = {
	neutral: 'bg-surface-2 text-muted ring-line',
	primary: 'bg-primary-soft text-primary-soft-fg ring-primary/25',
	accent: 'bg-accent-soft text-accent-soft-fg ring-accent/25',
	success: 'bg-ok-soft text-ok ring-ok/25',
	warning: 'bg-warn-soft text-warn ring-warn/25',
	danger: 'bg-bad-soft text-bad ring-bad/25',
	info: 'bg-info-soft text-info ring-info/25'
};

/** @param {{ tone?: 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info', dot?: boolean, className?: string, children?: import('react').ReactNode }} props */
export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
	return (
		<span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${tones[tone]} ${className}`}>
			{dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true"></span>}
			{children}
		</span>
	);
}
