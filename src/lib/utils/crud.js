/**
 * State CRUD sisi klien untuk halaman manajemen: daftar, modal tambah/ubah, konfirmasi hapus.
 * validate(form) -> { kolom: pesan } ; build(form, id|null) -> baris baru/terubah ; prefix -> awalan ID.
 */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { code } from '../data/dummy.js';
import { toast } from '../stores/toast.js';
import { t } from '../i18n/index.js';

export function useCrud(initial, { empty, toForm, validate, build, prefix, listenParam = true }) {
	const [rows, setRows] = useState(initial);
	const [open, setOpen] = useState(false);
	const [editingId, setEditingId] = useState(/** @type {string | null} */ (null));
	const [form, setForm] = useState(empty);
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const [deleting, setDeleting] = useState(/** @type {any} */ (null));
	const [next, setNext] = useState(initial.length + 1);
	const [params, setParams] = useSearchParams();

	const openNew = () => {
		setEditingId(null);
		setForm(empty);
		setErrors({});
		setOpen(true);
	};
	useEffect(() => {
		if (listenParam && params.get('tambah')) {
			openNew();
			setParams({}, { replace: true });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [params]);

	return {
		rows,
		setRows,
		open,
		editingId,
		form,
		errors,
		deleting,
		openNew,
		openEdit(row) {
			setEditingId(row.id);
			setForm(toForm(row));
			setErrors({});
			setOpen(true);
		},
		close: () => setOpen(false),
		field: (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })), error: errors[k] }),
		save(e) {
			e?.preventDefault();
			const errs = validate(form);
			setErrors(errs);
			if (Object.keys(errs).length) return;
			if (editingId) {
				setRows((list) => list.map((r) => (r.id === editingId ? { ...r, ...build(form, editingId) } : r)));
				toast.success(t('toast.updated'));
			} else {
				setRows((list) => [{ id: code(next, prefix, 4), ...build(form, null) }, ...list]);
				setNext((n) => n + 1);
				toast.success(t('toast.created'));
			}
			setOpen(false);
		},
		askDelete: (row) => setDeleting(row),
		cancelDelete: () => setDeleting(null),
		confirmDelete() {
			setRows((list) => list.filter((r) => r.id !== deleting?.id));
			setDeleting(null);
			toast.success(t('toast.deleted'));
		}
	};
}
