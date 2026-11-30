#!/usr/bin/env node
// Local preview for authors: builds the book, rebuilds it when a file in book/ changes, and
// serves it with the review panel added. The published book is built by GitHub Actions from
// book/ alone and never contains the panel.
//
//   node authoring/preview.mjs [--port 8000]
//
// Needs the book's Python packages: python -m venv .venv, then .venv/bin/pip install -r requirements.txt

import { spawn } from 'node:child_process';
import { existsSync, watch } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BOOK = join(ROOT, 'book');
const HTML = join(BOOK, '_build/html');
const REVIEWS = join(ROOT, 'authoring/reviews');
const CLIENT = join(ROOT, 'authoring/preview.client.js');
const args = process.argv.slice(2);
const port = Number(args[args.indexOf('--port') + 1]) || 8000;

const venv = join(ROOT, '.venv', process.platform === 'win32' ? 'Scripts/teachbooks.exe' : 'bin/teachbooks');
const teachbooks = existsSync(venv) ? venv : 'teachbooks';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain' };

// ----- building -----

const build = { version: 0, state: 'building', log: '' };
let running = false, again = false;

function rebuild() {
	if (running) return void (again = true);
	running = true;
	build.state = 'building';
	console.log('Building the book...');
	let log = '';
	const child = spawn(teachbooks, ['build', 'book'], { cwd: ROOT, shell: process.platform === 'win32' });
	child.stdout.on('data', (d) => (log += d));
	child.stderr.on('data', (d) => (log += d));
	child.on('error', (e) => done(1, `${e.message}\nInstall the book's packages first: pip install -r requirements.txt`));
	child.on('close', (code) => done(code, log));

	function done(code, out) {
		running = false;
		build.log = out.split('\n').filter((l) => /WARNING|ERROR|Error|Traceback/.test(l)).slice(-20).join('\n');
		build.state = code === 0 ? 'ok' : 'failed';
		build.version++;
		console.log(code === 0 ? `Built. Open http://localhost:${port}/` : `Build failed:\n${build.log || out.slice(-2000)}`);
		if (again) { again = false; rebuild(); }
	}
}

let timer;
watch(BOOK, { recursive: true }, (_, file) => {
	if (!file || /^_build|(^|[\\/])\.|~$/.test(file)) return;
	clearTimeout(timer);
	timer = setTimeout(rebuild, 400);
});
rebuild();

// ----- serving -----

const inject = `<script src="/__preview/client.js" defer></script>`;

createServer(async (req, res) => {
	const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	try {
		if (url === '/__preview/client.js') return send(res, 200, 'text/javascript', await readFile(CLIENT));
		if (url === '/__preview/build') return send(res, 200, 'application/json', JSON.stringify(build));
		if (url.startsWith('/__review/')) {
			const slug = url.slice('/__review/'.length).replace(/^\/+|\/+$/g, '');
			if (!/^[\w-]+(\/[\w-]+)*$/.test(slug)) throw new Error('bad path');
			return send(res, 200, 'application/json', await readFile(join(REVIEWS, `${slug}.json`)));
		}
		let file = normalize(join(HTML, url));
		if (!file.startsWith(HTML + sep) && file !== HTML) throw new Error('bad path');
		if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
		const body = await readFile(file);
		const type = TYPES[extname(file)] ?? 'application/octet-stream';
		if (type !== 'text/html') return send(res, 200, type, body);
		return send(res, 200, type, body.toString().replace('</body>', `${inject}</body>`));
	} catch {
		if (url.startsWith('/__review/')) return send(res, 404, 'application/json', 'null');
		const waiting = build.state === 'building' && !existsSync(join(HTML, 'index.html'));
		send(res, 404, 'text/html', `<p>${waiting ? 'The first build is running; this page reloads when it is done.' : 'Not found.'}</p>${inject}`);
	}
}).listen(port, () => console.log(`Preview at http://localhost:${port}/ (rebuilds when you save a file in book/)`));

function send(res, code, type, body) {
	res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
	res.end(body);
}
