/**
 * Adegan imersif Griya Senja: satu rumah tapak 2 lantai di petak rumput (diorama), lampu teras menyala.
 * Kamera berpindah antar 4 stasiun mengikuti scroll elemen [data-stage]. Tanpa partikel, tanpa shadow map.
 * Kontrak: export default (canvas, opts) => ({ render, resize, setColors, dispose, pointer }).
 */
import {
	ACESFilmicToneMapping,
	AdditiveBlending,
	BoxGeometry,
	CanvasTexture,
	CylinderGeometry,
	DirectionalLight,
	ExtrudeGeometry,
	Group,
	IcosahedronGeometry,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	PointLight,
	RepeatWrapping,
	Scene,
	Shape,
	Sprite,
	SpriteMaterial,
	SphereGeometry,
	SRGBColorSpace,
	Color,
	Matrix4,
	Vector3,
	WebGLRenderer
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, f) => a + (b - a) * f;
const lum = (hex) => (((hex >> 16) & 255) * 0.299 + ((hex >> 8) & 255) * 0.587 + (hex & 255) * 0.114) / 255;

/** Stasiun kamera: sudut (derajat), elevasi, jarak, titik sasaran. */
const STATIONS = [
	{ az: 38, el: 26, dist: 40, tx: 0, ty: 1.6, tz: 0.8 },
	{ az: -6, el: 10, dist: 19, tx: -0.6, ty: 2.5, tz: 2.4 },
	{ az: 52, el: 14, dist: 14, tx: 2.0, ty: 1.4, tz: 3.4 },
	{ az: 150, el: 36, dist: 33, tx: 0, ty: 2.2, tz: 0.4 }
];

function radialTexture(stops, size = 128) {
	const c = document.createElement('canvas');
	c.width = c.height = size;
	const g = c.getContext('2d');
	const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	for (const [o, col] of stops) grad.addColorStop(o, col);
	g.fillStyle = grad;
	g.fillRect(0, 0, size, size);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

function tileTexture() {
	const c = document.createElement('canvas');
	c.width = 128;
	c.height = 128;
	const g = c.getContext('2d');
	g.fillStyle = '#ffffff';
	g.fillRect(0, 0, 128, 128);
	for (let row = 0; row < 8; row++) {
		const y = row * 16;
		const grad = g.createLinearGradient(0, y, 0, y + 16);
		grad.addColorStop(0, 'rgba(0,0,0,0.0)');
		grad.addColorStop(0.75, 'rgba(0,0,0,0.06)');
		grad.addColorStop(1, 'rgba(0,0,0,0.32)');
		g.fillStyle = grad;
		g.fillRect(0, y, 128, 16);
		g.fillStyle = 'rgba(0,0,0,0.16)';
		for (let k = 0; k < 8; k++) g.fillRect(((k * 16 + (row % 2) * 8) % 128) - 1, y, 2, 15);
	}
	const tex = new CanvasTexture(c);
	tex.wrapS = tex.wrapT = RepeatWrapping;
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

export default function createScene(canvas, { context, width, height, dpr, colors, reducedMotion }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	// GL perangkat lunak (tanpa GPU): turunkan resolusi dan batasi frekuensi render supaya halaman tetap responsif.
	let soft = false;
	try {
		const ext = context.getExtension('WEBGL_debug_renderer_info');
		soft = ext ? /swiftshader|llvmpipe|software/i.test(String(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))) : false;
	} catch {
		soft = false;
	}
	renderer.setPixelRatio(soft ? Math.min(dpr, 0.75) : dpr);
	renderer.setSize(width, height, false);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envTex;
	pmrem.dispose();

	const camera = new PerspectiveCamera(28, width / height, 0.5, 120);

	// ------------------------------------------------------------ bahan
	const roofTex = tileTexture();
	roofTex.repeat.set(9, 3);
	const M = {
		wall: new MeshStandardMaterial({ color: 0xe9d9bd, roughness: 0.88 }),
		trim: new MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.7 }),
		wood: new MeshStandardMaterial({ color: 0x6b4328, roughness: 0.65 }),
		roof: new MeshStandardMaterial({ color: 0xc2693d, roughness: 0.62, map: roofTex }),
		glass: new MeshPhysicalMaterial({ color: 0x4f6f6a, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6, emissive: 0xffb866, emissiveIntensity: 0 }),
		metal: new MeshStandardMaterial({ color: 0x2f2a27, roughness: 0.45, metalness: 0.7 }),
		stone: new MeshStandardMaterial({ color: 0xd8cdb9, roughness: 0.9 }),
		grass: new MeshStandardMaterial({ color: 0x6f9a62, roughness: 1 }),
		soil: new MeshStandardMaterial({ color: 0x8a5d3e, roughness: 1 }),
		leaf: new MeshStandardMaterial({ color: 0x4f8458, roughness: 0.9 }),
		trunk: new MeshStandardMaterial({ color: 0x6a4a33, roughness: 1 }),
		lamp: new MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb45c, emissiveIntensity: 1.2, roughness: 0.4 })
	};

	// ------------------------------------------------------------ geometri (digabung per bahan)
	const B = Object.fromEntries(Object.keys(M).map((k) => [k, []]));
	const m4 = new Matrix4();
	const put = (mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
		geo.rotateX(rx);
		geo.rotateY(ry);
		geo.rotateZ(rz);
		geo.translate(x, y, z);
		B[mat].push(geo.index ? geo.toNonIndexed() : geo);
	};
	const rbox = (mat, w, h, d, x, y, z, r = 0.05, rx = 0) => put(mat, new RoundedBoxGeometry(w, h, d, 3, r), x, y, z, rx);
	const box = (mat, w, h, d, x, y, z, rx = 0) => put(mat, new BoxGeometry(w, h, d), x, y, z, rx);

	// pulau diorama
	rbox('grass', 14.4, 0.3, 12.6, 0, -0.15, 0.4, 0.12);
	rbox('soil', 14, 1.1, 12.2, 0, -0.85, 0.4, 0.14);

	// badan rumah
	rbox('wall', 7, 2.7, 5, 0, 1.35, 0, 0.06);
	rbox('wall', 5.2, 2.6, 4.4, -0.9, 4.0, -0.3, 0.06);
	rbox('trim', 7.12, 0.14, 5.12, 0, 2.7, 0, 0.04); // lis lantai
	rbox('trim', 7.12, 0.12, 5.12, 0, 0.06, 0, 0.03); // plint

	// teras atas (atap datar lantai bawah sisi kanan) + pagar
	rbox('stone', 1.9, 0.12, 5.1, 2.6, 2.78, 0, 0.03);
	for (let i = 0; i < 7; i++) box('trim', 0.05, 0.8, 0.05, 3.5, 3.2, -2.3 + i * 0.75);
	box('trim', 0.07, 0.07, 5.0, 3.5, 3.62, 0.1);
	for (let i = 0; i < 3; i++) box('trim', 0.05, 0.8, 0.05, 1.8 + i * 0.85, 3.2, 2.5);
	box('trim', 1.9, 0.07, 0.07, 2.65, 3.62, 2.5);

	// atap pelana lantai atas
	const slope = Math.hypot(2.65, 1.5);
	const ang = Math.atan2(1.5, 2.65);
	put('roof', new BoxGeometry(6.2, 0.16, slope), -0.9, 6.05, -0.3 + 1.33, ang);
	put('roof', new BoxGeometry(6.2, 0.16, slope), -0.9, 6.05, -0.3 - 1.33, -ang);
	box('wood', 6.3, 0.14, 0.26, -0.9, 6.82, -0.3);
	const tri = new Shape();
	tri.moveTo(-2.2, 0);
	tri.lineTo(2.2, 0);
	tri.lineTo(0, 1.5);
	tri.closePath();
	for (const sx of [-3.38, 1.58]) {
		const g = new ExtrudeGeometry(tri, { depth: 0.14, bevelEnabled: false });
		g.rotateY(Math.PI / 2);
		put('wall', g, sx, 5.3, -0.3);
	}

	// kanopi teras depan + tiang + tangga
	rbox('trim', 3.0, 0.16, 1.5, 0.6, 2.45, 3.2, 0.04);
	rbox('roof', 3.3, 0.1, 1.7, 0.6, 2.58, 3.2, 0.03);
	put('trim', new CylinderGeometry(0.09, 0.09, 2.4, 14), -0.7, 1.2, 3.85);
	put('trim', new CylinderGeometry(0.09, 0.09, 2.4, 14), 1.9, 1.2, 3.85);
	rbox('stone', 3.0, 0.14, 1.6, 0.6, 0.07, 3.3, 0.03);
	rbox('stone', 1.6, 0.1, 0.5, 0.6, 0.05, 4.35, 0.03);

	// pintu
	rbox('wood', 1.1, 2.1, 0.12, 0.6, 1.1, 2.54, 0.03);
	box('trim', 1.3, 0.1, 0.2, 0.6, 2.2, 2.56);
	put('metal', new SphereGeometry(0.05, 10, 8), 0.98, 1.05, 2.64);
	for (const dy of [-0.5, 0.5]) box('trim', 0.7, 0.5, 0.03, 0.6, 1.1 + dy, 2.61);

	// jendela: bingkai kayu, kaca, sekat, ambang
	const win = (x, y, z, w, h, axis = 'z') => {
		const ry = axis === 'x' ? Math.PI / 2 : 0;
		const at = (geo, dz = 0, dx = 0) => {
			const gx = axis === 'x' ? x + dz : x + dx;
			const gz = axis === 'x' ? z + dx : z + dz;
			return [geo, gx, gz];
		};
		let a = at(new BoxGeometry(w + 0.2, h + 0.2, 0.1));
		put('wood', a[0], a[1], y, a[2], 0, ry);
		a = at(new BoxGeometry(w, h, 0.06), 0.045);
		put('glass', a[0], a[1], y, a[2], 0, ry);
		a = at(new BoxGeometry(0.05, h, 0.09), 0.06);
		put('wood', a[0], a[1], y, a[2], 0, ry);
		a = at(new BoxGeometry(w + 0.5, 0.08, 0.28), 0.1);
		put('trim', a[0], a[1], y - h / 2 - 0.14, a[2], 0, ry);
	};
	win(-2.5, 1.5, 2.5, 1.5, 1.3);
	win(2.55, 1.5, 2.5, 1.2, 1.3);
	win(-2.5, 4.0, 1.9, 1.3, 1.2);
	win(-0.9, 4.0, 1.9, 1.9, 1.4);
	win(0.75, 4.0, 1.9, 1.2, 1.2);
	win(3.5, 1.5, 0.2, 1.4, 1.3, 'x');
	win(1.7, 4.0, -0.4, 1.3, 1.2, 'x');
	win(-3.5, 4.0, -0.3, 1.3, 1.2, 'x');

	// pagar depan dan samping
	for (let i = 0; i <= 16; i++) {
		const x = -6.4 + i * 0.8;
		if (Math.abs(x - 0.6) < 0.9) continue;
		box('trim', 0.12, 1.0, 0.12, x, 0.5, 5.7);
	}
	box('trim', 5.4, 0.08, 0.06, -3.7, 0.82, 5.7);
	box('trim', 5.4, 0.08, 0.06, -3.7, 0.42, 5.7);
	box('trim', 5.2, 0.08, 0.06, 3.9, 0.82, 5.7);
	box('trim', 5.2, 0.08, 0.06, 3.9, 0.42, 5.7);
	for (const gx of [-0.35, 1.55]) box('wood', 0.16, 1.2, 0.16, gx, 0.6, 5.7);
	for (let i = 0; i < 9; i++) {
		box('trim', 0.12, 0.9, 0.12, 6.6, 0.45, -5.2 + i * 1.3);
		box('trim', 0.12, 0.9, 0.12, -6.6, 0.45, -5.2 + i * 1.3);
	}

	// jalan setapak, carport
	for (const z of [4.9, 5.35]) rbox('stone', 1.1, 0.07, 0.38, 0.6, 0.04, z, 0.02);
	rbox('stone', 2.6, 0.06, 7.2, 5.1, 0.03, 2.6, 0.02);

	// pohon besar kiri, kecil kanan belakang, semak
	put('trunk', new CylinderGeometry(0.16, 0.26, 2.3, 10), -5.2, 1.15, 3.4);
	for (const [x, y, z, r] of [[-5.2, 3.2, 3.4, 1.25], [-4.5, 2.6, 3.1, 0.85], [-5.8, 2.7, 3.8, 0.9], [-5.2, 3.9, 3.2, 0.75]]) put('leaf', new IcosahedronGeometry(r, 2), x, y, z);
	put('trunk', new CylinderGeometry(0.1, 0.16, 1.7, 10), 5.6, 0.85, -3.4);
	for (const [x, y, z, r] of [[5.6, 2.2, -3.4, 0.95], [6.0, 1.8, -3.1, 0.6]]) put('leaf', new IcosahedronGeometry(r, 2), x, y, z);
	for (const [x, z, r] of [[-3.2, 3.1, 0.48], [-2.3, 3.0, 0.42], [-1.5, 3.1, 0.38], [3.1, 2.9, 0.42], [-3.9, -3.6, 0.6], [2.5, -4.0, 0.5]]) {
		const g = new IcosahedronGeometry(r, 2);
		g.scale(1, 0.8, 1);
		put('leaf', g, x, r * 0.7, z);
	}

	// lampu teras
	put('metal', new CylinderGeometry(0.045, 0.06, 1.7, 10), 2.6, 0.85, 4.1);
	put('metal', new CylinderGeometry(0.2, 0.14, 0.08, 12), 2.6, 1.74, 4.1);
	put('lamp', new CylinderGeometry(0.15, 0.15, 0.3, 14), 2.6, 1.93, 4.1);
	put('metal', new CylinderGeometry(0.02, 0.22, 0.14, 12), 2.6, 2.14, 4.1);

	const root = new Group();
	scene.add(root);
	const meshes = [];
	for (const [k, list] of Object.entries(B)) {
		if (!list.length) continue;
		const geo = mergeGeometries(list, false);
		list.forEach((g) => g.dispose());
		const mesh = new Mesh(geo, M[k]);
		meshes.push(mesh);
		root.add(mesh);
	}

	// bayangan kontak
	const blobTex = radialTexture([[0, 'rgba(40,24,12,0.55)'], [0.6, 'rgba(40,24,12,0.18)'], [1, 'rgba(40,24,12,0)']]);
	const blob = new Mesh(new PlaneGeometry(10.5, 8.5), new MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
	blob.rotation.x = -Math.PI / 2;
	blob.position.set(0, 0.02, 0.7);
	root.add(blob);
	const under = new Mesh(new PlaneGeometry(30, 26), new MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.55 }));
	under.rotation.x = -Math.PI / 2;
	under.position.set(0, -1.9, 0.4);
	root.add(under);

	// cahaya
	const key = new DirectionalLight(0xfff0d8, 2.4);
	key.position.set(7, 12, 9);
	scene.add(key);
	const rim = new DirectionalLight(0xffc9a0, 1.1);
	rim.position.set(-9, 6, -8);
	scene.add(rim);
	const lampLight = new PointLight(0xffb866, 0, 9, 1.6);
	lampLight.position.set(2.6, 2.0, 4.3);
	scene.add(lampLight);
	const glowTex = radialTexture([[0, 'rgba(255,200,120,0.9)'], [0.35, 'rgba(255,170,80,0.35)'], [1, 'rgba(255,150,60,0)']]);
	const glow = new Sprite(new SpriteMaterial({ map: glowTex, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
	glow.scale.set(2.6, 2.6, 1);
	glow.position.set(2.6, 1.93, 4.1);
	scene.add(glow);

	// ------------------------------------------------------------ keadaan
	let night = 0;
	let nightTarget = lum(colors.page) < 0.3 ? 1 : 0;
	night = nightTarget;
	let pc = 0; // progres terhaluskan
	let px = 0;
	let py = 0;
	let tpx = 0;
	let tpy = 0;
	let W = width;
	let H = height;
	let lastT = 0;
	let lastRender = -1;
	let lastWall = 0;
	let lastSig = '';
	const stage = canvas.closest('[data-stage]');
	const target = new Vector3();

	const progress = () => {
		if (!stage) return 0;
		const r = stage.getBoundingClientRect();
		const stick = stage.firstElementChild ? stage.firstElementChild.getBoundingClientRect().height : window.innerHeight;
		return clamp(-r.top / Math.max(1, r.height - stick));
	};

	function applyColors(c) {
		nightTarget = lum(c.page) < 0.3 ? 1 : 0;
		M.roof.color.set(c.primary).multiplyScalar(nightTarget ? 0.78 : 1.05).lerp(new Color(0xc2693d), 0.55);
		M.leaf.color.set(c.accent).lerp(new Color(0x4f8458), 0.5);
		M.grass.color.set(c.accent).lerp(new Color(0x7fa56a), 0.65);
	}
	applyColors(colors);

	function frame(t, snap = false) {
		if (soft && !snap && lastRender >= 0 && performance.now() - lastWall < 350) return;
		const dt = Math.min(0.1, Math.max(0, t - lastT));
		lastT = t;
		const p = progress();
		const k = reducedMotion || snap || soft ? 1 : 1 - Math.exp(-dt * 4.5);
		pc += (p - pc) * (lastRender < 0 ? 1 : k);
		night += (nightTarget - night) * (reducedMotion || snap || soft || lastRender < 0 ? 1 : 1 - Math.exp(-dt * 3));
		px += (tpx - px) * (reducedMotion ? 0 : 1 - Math.exp(-dt * 3));
		py += (tpy - py) * (reducedMotion ? 0 : 1 - Math.exp(-dt * 3));

		// Render sesuai kebutuhan: tanpa perubahan kamera/cahaya, lewati frame (hemat CPU/GPU).
		const sig = [pc, px, py, night, W, H].map((v) => Math.round(v * 2000)).join('|');
		if (sig === lastSig && lastRender >= 0) return;
		lastSig = sig;
		const s = pc * (STATIONS.length - 1);
		const i = Math.min(STATIONS.length - 2, Math.floor(s));
		const f = smooth(s - i);
		const a = STATIONS[i];
		const b = STATIONS[i + 1];
		const aspect = W / H;
		const fit = Math.pow(Math.max(1, 1.3 / aspect), 0.85);
		const dist = lerp(a.dist, b.dist, f) * fit;
		const az = ((lerp(a.az, b.az, f) + px * 4 ) * Math.PI) / 180;
		const el = ((lerp(a.el, b.el, f) - py * 2) * Math.PI) / 180;
		target.set(lerp(a.tx, b.tx, f), lerp(a.ty, b.ty, f), lerp(a.tz, b.tz, f));
		camera.position.set(target.x + dist * Math.cos(el) * Math.sin(az), target.y + dist * Math.sin(el), target.z + dist * Math.cos(el) * Math.cos(az));
		camera.lookAt(target);
		camera.aspect = aspect;
		const wide = W >= 900;
		camera.setViewOffset(W, H, wide ? -W * 0.16 : 0, wide ? 0 : H * 0.16, W, H);

		// senja: malam (tema gelap) atau mendekati stasiun lampu
		const dusk = Math.max(night, smooth(clamp((pc - 0.4) / 0.3)) * 0.8);
		lampLight.intensity = dusk * 28;
		glow.material.opacity = 0.15 + dusk * 0.85;
		M.lamp.emissiveIntensity = 0.5 + dusk * 1.6;
		M.glass.emissiveIntensity = night * 0.55 + dusk * 0.12;
		scene.environmentIntensity = lerp(1, 0.28, night);
		key.intensity = lerp(2.4, 0.55, night);
		key.color.setHex(night > 0.5 ? 0xb8c4ff : 0xfff0d8);
		key.color.lerp(new Color(0xffd9a8), 0.35 * (1 - night));
		rim.intensity = lerp(1.1, 0.7, night);
		renderer.toneMappingExposure = lerp(1, 1.1, night);
		renderer.render(scene, camera);
		lastRender = t;
		lastWall = performance.now();
	}

	// reduced-motion / GL perangkat lunak: loop tidak berjalan, jadi render ulang saat scroll
	let pending = 0;
	const onScroll = () => {
		if (pending) return;
		pending = requestAnimationFrame(() => {
			pending = 0;
			if (performance.now() - lastWall > (soft ? 350 : 40)) frame(lastT, true);
		});
	};
	window.addEventListener('scroll', onScroll, { passive: true });

	return {
		render: frame,
		resize(w, h) {
			W = Math.max(1, w);
			H = Math.max(1, h);
			renderer.setSize(W, H, false);
			camera.aspect = W / H;
			camera.updateProjectionMatrix();
			lastRender = -1;
			lastSig = '';
		},
		setColors(c) {
			applyColors(c);
			if (reducedMotion) night = nightTarget;
		},
		pointer(x, y) {
			tpx = clamp(x, -1, 1);
			tpy = clamp(y, -1, 1);
		},
		dispose() {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(pending);
			for (const m of meshes) m.geometry.dispose();
			blob.geometry.dispose();
			under.geometry.dispose();
			for (const m of Object.values(M)) m.dispose();
			roofTex.dispose();
			blobTex.dispose();
			glowTex.dispose();
			envTex.dispose();
			renderer.dispose();
		}
	};
}
