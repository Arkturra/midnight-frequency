// A transition can finish before a slow font request. Keep both tiny subsets
// and their shared license in the page, including offline editor exports.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file));

module.exports = function embedPassageFonts(css) {
    if (!css.includes('assets/passage-')) return css;
    const license = read('assets/passage-OFL.txt').toString('utf8');
    return '/*\n' + license + '*/\n' + css.replace(/url\("(assets\/passage-[a-z-]+\.woff2)"\)/g,
        (_, file) => 'url("data:font/woff2;base64,' + read(file).toString('base64') + '")');
};
