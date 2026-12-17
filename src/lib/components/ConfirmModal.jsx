import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { t } from '../i18n/index.js';

/** @param {{ item: { name: string } | null, onCancel: () => void, onConfirm: () => void }} props */
export default function ConfirmModal({ item, onCancel, onConfirm }) {
	return (
		<Modal
			open={!!item}
			onClose={onCancel}
			title={t('confirm.title')}
			size="sm"
			footer={
				<>
					<Button variant="outline" onClick={onCancel}>
						{t('action.cancel')}
					</Button>
					<Button variant="danger" onClick={onConfirm}>
						{t('confirm.yes')}
					</Button>
				</>
			}
		>
			<p className="text-sm text-muted">{t('confirm.text', { name: item?.name ?? '' })}</p>
		</Modal>
	);
}
