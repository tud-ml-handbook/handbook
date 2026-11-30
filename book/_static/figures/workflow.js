// Static diagram of the machine learning workflow: five steps and a loop back from Evaluate to Data.
// A wide one-row layout and a narrow one-column layout; CSS shows the one that fits.
// Used as <figure class="fig" data-figure="workflow"><figcaption>...</figcaption></figure>.
(function () {
	const steps = [
		['Data', 'collect, clean'],
		['Features', 'encode, scale'],
		['Train model', 'fit parameters'],
		['Evaluate', 'held-out data'],
		['Deploy', 'predict, monitor'],
	];
	const loopLabel = 'revise data, features or model';
	const label =
		'Machine learning workflow: data, features, train model, evaluate, deploy. An arrow from evaluate leads back to data.';

	/** Triangle arrowhead with its tip at (x, y), pointing along the unit vector (dx, dy). */
	const head = (x, y, dx, dy) =>
		`M${x} ${y}L${x - 8 * dx - 4.5 * dy} ${y - 8 * dy + 4.5 * dx}L${x - 8 * dx + 4.5 * dy} ${y - 8 * dy - 4.5 * dx}Z`;

	// Wide layout: one row of boxes, with the feedback loop running underneath.
	function wide() {
		const h = { w: 112, h: 60, gap: 28, y: 6 };
		const hx = (i) => i * (h.w + h.gap);
		const hMid = h.y + h.h / 2;
		const hBottom = h.y + h.h + 3;
		const hLoopY = 104;
		const [hFrom, hTo] = [hx(3) + h.w / 2, hx(0) + h.w / 2];
		let s = `<svg class="wf-wide" viewBox="0 0 ${hx(4) + h.w} 122" role="img" aria-label="${label}">`;
		steps.forEach(([title, sub], i) => {
			s += `<g><rect class="wf-box" x="${hx(i) + 0.5}" y="${h.y}" width="${h.w - 1}" height="${h.h}" rx="8"/>`;
			s += `<text class="wf-title" x="${hx(i) + h.w / 2}" y="${hMid - 4}" text-anchor="middle">${title}</text>`;
			s += `<text class="wf-sub" x="${hx(i) + h.w / 2}" y="${hMid + 15}" text-anchor="middle">${sub}</text>`;
			if (i < 4) {
				s += `<line class="wf-arrow" x1="${hx(i) + h.w + 3}" y1="${hMid}" x2="${hx(i + 1) - 9}" y2="${hMid}"/>`;
				s += `<path class="wf-head" d="${head(hx(i + 1) - 3, hMid, 1, 0)}"/>`;
			}
			s += '</g>';
		});
		s += `<path class="wf-loop" d="M${hFrom} ${hBottom}V${hLoopY - 8}Q${hFrom} ${hLoopY} ${hFrom - 8} ${hLoopY}H${hTo + 8}Q${hTo} ${hLoopY} ${hTo} ${hLoopY - 8}V${hBottom + 8}"/>`;
		s += `<path class="wf-loop-head" d="${head(hTo, hBottom, 0, -1)}"/>`;
		s += `<text class="wf-loop-label" x="${(hFrom + hTo) / 2}" y="${hLoopY}" dy="0.32em" text-anchor="middle">${loopLabel}</text>`;
		return s + '</svg>';
	}

	// Narrow layout: one column, with the loop on the right.
	function narrow() {
		const v = { w: 220, h: 56, gap: 26, x: 24 };
		const vy = (i) => 6 + i * (v.h + v.gap);
		const vMid = v.x + v.w / 2;
		const vRight = v.x + v.w + 3;
		const vLoopX = 290;
		const [vFrom, vTo] = [vy(3) + v.h / 2, vy(0) + v.h / 2];
		let s = `<svg class="wf-narrow" viewBox="0 0 320 ${vy(4) + v.h + 6}" role="img" aria-label="${label}">`;
		steps.forEach(([title, sub], i) => {
			s += `<g><rect class="wf-box" x="${v.x}" y="${vy(i) + 0.5}" width="${v.w}" height="${v.h - 1}" rx="8"/>`;
			s += `<text class="wf-title" x="${vMid}" y="${vy(i) + 24}" text-anchor="middle">${title}</text>`;
			s += `<text class="wf-sub" x="${vMid}" y="${vy(i) + 42}" text-anchor="middle">${sub}</text>`;
			if (i < 4) {
				s += `<line class="wf-arrow" x1="${vMid}" y1="${vy(i) + v.h + 3}" x2="${vMid}" y2="${vy(i + 1) - 9}"/>`;
				s += `<path class="wf-head" d="${head(vMid, vy(i + 1) - 3, 0, 1)}"/>`;
			}
			s += '</g>';
		});
		s += `<path class="wf-loop" d="M${vRight} ${vFrom}H${vLoopX - 8}Q${vLoopX} ${vFrom} ${vLoopX} ${vFrom - 8}V${vTo + 8}Q${vLoopX} ${vTo} ${vLoopX - 8} ${vTo}H${vRight + 8}"/>`;
		s += `<path class="wf-loop-head" d="${head(vRight, vTo, -1, 0)}"/>`;
		s += `<text class="wf-loop-label" transform="translate(${vLoopX} ${(vFrom + vTo) / 2}) rotate(-90)" dy="0.32em" text-anchor="middle">${loopLabel}</text>`;
		return s + '</svg>';
	}

	window.MLFig.each('workflow', (root) => {
		root.classList.add('wf');
		root.insertAdjacentHTML('afterbegin', `<div class="wf-art">${wide()}${narrow()}</div>`);
	});
})();
