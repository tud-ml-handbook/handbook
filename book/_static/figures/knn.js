// k-nearest neighbours: two classes on a plane, the background shaded by the predicted class.
// Used as <figure class="fig" data-figure="knn"><figcaption>...</figcaption></figure>.
(function () {
	const { gauss, seeded, uid, each } = window.MLFig;

	// Data space is [0, ASPECT] x [0, 1] and the canvas keeps that aspect ratio, so the distances
	// kNN uses are the distances you see.
	const ASPECT = 1.6;
	const CELL = 4; // CSS pixels per background sample
	const START_K = 3;

	function startPoints() {
		const rand = seeded(11);
		const blob = (cx, cy, s, n, c) =>
			Array.from({ length: n }, () => ({
				x: Math.min(ASPECT - 0.04, Math.max(0.04, cx + s * gauss(rand))),
				y: Math.min(0.96, Math.max(0.04, cy + s * gauss(rand))),
				c,
			}));
		return [
			...blob(0.35, 0.68, 0.12, 10, 0),
			...blob(1.25, 0.3, 0.12, 9, 0),
			...blob(0.85, 0.45, 0.13, 13, 1),
			{ x: 0.42, y: 0.32, c: 1 },
			{ x: 0.95, y: 0.52, c: 0 },
		];
	}

	/** Indices of the k points closest to (x, y), nearest first. */
	function nearest(pts, x, y, k) {
		const d = [];
		const idx = [];
		pts.forEach((p, i) => {
			const di = (p.x - x) ** 2 + (p.y - y) ** 2;
			if (d.length === k && di >= d[k - 1]) return;
			let j = Math.min(d.length, k - 1);
			for (; j > 0 && d[j - 1] > di; j--) {
				d[j] = d[j - 1];
				idx[j] = idx[j - 1];
			}
			d[j] = di;
			idx[j] = i;
		});
		return idx;
	}

	/** Majority vote; a tie (only possible with fewer points than k) goes to the nearest point. */
	function predict(pts, idx) {
		const votesB = idx.reduce((s, i) => s + pts[i].c, 0);
		return votesB * 2 === idx.length ? pts[idx[0]].c : votesB * 2 > idx.length ? 1 : 0;
	}

	function markup(id) {
		return `
<div>
	<canvas class="fig-plot" role="img" aria-label="Points of two classes on a plane. The background is shaded by the class that k-nearest neighbours predicts at each location."></canvas>
</div>
<div class="fig-controls">
	<div class="fig-row knn-classes" role="radiogroup" aria-labelledby="${id}-cls">
		<span class="fig-label" id="${id}-cls">Add</span>
		<label>
			<input type="radio" name="${id}-class" value="0" checked />
			<span><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" class="knn-a"></circle></svg>Class A</span>
		</label>
		<label>
			<input type="radio" name="${id}-class" value="1" />
			<span><svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1.5" y="1.5" width="9" height="9" class="knn-b"></rect></svg>Class B</span>
		</label>
	</div>
	<div class="fig-slider">
		<label for="${id}-k">Neighbours <i>k</i></label>
		<input id="${id}-k" type="range" min="1" max="15" step="2" value="3" />
		<output for="${id}-k">3</output>
	</div>
	<div class="fig-row">
		<button type="button" class="fig-btn" data-clear>Clear</button>
		<button type="button" class="fig-btn" data-reset>Reset</button>
	</div>
	<p class="fig-stats">
		<span>Class A <output class="fig-num" data-count-a></output></span>
		<span>Class B <output class="fig-num" data-count-b></output></span>
	</p>
</div>`;
	}

	function setup(root) {
		root.classList.add('knn-figure');
		root.insertAdjacentHTML('afterbegin', markup(uid('knn')));

		const canvas = root.querySelector('canvas');
		const ctx = canvas.getContext('2d');
		const kIn = root.querySelector('input[type=range]');
		const kOut = root.querySelector('.fig-slider output');
		const radios = root.querySelectorAll('input[type=radio]');
		const countA = root.querySelector('[data-count-a]');
		const countB = root.querySelector('[data-count-b]');

		// One pixel per background sample; scaled up with smoothing when drawn, for soft region edges.
		const bg = document.createElement('canvas');
		const bgCtx = bg.getContext('2d');

		let pts = startPoints();
		let k = START_K;
		let W = 0;
		let H = 0;
		let hover = null;
		let col = { a: '', b: '', bg: '', ink: '', muted: '', font: '' };

		function readColors() {
			const cs = getComputedStyle(root);
			const v = (name) => cs.getPropertyValue(name).trim();
			col = {
				a: v('--fig-a'),
				b: v('--fig-b'),
				bg: v('--pst-color-background'),
				ink: v('--pst-color-text-base'),
				muted: v('--pst-color-text-muted'),
				font: cs.fontFamily,
			};
		}

		/** Canvas normalises any CSS colour to #rrggbb, which gives us its RGB bytes. */
		function rgb(color) {
			bgCtx.fillStyle = color;
			const hex = parseInt(String(bgCtx.fillStyle).slice(1), 16);
			return [hex >> 16, (hex >> 8) & 255, hex & 255];
		}

		function renderRegions() {
			const cols = Math.ceil(W / CELL);
			const rows = Math.ceil(H / CELL);
			bg.width = cols;
			bg.height = rows;
			if (!pts.length) return bgCtx.clearRect(0, 0, cols, rows);
			const shades = [rgb(col.a), rgb(col.b)];
			const img = bgCtx.createImageData(cols, rows);
			for (let r = 0; r < rows; r++) {
				for (let c = 0; c < cols; c++) {
					const x = ((c + 0.5) / cols) * ASPECT;
					const y = 1 - (r + 0.5) / rows;
					const [R, G, B] = shades[predict(pts, nearest(pts, x, y, k))];
					const o = (r * cols + c) * 4;
					img.data[o] = R;
					img.data[o + 1] = G;
					img.data[o + 2] = B;
					img.data[o + 3] = 56;
				}
			}
			bgCtx.putImageData(img, 0, 0);
		}

		const toPx = (p) => [(p.x / ASPECT) * W, (1 - p.y) * H];

		function draw() {
			countA.value = String(pts.filter((p) => p.c === 0).length);
			countB.value = String(pts.filter((p) => p.c === 1).length);
			if (!W) return;
			ctx.clearRect(0, 0, W, H);
			ctx.imageSmoothingEnabled = true;
			ctx.drawImage(bg, 0, 0, W, H);

			ctx.fillStyle = col.muted;
			ctx.font = `italic 13px ${col.font}`;
			ctx.textAlign = 'right';
			ctx.fillText('feature 1', W - 10, H - 10);
			ctx.textAlign = 'left';
			ctx.fillText('feature 2', 10, 20);

			if (!pts.length) {
				ctx.textAlign = 'center';
				ctx.font = `15px ${col.font}`;
				ctx.fillText('Click or tap to add points', W / 2, H / 2);
			}

			if (hover && pts.length) {
				const idx = nearest(pts, hover.x, hover.y, k);
				const [hx, hy] = toPx(hover);
				ctx.strokeStyle = col.ink;
				ctx.lineWidth = 1.25;
				ctx.globalAlpha = 0.7;
				for (const i of idx) {
					const [x, y] = toPx(pts[i]);
					ctx.beginPath();
					ctx.moveTo(hx, hy);
					ctx.lineTo(x, y);
					ctx.stroke();
					ctx.beginPath();
					ctx.arc(x, y, 10, 0, Math.PI * 2);
					ctx.stroke();
				}
				ctx.globalAlpha = 1;
				mark(hx, hy, predict(pts, idx), 7, true);
			}

			for (const p of pts) {
				const [x, y] = toPx(p);
				mark(x, y, p.c, 5.5, false);
			}
		}

		/** Class A is a circle and class B a square, so the classes differ by shape as well as colour. */
		function mark(x, y, c, r, hollow) {
			ctx.beginPath();
			if (c === 0) ctx.arc(x, y, r, 0, Math.PI * 2);
			else ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
			ctx.lineWidth = hollow ? 2.5 : 1.5;
			if (hollow) {
				ctx.strokeStyle = c === 0 ? col.a : col.b;
			} else {
				ctx.fillStyle = c === 0 ? col.a : col.b;
				ctx.fill();
				ctx.strokeStyle = col.bg;
			}
			ctx.stroke();
		}

		function update() {
			renderRegions();
			draw();
		}

		function toData(e) {
			const r = canvas.getBoundingClientRect();
			return { x: ((e.clientX - r.left) / r.width) * ASPECT, y: 1 - (e.clientY - r.top) / r.height };
		}

		canvas.addEventListener('click', (e) => {
			const c = Number([...radios].find((r) => r.checked)?.value ?? 0);
			pts.push({ ...toData(e), c });
			update();
		});
		canvas.addEventListener('pointermove', (e) => {
			if (e.pointerType === 'touch') return;
			hover = toData(e);
			draw();
		});
		canvas.addEventListener('pointerleave', () => {
			hover = null;
			draw();
		});
		kIn.addEventListener('input', () => {
			k = +kIn.value;
			kOut.value = kIn.value;
			update();
		});
		root.querySelector('[data-clear]').addEventListener('click', () => {
			pts = [];
			update();
		});
		root.querySelector('[data-reset]').addEventListener('click', () => {
			pts = startPoints();
			k = START_K;
			kIn.value = kOut.value = String(k);
			radios[0].checked = true;
			update();
		});

		new ResizeObserver(() => {
			const w = Math.round(canvas.parentElement.clientWidth);
			if (!w || w === W) return;
			const dpr = window.devicePixelRatio || 1;
			W = w;
			H = Math.round(w / ASPECT);
			canvas.width = W * dpr;
			canvas.height = H * dpr;
			canvas.style.height = `${H}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			update();
		}).observe(canvas.parentElement);

		// Canvas does not follow CSS, so re-read the palette when the theme switches.
		new MutationObserver(() => {
			readColors();
			update();
		}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

		readColors();
		draw();
	}

	each('knn', setup);
})();
