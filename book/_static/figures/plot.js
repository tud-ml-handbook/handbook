// Small helpers shared by the interactive figures, available as window.MLFig. Each figure redraws
// its SVG at the element's real pixel size, so text stays readable on narrow screens and CSS
// handles the theme. Plain script, no modules: _config.yml loads it before the figure scripts.
(function () {
	function scale(d0, d1, r0, r1) {
		const k = (r1 - r0) / (d1 - d0);
		return Object.assign((v) => r0 + (v - d0) * k, { invert: (px) => d0 + (px - r0) / k });
	}

	const margin = { l: 40, r: 14, t: 24, b: 34 };

	/** Calls `draw` whenever the SVG's width changes, with a frame {w, h, x0, x1, y0, y1} sized to that width. */
	function autosize(svg, aspect, minH, maxH, draw) {
		let last = 0;
		new ResizeObserver(() => {
			const w = Math.round(svg.parentElement.clientWidth);
			if (!w || w === last) return;
			last = w;
			const h = Math.round(Math.min(maxH, Math.max(minH, w * aspect)));
			svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
			svg.setAttribute('height', String(h));
			draw({ w, h, x0: margin.l, x1: w - margin.r, y0: margin.t, y1: h - margin.b });
		}).observe(svg.parentElement);
	}

	const num = (v) => String(v).replace('-', '−');

	/** Grid lines, tick labels and axis titles as an SVG string. */
	function axes(f, sx, sy, xTicks, yTicks, xTitle, yTitle) {
		let s = '';
		for (const v of xTicks) {
			const x = sx(v).toFixed(1);
			s += `<line class="grid" x1="${x}" x2="${x}" y1="${f.y0}" y2="${f.y1}"/>`;
			s += `<text class="tick" x="${x}" y="${f.y1 + 17}" text-anchor="middle">${num(v)}</text>`;
		}
		for (const v of yTicks) {
			const y = sy(v).toFixed(1);
			s += `<line class="grid" x1="${f.x0}" x2="${f.x1}" y1="${y}" y2="${y}"/>`;
			s += `<text class="tick" x="${f.x0 - 8}" y="${y}" dy="0.32em" text-anchor="end">${num(v)}</text>`;
		}
		s += `<path class="axis" d="M${f.x0} ${f.y0}V${f.y1}H${f.x1}"/>`;
		s += `<text class="axis-label" x="${f.x1}" y="${f.y1 - 8}" text-anchor="end">${xTitle}</text>`;
		s += `<text class="axis-label" x="${f.x0 - 8}" y="${f.y0 - 15}" dy="0.32em" text-anchor="end">${yTitle}</text>`;
		return s;
	}

	/** Pointer position in SVG pixels (the viewBox matches the CSS size). */
	function pointer(svg, e) {
		const r = svg.getBoundingClientRect();
		return { x: e.clientX - r.left, y: e.clientY - r.top };
	}

	/** Seeded uniform random numbers in [0, 1), so figures start from the same data on every load. */
	function seeded(seed) {
		return () => {
			seed = (seed + 0x6d2b79f5) | 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	/** Standard normal sample (Box-Muller). */
	function gauss(rand) {
		return Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
	}

	const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	let nextId = 0;
	const uid = (prefix) => `${prefix}-${++nextId}`;

	/**
	 * Calls `setup(figure)` for every <figure data-figure="name"> on the page, once the page has
	 * loaded. `setup` builds the figure's markup with `figure.insertAdjacentHTML('afterbegin', ...)`,
	 * so the caption the author wrote stays last.
	 */
	function each(name, setup) {
		const run = () =>
			document.querySelectorAll(`[data-figure="${name}"]`).forEach((el) => {
				if (el.dataset.ready) return;
				el.dataset.ready = 'true';
				setup(el);
			});
		if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
		else run();
	}

	window.MLFig = { scale, autosize, axes, pointer, seeded, gauss, reducedMotion, uid, each };
})();
