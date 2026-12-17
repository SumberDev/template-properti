import { useState } from 'react';
import { Mail, Lock, Delete, ArrowLeft, Crown, UserRound, ClipboardList } from 'lucide-react';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { KeyTag } from './AuthLayout.jsx';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useGoto } from '../../lib/utils/navigation.js';

const ROLES = [
	{ id: 'owner', icon: Crown, email: 'rina@griyasenja.id' },
	{ id: 'agent', icon: UserRound },
	{ id: 'admin', icon: ClipboardList, email: 'admin@griyasenja.id' }
];

export default function Login() {
	const goto = useGoto();
	const [role, setRole] = useState(/** @type {string | null} */ (null));
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('demo1234');
	const [pin, setPin] = useState('');
	const [loading, setLoading] = useState(false);
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));

	function pick(r) {
		setRole(r.id);
		setEmail(r.email ?? '');
		setPin('');
		setErrors({});
	}

	async function enter() {
		setLoading(true);
		await new Promise((r) => setTimeout(r, 500));
		setLoading(false);
		toast.success(t('auth.login.success'));
		goto(link('/dashboard'));
	}

	/** @param {import('react').FormEvent} e */
	function submit(e) {
		e.preventDefault();
		const next = {};
		if (role === 'agent') {
			if (!/^\d{6}$/.test(pin)) next.pin = t('validation.pin');
		} else {
			if (!/^\S+@\S+\.\S+$/.test(email)) next.email = t('validation.email');
			if (password.length < 6) next.password = t('validation.minPassword', { min: 6 });
		}
		setErrors(next);
		if (Object.keys(next).length === 0) enter();
	}

	return (
		<>
			<title>{`${t('auth.login.title')} | ${t('brand.name')}`}</title>
			<div className="flex items-start justify-between gap-4">
				<div className="min-w-0">
					<h1 className="text-3xl leading-tight">{t('auth.login.title')}</h1>
					<p className="mt-2 text-sm text-muted">{role ? t(`auth.roles.${role}.name`) : t('auth.login.pick')}</p>
				</div>
				<KeyTag />
			</div>

			{!role ? (
				<ul className="mt-6 grid grid-cols-1 gap-3">
					{ROLES.map((r) => (
						<li key={r.id}>
							<button type="button" onClick={() => pick(r)} className="flex min-h-[4.5rem] w-full items-center gap-4 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-left transition hover:border-primary hover:bg-primary-soft">
								<span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-fg">
									<r.icon className="size-5" aria-hidden="true" />
								</span>
								<span className="min-w-0">
									<span className="block font-display text-lg">{t(`auth.roles.${r.id}.name`)}</span>
									<span className="block text-sm text-muted">{t(`auth.roles.${r.id}.desc`)}</span>
								</span>
							</button>
						</li>
					))}
				</ul>
			) : (
				<form className="mt-6 grid grid-cols-1 gap-4" onSubmit={submit} noValidate>
					{role === 'agent' ? (
						<fieldset>
							<legend className="text-sm font-medium">{t('auth.login.pin')}</legend>
							<div className="mt-3 flex justify-center gap-2.5" aria-live="polite">
								{Array.from({ length: 6 }, (_, i) => (
									<span key={i} className={`size-4 rounded-full border-2 border-primary ${i < pin.length ? 'bg-primary' : ''}`}></span>
								))}
							</div>
							<p className="mt-2 min-h-5 text-center text-xs text-bad">{errors.pin}</p>
							<div className="mx-auto mt-2 grid max-w-[16rem] grid-cols-3 gap-2.5">
								{['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
									<button key={d} type="button" onClick={() => setPin((p) => (p.length < 6 ? p + d : p))} className="h-14 rounded-2xl border border-line bg-surface-2 font-display text-xl hover:border-primary">
										{d}
									</button>
								))}
								<button type="button" onClick={() => setPin('')} className="h-14 rounded-2xl text-sm text-muted hover:bg-surface-2" aria-label={t('auth.login.clear')}>
									<Delete className="mx-auto size-5" aria-hidden="true" />
								</button>
								<button type="button" onClick={() => setPin((p) => (p.length < 6 ? p + '0' : p))} className="h-14 rounded-2xl border border-line bg-surface-2 font-display text-xl hover:border-primary">
									{'0'}
								</button>
								<button type="button" onClick={() => setPin((p) => p.slice(0, -1))} className="h-14 rounded-2xl text-sm font-semibold text-muted hover:bg-surface-2">
									{t('auth.login.back')}
								</button>
							</div>
						</fieldset>
					) : (
						<>
							<Input label={t('form.email')} type="email" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required error={errors.email} />
							<Input label={t('form.password')} type="password" icon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required error={errors.password} />
							<AppLink href={link('/forgot-password')} className="inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline">
								{t('auth.login.forgot')}
							</AppLink>
						</>
					)}
					<Button type="submit" size="lg" block loading={loading}>
						{t('auth.login.submit')}
					</Button>
					<button type="button" onClick={() => setRole(null)} className="inline-flex min-h-10 items-center justify-center gap-1.5 text-sm text-muted hover:text-fg">
						<ArrowLeft className="size-4" aria-hidden="true" />
						{t('auth.login.changeRole')}
					</button>
				</form>
			)}

			<p className="mt-6 text-center text-sm text-muted">
				{t('auth.login.noAccount')}{' '}
				<AppLink href={link('/register')} className="font-semibold text-primary hover:underline">
					{t('auth.login.register')}
				</AppLink>
			</p>
		</>
	);
}
