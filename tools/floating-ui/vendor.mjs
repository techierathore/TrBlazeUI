// From this directory: npm ci --ignore-scripts && npm run vendor
// Only the generated static assets ship. Consumers and .NET builds do not need Node.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const output = new URL('../../src/TrBlazeUI.Primitives/wwwroot/js/primitives/floating-ui/', import.meta.url);
const modules = new Map([
    ['@floating-ui/dom', 'dom.js'],
    ['@floating-ui/core', 'core.js'],
    ['@floating-ui/utils', 'utils.js'],
    ['@floating-ui/utils/dom', 'utils-dom.js']
]);
const notices = new Map();
mkdirSync(output, { recursive: true });
for (const [specifier, file] of modules) {
    const [, name, subpath] = specifier.split('/');
    const root = new URL(`node_modules/@floating-ui/${name}/`, import.meta.url);
    const read = path => readFileSync(new URL(path, root), 'utf8');
    const pkg = JSON.parse(read('package.json'));
    const label = `${pkg.name} ${pkg.version}`;
    notices.set(label, read('LICENSE'));
    const entry = subpath ? `${name}.${subpath}` : name;
    const source = read(`dist/floating-ui.${entry}.esm.js`).replace(/from ['"]([^'"]+)['"]/g, (_, dependency) => {
        if (!modules.has(dependency)) throw new Error(`Unknown import: ${dependency}`);
        return `from './${modules.get(dependency)}'`;
    });
    const header = `// ${label} — MIT (see NOTICE.txt). Imports localized by tools/floating-ui/vendor.mjs.\n`;
    writeFileSync(new URL(file, output), header + source);
}
writeFileSync(new URL('NOTICE.txt', output), Array.from(notices, ([label, text]) => `${label}\n${text}`).join('\n'));
