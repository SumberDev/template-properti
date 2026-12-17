import { t } from '../i18n/index.js';

/** Opsi <Select> dari daftar kode + awalan kunci i18n. */
export const opts = (list, prefix) => list.map((v) => ({ value: v, label: t(`${prefix}.${v}`) }));
/** Opsi <Select> filter dengan pilihan "Semua" di depan. */
export const filterOpts = (list, prefix) => [{ value: 'all', label: t('table.all') }, ...opts(list, prefix)];
/** Opsi dari daftar string apa adanya (nama agen, kawasan). */
export const plain = (list) => list.map((v) => ({ value: v, label: v }));
