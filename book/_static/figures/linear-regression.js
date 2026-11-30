// Linear regression: drag the weight and bias sliders, or let Fit run gradient descent.
// Used as <figure class="fig" data-figure="linear-regression"><figcaption>...</figcaption></figure>.
(function () {
	const { autosize, axes, gauss, pointer, reducedMotion, scale, seeded, uid, each } = window.MLFig;

	const START = { w: 0.2, b: 3 };

	function startPoints() {
		const rand = seeded(7);
		return Array.from({ length: 12 }, (_, i) => {
			const x = 0.6 + i * 0.8 + (rand() - 0.5) * 0.5;
			return { x, y: 0.7 * x + 1.8 + 0.9 * gauss(rand) };
		});
	}

	const mse = (pts, w, b) => pts.reduce((s, p) => s + (w * p.x + b - p.y) ** 2, 0) / pts.length;

	/** MSE of the closed-form least-squares line: the target Fit is heading for. */
	function lowestMse(pts) {
		const n = pts.length;
		const mx = pts.reduce((s, p) => s + p.x, 0) / n;
		const my = pts.reduce((s, p) => s + p.y, 0) / n;
		let sxx = 0;
		let sxy = 0;
		for (const p of pts) {
			sxx += (p.x - mx) ** 2;
			sxy += (p.x - mx) * (p.y - my);
		}
		const w = sxx ? sxy / sxx : 0;
		return mse(pts, w, my - w * mx);
	}

	const fmt = (v, digits) => v.toFixed(digits).replace(/^-(0\.0*)$/, '$1').replace('-', '−');

	function markup(id) {
		return `
<div>
	<svg class="fig-plot" role="img" aria-label="Scatter plot of data points with an adjustable straight line and the residual of each point"></svg>
</div>
<div class="fig-controls">
	<div class="fig-slider">
		<label for="${id}-w">Weight <i>w</i></label>
		<input id="${id}-w" type="range" min="-2" max="3" step="0.01" value="0.2" />
		<output for="${id}-w">0.20</output>
	</div>
	<div class="fig-slider">
		<label for="${id}-b">Bias <i>b</i></label>
		<input id="${id}-b" type="range" min="-6" max="10" step="0.01" value="3" />
		<output for="${id}-b">3.00</output>
	</div>
	<div class="fig-row">
		<button type="button" class="fig-btn" data-primary data-fit>Fit</button>
		<button type="button" class="fig-btn" data-reset>Reset</button>
	</div>
	<p class="fig-stats">
		<span>MSE <output class="fig-num" data-mse></output></span>
		<span>Lowest possible <output class="fig-num" data-best></output></span>
	</p>
	<p class="fig-note" role="status" data-note></p>
</div>`;
	}

	function setup(root) {
		root.classList.add('lr-figure');
		root.insertAdjacentHTML('afterbegin', markup(uid('lr')));

		const svg = root.querySelector('svg');
		const [wIn, bIn] = root.querySelectorAll('input[type=range]');
		const [wOut, bOut] = root.querySelectorAll('.fig-slider output');
		const mseOut = root.querySelector('[data-mse]');
		const bestOut = root.querySelector('[data-best]');
		const note = root.querySelector('[data-note]');
		const clipId = uid('lr-clip');

		let pts = startPoints();
		let { w, b } = START;
		let frame;
		let raf = 0;

		const scales = (f) => ({ sx: scale(0, 10, f.x0, f.x1), sy: scale(0, 10, f.y1, f.y0) });

		function draw() {
			if (!frame) return;
			const f = frame;
			const { sx, sy } = scales(f);
			const ticks = [0, 2, 4, 6, 8, 10];
			let s = `<defs><clipPath id="${clipId}"><rect x="${f.x0}" y="${f.y0}" width="${f.x1 - f.x0}" height="${f.y1 - f.y0}"/></clipPath></defs>`;
			s += axes(f, sx, sy, ticks, ticks, 'x', 'y');
			s += `<g clip-path="url(#${clipId})">`;
			for (const p of pts) {
				const x = sx(p.x).toFixed(1);
				s += `<line class="resid" x1="${x}" x2="${x}" y1="${sy(p.y).toFixed(1)}" y2="${sy(w * p.x + b).toFixed(1)}"/>`;
			}
			s += `<line class="model" x1="${sx(0)}" y1="${sy(b).toFixed(1)}" x2="${sx(10)}" y2="${sy(10 * w + b).toFixed(1)}"/></g>`;
			for (const p of pts) s += `<circle class="pt" cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="4.5"/>`;
			svg.innerHTML = s;

			wIn.value = String(w);
			bIn.value = String(b);
			wOut.value = fmt(w, 2);
			bOut.value = fmt(b, 2);
			mseOut.value = fmt(mse(pts, w, b), 3);
			bestOut.value = fmt(lowestMse(pts), 3);
		}

		function stop() {
			cancelAnimationFrame(raf);
			raf = 0;
		}

		function fit() {
			stop();
			const n = pts.length;
			const sumX = pts.reduce((s, p) => s + p.x, 0);
			const sumXX = pts.reduce((s, p) => s + p.x * p.x, 0);
			// Step size 1 / (largest eigenvalue of the MSE Hessian), the largest step that is always stable.
			const a = (2 * sumXX) / n;
			const lr = 1 / ((a + 2) / 2 + Math.hypot((a - 2) / 2, (2 * sumX) / n));
			const target = lowestMse(pts);
			let steps = 0;
			let frameNo = 0;

			const done = () => mse(pts, w, b) - target <= 1e-4 * target + 1e-9 || steps >= 50000;
			const step = () => {
				let gw = 0;
				let gb = 0;
				for (const p of pts) {
					const e = w * p.x + b - p.y;
					gw += e * p.x;
					gb += e;
				}
				w -= (lr * 2 * gw) / n;
				b -= (lr * 2 * gb) / n;
				steps++;
			};
			const finish = () => {
				raf = 0;
				draw();
				note.textContent = `Gradient descent reached the best line after ${steps.toLocaleString('en')} steps.`;
			};

			note.textContent = 'Running gradient descent…';
			if (reducedMotion()) {
				while (!done()) step();
				return finish();
			}
			// Take a few steps in the first frames and more later, so the start of the descent is visible.
			const tick = () => {
				for (let i = Math.min(40, ++frameNo); i > 0 && !done(); i--) step();
				if (done()) return finish();
				draw();
				raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		}

		function edit(change) {
			stop();
			change();
			note.textContent = '';
			draw();
		}

		wIn.addEventListener('input', () => edit(() => (w = +wIn.value)));
		bIn.addEventListener('input', () => edit(() => (b = +bIn.value)));
		root.querySelector('[data-fit]').addEventListener('click', fit);
		root.querySelector('[data-reset]').addEventListener('click', () =>
			edit(() => {
				pts = startPoints();
				({ w, b } = START);
			}),
		);
		svg.addEventListener('click', (e) => {
			if (!frame) return;
			const { x, y } = pointer(svg, e);
			if (x < frame.x0 || x > frame.x1 || y < frame.y0 || y > frame.y1) return;
			const { sx, sy } = scales(frame);
			edit(() => pts.push({ x: sx.invert(x), y: sy.invert(y) }));
		});

		autosize(svg, 0.6, 240, 400, (f) => {
			frame = f;
			draw();
		});
	}

	each('linear-regression', setup);
})();
