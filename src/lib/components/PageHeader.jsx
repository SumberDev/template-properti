/**
 * Judul halaman dashboard + aksi.
 * <PageHeader title={t('orders.title')} description={t('orders.subtitle')} actions={<Button ...>...</Button>} />
 * @param {{ title: string, description?: string, actions?: import('react').ReactNode }} props
 */
export default function PageHeader({ title, description, actions }) {
	return (
		<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div className="min-w-0">
				<h1 className="font-display text-3xl leading-tight text-fg sm:text-4xl">{title}</h1>
				{description && <p className="mt-1 text-sm text-muted">{description}</p>}
			</div>
			{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
		</div>
	);
}
