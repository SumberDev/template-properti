import { useState } from 'react';
import { Building2, UserRound, Mail, Lock, Check } from 'lucide-react';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import Select from '../../lib/components/Select.jsx';
import Checkbox from '../../lib/components/Checkbox.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useGoto } from '../../lib/utils/navigation.js';

const STEPS = ['office', 'owner', 'confirm'];
const SIZES = ['1-3', '4-10', '11-30', '30+'];

export default function Register() {
	const goto = useGoto();
	const [step, setStep] = useState(0);
	const [loading, setLoading] = useState(false);
	const [f, setF] = useState({ office: '', city: 'Tangerang Selatan', size: '4-10', name: '', email: '', password: '', agree: false });
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const bind = (k) => ({ value: f[k], onChange: (e) => setF((s) => ({ ...s, [k]: e.target.value })) });

	function validate() {
		const e = {};
		if (step === 0) {
			if (f.office.trim().length < 3) e.office = t('validation.required');
			if (f.city.trim().length < 3) e.city = t('validation.required');
		}
		if (step === 1) {
			if (f.name.trim().length < 3) e.name = t('validation.required');
			if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = t('validation.email');
			if (f.password.length < 8) e.password = t('validation.minPassword', { min: 8 });
		}
		if (step === 2 && !f.agree) e.agree = t('validation.agree');
		setErrors(e);
		return Object.keys(e).length === 0;
	}

	async function next(ev) {
		ev.preventDefault();
		if (!validate()) return;
		if (step < 2) return setStep(step + 1);
		setLoading(true);
		await new Promise((r) => setTimeout(r, 600));
		setLoading(false);
		toast.success(t('auth.register.success'));
		goto(link('/dashboard'));
	}

	return (
		<>
			<title>{`${t('auth.register.title')} | ${t('brand.name')}`}</title>
			<h1 className="text-3xl leading-tight">{t('auth.register.title')}</h1>
			<ol className="mt-5 flex items-center gap-2" aria-label={t('auth.register.progress')}>
				{STEPS.map((s, i) => (
					<li key={s} className="flex flex-1 items-center gap-2" aria-current={i === step ? 'step' : undefined}>
						<span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${i < step ? 'bg-accent text-accent-fg' : i === step ? 'bg-primary text-primary-fg' : 'bg-surface-2 text-muted'}`}>{i < step ? <Check className="size-4" aria-hidden="true" /> : i + 1}</span>
						<span className={`hidden text-sm sm:block ${i === step ? 'font-semibold' : 'text-muted'}`}>{t(`auth.register.steps.${s}`)}</span>
						{i < 2 && <span className="h-px flex-1 bg-line" aria-hidden="true"></span>}
					</li>
				))}
			</ol>
			<p className="mt-3 text-sm font-semibold sm:hidden">{t(`auth.register.steps.${STEPS[step]}`)}</p>

			<form className="mt-6 grid grid-cols-1 gap-4" onSubmit={next} noValidate>
				{step === 0 && (
					<>
						<Input label={t('auth.register.office')} icon={Building2} autoComplete="organization" required error={errors.office} {...bind('office')} />
						<Input label={t('auth.register.city')} required error={errors.city} {...bind('city')} />
						<Select label={t('auth.register.size')} options={SIZES.map((v) => ({ value: v, label: t('auth.register.sizeOpt', { n: v }) }))} {...bind('size')} />
					</>
				)}
				{step === 1 && (
					<>
						<Input label={t('form.fullName')} icon={UserRound} autoComplete="name" required error={errors.name} {...bind('name')} />
						<Input label={t('form.email')} type="email" icon={Mail} autoComplete="email" required error={errors.email} {...bind('email')} />
						<Input label={t('form.password')} type="password" icon={Lock} autoComplete="new-password" hint={t('auth.register.passwordHint')} required error={errors.password} {...bind('password')} />
					</>
				)}
				{step === 2 && (
					<>
						<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl bg-surface-2 p-4 text-sm">
							<dt className="text-muted">{t('auth.register.office')}</dt>
							<dd className="text-right font-semibold">{f.office}</dd>
							<dt className="text-muted">{t('auth.register.city')}</dt>
							<dd className="text-right font-semibold">{f.city}</dd>
							<dt className="text-muted">{t('form.fullName')}</dt>
							<dd className="text-right font-semibold">{f.name}</dd>
							<dt className="text-muted">{t('form.email')}</dt>
							<dd className="min-w-0 text-right font-semibold break-all">{f.email}</dd>
						</dl>
						<div>
							<Checkbox checked={f.agree} onChange={(e) => setF((s) => ({ ...s, agree: e.target.checked }))} label={t('auth.register.agree')} />
							{errors.agree && <p className="mt-1 text-xs text-bad">{errors.agree}</p>}
						</div>
					</>
				)}
				<div className="flex gap-3">
					{step > 0 && (
						<Button variant="outline" size="lg" onClick={() => setStep(step - 1)}>
							{t('auth.register.prev')}
						</Button>
					)}
					<Button type="submit" size="lg" className="flex-1" loading={loading}>
						{step < 2 ? t('auth.register.next') : t('auth.register.submit')}
					</Button>
				</div>
			</form>
			<p className="mt-6 text-center text-sm text-muted">
				{t('auth.register.haveAccount')}{' '}
				<AppLink href={link('/login')} className="font-semibold text-primary hover:underline">
					{t('auth.register.login')}
				</AppLink>
			</p>
		</>
	);
}
