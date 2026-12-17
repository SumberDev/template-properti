/** Tanya jawab dari sudut pandang pelanggan. */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { t, tm } from '../../lib/i18n/index.js';

export default function Faq() {
	const items = tm('landing.faq.items');
	const [open, setOpen] = useState(0);
	return (
		<section id="faq" className="px-4 pb-20 sm:px-6 sm:pb-28">
			<div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
				<h2 className="text-3xl leading-tight sm:text-4xl md:sticky md:top-24 md:self-start">{t('landing.faq.title')}</h2>
				<ul className="grid grid-cols-1">
					{items.map((it, i) => (
						<li key={it.q} className="border-b border-line first:border-t">
							<h3 className="font-sans text-base font-semibold">
								<button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left">
									<span className="font-display text-lg font-normal">{it.q}</span>
									<Plus className={`size-5 shrink-0 text-primary transition-transform ${open === i ? 'rotate-45' : ''}`} aria-hidden="true" />
								</button>
							</h3>
							<div id={`faq-${i}`} hidden={open !== i} className="pb-5 text-[15px] leading-relaxed text-muted">
								{it.a}
							</div>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
