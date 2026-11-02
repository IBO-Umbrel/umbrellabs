import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../dist-ssr/entry-server.js';

const output = new URL('../dist/index.html', import.meta.url);
const template = await readFile(output, 'utf8');
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) throw new Error('Missing prerender root placeholder');
await writeFile(output, template.replace(placeholder, () => `<div id="root">${render()}</div>`));
console.log('Prerendered the public homepage into dist/index.html');
