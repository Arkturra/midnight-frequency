const fs = require('node:fs');
const embedPassageFonts = require('./passage-fonts.cjs');
const read = path => fs.readFileSync(path, 'utf8');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync('assets/mark.svg').toString('base64');
const license = read('assets/three-LICENSE.txt');
function bundle(file){return read(file)
    .replaceAll('assets/mark.svg', logo)
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, path) => '<style>\n' + embedPassageFonts(read(path)) + '\n</style>')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, path) => {
        const credit = path === 'assets/three.min.js' ? '/* ' + license + ' */\n' : '';
        return '<script>\n' + credit + read(path) + '\n</script>\n';
    });
}
const game=bundle('index.html')
    .replace(/(<audio\b[^>]*\bsrc=")(assets\/[^"]+\.mp3)"/g,(_,prefix,path)=>
        prefix+'data:audio/mpeg;base64,'+fs.readFileSync(path).toString('base64')+'"');
const scene=JSON.parse(read('scene.json'));
function inject(source){
    return source.replace(/(<script type="application\/json" id="layout-data">)[^<]*/,(_,a)=>a+JSON.stringify(scene).replaceAll('<','\\u003c'));
}
const html=inject(game);
if (html.includes('<script src=') || /(?:href|src)="assets\//.test(html)) throw Error('Bundle contains external references');
fs.writeFileSync('AFTERHOURS.html', html);
const editor=inject(bundle('editor.html'))
    .replace('<!--GAME_TEMPLATE-->',()=>Buffer.from(game).toString('base64'));
fs.writeFileSync('AFTERHOURS-Editor.html', editor);
