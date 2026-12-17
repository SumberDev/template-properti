/** Penutup: form survei singkat (demo) + lokasi, jam buka, telepon, di atas panel kursor cair. */
import { useState } from 'react';
import { MapPin, Clock, Phone, MessageCircle } from 'lucide-react';
import FluidPanel from './FluidPanel.jsx';
import { WaModal } from './Agents.jsx';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import Select from '../../lib/components/Select.jsx';
import Textarea from '../../lib/components/Textarea.jsx';
import { toast } from '../../lib/stores/toast.js';
import { t, tm } from '../../lib/i18n/index.js';

const INTERESTS = ['rumah', 'apartemen', 'ruko', 'tanah', 'belum'];

export default function Visit() {
	const slots = tm('landing.visit.slots');
	const [form, setForm] = useState({ name: '', phone: '', interest: 'rumah', date: '', slot: '', note: '' });
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const [wa, setWa] = useState(false);
	const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

	function submit(e) {
		e.preventDefault();
		const next = {};
		if (form.name.trim().length < 3) next.name = t('validation.required');
		if (!/^0\d{2,3}[- ]?\d{3,4}[- ]?\d{3,5}$/.test(form.phone.trim())) next.phone = t('validation.phone');
		if (!form.date) next.date = t('validation.date');
		setErrors(next);
		if (Object.keys(next).length) return;
		toast.success(t('landing.visit.success'));
		setForm({ name: '', phone: '', interest: 'rumah', date: '', slot: '', note: '' });
	}

	return (
		<section id="survei" className="px-3 pb-16 sm:px-6 sm:pb-24">
			<FluidPanel className="mx-auto max-w-7xl p-3 sm:p-8 lg:p-12">
				<div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
					<div className="min-w-0 rounded-[1.5rem] bg-surface p-5 shadow-xl sm:p-8">
						<h2 className="text-3xl leading-tight sm:text-4xl">{t('landing.visit.title')}</h2>
						<p className="mt-2 text-muted">{t('landing.visit.lead')}</p>
						<form onSubmit={submit} noValidate className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Input label={t('landing.visit.name')} autoComplete="name" required error={errors.name} {...field('name')} />
							<Input label={t('landing.visit.phone')} type="tel" autoComplete="tel" placeholder="0812-0000-0000" required error={errors.phone} {...field('phone')} />
							<Select label={t('landing.visit.interest')} options={INTERESTS.map((v) => ({ value: v, label: t(`landing.visit.interests.${v}`) }))} {...field('interest')} />
							<div className="grid grid-cols-[1fr_6.5rem] gap-3">
								<Input label={t('landing.visit.date')} type="date" required error={errors.date} {...field('date')} />
								<Select label={t('landing.visit.slot')} options={slots.map((s) => ({ value: s, label: s }))} {...field('slot')} />
							</div>
							<Textarea className="sm:col-span-2" label={t('landing.visit.note')} placeholder={t('landing.visit.notePh')} rows={2} {...field('note')} />
							<div className="sm:col-span-2">
								<Button type="submit" size="lg" block>
									{t('landing.visit.submit')}
								</Button>
								<p className="mt-3 text-xs text-muted">{t('landing.visit.demo')}</p>
							</div>
						</form>
					</div>

					<div className="min-w-0 self-end rounded-[1.5rem] bg-surface p-5 shadow-xl sm:p-8">
						<h3 className="text-2xl">{t('landing.visit.office')}</h3>
						<ul className="mt-5 grid grid-cols-1 gap-5 text-[15px]">
							<li className="flex gap-3">
								<MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
								<span>{t('landing.visit.address')}</span>
							</li>
							<li className="flex gap-3">
								<Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
								<span>
									<b className="block font-semibold">{t('landing.visit.hours')}</b>
									{tm('landing.visit.hoursText').map((h) => (
										<span key={h} className="block text-muted">
											{h}
										</span>
									))}
								</span>
							</li>
							<li className="flex gap-3">
								<Phone className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
								<span>
									<b className="block font-semibold">{t('landing.visit.tel')}</b>
									<span className="text-muted tabular-nums">{t('landing.visit.telText')}</span>
								</span>
							</li>
						</ul>
						<Button variant="accent" size="lg" block className="mt-6" onClick={() => setWa(true)}>
							<MessageCircle className="size-5" aria-hidden="true" />
							{t('landing.visit.wa')}
						</Button>
					</div>
				</div>
			</FluidPanel>
			<WaModal open={wa} onClose={() => setWa(false)} />
		</section>
	);
}
