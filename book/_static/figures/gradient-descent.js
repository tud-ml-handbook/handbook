// Gradient descent on L(θ) = (θ − 1)², with a learning-rate slider, presets and Run/Step/Reset.
// Used as <figure class="fig" data-figure="gradient-descent"><figcaption>...</figcaption></figure>.
(function () {
	const { autosize, axes, pointer, reducedMotion, scale, uid, each } = window.MLFig;

	const loss = (t) => (t - 1) ** 2;
	const grad = (t) => 2 * (t - 1);
	const T0 = -3;
	const T1 = 5;
	const L_MAX = 17;
	const START = { theta: -1.5, lr: 0.1 };
	const MAX_RUN = 100;
	const PRESETS = [0.1, 0.5, 0.9, 1.1];

	const fmt = (v, digits) =>
		(Math.abs(v) >= 1e4 ? v.toExponential(2) : v.toFixed(digits)).replace(/^-(0\.0*)$/, '$1').replace('-', '−');

	function markup(id) {
		const chips = PRESETS.map((v) => `<button type="button" class="fig-btn gd-chip" data-lr="${v}">${v}</button>`).join('');
		return `
<div>
	<svg class="fig-plot" role="img" aria-label="The loss curve L of theta equals theta minus 1, squared, with the gradient descent iterates drawn on it"></svg>
</div>
<div class="fig-controls">
	<div class="fig-slider">
		<label for="${id}-lr">Learning rate <i>η</i></label>
		<input id="${id}-lr" type="range" min="0.01" max="1.2" step="0.01" value="0.1" />
		<output for="${id}-lr">0.10</output>
	</div>
	<div class="fig-row" role="group" aria-labelledby="${id}-try">
		<span class="fig-label" id="${id}-try">Try <i>η</i> =</span>
		${chips}
	</div>
	<div class="fig-row">
		<button type="button" class="fig-btn" data-primary data-run>Run</button>
		<button type="button" class="fig-btn" data-step>Step</button>
		<button type="button" class="fig-btn" data-reset>Reset</button>
	</div>
	<p class="fig-stats">
		<span>Iteration <output class="fig-num" data-iter></output></span>
		<span><i>θ</i> <output class="fig-num" data-theta></output></span>
		<span>Loss <output class="fig-num" data-loss></output></span>
		<span>1 − 2<i>η</i> <output class="fig-num" data-factor></output></span>
	</p>
	<p class="fig-note" role="status" data-note></p>
</div>`;
	}

	function setup(root) {
		root.classList.add('gd-figure');
		root.insertAdjacentHTML('afterbegin', markup(uid('gd')));

		const svg = root.querySelector('svg');
		const lrIn = root.querySelector('input[type=range]');
		const lrOut = root.querySelector('.fig-slider output');
		const out = (name) => root.querySelector(`[data-${name}]`);
		const runBtn = root.querySelector('[data-run]');
		const stepBtn = root.querySelector('[data-step]');
		const note = root.querySelector('[data-note]');
		const clipId = uid('gd-clip');

		let { theta: start, lr } = START;
		let path = [start];
		let frame;
		let timer = 0;

		const cur = () => path[path.length - 1];
		const next = () => cur() - lr * grad(cur());
		const converged = () => loss(cur()) < 1e-6;
		const offPlot = () => cur() < T0 || cur() > T1 || loss(cur()) > L_MAX;
		const runOver = () => converged() || offPlot() || path.length > MAX_RUN;
		const scales = (f) => ({ sx: scale(T0, T1, f.x0, f.x1), sy: scale(0, L_MAX, f.y1, f.y0) });

		function message() {
			if (path.length < 2) return '';
			const q = Math.abs(1 - 2 * lr);
			if (converged()) return `Converged to the minimum after ${path.length - 1} steps.`;
			if (q > 1) return 'Diverging: every step overshoots the minimum by more than the last, so the loss grows.';
			if (q === 1) return 'Oscillating: θ jumps between the same two points forever.';
			if (lr > 0.5) return 'Overshooting: θ jumps across the minimum, but the jumps shrink.';
			return 'Descending: each step moves θ part of the way to the minimum.';
		}

		function draw() {
			out('iter').value = String(path.length - 1);
			out('theta').value = fmt(cur(), 3);
			out('loss').value = fmt(loss(cur()), 4);
			out('factor').value = fmt(1 - 2 * lr, 2);
			lrIn.value = String(lr);
			lrOut.value = lr.toFixed(2);
			runBtn.textContent = timer ? 'Pause' : 'Run';
			stepBtn.disabled = converged() || Math.abs(cur() - 1) > 1e6;
			const text = message();
			if (note.textContent !== text) note.textContent = text;
			if (!frame) return;

			const f = frame;
			const { sx, sy } = scales(f);
			const pt = (t) => `${sx(t).toFixed(1)},${sy(loss(t)).toFixed(1)}`;
			let curve = '';
			for (let i = 0; i <= 160; i++) curve += `${i ? 'L' : 'M'}${pt(T0 + ((T1 - T0) * i) / 160)}`;

			let s = `<defs><clipPath id="${clipId}"><rect x="${f.x0}" y="${f.y0}" width="${f.x1 - f.x0}" height="${f.y1 - f.y0}"/></clipPath></defs>`;
			s += axes(f, sx, sy, [-3, -2, -1, 0, 1, 2, 3, 4, 5], [0, 4, 8, 12, 16], 'θ', 'L(θ)');
			s += `<g clip-path="url(#${clipId})"><path class="curve" d="${curve}"/>`;
			if (path.length > 1) s += `<polyline class="traj" points="${path.map(pt).join(' ')}"/>`;

			// Tangent of fixed on-screen length, drawn in pixel space so it looks right at any size.
			const t = cur();
			const dx = (f.x1 - f.x0) / (T1 - T0);
			const dy = -grad(t) * ((f.y1 - f.y0) / L_MAX);
			const k = 80 / Math.hypot(dx, dy);
			const [px, py] = [sx(t), sy(loss(t))];
			s += `<line class="tangent" x1="${(px - dx * k).toFixed(1)}" y1="${(py - dy * k).toFixed(1)}" x2="${(px + dx * k).toFixed(1)}" y2="${(py + dy * k).toFixed(1)}"/>`;

			path.forEach((t, i) => {
				const last = i === path.length - 1;
				const [x, y] = pt(t).split(',');
				s += `<circle class="${last ? 'now' : 'past'}" cx="${x}" cy="${y}" r="${last ? 6.5 : 3.5}"/>`;
			});
			svg.innerHTML = s + '</g>';
		}

		function pause() {
			clearTimeout(timer);
			timer = 0;
		}

		function restart(change = () => {}) {
			pause();
			change();
			path = [start];
			draw();
		}

		runBtn.addEventListener('click', () => {
			if (timer) {
				pause();
				return draw();
			}
			if (runOver()) path = [start];
			if (reducedMotion()) {
				while (!runOver()) path.push(next());
				return draw();
			}
			// Slow first steps so they can be followed, then speed up.
			const tick = () => {
				path.push(next());
				timer = runOver() ? 0 : window.setTimeout(tick, Math.max(60, 320 * 0.85 ** path.length));
				draw();
			};
			tick();
		});
		stepBtn.addEventListener('click', () => {
			pause();
			path.push(next());
			draw();
		});
		root.querySelector('[data-reset]').addEventListener('click', () =>
			restart(() => ({ theta: start, lr } = START)),
		);
		lrIn.addEventListener('input', () => restart(() => (lr = +lrIn.value)));
		root.querySelectorAll('[data-lr]').forEach((btn) =>
			btn.addEventListener('click', () => restart(() => (lr = +btn.dataset.lr))),
		);
		svg.addEventListener('click', (e) => {
			if (!frame) return;
			const { x } = pointer(svg, e);
			const { sx } = scales(frame);
			restart(() => (start = Math.min(T1 - 0.1, Math.max(T0 + 0.1, sx.invert(x)))));
		});

		autosize(svg, 0.55, 240, 380, (f) => {
			frame = f;
			draw();
		});
	}

	each('gradient-descent', setup);
})();
