#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { existsSync, readFileSync } from 'fs';
import { createServer } from 'http';
import { exec } from 'child_process';
import { homedir } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = join(__dirname, '..');
const DIST_DIR = join(ROOT_DIR, 'dist');

const DEFAULT_BASE_PATH = join(homedir(), 'development', 'prefix');

const args = process.argv.slice(2);
let reviewFile = null;
let port = 4173;
let basePath = DEFAULT_BASE_PATH;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--port' || args[i] === '-p') {
    port = parseInt(args[++i], 10);
  } else if (args[i] === '--base' || args[i] === '-b') {
    basePath = resolve(args[++i].replace(/^~/, homedir()));
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
Usage: code-review [options] [review-file.json]

Options:
  -p, --port <port>  Port to serve on (default: 4173)
  -b, --base <path>  Base path for source files (default: ~/development/prefix)
  -h, --help         Show this help message

Examples:
  code-review ./review.json                        # Open with default base path
  code-review -b ~/projects/myapp ./review.json    # Custom base path
  code-review .code-review/review.json             # Open review from .code-review folder
`);
    process.exit(0);
  } else if (!args[i].startsWith('-')) {
    reviewFile = resolve(process.cwd(), args[i]);
  }
}

if (reviewFile && !existsSync(reviewFile)) {
  console.error(`Error: Review file not found: ${reviewFile}`);
  process.exit(1);
}

if (!existsSync(DIST_DIR)) {
  console.error(`Error: Build not found. Run 'yarn build' in ${ROOT_DIR} first.`);
  process.exit(1);
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.ts': 'text/plain',
  '.tsx': 'text/plain',
  '.jsx': 'text/plain',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/plain',
  '.txt': 'text/plain',
};

const server = createServer((req, res) => {
  const urlPath = req.url.split('?')[0];

  res.setHeader('Access-Control-Allow-Origin', '*');

  if (urlPath === '/__review-file__') {
    if (reviewFile && existsSync(reviewFile)) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(readFileSync(reviewFile, 'utf-8'));
    } else {
      res.writeHead(404);
      res.end('No review file');
    }
    return;
  }

  if (urlPath === '/__config__') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ basePath }));
    return;
  }

  if (urlPath.startsWith('/__source__/')) {
    const relativePath = decodeURIComponent(urlPath.replace('/__source__/', ''));
    const fullPath = join(basePath, relativePath);

    if (existsSync(fullPath)) {
      const ext = relativePath.substring(relativePath.lastIndexOf('.'));
      const mimeType = MIME_TYPES[ext] || 'text/plain';
      res.writeHead(200, { 'Content-Type': mimeType });
      res.end(readFileSync(fullPath, 'utf-8'));
    } else {
      res.writeHead(404);
      res.end(`File not found: ${relativePath}`);
    }
    return;
  }

  let filePath = urlPath;
  if (filePath === '/') filePath = '/index.html';

  const fullPath = join(DIST_DIR, filePath);

  if (!existsSync(fullPath)) {
    const indexPath = join(DIST_DIR, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(readFileSync(indexPath, 'utf-8'));
    return;
  }

  const ext = filePath.substring(filePath.lastIndexOf('.'));
  const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

  res.writeHead(200, { 'Content-Type': mimeType });
  res.end(readFileSync(fullPath));
});

server.listen(port, () => {
  const url = reviewFile
    ? `http://localhost:${port}?review=/__review-file__`
    : `http://localhost:${port}`;

  console.log(`\n  Code Review App`);
  console.log(`  ───────────────────────────────`);
  console.log(`  Local:   ${url}`);
  console.log(`  Base:    ${basePath}`);
  if (reviewFile) {
    console.log(`  File:    ${reviewFile}`);
  }
  console.log(`\n  Press Ctrl+C to stop\n`);

  const openCommand = process.platform === 'darwin'
    ? 'open'
    : process.platform === 'win32'
      ? 'start'
      : 'xdg-open';

  exec(`${openCommand} "${url}"`);
});

process.on('SIGINT', () => {
  console.log('\nShutting down...');
  server.close();
  process.exit(0);
});
