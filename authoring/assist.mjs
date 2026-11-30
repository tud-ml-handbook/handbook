#!/usr/bin/env node
// Authoring helper for the handbook. No dependencies; needs Node 22 or newer.
//
//   node authoring/assist.mjs new <section>/<page> "<Title>"  start a page and its storyline
//   node authoring/assist.mjs lint [page ...]                 checks without a language model
//   node authoring/assist.mjs review <page> [--focus <f>] [--highlight]
//                                                            prompt for an LLM review; --highlight
//                                                            also asks for authoring/reviews/*.json,
//                                                            which the local preview shows on the page
//   node authoring/assist.mjs plan <page or storyline>        prompt for an LLM page outline
//   node authoring/assist.mjs exercises <page>                prompt to draft exercises
//   node authoring/assist.mjs figure <page> [--for <idea>]    prompt to design and build a figure
//   node authoring/assist.mjs port <notebook> <page>          prompt to port a .ipynb, .Rmd, .qmd,
//                                                            .R or .py file into a page
//
// --focus is one of: all (default: style and storyline), style, storyline, media.
// Prompts go to stdout, so pipe them to pbcopy (macOS) or clip (Windows) to paste into a chat.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'book');
const HERE = join(ROOT, 'authoring');
const FOCUSES = ['all', 'style', 'storyline', 'media'];

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const slash = (path) => path.replaceAll('\\', '/');
const rel = (path) => slash(relative(ROOT, path));

// ---------- style guide ----------

function loadGuide() {
	const text = read(join(HERE, 'STYLEGUIDE.md'));
	const rules = [];
	for (const m of text.matchAll(/^###\s+(S\d+)\.\s+(.+?)\s+\((must|should|consider)\)\s*$/gm)) {
		rules.push({ id: m[1], title: m[2], sev: m[3], start: m.index });
	}
	rules.forEach((r, i) => (r.body = text.slice(r.start, rules[i + 1]?.start ?? text.length)));
	const find = (re) => rules.find((r) => re.test(r.title) || re.test(r.body)) ?? { id: '-', title: '', sev: 'should', body: '' };
	const ticked = (s) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

	const tone = find(/Words to leave out:/);
	const spelling = find(/UK spelling:/);
	const paragraphs = find(/under \d+ words/);
	return {
		text,
		tone,
		words: ticked(tone.body.split('Words to leave out:')[1]?.split('\n\n')[0] ?? ''),
		spelling,
		pairs: [...spelling.body.matchAll(/`([^`]+)`\s*→\s*`([^`]+)`/g)]
			.map((m) => [m[1], m[2]])
			.sort((a, b) => b[0].length - a[0].length),
		paragraphs,
		maxWords: Number(paragraphs.body.match(/under (\d+) words/)?.[1] ?? 100),
		objectives: find(/objectives/i),
		figures: find(/^Figures$/i),
		exercises: find(/^Exercises$/i),
		frontmatter: find(/^Frontmatter$/i),
	};
}

// ---------- reading a page ----------

// Frontmatter fields by name, at any depth (`description` is under myst: html_meta:).
function frontmatter(src) {
	const m = src.match(/^---\n([\s\S]*?)\n---\n/);
	const fields = {};
	if (m) for (const line of m[1].split('\n')) {
		const f = line.match(/^\s*([\w-]+):\s*(.*)$/);
		if (f && !(f[1] in fields)) fields[f[1]] = f[2].replace(/\s+#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2');
	}
	return { fields, lines: m ? m[0].split('\n').length - 1 : 0 };
}

const title = (src) => src.match(/^#\s+(.+)$/m)?.[1].trim() ?? null;

// Directives whose body is prose; the bodies of all other fenced blocks (code, code-cell, math,
// raw, ...) are left out.
const PROSE = /^(note|tip|hint|important|warning|caution|attention|danger|error|seealso|admonition|margin|dropdown|exercise|solution|question|figure|epigraph|prf:\w+)$/;

// Returns the prose of a page as blocks: { kind: 'heading' | 'text' | 'list', line, text }.
// Code, maths, directive options, HTML and comments are left out. MyST fences nest: a ```` fence
// can hold a ``` one, and a ::: fence either.
function proseBlocks(src) {
	const lines = src.split('\n');
	const blocks = [];
	const fences = []; // open fences: { marker, prose }
	let math = false, html = false, block = null;
	const end = () => (block = null);

	for (let i = frontmatter(src).lines; i < lines.length; i++) {
		const t = lines[i].trim();
		const top = fences.at(-1);
		const fence = t.match(/^(`{3,}|~{3,}|:{3,})\s*(?:\{([\w:-]+)\})?/);
		if (top && fence && !fence[2] && t === fence[1] && fence[1][0] === top.marker[0] && fence[1].length >= top.marker.length) {
			fences.pop(); end(); continue;
		}
		if (top && !top.prose) { end(); continue; }
		if (fence) { fences.push({ marker: fence[1], prose: PROSE.test(fence[2] ?? '') }); end(); continue; }
		if (html) { if (t.includes('-->')) html = false; end(); continue; }
		if (math) { if (t.endsWith('$$')) math = false; end(); continue; }
		if (t.startsWith('<!--')) { html = !t.includes('-->'); end(); continue; }
		if (t.startsWith('$$')) { math = !(t.length > 2 && t.endsWith('$$')); end(); continue; }
		if (/^(%|\+\+\+|\(.+\)=$|---$|:[\w-]+:)/.test(t) || /^<\/?[A-Za-z]/.test(t) || !t) { end(); continue; }

		if (/^#{1,6}\s/.test(t)) {
			blocks.push({ kind: 'heading', line: i + 1, text: t.replace(/^#+\s*/, '') });
			end();
		} else if (/^([-*+]|\d+\.)\s/.test(t)) {
			block = { kind: 'list', line: i + 1, text: t, lines: [i + 1] };
			blocks.push(block);
		} else if (block) {
			block.text += ' ' + t;
			block.lines.push(i + 1);
		} else {
			block = { kind: 'text', line: i + 1, text: t, lines: [i + 1] };
			blocks.push(block);
		}
	}
	return blocks;
}

// Replaces inline code and maths with a placeholder word and keeps only link text.
const mask = (s) =>
	s
		.replace(/\{[\w:-]+\}`[^`]*`/g, ' CODE ')
		.replace(/`[^`]*`/g, ' CODE ')
		.replace(/\$[^$]+\$/g, ' MATH ')
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ');

const countWords = (s) => mask(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Lines of a page with their original numbers, for the prose checks.
function proseLines(blocks, src) {
	const lines = src.split('\n');
	return blocks.flatMap((b) => (b.lines ?? [b.line]).map((n) => ({ n, text: mask(lines[n - 1]) })));
}

function storylinePath(page) {
	const r = slash(relative(DOCS, page));
	if (r.startsWith('..')) return null;
	return join(HERE, 'storylines', r.replace(/\.(md|ipynb)$/, '.md'));
}

const FIGURES = join(DOCS, '_static/figures');

// Interactive figures on a page: <figure data-figure="name">, drawn by _static/figures/name.js.
function usedFigures(src) {
	return [...src.matchAll(/data-figure=["']([\w-]+)["']/g)].map((m) => ({
		name: m[1],
		path: join(FIGURES, `${m[1]}.js`),
		line: src.slice(0, m.index).split('\n').length,
	}));
}

// ---------- lint ----------

const format = (f) => `${f.rule.sev.padEnd(8)} ${f.rule.id} ${f.rule.title}: ${f.msg}${f.fix ? ` → ${f.fix}` : ''}`;

function lintPage(page, guide, src = read(page)) {
	const fm = frontmatter(src);
	const findings = [];
	const add = (line, rule, msg, fix) => findings.push({ page, line, rule, msg, fix });

	if (!title(src)) add(fm.lines + 1, guide.frontmatter, 'The page has no "# Title" heading.');
	if (!fm.fields.description) add(1, guide.frontmatter, 'Frontmatter has no description (under myst: html_meta:).');

	const blocks = proseBlocks(src);
	const lines = proseLines(blocks, src);

	const wordRes = guide.words.map((w) => new RegExp(`\\b${w.replace(/\s+/g, '\\s+')}\\b`, 'gi'));
	const pairRes = guide.pairs.map(([us, uk]) => [us, uk, new RegExp(`\\b${us}\\w*`, 'gi')]);
	for (const { n, text } of lines) {
		for (const re of wordRes) {
			for (const m of text.matchAll(re)) add(n, guide.tone, `"${m[0]}"`, 'leave it out or rephrase');
		}
		const seen = new Set();
		for (const [us, uk, re] of pairRes) {
			for (const m of text.matchAll(re)) {
				if (seen.has(m.index)) continue;
				seen.add(m.index);
				const fixed = uk + m[0].slice(us.length);
				add(n, guide.spelling, `"${m[0]}"`, `"${m[0][0] === m[0][0].toUpperCase() ? fixed[0].toUpperCase() + fixed.slice(1) : fixed}"`);
			}
		}
	}

	for (const b of blocks) {
		if (b.kind !== 'text') continue;
		const words = countWords(b.text);
		if (words > guide.maxWords) add(b.line, guide.paragraphs, `Paragraph has ${words} words (limit ${guide.maxWords}).`, 'split it');
	}

	if (!/After this (page|section) you can/i.test(src)) {
		add(fm.lines + 1, guide.objectives, 'No learning objectives ("After this page you can").');
	}
	if (!/^#{2,3}\s+Check your understanding/im.test(src)) {
		add(src.split('\n').length, guide.exercises, 'No "Check your understanding" section.');
	}

	src.split('\n').forEach((line, i) => {
		for (const m of line.matchAll(/!\[([^\]]*)\]\(/g)) if (!m[1].trim()) add(i + 1, guide.figures, 'Image has no alt text.');
		for (const m of line.matchAll(/<img\b[^>]*>/g)) if (!/\balt=["'][^"']+/.test(m[0])) add(i + 1, guide.figures, 'Image has no alt text.');
	});
	for (const m of src.matchAll(/<figure\b[\s\S]*?<\/figure>/g)) {
		if (!/<figcaption\b[^>]*>\s*[^<\s]/.test(m[0])) add(src.slice(0, m.index).split('\n').length, guide.figures, 'Figure has no caption.', 'add a <figcaption> with what to look at');
	}
	for (const m of src.matchAll(/^(`{3,}|:{3,})\{figure\}.*\n((?::.*\n)*)([\s\S]*?)^\1\s*$/gm)) {
		const line = src.slice(0, m.index).split('\n').length;
		if (!/^:alt:\s*\S/m.test(m[2])) add(line, guide.figures, 'Figure has no alt text.', 'add an :alt: option');
		if (!m[3].trim()) add(line, guide.figures, 'Figure has no caption.', 'write the caption under the options');
	}
	for (const f of usedFigures(src)) {
		if (!existsSync(f.path)) add(f.line, guide.figures, `No script for figure "${f.name}".`, `create ${rel(f.path)}`);
		else if (!/aria-label|<title>/.test(read(f.path))) add(f.line, guide.figures, `Figure "${f.name}" has no alt text (aria-label).`, `add one in ${rel(f.path)}`);
	}

	return findings;
}

// The assistants read the same skills from two folders (Codex and others, Claude Code).
function skillDrift() {
	const dirs = ['.agents/skills', '.claude/skills'].map((d) => join(ROOT, d));
	if (!dirs.every(existsSync)) return [];
	const skill = (d, n) => (existsSync(join(d, n, 'SKILL.md')) ? read(join(d, n, 'SKILL.md')) : null);
	const names = new Set(dirs.flatMap((d) => readdirSync(d).filter((n) => skill(d, n) !== null)));
	return [...names].filter((n) => skill(dirs[0], n) !== skill(dirs[1], n));
}

function storylineNote(page) {
	const path = storylinePath(page);
	if (!path) return null;
	if (!existsSync(path)) return `no storyline at ${rel(path)}`;
	const status = frontmatter(read(path)).fields.status ?? 'unknown';
	return status === 'approved' ? null : `storyline ${rel(path)} is ${status}, not approved`;
}

// Chapter pages: .md files in the section folders of book/. The landing page and the pages at the
// top of book/ (credits) are not checked, nor folders starting with _ or . and book/figures.
const isPage = (path) => /^[^_.][^/]*\/(?:[^/]+\/)*[^/]+\.md$/.test(slash(relative(DOCS, path))) && !slash(relative(DOCS, path)).startsWith('figures/');

function pagesUnder(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name);
		if (e.isDirectory()) return /^[_.]/.test(e.name) ? [] : pagesUnder(p);
		return isPage(p) ? [p] : [];
	});
}

function lint(args) {
	const guide = loadGuide();
	// --staged checks the pages in the next commit as staged, for the git hook.
	const staged = args.includes('--staged');
	const files = args.filter((a) => a !== '--staged');
	const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' });
	const pages = staged
		? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '--', 'book/*.md').split('\n').filter(Boolean).map((f) => join(ROOT, f)).filter(isPage)
		: files.length ? files.map((a) => resolve(a)) : pagesUnder(DOCS).sort();
	const source = (page) => (staged ? git('show', `:${rel(page)}`).replace(/\r\n/g, '\n') : read(page));
	if (staged && !pages.length) return;
	const order = { must: 0, should: 1, consider: 2 };
	const counts = { must: 0, should: 0, consider: 0 };
	let checked = 0;

	for (const page of pages) {
		if (!staged && !existsSync(page)) { console.error(`Not found: ${page}`); process.exitCode = 2; continue; }
		const findings = lintPage(page, guide, source(page));
		if (!findings) continue;
		checked++;
		const note = storylineNote(page);
		if (!findings.length && !note) continue;
		findings.sort((a, b) => order[a.rule.sev] - order[b.rule.sev] || a.line - b.line);
		for (const f of findings) {
			counts[f.rule.sev]++;
			console.log(`${rel(page)}:${f.line}  ${format(f)}`);
		}
		if (note) console.log(`${rel(page)}  note: ${note}`);
		console.log();
	}
	console.log(`${counts.must} must, ${counts.should} should, ${counts.consider} consider in ${checked} page${checked === 1 ? '' : 's'}.`);
	const drift = args.length ? [] : skillDrift();
	if (drift.length) {
		console.log(`The skills in .agents/skills and .claude/skills differ: ${drift.join(', ')}. Copy the edited one over the other.`);
		process.exitCode ||= 1;
	}
	if (counts.must) {
		console.log('Fix the "must" findings before merging. For the rules a script cannot check, run:');
		console.log('  node authoring/assist.mjs review <page>');
		process.exitCode ||= 1;
	}
}

// ---------- new page ----------

function newPage(args) {
	const [target, ...words] = args;
	const usage = 'Usage: node authoring/assist.mjs new <section>/<page> "<Title>", for example\n  node authoring/assist.mjs new supervised-learning/logistic-regression "Logistic regression"';
	if (!target || !words.length) fail(usage);
	const slug = slash(target).replace(/^book\//, '').replace(/\.md$/, '');
	if (!/^[a-z0-9-]+(\/[a-z0-9-]+)+$/.test(slug)) fail(`Use lower-case words with hyphens, in a section folder.\n${usage}`);

	const title = words.join(' ');
	const page = join(DOCS, `${slug}.md`);
	const storyline = join(HERE, 'storylines', `${slug}.md`);
	if (existsSync(page) || existsSync(join(DOCS, `${slug}.ipynb`))) fail(`Already exists: ${rel(page)}`);
	const fill = (text) => text.replaceAll('{{title}}', title).replaceAll('{{page}}', rel(page)).replaceAll('{{storyline}}', rel(storyline));

	mkdirSync(dirname(page), { recursive: true });
	writeFileSync(page, fill(read(join(HERE, 'templates/page.md'))));
	console.log(`Created ${rel(page)}`);
	if (!existsSync(storyline)) {
		mkdirSync(dirname(storyline), { recursive: true });
		writeFileSync(storyline, fill(read(join(HERE, 'templates/storyline.md'))));
		console.log(`Created ${rel(storyline)}`);
	}
	addToToc(slug);
	console.log(`\nNext: fill in the storyline and get it approved, then write the page.`);
	console.log(`Preview it with \`node authoring/preview.mjs\` at http://localhost:8000/${slug}.html`);
}

// Adds a page to book/_toc.yml after the last page of its section, or as a new part before the
// "About" part. The order in _toc.yml is the order in the book's menu.
function addToToc(slug) {
	const path = join(DOCS, '_toc.yml');
	const lines = read(path).split('\n');
	const section = slug.split('/')[0];
	const entry = (indent) => `${indent}- file: ${slug}.md`;
	const last = lines.findLastIndex((l) => new RegExp(`^\\s*- file: ${section}/`).test(l));
	if (last !== -1) {
		lines.splice(last + 1, 0, entry(lines[last].match(/^\s*/)[0]));
	} else {
		const caption = section[0].toUpperCase() + section.slice(1).replaceAll('-', ' ');
		const about = lines.findIndex((l) => /^\s*- caption: About\s*$/.test(l));
		const part = [`  - caption: ${caption}`, '    chapters:', entry('    ')];
		lines.splice(about === -1 ? lines.length : about, 0, ...part);
		console.log(`Added the part "${caption}" to the menu; rename it in book/_toc.yml if needed.`);
	}
	writeFileSync(path, lines.join('\n'));
	console.log(`Added ${slug}.md to book/_toc.yml`);
}

// ---------- prompts ----------

const numbered = (src) => src.split('\n').map((l, i) => `${String(i + 1).padStart(4)}  ${l}`).join('\n');
const prompt = (name) => read(join(HERE, 'prompts', `${name}.md`)).trim();

function lintText(page, guide) {
	const findings = (lintPage(page, guide) ?? []).sort((a, b) => a.line - b.line);
	if (!findings.length) return 'No findings.';
	return findings.map((f) => `- line ${f.line}: ${format(f)}`).join('\n');
}

function storylineSection(page) {
	const path = storylinePath(page);
	if (!path || !existsSync(path)) return null;
	return `## Storyline (${rel(path)})\n\n${read(path).trim()}`;
}

function review(args) {
	const focus = option(args, '--focus') ?? 'all';
	if (!FOCUSES.includes(focus)) fail(`--focus must be one of: ${FOCUSES.join(', ')}`);
	const highlight = args.includes('--highlight');
	args = args.filter((a) => a !== '--highlight');
	const page = resolve(args[0] ?? fail('Give the page to review.'));
	if (!existsSync(page)) fail(`Not found: ${page}`);

	const guide = loadGuide();
	const src = read(page);
	const storyline = storylineSection(page);
	const parts = [prompt('review')];

	if (focus === 'all' || focus === 'style') parts.push(prompt('focus-style'));
	if (focus === 'all' || focus === 'storyline') {
		const note = storylineNote(page);
		if (!storyline) parts.push('There is no storyline for this page, so skip the storyline check and say so in one line.');
		else parts.push(prompt('focus-storyline') + (note ? `\n\nNote: the ${note}. Check against it anyway, and say so in one line above the table.` : ''));
	}
	if (focus === 'media') parts.push(prompt('focus-media'));
	if (highlight) {
		const slug = slash(relative(DOCS, page)).replace(/\.(md|ipynb)$/, '');
		parts.push(prompt('highlight').replaceAll('{{reviewFile}}', `authoring/reviews/${slug}.json`).replaceAll('{{page}}', rel(page)));
	}

	parts.push(`## Style guide\n\n${guide.text.trim()}`);
	if (storyline && focus !== 'style') parts.push(storyline);
	parts.push(`## Automatic check results\n\nThe script already found these. Include them in your review, and do not repeat them as new findings.\n\n${lintText(page, guide)}`);
	if (focus === 'media') {
		for (const f of usedFigures(src).filter((f) => existsSync(f.path))) {
			parts.push(`## Figure ${f.name} (${rel(f.path)})\n\n\`\`\`js\n${read(f.path).trim()}\n\`\`\``);
		}
	}
	parts.push(`## Page to review (${rel(page)})\n\nLine numbers are added on the left.\n\n\`\`\`md\n${numbered(src)}\n\`\`\``);
	console.log(parts.join('\n\n'));
}

// plan, exercises and figure: the task's prompt, the style guide, the storyline and the page.
const plan = (args) => task('plan', args);
const exercises = (args) => task('exercises', args);

function figureContext() {
	const files = [['How figures work', 'README.md', 'md'], ['Example figure', 'linear-regression.js', 'js'], ['Shared helpers', 'plot.js', 'js']];
	return files
		.map(([what, name, lang]) => [what, join(FIGURES, name), lang])
		.filter(([, path]) => existsSync(path))
		.map(([what, path, lang]) => `## ${what} (${rel(path)})\n\n\`\`\`${lang}\n${read(path).trim()}\n\`\`\``);
}

const figure = (args) => task('figure', args, figureContext());

function port(args) {
	const [notebook, page] = args;
	if (!notebook || !page) fail('Usage: node authoring/assist.mjs port <notebook or script> <page>\nCreate the page first with: node authoring/assist.mjs new <section>/<page> "<Title>"');
	if (!existsSync(notebook)) fail(`Not found: ${notebook}`);
	task('port', [page], [
		`## Notebook (${notebook})\n\n${notebookText(resolve(notebook))}`,
		`## Figure conventions\n\n${prompt('figure').replace(/^# .*\n/, '')}`,
		...figureContext(),
	]);
}

// A notebook as text for a prompt. Plot images are saved to a temporary folder so an assistant
// can look at them; other formats (.Rmd, .qmd, .R, .py) are plain text already.
function notebookText(path) {
	const ext = extname(path).toLowerCase();
	if (ext !== '.ipynb') return `\`\`\`${ext.slice(1)}\n${numbered(read(path))}\n\`\`\``;

	const nb = JSON.parse(read(path));
	const lang = nb.metadata?.kernelspec?.language ?? nb.metadata?.language_info?.name ?? 'python';
	const images = join(tmpdir(), 'handbook-port', basename(path, ext));
	const clip = (s) => (s.length > 1500 ? `${s.slice(0, 1500)}\n... (cut)` : s);
	const text = (v) => [].concat(v ?? '').join('');
	const saved = [];

	const outputs = (cell, n) => (cell.outputs ?? []).map((o, k) => {
		const d = o.data ?? {};
		if (o.output_type === 'stream') return `Output:\n\`\`\`\n${clip(text(o.text).trimEnd())}\n\`\`\``;
		if (o.output_type === 'error') return `Error: ${o.ename}: ${o.evalue}`;
		const image = ['image/png', 'image/jpeg', 'image/svg+xml'].find((t) => d[t]);
		if (image) {
			mkdirSync(images, { recursive: true });
			const file = join(images, `cell-${n}-${k + 1}.${image === 'image/svg+xml' ? 'svg' : image.slice(6)}`);
			writeFileSync(file, image === 'image/svg+xml' ? text(d[image]) : Buffer.from(text(d[image]), 'base64'));
			saved.push(file);
			return `Output: a plot, saved as ${file}`;
		}
		const plain = d['text/markdown'] ?? d['text/plain'];
		return plain ? `Output:\n\`\`\`\n${clip(text(plain).trimEnd())}\n\`\`\`` : null;
	}).filter(Boolean);

	const cells = nb.cells.map((c, i) => {
		const head = `### Cell ${i + 1} (${c.cell_type === 'code' ? `code, ${lang}` : c.cell_type})`;
		const body = c.cell_type === 'code' ? `\`\`\`${lang}\n${text(c.source)}\n\`\`\`` : text(c.source);
		return [head, body, ...outputs(c, i + 1)].join('\n\n');
	});
	if (saved.length) console.error(`Saved ${saved.length} plot image(s) to ${images}`);
	return cells.join('\n\n');
}

function task(name, args, extra = []) {
	const focus = option(args, '--for');
	const target = resolve(args[0] ?? fail('Give a page path or a storyline (authoring/storylines/...).'));
	const guide = loadGuide();
	const parts = [prompt(name)];
	if (focus) parts.push(`The author asked about: ${focus}`);
	let storyline = null, page = null;

	if (target.startsWith(join(HERE, 'storylines'))) {
		storyline = target;
		const r = relative(join(HERE, 'storylines'), target).replace(/\.md$/, '');
		page = join(DOCS, r + '.md');
	} else {
		page = target;
		storyline = storylinePath(page);
	}

	parts.push(`## Style guide\n\n${guide.text.trim()}`);
	if (storyline && existsSync(storyline)) parts.push(`## Storyline (${rel(storyline)})\n\n${read(storyline).trim()}`);
	else parts.push('## Storyline\n\nThere is no storyline for this page yet. Work from the page title and the existing text, and list the storyline questions the author should settle with the team first.');
	parts.push(...extra);
	if (existsSync(page)) parts.push(`## Current text (${rel(page)})\n\n\`\`\`md\n${numbered(read(page))}\n\`\`\``);
	else if (name === 'plan') parts.push(`## Current text\n\nThe page ${rel(page)} does not exist yet.`);
	else fail(`Not found: ${page}`);
	console.log(parts.join('\n\n'));
}

// ---------- command line ----------

function option(args, name) {
	const i = args.indexOf(name);
	if (i === -1) return null;
	const value = args[i + 1];
	args.splice(i, 2);
	return value;
}

function fail(msg) {
	console.error(msg);
	process.exit(2);
}

const [command, ...rest] = process.argv.slice(2);
const commands = { new: newPage, lint, review, plan, exercises, figure, port };
if (!commands[command]) {
	console.log(read(fileURLToPath(import.meta.url)).split('\n\n')[0].split('\n').slice(1).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
	process.exit(command ? 2 : 0);
}
commands[command](rest);
