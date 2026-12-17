/** Peta kode status -> warna Badge. Label dari i18n `status.<kode>`. */
/** @type {Record<string, 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
export const STATUS_TONE = {
	tersedia: 'success',
	booking: 'warning',
	terjual: 'primary',
	disewa: 'accent',
	draft: 'neutral',
	baru: 'info',
	survei: 'warning',
	negosiasi: 'primary',
	closing: 'success',
	dijadwalkan: 'info',
	selesai: 'success',
	batal: 'danger',
	tidakHadir: 'danger',
	berjalan: 'warning',
	aktif: 'success',
	cuti: 'neutral',
	cair: 'success',
	diproses: 'warning',
	menunggu: 'neutral',
	minatTinggi: 'success',
	menimbang: 'warning',
	tidakCocok: 'danger',
	belum: 'neutral'
};
