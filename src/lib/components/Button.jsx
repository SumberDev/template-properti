/**
 * Tombol serbaguna. Dengan `href` dirender sebagai link (pakai link() untuk href internal).
 * <Button variant="primary" size="md" onClick={...}>{t('action.save')}</Button>
 * <Button href={link('/login')} variant="secondary">...</Button>
 */
import { LoaderCircle } from 'lucide-react';
import AppLink from './AppLink.jsx';

const variants = {
	primary: 'bg-primary text-primary-fg shadow-[0_6px_16px_-8px_var(--primary)] hover:brightness-110 active:brightness-95',
	accent: 'bg-accent text-accent-fg shadow-sm hover:brightness-105 active:brightness-95',
	secondary: 'bg-surface-2 text-fg hover:bg-line/70',
	outline: 'border border-line bg-surface text-fg hover:border-primary hover:bg-surface-2',
	ghost: 'text-fg hover:bg-surface-2',
	danger: 'bg-bad text-page shadow-sm hover:brightness-110'
};
const sizes = {
	sm: 'h-9 gap-1.5 rounded-full px-3.5 text-sm',
	md: 'h-11 gap-2 rounded-full px-5 text-sm',
	lg: 'h-13 gap-2 rounded-full px-7 text-base',
	icon: 'size-10 rounded-full'
};

/**
 * @param {{ variant?: 'primary'|'secondary'|'ghost'|'accent'|'danger'|'outline', size?: 'sm'|'md'|'lg'|'icon', href?: string, type?: 'button'|'submit'|'reset', loading?: boolean, disabled?: boolean, block?: boolean, className?: string, children?: import('react').ReactNode, [key: string]: any }} props
 */
export default function Button({
	variant = 'primary',
	size = 'md',
	href,
	type = 'button',
	loading = false,
	disabled = false,
	block = false,
	className = '',
	children,
	...rest
}) {
	// Kelas `hidden` dari pemanggil (mis. "hidden sm:inline-flex") harus menang atas display bawaan.
	const display = /(^|\s)hidden(\s|$)/.test(className) ? '' : 'inline-flex';
	const classes = [
		display,
		'shrink-0 items-center justify-center font-semibold whitespace-nowrap transition select-none',
		'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
		variants[variant],
		sizes[size],
		block ? 'w-full' : '',
		className
	].join(' ');

	if (href) {
		return (
			<AppLink href={href} className={classes} aria-disabled={disabled || undefined} {...rest}>
				{children}
			</AppLink>
		);
	}
	return (
		<button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
			{loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
			{children}
		</button>
	);
}
