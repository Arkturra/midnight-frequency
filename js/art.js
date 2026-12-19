/* Pixel artwork painted at its final texture resolution. */
const Art = (() => {
    let seed = 71397;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    function canvas(w, h, paint) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        paint(g, w, h);
        return c;
    }
    function rect(g, x, y, w, h, c) {
        g.fillStyle = c;
        g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
    }
    function text(g, str, x, y, size, color, bold = true, font = 'Arial') {
        g.fillStyle = color;
        g.font = (bold ? 'bold ' : '') + size + 'px ' + font;
        g.fillText(str, x, y);
    }
    function path(g, coords, color, fill = false, width = 1) {
        g.beginPath();
        coords.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.lineWidth = width;
        if (fill) {
            g.closePath();
            g.fillStyle = color;
            g.fill();
        }
        else {
            g.strokeStyle = color;
            g.stroke();
        }
    }
    function grain(g, w, h, amount, alpha = .15) {
        for (let i = 0; i < amount; i++) {
            const v = rand() > .46 ? 240 : 7;
            rect(g, rand() * w, rand() * h, 1 + rand() * 2, 1, 'rgba(' + [v, v, v, rand() * alpha].join(',') + ')');
        }
    }
    function tex(img, wrap = false) {
        const t = new THREE.CanvasTexture(img);
        t.colorSpace = THREE.SRGBColorSpace;
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        if (wrap)
            t.wrapS = t.wrapT = THREE.RepeatWrapping;
        return t;
    }
    function textured(w, h, paint, wrap = false) { return tex(canvas(w, h, paint), wrap); }
    const concrete = textured(128, 128, (g, w, h) => {
        rect(g, 0, 0, w, h, '#9298a0');
        for (let i = 0; i < 300; i++) {
            const x = rand() * w, y = rand() * h;
            rect(g, x, y, rand() * 18, rand() * 7, rand() > .5 ? '#b4b4aa12' : '#4c536713');
        }
        for (let i = 0; i < 34; i++)
            rect(g, rand() * w, rand() * h, 1 + rand() * 2, 4 + rand() * 19, '#51586517');
        grain(g, w, h, 3200, .27);
        rect(g, 0, 0, 1, h, '#51555d');
        rect(g, 1, 0, 1, h, '#b4bab7');
        rect(g, 0, 0, w, 1, '#656973');
        for (const x of [7, 119])
            for (const y of [8, 119]) {
                rect(g, x, y, 2, 2, '#5f646c');
                rect(g, x, y + 2, 2, 1, '#c0bfba');
            }
    }, true);
    const tiles = textured(128, 128, (g, w, h) => {
        rect(g, 0, 0, w, h, '#555c67');
        for (let y = 0; y < 4; y++)
            for (let x = 0; x < 4; x++) {
                const shade = Math.floor(rand() * 13);
                const v = 148 + shade;
                rect(g, x * 32 + 1, y * 32 + 1, 31, 31, 'rgb(' + [v - 5, v, v + 7] + ')');
                rect(g, x * 32 + 1, y * 32 + 1, 30, 1, '#b7bec2');
                rect(g, x * 32 + 1, y * 32 + 2, 1, 27, '#aeb5b9');
                rect(g, x * 32 + 2, y * 32 + 31, 30, 1, '#797f87');
            }
        grain(g, w, h, 1200, .18);
    }, true);
    const floor = textured(160, 160, (g, w, h) => {
        for (let y = 0; y < 4; y++)
            for (let x = 0; x < 4; x++) {
                const v = 88 + Math.round(rand() * 14);
                rect(g, x * 40, y * 40, 40, 40, 'rgb(' + [v - 4, v, v + 5] + ')');
                rect(g, x * 40, y * 40, 1, 40, '#393e45');
                rect(g, x * 40, y * 40, 40, 1, '#454a50');
                rect(g, x * 40 + 1, y * 40 + 1, 38, 1, '#81858a');
                for (let k = 0; k < 6; k++)
                    rect(g, x * 40 + 2 + rand() * 32, y * 40 + rand() * 40, 2 + rand() * 5, 1, '#96979c33');
            }
        grain(g, w, h, 4100, .28);
        path(g, [[84, 0], [88, 6], [87, 10], [93, 16], [91, 20]], '#4e5158');
    }, true);
    const ceiling = textured(128, 128, (g, w, h) => {
        rect(g, 0, 0, w, h, '#747b84');
        grain(g, w, h, 2600, .28);
        rect(g, 0, 0, 2, h, '#353c45');
        rect(g, 2, 0, 1, h, '#989ea0');
        rect(g, 0, 0, w, 2, '#424952');
        for (let i = 8; i < 48; i += 4)
            rect(g, 70, i, 40, 2, '#505762');
    }, true);
    // Powder-coated metal for painted rails, chassis and equipment housings.
    const metal = textured(96, 96, (g, w, h) => {
        for(let y=0;y<h;y++){
            const v=Math.round(184+Math.cos(y*2*Math.PI/h)*6);
            rect(g,0,y,w,1,'rgb('+[v-5,v,v+6]+')');
        }
    }, true);
    metal.userData.finish=.11;
    const tactile = textured(32, 32, (g, w, h) => {
        rect(g, 0, 0, w, h, '#cfac55');
        for (let y = 0; y < 32; y += 8)
            for (let x = 0; x < 32; x += 8) {
                rect(g, x + 2, y + 2, 4, 4, '#866e40');
                rect(g, x + 2, y + 1, 3, 3, '#ecd07f');
            }
        rect(g, 0, 0, 1, h, '#8e7748');
        grain(g, w, h, 65, .19);
    }, true);
    const hazard = textured(32, 32, (g, w, h) => {
        rect(g, 0, 0, w, h, '#35363a');
        for (let i = -32; i < 64; i += 16)
            path(g, [[i, 32], [i + 16, 0], [i + 24, 0], [i + 8, 32]], '#b7a46e', true);
        grain(g, w, h, 180, .3);
    }, true);
    const shutter = textured(64, 64, (g, w, h) => {
        rect(g, 0, 0, w, h, '#8a8e93');
        for (let y = 0; y < 64; y += 8) {
            rect(g, 0, y, w, 2, '#555b61');
            rect(g, 0, y + 2, w, 1, '#b2b6b9');
            rect(g, 0, y + 6, w, 2, '#72767e');
        }
        grain(g, w, h, 400, .25);
    }, true);
    function board(no, cn, en, arrow = '↗', accent = '#bacc94') {
        return textured(512, 104, (g, w, h) => {
            rect(g, 0, 0, w, h, '#242c36');
            rect(g, 0, 0, w, 4, '#8f999c');
            rect(g, 0, 100, w, 4, '#111923');
            rect(g, 7, 8, 88, 87, accent);
            text(g, no, 13, 77, 62, '#243039', true, 'Consolas');
            text(g, cn, 111, 54, 35, '#e4e4d9');
            text(g, en, 113, 80, 15, '#ced6d2', true, 'Consolas');
            text(g, arrow, 437, 72, 51, accent);
            grain(g, w, h, 650, .2);
        });
    }
    function slabNumber(no) {
        return textured(128, 150, (g, w, h) => {
            text(g, 'SECTOR /', 7, 25, 17, '#303b44', true, 'Consolas');
            text(g, no, 1, 107, 90, '#35424b', true, 'Arial');
            rect(g, 7, 119, 108, 3, '#3e4950');
            text(g, 'RELAY STATION', 7, 138, 13, '#44505a', true, 'Consolas');
        });
    }
    const route = textured(384, 176, (g, w, h) => {
        rect(g, 0, 0, w, h, '#aab7b9');
        rect(g, 4, 4, w - 8, h - 8, '#c7cfcc');
        rect(g, 5, 6, w - 11, 28, '#314759');
        text(g, '中继网络   /   RELAY NETWORK', 15, 26, 15, '#e3e9dd');
        for (let i = 0; i < 11; i++)
            rect(g, 16 + i * 36, 38, 1, 124, '#acb8b7');
        for (let i = 0; i < 6; i++)
            rect(g, 10, 43 + i * 23, 360, 1, '#adb9b8');
        path(g, [[20, 124], [60, 124], [106, 78], [183, 78], [217, 112], [303, 112], [342, 72], [370, 72]], '#4b7b78', false, 6);
        path(g, [[42, 64], [109, 64], [151, 106], [200, 106], [244, 62], [352, 62]], '#a76b88', false, 5);
        for (let i = 0; i < 11; i++) {
            let x = [25, 60, 106, 145, 182, 216, 250, 280, 306, 343, 366][i], y = [124, 124, 78, 78, 78, 112, 112, 112, 110, 72, 72][i];
            rect(g, x - 3, y - 3, 6, 6, '#273d46');
            rect(g, x - 1, y - 1, 2, 2, '#f5f4db');
            text(g, ['B1', 'ZONE', '07', 'RELAY', 'GATE', 'R2', 'C1', 'S-4', 'T2', 'A1', 'E2'][i], x - 5, y + 15, 7, '#394855', true, 'Consolas');
        }
        text(g, 'AFTERHOURS  TRANSIT   /   B1', 12, 162, 8, '#445363', true, 'Consolas');
        grain(g, w, h, 450, .28);
    });
    function vending(blue = false) {
        return textured(224, 352, (g, w, h) => {
            const body = blue ? '#465765' : '#aa4971', hi = blue ? '#8bd4dd' : '#ffb0d8', dark = blue ? '#263748' : '#5a2c49';
            rect(g, 0, 0, w, h, dark);
            rect(g, 3, 2, w - 6, h - 7, body);
            rect(g, 6, 4, w - 12, 40, hi);
            for (let x = 0; x < 222; x += 11)
                path(g, [[x, 5], [x + 9, 5], [x - 12, 42], [x - 21, 42]], '#ffffff19', true);
            text(g,blue?'像 素 汽 水':'音 乐 汽 水',14,29,23,dark,true,'SimHei,sans-serif');
            text(g,blue?'AQUA / 02   ·   VIDEO':'PINK SIGNAL   ·   FM',16,39,8,dark,true,'Consolas');
            if(blue){
                rect(g,166,11,41,24,dark);rect(g,178,36,17,2,dark);
                ['#f9f2d6','#ffda71','#5ecac4','#9adc73','#ee82ab','#dc534c','#6091d7']
                    .forEach((c,i)=>rect(g,169+i*5,14,5,15,c));
            }else{
                path(g,[[179,31],[179,16],[199,12],[199,28]],dark,false,3);
                path(g,[[178,20],[199,16]],dark,false,3);
                for(const [x,y] of [[174,32],[194,29]]){
                    g.fillStyle=dark;g.beginPath();g.ellipse(x,y,6,4,-.3,0,Math.PI*2);g.fill();
                }
            }
            rect(g, 8, 49, 159, 210, '#282837');
            rect(g, 12, 52, 151, 203, blue ? '#8dabb6' : '#c29cab');
            for (let row = 0; row < 4; row++) {
                let y = 57 + 49 * row;
                rect(g, 14, y - 2, 147, 4, '#f0e3d1');
                for (let i = 0; i < 6; i++) {
                    let x = 18 + i * 24 + Math.round(rand() * 3), bottle = (i + row) % 3 !== 0, ht = 22 + Math.round(rand() * 7), by = y + 32 - ht;
                    const c=row===1?(blue?'#1675ac':'#e55885'):['#db9356', '#9fb9bc', '#a9b769', '#a36a90', '#7694ab', '#d6bb9a'][(i + row * 2 + (blue ? 3 : 0)) % 6];
                    rect(g, x + 2, by + 4, 11, ht - 4, '#56505c');
                    rect(g, x + 1, by + 4, 10, ht - 4, c);
                    rect(g, x + 2, by + 7, 2, ht - 9, '#ffffff67');
                    rect(g, x, by + 11, 12, 6, '#e4d8c9');
                    rect(g, x + 3, by + 13, 7, 2, dark);
                    rect(g, x + (bottle ? 3 : 1), by, bottle ? 6 : 10, 4, bottle ? '#ded9cc' : c);
                    rect(g, x + 2, y + 32, 11, 2, '#6c5969');
                }
                rect(g, 12, y + 35, 151, 8, blue ? '#677b86' : '#8e687f');
                for (let i = 0; i < 6; i++) {
                    rect(g, 18 + i * 24, y + 36, 13, 3, '#e6dfc9');
                    rect(g, 22 + i * 24, y + 41, 4, 2, '#a1d1a1');
                }
            }
            rect(g, 173, 92, 39, 106, dark);
            rect(g, 177, 99, 31, 23, '#222e36');
            text(g, '1.00', 179, 115, 11, '#9ee1b7', true, 'Consolas');
            rect(g, 181, 132, 23, 4, '#d6c8c5');
            for (let j = 0; j < 3; j++)
                for (let i = 0; i < 3; i++)
                    rect(g, 179 + i * 9, 145 + j * 10, 6, 6, '#c3a1ac');
            rect(g, 177, 206, 30, 20, '#553847');
            rect(g, 182, 213, 19, 5, '#24222a');
            rect(g, 16, 275, 135, 37, dark);
            rect(g, 21, 280, 125, 23, '#282831');
            rect(g, 22, 282, 123, 5, '#44404b');
            text(g, '取 饮 料', 57, 298, 12, '#dbcad2', true,'SimHei,sans-serif');
            text(g, blue ? 'AQUA' : 'SODA', 164, 292, 13, hi);
            text(g, '24H', 167, 312, 16, hi, true, 'Consolas');
            rect(g,171,232,43,33,'#f4eac8');
            text(g,blue?'换画质':'换曲目',175,249,11,dark,true,'SimHei,sans-serif');
            text(g,blue?'DISPLAY':'MUSIC',176,260,7,dark,true,'Consolas');
            for (let j = 0; j < 3; j++)
                rect(g, 16, 329 + j * 4, 187, 1, dark);
            grain(g, w, h, 1500, .24);
        });
    }
    const terminal = textured(128, 96, (g, w, h) => {
        rect(g, 0, 0, w, h, '#1c3a36');
        for (let i = 0; i < 18; i++)
            rect(g, 6, 8 + i * 4, 14 + rand() * 89, 1, '#6da387');
        text(g, 'FM 07', 14, 47, 24, '#c4f6b2', true, 'Consolas');
        text(g, 'LINK READY', 16, 65, 12, '#a2dea0', true, 'Consolas');
        for (let i = 0; i < 12; i++)
            rect(g, 0, i * 8, w, 1, '#0e211c24');
    });
    // Keep the skyline and lit windows identical whichever floor loads first.
    const levelSeed=seed;
    function beginLevel(){seed=levelSeed}
    return { rand, beginLevel, canvas, rect, text, path, grain, tex, textured, concrete, tiles, floor, ceiling, metal, tactile, hazard, shutter, board, slabNumber, route, vending, terminal };
})();
