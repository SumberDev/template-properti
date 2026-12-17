/** Website Griya Senja Properti untuk pelanggan. Cetak biru: Layar Imersif (adegan 3D + stasiun scroll), lalu konten tenang. */
import SiteNav from './landing/SiteNav.jsx';
import Stage from './landing/Stage.jsx';
import Board from './landing/Board.jsx';
import Fees from './landing/Fees.jsx';
import Agents from './landing/Agents.jsx';
import Voice from './landing/Voice.jsx';
import Area from './landing/Area.jsx';
import Visit from './landing/Visit.jsx';
import Faq from './landing/Faq.jsx';
import Footer from './landing/Footer.jsx';
import { Wave } from './landing/art.jsx';
import { t } from '../lib/i18n/index.js';

export default function Landing() {
	return (
		<>
			<title>{`${t('brand.name')} ${t('brand.kind').toLowerCase()} | Bintaro`}</title>
			<SiteNav />
			<main>
				<Stage />
				<div className="text-page" style={{ background: 'var(--hero-b)' }}>
					<Wave />
				</div>
				<Board />
				<Fees />
				<Agents />
				<Voice />
				<Area />
				<Visit />
				<Faq />
			</main>
			<Footer />
		</>
	);
}
