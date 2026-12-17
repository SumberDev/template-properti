/** Agen: potret ilustrasi, catatan jujur tentang kawasan masing-masing. Tombol chat membuka modal demo. */
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Avatar } from './art.jsx';
import Button from '../../lib/components/Button.jsx';
import Modal from '../../lib/components/Modal.jsx';
import { t, tm } from '../../lib/i18n/index.js';

export function WaModal({ open, onClose }) {
	return (
		<Modal open={open} onClose={onClose} title={t('landing.visit.waTitle')} size="sm" footer={<Button onClick={onClose}>{t('landing.visit.waClose')}</Button>}>
			<p className="text-sm leading-relaxed text-muted">{t('landing.visit.waText')}</p>
		</Modal>
	);
}

export default function Agents() {
	const items = tm('landing.agents.items');
	const [wa, setWa] = useState(false);
	return (
		<section id="agen" className="px-4 py-20 sm:px-6 sm:py-28">
			<div className="mx-auto max-w-7xl">
				<div className="max-w-2xl">
					<h2 className="text-3xl leading-tight sm:text-5xl">{t('landing.agents.title')}</h2>
					<p className="mt-3 text-muted">{t('landing.agents.lead')}</p>
				</div>
				<ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
					{items.map((a, i) => (
						<li key={a.name} className={`min-w-0 ${i % 2 === 1 ? 'lg:mt-12' : ''}`}>
							<div className="aspect-[4/5] overflow-hidden rounded-[2rem] border border-line">
								<Avatar index={i} label={t('landing.agents.avatar', { name: a.name })} className="size-full object-cover" />
							</div>
							<h3 className="mt-4 text-xl leading-tight">{a.name}</h3>
							<p className="mt-1 text-sm font-semibold text-primary">{a.role}</p>
							<p className="mt-2 text-sm leading-relaxed text-muted">{a.note}</p>
							<Button variant="outline" size="sm" className="mt-3" onClick={() => setWa(true)}>
								<MessageCircle className="size-4" aria-hidden="true" />
								{t('landing.agents.chat', { name: a.name.split(' ')[0] })}
							</Button>
						</li>
					))}
				</ul>
			</div>
			<WaModal open={wa} onClose={() => setWa(false)} />
		</section>
	);
}
