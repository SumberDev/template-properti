import { useState } from 'react';
import { Mail, MailCheck } from 'lucide-react';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { KeyTag } from './AuthLayout.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

export default function ForgotPassword() {
	const [email, setEmail] = useState('');
	const [error, setError] = useState('');
	const [sent, setSent] = useState(false);
	const [loading, setLoading] = useState(false);

	async function submit(e) {
		e.preventDefault();
		if (!/^\S+@\S+\.\S+$/.test(email)) return setError(t('validation.email'));
		setError('');
		setLoading(true);
		await new Promise((r) => setTimeout(r, 600));
		setLoading(false);
		setSent(true);
	}

	return (
		<>
			<title>{`${t('auth.forgot.title')} | ${t('brand.name')}`}</title>
			<div className="flex items-start justify-between gap-4">
				<h1 className="text-3xl leading-tight">{t('auth.forgot.title')}</h1>
				<KeyTag />
			</div>
			{sent ? (
				<div className="mt-6 rounded-2xl bg-ok-soft p-5 text-ok" role="status">
					<MailCheck className="size-6" aria-hidden="true" />
					<p className="mt-2 text-sm font-medium">{t('auth.forgot.sent', { email })}</p>
				</div>
			) : (
				<form className="mt-6 grid grid-cols-1 gap-4" onSubmit={submit} noValidate>
					<Input label={t('form.email')} type="email" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required error={error} />
					<Button type="submit" size="lg" block loading={loading}>
						{t('auth.forgot.submit')}
					</Button>
				</form>
			)}
			<p className="mt-6 text-center text-sm">
				<AppLink href={link('/login')} className="font-semibold text-primary hover:underline">
					{t('auth.forgot.back')}
				</AppLink>
			</p>
		</>
	);
}
