/** Foto dari static/photos dengan srcset 800/1600, ukuran asli (cegah layout shift), lazy, dan redup di mode gelap. */
import { asset } from '../../lib/utils/paths.js';

const DIMS = {
	'foto-01': [1280, 853],
	'foto-02': [1280, 876],
	'foto-03': [1280, 857],
	'foto-05': [1280, 762],
	'foto-06': [1280, 847],
	'foto-08': [1280, 850],
	'foto-09': [853, 1280]
};

/** @param {{ name: string, alt: string, sizes?: string, className?: string, eager?: boolean }} props */
export default function Photo({ name, alt, sizes = '(min-width: 1024px) 50vw, 100vw', className = '', eager = false }) {
	const [w, h] = DIMS[name] ?? [1280, 853];
	const small = Math.round((w / Math.max(w, h)) * 800);
	return (
		<img
			src={asset(`/photos/${name}.webp`)}
			srcSet={`${asset(`/photos/${name}-800.webp`)} ${small}w, ${asset(`/photos/${name}.webp`)} ${w}w`}
			sizes={sizes}
			width={w}
			height={h}
			alt={alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			className={`sd-photo block size-full object-cover ${className}`}
		/>
	);
}
