// Highlights the findings of a review on the page. Injected only by the local preview
// (authoring/preview.mjs), never in the published book. It polls authoring/reviews/<page>.json,
// so the page follows the review as the author and the assistant work through it.

// Reloads the page after each rebuild, and shows when a build is running or has failed.
(() => {
	const status = document.createElement('pre');
	status.style.cssText = 'position:fixed;z-index:101;left:0.75rem;bottom:0.75rem;margin:0;padding:0.4rem 0.75rem;border-radius:6px;font:600 0.8rem/1.4 system-ui,sans-serif;color:#fff;white-space:pre-wrap;max-width:min(44rem,90vw);max-height:40vh;overflow:auto';
	status.hidden = true;
	document.body.append(status);
	let seen = null;

	async function poll() {
		try {
			const build = await (await fetch('/__preview/build', { cache: 'no-store' })).json();
			if (seen !== null && build.version !== seen && build.state === 'ok') return location.reload();
			if (build.state !== 'building' || seen === null) seen = build.version;
			status.hidden = build.state === 'ok';
			status.style.background = build.state === 'failed' ? '#e03c31' : '#555';
			status.textContent = build.state === 'failed' ? `Build failed. Fix the page and save again.\n${build.log}` : 'Rebuilding…';
		} catch {
			// The preview server is restarting.
		}
		setTimeout(poll, 1000);
	}
	poll();
})();

(() => {
	const root = document.querySelector('article.bd-article');
	if (!root) return;
	const slug = decodeURIComponent(location.pathname).replace(/^\/+|\.html$|\/+$/g, '').replace(/(^|\/)index$/, '$1intro') || 'intro';
	const SEV = { must: '#e03c31', should: '#d98e00', consider: '#00a6d6' };
	const STATUS = { covered: '✓', partly: '◐', missing: '✗', 'out of order': '↕' };
	let last = null;
	let active = null;

	document.head.append(h('style', {}, `
		:root { --rv-bg: var(--pst-color-background); --rv-text: var(--pst-color-text-base); --rv-strong: var(--pst-color-text-base); --rv-muted: var(--pst-color-text-muted); --rv-line: var(--pst-color-border); --rv-hover: var(--pst-color-surface); --rv-accent: var(--pst-color-primary); --rv-sm: 0.875rem; --rv-xs: 0.78rem; --rv-w: 20rem; }
		.rv-mark { background: color-mix(in srgb, var(--rv) 20%, transparent); border-bottom: 2px solid var(--rv); color: inherit; padding: 0 1px; border-radius: 2px; cursor: pointer; }
		.rv-mark.rv-active, .rv-gap.rv-active { background: color-mix(in srgb, var(--rv) 40%, transparent); }
		.rv-n { display: inline-block; min-width: 1.15rem; margin-right: 2px; padding: 0 3px; border-radius: 9px; background: var(--rv); color: #fff; font: 600 0.7rem/1.15rem system-ui, sans-serif; text-align: center; vertical-align: 0.15em; }
		.rv-gap { border: 2px dashed var(--rv); border-radius: 6px; padding: 0.5rem 0.75rem; color: var(--rv); font-size: var(--rv-sm); cursor: pointer; }
		.rv-target { outline: 3px solid var(--rv); outline-offset: 4px; border-radius: 4px; }
		.rv-panel { position: fixed; z-index: 100; top: var(--pst-header-height, 4rem); right: 0; bottom: 0; width: min(var(--rv-w), 100vw); overflow: auto; background: var(--rv-bg); color: var(--rv-text); border-left: 1px solid var(--rv-line); font-size: var(--rv-sm); }
		.rv-panel[hidden] { display: none; }
		@media (max-width: 49.99rem) { .rv-panel { width: 100vw; } }
		@media (min-width: 50rem) { html.rv-open body { margin-right: var(--rv-w); } }
		.rv-panel header { position: sticky; top: 0; display: flex; align-items: baseline; gap: 0.5rem; padding: 0.75rem 1rem; background: var(--rv-bg); border-bottom: 1px solid var(--rv-line); }
		.rv-panel header strong { font-size: 1rem; color: var(--rv-strong); }
		.rv-panel header span { color: var(--rv-muted); flex: 1; font-size: var(--rv-xs); white-space: nowrap; }
		.rv-panel button { background: none; border: 0; color: inherit; cursor: pointer; font: inherit; }
		.rv-panel h3 { margin: 0; padding: 0.75rem 1rem 0.25rem; font-size: var(--rv-xs); text-transform: uppercase; letter-spacing: 0.04em; color: var(--rv-muted); }
		.rv-panel ol { list-style: none; margin: 0; padding: 0; }
		.rv-item { display: grid; grid-template-columns: 1.5rem 1fr; gap: 0.5rem; padding: 0.6rem 1rem; border-top: 1px solid var(--rv-line); cursor: pointer; }
		.rv-item:hover, .rv-item.rv-active { background: var(--rv-hover); }
		.rv-item .rv-n { margin-top: 0.15rem; align-self: start; }
		.rv-item.rv-done { opacity: 0.5; }
		.rv-item.rv-done b { text-decoration: line-through; }
		.rv-rule { color: var(--rv-muted); font-size: var(--rv-xs); }
		.rv-item b { display: block; color: var(--rv-strong); }
		.rv-item p { margin: 0.15rem 0 0; }
		.rv-fix { margin-top: 0.35rem; font-size: var(--rv-xs); }
		.rv-fix del { background: color-mix(in srgb, #e03c31 15%, transparent); }
		.rv-fix ins { background: color-mix(in srgb, #009b77 18%, transparent); text-decoration: none; }
		.rv-beat { display: grid; grid-template-columns: 1.5rem 1fr; gap: 0.5rem; padding: 0.3rem 1rem; }
		.rv-hint { margin: 0; padding: 0.75rem 1rem; color: var(--rv-muted); font-size: var(--rv-xs); border-top: 1px solid var(--rv-line); }
		.rv-toggle { position: fixed; z-index: 100; right: 0.75rem; bottom: 0.75rem; padding: 0.4rem 0.8rem; border-radius: 99px; border: 0; background: var(--rv-accent); color: #fff; font: 600 var(--rv-sm) system-ui, sans-serif; cursor: pointer; box-shadow: 0 2px 8px rgb(0 0 0 / 0.25); }
	`));

	const panel = h('aside', { class: 'rv-panel', hidden: true, 'aria-label': 'Review' });
	const toggle = h('button', { class: 'rv-toggle', hidden: true });
	toggle.onclick = () => setOpen(true);
	document.body.append(panel, toggle);

	function setOpen(open) {
		panel.hidden = !open;
		document.documentElement.classList.toggle('rv-open', open);
		toggle.hidden = open;
		localStorage.setItem('rv-open', open ? '1' : '0');
	}

	function h(tag, attrs = {}, ...children) {
		const el = document.createElement(tag);
		for (const [k, v] of Object.entries(attrs)) {
			if (v === true) el.setAttribute(k, '');
			else if (v != null && v !== false) el.setAttribute(k, v);
		}
		el.append(...children.filter((c) => c != null && c !== ''));
		return el;
	}

	function badge(f) {
		return h('span', { class: 'rv-n', style: `--rv: ${SEV[f.severity] ?? SEV.consider}` }, String(f.n));
	}

	// ----- highlighting in the article -----

	function clear() {
		root.querySelectorAll('.rv-mark .rv-n, .rv-gap').forEach((e) => e.remove());
		root.querySelectorAll('mark.rv-mark').forEach((m) => m.replaceWith(...m.childNodes));
		root.querySelectorAll('.rv-target').forEach((e) => {
			e.classList.remove('rv-target', 'rv-active');
			e.removeAttribute('data-rv');
		});
		root.normalize();
	}

	function textNodes() {
		const skip = '.katex, .MathJax, mjx-container, .math, pre, .cell_input, .headerlink, textarea, script, style, .rv-n, .rv-gap, .fig';
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
			acceptNode: (n) => (n.parentElement.closest(skip) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
		});
		const nodes = [];
		while (walker.nextNode()) nodes.push(walker.currentNode);
		return nodes;
	}

	function highlight(f) {
		const nodes = textNodes();
		const starts = [];
		let full = '';
		for (const n of nodes) {
			starts.push(full.length);
			full += n.data;
		}
		const pattern = f.quote.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
		const m = new RegExp(pattern).exec(full);
		if (!m) return false;
		const [s, e] = [m.index, m.index + m[0].length];
		let first = null;
		nodes.forEach((n, i) => {
			const a = Math.max(s - starts[i], 0);
			const b = Math.min(e - starts[i], n.data.length);
			if (a >= b) return;
			let t = n;
			if (a > 0) t = t.splitText(a);
			if (b - a < t.data.length) t.splitText(b - a);
			const mark = h('mark', { class: 'rv-mark', 'data-rv': f.n, style: `--rv: ${SEV[f.severity]}`, title: f.title });
			t.replaceWith(mark);
			mark.append(t);
			first ??= mark;
		});
		first?.prepend(badge(f));
		return true;
	}

	function placeGap(f) {
		const gap = h('div', { class: 'rv-gap', 'data-rv': f.n, style: `--rv: ${SEV[f.severity]}` }, badge(f), ` ${f.title}`);
		if (f.where === 'start') root.prepend(gap);
		else root.append(gap);
	}

	function markImage(f) {
		const img = root.querySelector('img, figure');
		if (!img) return false;
		img.classList.add('rv-target');
		img.setAttribute('data-rv', f.n);
		img.style.setProperty('--rv', SEV[f.severity]);
		return true;
	}

	// ----- the panel -----

	function render(review) {
		clear();
		panel.replaceChildren();
		if (!review?.findings) {
			panel.hidden = toggle.hidden = true;
			document.documentElement.classList.remove('rv-open');
			return;
		}
		const findings = review.findings.map((f, i) => ({ n: i + 1, severity: 'consider', status: 'open', ...f }));
		const open = findings.filter((f) => f.status === 'open');
		const done = findings.filter((f) => f.status !== 'open');

		for (const f of open) {
			const placed = (f.quote && highlight(f)) || (f.where === 'image' && markImage(f));
			if (!placed && f.where !== 'image') placeGap({ ...f, where: f.where ?? 'end' });
		}

		const counts = ['must', 'should', 'consider'].map((s) => `${open.filter((f) => f.severity === s).length} ${s}`).join(' · ');
		const close = h('button', { 'aria-label': 'Close' }, '×');
		close.onclick = () => setOpen(false);
		panel.append(h('header', {}, h('strong', {}, 'Review'), h('span', {}, counts), close));

		if (review.storyline?.length) {
			panel.append(h('h3', {}, 'Storyline'));
			for (const b of review.storyline) {
				panel.append(h('div', { class: 'rv-beat', title: b.note ?? '' }, h('span', {}, STATUS[b.status] ?? '·'), h('span', {}, `${b.beat}: ${b.status}`)));
			}
		}
		for (const sev of ['must', 'should', 'consider']) {
			const items = open.filter((f) => f.severity === sev);
			if (items.length) panel.append(h('h3', {}, sev), h('ol', {}, ...items.map(item)));
		}
		if (done.length) panel.append(h('h3', {}, 'Done'), h('ol', {}, ...done.map(item)));
		panel.append(h('p', { class: 'rv-hint' }, 'Ask the assistant to apply or dismiss findings by number, for example "apply 1 and 3".'));

		toggle.textContent = `Review · ${open.length}`;
		setOpen(localStorage.getItem('rv-open') !== '0');
		if (active) select(active, false);
	}

	function item(f) {
		const fix = f.quote && f.replacement != null
			? h('div', { class: 'rv-fix' }, h('del', {}, f.quote), ' → ', h('ins', {}, f.replacement || '(delete)'))
			: f.fix && h('div', { class: 'rv-fix' }, h('ins', {}, f.fix));
		const li = h('li', { class: `rv-item${f.status === 'open' ? '' : ' rv-done'}`, 'data-rv': f.n },
			badge(f),
			h('div', {},
				h('div', { class: 'rv-rule' }, [f.rule, f.line && `line ${f.line}`, f.status !== 'open' && f.status].filter(Boolean).join(' · ')),
				h('b', {}, f.title),
				f.why && h('p', {}, f.why),
				fix));
		li.onclick = () => select(f.n, true);
		return li;
	}

	function select(n, scroll) {
		active = n;
		document.querySelectorAll('.rv-active').forEach((e) => e.classList.remove('rv-active'));
		const targets = document.querySelectorAll(`[data-rv="${n}"]`);
		targets.forEach((e) => e.classList.add('rv-active'));
		const inPage = [...targets].find((e) => !e.closest('.rv-panel'));
		if (scroll && inPage) inPage.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

	root.addEventListener('click', (e) => {
		const el = e.target.closest('[data-rv]');
		if (!el) return;
		setOpen(true);
		select(el.dataset.rv, false);
		panel.querySelector(`.rv-item[data-rv="${el.dataset.rv}"]`)?.scrollIntoView({ block: 'nearest' });
	});

	async function poll() {
		try {
			const res = await fetch(`/__review/${slug}`, { cache: 'no-store' });
			const text = await res.text();
			if (text !== last) {
				last = text;
				render(res.ok ? JSON.parse(text) : null);
			}
		} catch {
			// The dev server restarted or the file is being written; try again.
		}
		setTimeout(poll, 1500);
	}
	poll();
})();
