// Build the playable site only. The local editor and offline exports stay separate.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { gzipSync } = require('node:zlib');
const { minify } = require('terser');
const embedPassageFonts = require('./passage-fonts.cjs');
const root = __dirname;
const out = path.join(root, 'docs');
const read = name => fs.readFileSync(path.join(root, name));
const source = name => read(name).toString('utf8').replace(/\r\n/g, '\n');
const files = new Map();
function asset(name, data = read(name)) {
    if (!/^assets\/[\w.-]+$/.test(name)) throw Error('Invalid asset ' + name);
    files.set(name, data);
    return name + '?v=' + crypto.createHash('sha256').update(data).digest('hex').slice(0, 12);
}
async function build() {
    const layout = JSON.stringify(JSON.parse(source('scene.json'))).replaceAll('<', '\\u003c');
    let html = source('index.html');
    if (!html.includes('id="layout-data">')) throw Error('Missing scene slot');
    html = html.replace(/(<script type="application\/json" id="layout-data">)[^<]*/, (_, tag) => tag + layout);
    html = html.replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (_, file) =>
        '<style>\n' + embedPassageFonts(source(file)) + '\n</style>');
    html = html.replaceAll('assets/mark.svg', asset('assets/mark.svg'));
    // Avoid opening four music streams and the TV recording during first paint.
    html = html.replace(/<audio\b[^>]*\bsrc="(assets\/[\w-]+\.mp3)"[^>]*>/g, (tag, file) => {
        if (tag.includes('preload="metadata"') || file === 'assets/301-evening.mp3')
            tag = tag.replace(/preload="\w+"/, 'preload="none"').replace(' src=', ' data-track=');
        return tag.replace(file, asset(file));
    });
    const scripts = [];
    let three;
    html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
        if (file === 'assets/three.min.js') {
            three = asset(file, source(file));
            return '';
        }
        if (!/^js\/[\w-]+\.js$/.test(file) || ['js/editor.js','js/import.js'].includes(file))
            throw Error('Unexpected script ' + file);
        scripts.push(file);
        return '';
    });
    if (!scripts.length || !files.has('assets/three.min.js')) throw Error('Missing game scripts');
    const pieces = [];
    for (const file of scripts) {
        // The mobile audio worker reconstructs functions using their original names.
        const worker = /^js\/(ambience|soundscape|neighborhood|interior-sound)\.js$/.test(file);
        const result = await minify(source(file), {
            compress: false, mangle: !worker, format: { comments: /^!|@license|@preserve/i }
        });
        if (!result.code) throw Error('Empty script ' + file);
        pieces.push(result.code);
    }
    const game = asset('assets/game.js', pieces.join('\n;\n'));
    const bundles = [three, game].map(url => ({
        url, integrity: 'sha384-' + crypto.createHash('sha384').update(files.get(url.split('?')[0])).digest('base64')
    }));
    const loader = await minify(source('pages-loader.js') + '\nloadGame(' + JSON.stringify(bundles) + ');');
    html = html.replace('</head>', () => '<script>' + loader.code + '</script>\n</head>');
    if (/(?:href|src)="(?:\/|https?:|js\/)|sourceMappingURL|editor\.html/i.test(html))
        throw Error('Unexpected public reference');
    for (const name of ['assets/three-LICENSE.txt','assets/station-drop.txt']) asset(name);
    files.set('.nojekyll', '');
    files.set('index.html', html);
    // Reject stale files or symlinks instead of silently shipping them.
    function verify(dir, prefix = '') {
        if (!fs.existsSync(dir)) return;
        if (fs.lstatSync(dir).isSymbolicLink()) throw Error('Unexpected link in docs');
        for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
            const key = prefix + e.name;
            if (e.isDirectory() && key === 'assets') verify(path.join(dir, e.name), 'assets/');
            else if (!e.isFile() || !files.has(key)) throw Error('Unexpected docs file ' + key);
        }
    }
    verify(out);
    fs.mkdirSync(path.join(out, 'assets'), {recursive:true});
    let total = 0, core = 0;
    for (const [name,data] of files) {
        fs.writeFileSync(path.join(out,name),data);
        total += Buffer.byteLength(data);
        if (/\.(html|svg|js)$/.test(name)) core += gzipSync(data).length;
    }
    console.log('docs:', files.size, 'files,', total, 'bytes. Gzip HTML + JS + SVG:', core, 'bytes.');
}
build().catch(error => { console.error(error.message); process.exitCode = 1; });
