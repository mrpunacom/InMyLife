// content/ at the repo root is the single source for the print book and the website.
import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const web = join(root, 'web');
mkdirSync(join(web, 'content'), { recursive: true });
mkdirSync(join(web, 'public'), { recursive: true });
cpSync(join(root, 'content', 'book.json'), join(web, 'content', 'book.json'));
cpSync(join(root, 'content', 'art'), join(web, 'public', 'art'), { recursive: true });
console.log('content synced');
