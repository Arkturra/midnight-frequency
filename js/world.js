const Station = (() => {
    const T = THREE, A = Art, H = 4.35, PI = Math.PI;
    const platform={west:12.5,east:19.5,north:-30,south:-6,stop:-8.4};
    const rooms = [[-4.5, 4.5, -24, 14], [-16, -4.5, -13, -5], [4.5, 12.5, -10.8, -7.2], [-6.5, 6.5, -32, -24],
        [4.5, 12.5, -21, -16], [platform.west,platform.east,platform.north,platform.south]];
    const items = [
        { x: -3.63, y: .68, z: 4.34, name: '雨后的站台', time: '23:48', where: '大厅长椅',
          note: '长椅下还放着你的伞。等雨停了，我就去二号站台找你。' },
        { x: -13.7, y: 1.08, z: -9.6, name: '无人接听', time: '23:59', where: '西侧检修间',
          note: '检修间的电话响了两声。我拿起听筒，只听见站台那头的雨。' },
        { x: 14.08, y: .87, z: -6.77, name: '午夜呼号', time: '00:16', where: '02 站台南端的行李箱',
          note: '末班车还有一分钟。把我们约好的那段旋律，最后再播一遍吧。' }
    ];
    const endpoint = { x: 0, z: -29.6 };
    let solids = [], activeRooms = rooms, building = 'station';
    const lampData = [];
    let context, scene, groups = new Map();
    const repeats = new Map([[A.concrete, 2.45], [A.tiles, 1.28], [A.floor, 2.6], [A.ceiling, 3.8], [A.metal, 1.9], [A.tactile, .38], [A.hazard, .45], [A.shutter, 1.5]]);
    const coord = new T.Vector3(), norm = new T.Vector3(), normalMatrix = new T.Matrix3();
    function light(x, y, z, r, color, power = 1) { lampData.push({ x, y, z, r, c: new T.Color(color), power }); }
    function illumination(x, y, z, n) {
        const low = (1 - Math.max(0,Math.min(y / 1.1, 1))) * .095;
        const outside = building !== 'station';
        let r = outside ? .153 : .19, g = outside ? .199 : .245, b = outside ? .248 : .305;
        r -= low * .6;
        g -= low * .6;
        b -= low * .6;
        const top = n.y > .7, roof = n.y < -.7;
        const ambient = .90 + .09 * n.x + .11 * n.z + .06 * n.y;
        r *= ambient;
        g *= ambient;
        b *= ambient;
        if (roof) {
            r *= .65;
            g *= .67;
            b *= .71;
        }
        for (const l of lampData) {
            const dx = x - l.x, dy = y - l.y, dz = z - l.z;
            const d = dx * dx + dy * dy + dz * dz;
            if (d > l.r * l.r * 5)
                continue;
            const facing = Math.max(0, -(dx * n.x + dy * n.y + dz * n.z) / Math.sqrt(d + .002));
            const amt = Math.exp(-d / (l.r * l.r * .58)) * l.power * (.15 + facing * 1.24);
            r += l.c.r * amt;
            g += l.c.g * amt;
            b += l.c.b * amt;
        }
        if (!outside && top && y < .06) {
            const wall = Math.min(Math.abs(Math.abs(x) - 4.5), 1), ao = .76 + .24 * wall;
            r *= ao;
            g *= ao;
            b *= ao;
            const sheen = Math.exp(-((x - 2.40) ** 2) / .68 - ((z - 5.0) ** 2) / 19) * (.5 + .5 * Math.sin(z * 20) ** 2);
            r += sheen * 1.16;
            g += sheen * .66;
            b += sheen * .27;
            for (const zz of [4, -4, -12, -20]) {
                const streak = Math.exp(-((x + 2.30) ** 2) / .12 - ((z - zz - 1.9) ** 2) / 5) * (.25 + .75 * Math.cos(z * 7.3) ** 2);
                r += streak * .7;
                g += streak * .88;
                b += streak;
            }
        }
        return [r, g, b];
    }
    function batch(texture, transparent) {
        const key = (texture?.uuid || 'plain') + (transparent ? 'T' : 'O');
        if (!groups.has(key))
            groups.set(key, { pos: [], uv: [], col: [], normals:[], tex: texture, transparent });
        return groups.get(key);
    }
    function add(geo, x, y, z, rotation, texture, color, unlit = false, transparent = false, plane = false) {
        const dest = batch(texture, transparent), m = new T.Matrix4().makeRotationY(rotation);
        m.setPosition(x, y, z);
        m.premultiply(context);
        normalMatrix.getNormalMatrix(m);
        const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, id = geo.index?.array;
        const c = new T.Color(color), repeat = texture?.userData?.scale || repeats.get(texture);
        const positions = [], colors = [], uvs = [], normals=[];
        for (let i = 0; i < p.count; i++) {
            coord.fromBufferAttribute(p, i).applyMatrix4(m);
            norm.fromBufferAttribute(n, i).applyMatrix3(normalMatrix);
            if(texture?.userData.finish)normals.push(norm.x,norm.y,norm.z);
            const { x: X, y: Y, z: Z } = coord;
            const lit = building==='aero'&&unlit&&!plane ? Aero.tint(X,Y,Z,norm,c) :
                unlit ? [1, 1, 1] : illumination(X, Y, Z, norm);
            positions.push(X, Y, Z);
            colors.push(c.r * lit[0], c.g * lit[1], c.b * lit[2]);
            if (repeat && !plane) {
                const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
                uvs.push((nx > .9 ? p.getZ(i) : p.getX(i)) / repeat, (ny > .9 ? p.getZ(i) : p.getY(i)) / repeat);
            }
            else
                uvs.push(uv.getX(i), uv.getY(i));
        }
        const count = id ? id.length : p.count;
        for (let i = 0; i < count; i++) {
            const j = id ? id[i] : i;
            dest.pos.push(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
            if(normals.length)dest.normals.push(normals[j*3],normals[j*3+1],normals[j*3+2]);
            dest.col.push(colors[j * 3], colors[j * 3 + 1], colors[j * 3 + 2]);
            dest.uv.push(uvs[j * 2], uvs[j * 2 + 1]);
        }
        geo.dispose();
    }
    function box(x, y, z, w, h, d, tex = null, col = '#ffffff', ry = 0, emit = false) {
        const cut = v => emit ? 1 : Math.max(1, Math.ceil(v / (tex === A.floor || tex?.userData?.scale && h<.35 ? .48 : 1.15)));
        add(new T.BoxGeometry(w, h, d, cut(w), cut(h), cut(d)), x, y, z, ry, tex, col, emit);
    }
    function plane(x, y, z, w, h, tex, ry = 0, lit = false, alpha = false) { add(new T.PlaneGeometry(w, h), x, y, z, ry, tex, '#ffffff', !lit, alpha, true); }
    function cylinder(x, y, z, r1, r2, h, col, axis = 'y', material = A.metal, sides = 8) {
        const geo = new T.CylinderGeometry(r1, r2, h, sides, Math.max(1, Math.ceil(h / 2)));
        if (axis === 'x')
            geo.rotateZ(PI / 2);
        if (axis === 'z')
            geo.rotateX(PI / 2);
        add(geo, x, y, z, 0, material, col);
    }
    function local(x, z, ang, fn) {
        const old = context;
        context = context.clone().multiply(new T.Matrix4().makeTranslation(x, 0, z)).multiply(new T.Matrix4().makeRotationY(ang));
        fn();
        context = old;
    }
    function solid(x, z, w, d, height = H, bottom=0, surface) {
        const bounds=[x - w / 2, x + w / 2, z - d / 2, z + d / 2, height];
        if(bottom)bounds.push(bottom);
        if(surface)bounds.surface=surface;
        solids.push(bounds);
        return bounds;
    }
    // Signed rise along +Z, including zero for a landing. Thin slabs leave
    // the storey below open. The walking surface runs through the tread centres.
    function flight(x,w,z0,z1,y0,y1,thickness=.24){
        const slab=solid(x,(z0+z1)/2,w,Math.abs(z1-z0),Math.max(y0,y1),
            Math.min(y0,y1)-thickness,'terrazzo');
        slab.rise=(y1-y0)*Math.sign(z1-z0);
    }
    function panel(ax,az,bx,bz,depth,h){
        solids.push(Layout.panel(ax,az,bx,bz,depth,h));
    }
    function wall(x, z, len, angle) {
        local(x, z, angle, () => {
            box(0, H / 2, 0, len, H, .2, A.concrete, '#e0e2e2');
            box(0, 1.01, .112, len, 2.02, .035, A.tiles, '#c3ced4');
            box(0, .14, .15, len, .28, .10, A.metal, '#4d5861');
            box(0, 1.84, .144, len, .15, .045, A.metal, '#556e76');
            box(0, 1.98, .144, len, .04, .045, A.metal, '#8ba4a6');
            box(0, 3.96, .16, len, .075, .085, A.metal, '#6d7881');
            box(0, 3.83, .16, len, .035, .06, A.metal, '#879397');
            for (let i = -len / 2 + .6; i < len / 2; i += 2.1)
                box(i, 3.9, .176, .04, .25, .08, A.metal, '#575d66');
        });
    }
    function ceilingLamp(x, z, length = 2.4, rot = 0, tint = '#d7e8ee') {
        local(x, z, rot, () => {
            box(0, 4.245, 0, .43, .18, length + .17, A.metal, '#454f58');
            box(0, 4.138, 0, .34, .055, length + .08, null, '#89969e');
            for (const dx of [-.092, .092])
                box(dx, 4.1, 0, .084, .055, length, null, tint, 0, true);
            for (const dz of [-length * .45, length * .45])
                box(0, 4.07, dz, .35, .04, .06, A.metal, '#63717b');
        });
    }
    function column(x, z, num, which = 0) {
        return part('column'+x+'-'+z,'站台立柱',x,z,()=>built_column(x, z, num, which));
    }
    function built_column(x, z, num, which = 0) {
        box(x, 2.18, z, .79, 4.36, 1.0, A.concrete, '#e4e0dc');
        box(x, .62, z, .83, 1.24, 1.04, A.tiles, '#9daeba');
        box(x, .14, z, .9, .28, 1.11, A.metal, '#535c65');
        box(x, 1.28, z, .84, .095, 1.045, null, which ? '#79868d' : '#bb839b');
        box(x, 4.15, z, 1.08, .39, 1.2, A.concrete, '#d2d0cd');
        plane(x, 2.25, z + .504, .66, .76, num, 0, true, true);
        solid(x, z, .83, 1.05);
    }
    function suspended(x, z, w, texture, y = 3.45, angle = 0) {
        local(x, z, angle, () => {
            // The signs are above walking height, but right in front of some fixed views.
            const signs=scene.userData.sightBlocks??=[];
            signs.push(new T.Box3(new T.Vector3(-w/2-.1,y-.42,-.14),
                new T.Vector3(w/2+.1,y+.42,.14)).applyMatrix4(context));
            for (const dx of [-w * .38, w * .38])
                box(dx, (H + y) / 2, 0, .03, H - y, .03, A.metal, '#49525b');
            box(0, y, 0, w + .07, .68, .13, A.metal, '#444f57');
            plane(0, y, .068, w, .65, texture);
            plane(0, y, -.069, w, .65, texture, PI);
        });
    }
    function posterFrame(x, y, z, w, h, tex, angle = 0) {
        local(x, z, angle, () => {
            box(0, y, 0, w + .09, h + .09, .07, A.metal, '#4c555c');
            plane(0, y, .04, w, h, tex, 0, true);
        });
    }
    function bench(x, z, yaw) {
        return part('bench'+x+'-'+z,'长椅',x,z,()=>built_bench(x, z, yaw));
    }
    function built_bench(x, z, yaw) {
        seat(x,.585,z,yaw,'bench');
        local(x, z, yaw, () => {
            for (let i = -1; i <= 1; i++) {
                box(i * .70, .53, 0, .66, .11, .56, Surfaces.seatMetal[i+1], '#929b9a');
                box(i * .70, .88, -.245, .66, .55, .09, Surfaces.seatMetal[(i+2)%3], '#879698');
                box(i * .70, 1.14, -.20, .64, .035, .025, Surfaces.patina, '#c0c4b9');
                for(const d of [-1,1])
                    cylinder(i*.70+d*.28,.652,-.195,.014,.014,.016,'#71716a','z',Surfaces.patina,6);
                for (let s = 0; s < 3; s++)
                    box(i * .70, .79 + s * .10, -.192, .49, .017, .012, null, '#596c74');
            }
            for (const dx of [-.81, .81]) {
                box(dx, .25, 0, .09, .5, .36, Surfaces.patina, '#58616a');
                box(dx, .038, 0, .30, .07, .48, Surfaces.patina, '#71736f');
            }
            for (const dx of [-1.04, 1.04]) {
                box(dx, .66, 0, .035, .34, .037, A.metal, '#9da9a7');
                box(dx, .82, 0, .058, .045, .52, Surfaces.seatMetal[1], '#a7ada8');
            }
        });
        solid(x, z, Math.abs(Math.cos(yaw)) * 1.7 + .57, Math.abs(Math.sin(yaw)) * 1.7 + .57, 1.16);
    }
    function vendor(x, z, style) {
        return part('vendor'+x+'-'+z,'自动售货机',x,z,()=>built_vendor(x, z, style));
    }
    function built_vendor(x, z, style) {
        const face = A.vending(style);
        local(x, z, -.12, () => {
            box(0, 1.28, 0, 1.45, 2.56, .77, A.metal, style ? '#627a8b' : '#ac6388');
            box(0, 1.29, .386, 1.43, 2.47, .055, A.metal, '#513b51');
            plane(0, 1.29, .416, 1.39, 2.43, face);
            // Brushed steel door around a recessed retrieval slot.
            const lip=style?'#98c6cc':'#deb4b6';
            box(-.18,.453,.426,.864,.269,.018,null,'#252337');
            box(-.18,.31,.494,.91,.054,.193,Surfaces.satin,lip);
            for(const side of [-1,1])box(-.18+side*.438,.463,.485,.025,.266,.137,Surfaces.satin,lip);
            box(-.18,.601,.462,.91,.034,.119,null,'#514451');
            box(-.18,.576,.536,.696,.009,.016,null,style?'#8ef5fb':'#ffd0d6',0,true);
            box(.501,1.58,.44,.19,.055,.047,Surfaces.satin,'#dedbcf');
            box(.501,1.58,.465,.141,.013,.012,null,'#252630');
            box(0, .105, 0, 1.42, .21, .81, A.metal, '#383d45');
            box(0, 2.56, 0, 1.48, .09, .80, A.metal, style ? '#9ab3be' : '#cd8ea9');
            for (let j = 0; j < 6; j++)
                box(-.73, .37 + j * .06, -.04, .02, .018, .46, null, '#4a4752');
        });
        solid(x, z, 1.5, .9);
        const sheen = A.textured(120, 104, (g, w, h) => {
            for (let y = 0; y < h; y++) {
                g.globalAlpha = (.07 + .45 * A.rand()) * (1 - y / h * .83);
                const spread = Math.floor(A.rand() * 4);
                g.drawImage(face.image, 0, Math.min(351, Math.floor((1 - y / h) * 351)), 224, 1, spread, y, w - spread, 1);
            }
        });
        const reflection = new T.Mesh(new T.PlaneGeometry(1.52, 3.35), new T.MeshBasicMaterial({ map: sheen, opacity: .53, transparent: true, depthWrite: false }));
        reflection.rotation.x = -PI / 2;
        reflection.position.set(x - .1, .029, z + 2.12);
        scene.add(reflection);
        surfaceShadow(x, z + .07, 2.4, 2.05, .68);
        if(!style)glow(x - .06, 1.62, z + .5, 2.6, 3.1, '#ff76b0', .24);
        // Keep the moving parts and can's starting pose in the machine's local frame,
        // so relocating a machine in the editor also relocates its interaction.
        const unit=new T.Group();
        unit.position.set(x,0,z);unit.rotation.y=-.12;scene.add(unit);
        const flap=new T.Mesh(new T.BoxGeometry(.835,.234,.015).translate(0,-.117,0),
            new T.MeshBasicMaterial({color:style?'#334359':'#4d384b',transparent:true,opacity:.73}));
        flap.position.set(-.18,.577,.486);
        const coin=new T.Mesh(new T.CylinderGeometry(.054,.054,.009,12),new T.MeshBasicMaterial({color:'#ffd293'}));
        const lamp=new T.Mesh(new T.BoxGeometry(.072,.026,.012),new T.MeshBasicMaterial());
        lamp.position.set(.498,1.266,.427);
        const tray=new T.Group(),base=new T.Object3D();
        tray.add(base);base.position.y=-.15;tray.scale.setScalar(.8);
        unit.add(flap,coin,lamp,tray);
        function reset(){
            coin.visible=false;flap.rotation.x=0;lamp.material.color.set('#a1fcae');
        }
        reset();
        const pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3();
        const smooth=T.MathUtils.smoothstep,duration=1.16;
        return {reset,duration,distance(player){
            for(let node=unit;node;node=node.parent)if(!node.visible)return Infinity;
            unit.worldToLocal(pos.set(player.x,0,player.z));
            return pos.z>.15?Math.hypot(pos.x,pos.z-.49):Infinity;
        },fromTray(can,age){
            coin.visible=age<.134;
            coin.position.set(.501,1.58,.63-.23*smooth(age,0,.134));
            lamp.material.color.set(age<.54?'#ffbd66':'#d4fff0');
            flap.rotation.x=-1.35*(smooth(age,.44,.61)-smooth(age,.86,1.12));
            if(age<.51){can.visible=false;return}
            const roll=smooth(age,.51,.754),take=smooth(age,.79,duration);
            const t=Math.max(0,age-.637);
            const bounce=.04*Math.abs(Math.sin(t*33))*Math.exp(-t*15);
            tray.position.set(-.18,.403+.082*(1-smooth(age,.51,.637))+bounce+.25*take,.35+.206*roll+.31*take);
            tray.rotation.set(-3.22*(1-roll),0,PI*.5);
            base.updateWorldMatrix(true,false);
            base.matrixWorld.decompose(pos,rot,scale);
            can.position.lerp(pos,1-take);
            can.quaternion.slerp(rot,1-take);
            can.scale.lerp(scale,1-take);
        }};
    }
    function pipeRun(x, z, length) {
        for (let i = 0; i < 3; i++) {
            cylinder(x + i * .23, 4.03 - i * .06, z, .08 - i * .01, .08 - i * .01, length, ['#717781', '#606b76', '#8a8c8b'][i], 'z');
            for (let k = -length / 2 + .4; k < length / 2; k += 2.7)
                cylinder(x + i * .23, 4.03 - i * .06, z + k, .098 - i * .01, .098 - i * .01, .1, '#515761', 'z');
        }
    }
    function shutterDoor(x, z, w, angle, num) {
        local(x, z, angle, () => {
            box(0, 1.45, 0, w + .21, 2.90, .18, A.metal, '#535e67');
            box(0, 1.39, .12, w, 2.75, .09, A.shutter, '#9eabb4');
            box(0, .09, .18, w, .18, .08, A.hazard);
            box(0, 2.94, .02, w + .33, .22, .27, A.metal, '#89939a');
            plane(0, 2.0, .174, .55, .64, num, 0, true, true);
        });
    }
    function glow(x, y, z, w, h, color, opacity, parent = scene) {
        const img = A.canvas(64, 64, (g) => {
            const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            grad.addColorStop(0, '#ffffffbe');
            grad.addColorStop(.2, '#ffffff65');
            grad.addColorStop(.54, '#ffffff1e');
            grad.addColorStop(1, '#ffffff00');
            g.fillStyle = grad;
            g.fillRect(0, 0, 64, 64);
        });
        const m = new T.SpriteMaterial({ map: A.tex(img), color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending });
        const sp = new T.Sprite(m);
        sp.position.set(x, y, z);
        sp.scale.set(w, h, 1);
        parent.add(sp);
        return sp;
    }
    function surfaceShadow(x, z, w, d, opacity = .29) {
        const g = new T.PlaneGeometry(w, d);
        g.rotateX(-PI / 2);
        const m = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity, color: '#0a111d' });
        const mesh = new T.Mesh(g, m);
        mesh.position.set(x, .026, z);
        scene.add(mesh);
        return mesh;
    }
    let shadowTex;
    function makePlatform() {
        const platformSign = A.board('02', '千禧街口', 'LAST SERVICE  /  00:17', '→', '#92d8bb');
        const glass = A.textured(128, 160, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#98c8ca12');
            A.path(g, [[0, 70], [54, 0], [77, 0], [0, 100]], '#d3ffff0e', true);
            A.path(g, [[0, 107], [82, 0], [85, 0], [0, 111]], '#d3ffff16', true);
            for (let i = 0; i < 210; i++) {
                const x = A.rand() * w, y = A.rand() * h;
                A.rect(g, x, y, 1, A.rand() ** 5 * 5 + 1, '#a4c8d32d');
                A.rect(g, x + 1, y, 1, 1, '#34454b52');
            }
            A.rect(g, 0, 102, w, 5, '#84bca8bd');
            A.rect(g, 0, 108, w, 1, '#bee5c5ca');
            for (let x = 0; x < w; x += 8)
                A.rect(g, x, 96, 4, 3, '#cfddd99a');
        });
        wall(4.5, -22.5, 3, -PI / 2);
        wall(4.5, -13.4, 5.2, -PI / 2);
        wall(8.5, -10.8, 8, 0);
        wall(8.5, -7.2, 8, PI);
        wall(8.5, -21, 8, 0);
        wall(8.5, -16, 8, PI);
        wall(12.5, -25.5, 9, PI / 2);
        wall(12.5, -13.4, 5.2, PI / 2);
        wall(12.5, -6.6, 1.2, PI / 2);
        wall(16, -30, 7, 0);
        wall(16, platform.south, 7, PI);
        posterFrame(15.85,2.09,-29.805,4.45,1.85,A.route);
        for(const side of [-1,1]){
            box(15.85+side*2.37,2.08,-29.78,.052,2.02,.046,null,'#a3deb8',0,true);
        }
        for (const x of [6, 10, 14]) ceilingLamp(x, -18.5, 2.4, PI / 2);
        suspended(2.37, -16.4, 2.72, platformSign, 3.2);
        suspended(9, -18.5, 3.12, A.board('02', '末班站台', 'NIGHT PLATFORM', '↑', '#94e2ba'), 3.22, -PI / 2);
        suspended(16, -24.3, 3.7, platformSign, 3.15);
        box(8.23, .011, -18.5, 17.94, .018, .32, A.tactile, '#d4c79e');
        const span=platform.south-platform.north,mid=platform.north+span/2,half=span/2;
        box(17.46, .011, mid, .45, .018, span-.4, A.tactile, '#e5cb96');
        box(18.78, .011, mid, .14, .018, span-.4, A.hazard);
        bench(13.04, -25.7, PI / 2);
        bench(13.06,-13.39,PI/2);
        posterFrame(12.705,2.28,-13.39,3.61,1.25,A.route,PI/2);
        suspended(16.13,-11.38,3.55,platformSign,3.26,PI);
        suspended(9.84,-9.02,2.43,A.board('B1','中继大厅','CONCOURSE','↑','#ffcd90'),3.27,PI/2);
        for(const [i,x] of [6.55,9.07,11.42].entries())posterFrame(x,2.13,-10.61,1.2,1.58,Prints.get('south',i));
        for(const z of [-12.8,-8.14])ceilingLamp(17,z,3.06);
        // The lost tape is still accessible at the new southern end.
        const endSign=A.board('02','站台南端','SOUTH END   /   00:16','■','#9bcdb4');
        posterFrame(14.83,2.63,-6.201,3.39,.69,endSign,PI);
        for(const x of [13.34,15.02]){
            box(x,.306,-6.68,.093,.607,.656,Surfaces.satin,'#58696b');
            box(x,.045,-6.68,.315,.09,.75,Surfaces.satin,'#414d51');
        }
        box(14.18,.584,-6.69,2.203,.11,.716,Surfaces.oak,'#b6966c');
        box(14.08,.751,-6.77,1.09,.232,.519,Surfaces.linen,'#a6623f');
        box(14.08,.799,-6.77,1.097,.021,.528,Surfaces.patina,'#c39d65');
        for(const x of [13.69,14.47])box(x,.756,-6.77,.071,.251,.543,Surfaces.upright,'#724635');
        box(14.08,.736,-7.059,.247,.052,.065,Surfaces.satin,'#d8b878');
        box(14.89,.77,-6.731,.247,.253,.414,Surfaces.kraft,'#c7bb9e');
        solid(14.18,-6.691,2.21,.749,.95);
        surfaceShadow(14.18,-6.703,3.14,1.257,.63);
        for (let i = 0; i < 3; i++) {
            posterFrame(6.4 + i * 1.46, 2.1, -20.81, .94, 1.46, Prints.get('north',i));
            ceilingLamp(17, -17.6 - i * 4.8, 3.1);
        }
        // Track centre x=22.5 lies beyond the footprint of every room.
        // Continuous walls flank the track, leaving both tunnel mouths open.
        local(platform.east, mid, -PI / 2, () => {
            box(0, .15, 0, span, .30, .33, A.metal, '#86979a');
            box(0, 3.92, 0, span, .88, .35, A.metal, '#78868f');
            for (let x = -half; x <= half; x+=2) {
                box(x, 1.8, 0, .105, 3.54, .2, A.metal, '#82939f');
                if (x === half) continue;
                plane(x + 1, 1.89, .016, 2, 3.18, glass, 0, false, true);
                box(x + 1, 3.47, .115, 1.88, .052, .06, null, '#b4edd6', 0, true);
                box(x + 1, 1.25, .08, .029, 2.43, .065, A.metal, '#8a9eac');
            }
            for (const direction of [-1, 1]) {
                box((40+half*.5) * direction, 1.9, 0, 80-half, 5.2, .25, null, '#0a101b', 0, true);
                for (let i = 0; i < 9; i++) {
                    const offset = direction * (half+.5 + 3.4 * i);
                    box(offset, 1.86, -5.5, .25, 5, .5, A.concrete, '#555865');
                    box(offset, 3.98, -3, .28, .41, 6, A.metal, '#575d69');
                    box(offset, .84, -5.12, .11, .13, .09, null, i % 3 ? '#c49465' : '#dc5d59', 0, true);
                }
            }
            box(0, -.74, -3, 160, .22, 6, null, '#151c26', 0, true);
            box(0, 2, -6, 160, 5.5, .3, null, '#161b28', 0, true);
            box(0, H, -3, 160, .2, 6, null, '#111926', 0, true);
            box(0, 1.85, -5.8, span, 4.85, .1, A.tiles, '#99b1c0');
            for (const track of [-3.73, -2.27])
                box(0, -.38, track, 160, .19, .14, A.metal, '#b7c6cc');
            for (let i = -24; i <= 24; i++)
                box(i, -.55, -3, .25, .13, 2.54, A.metal, '#646a71');
            for (let i = -10.5; i <= 10.5; i += 3)
                box(i, 3.7, -5.27, 2.18, .065, .12, null, '#bdd3e5', 0, true);
            box(0, 1.31, -5.65, span, .17, .06, A.metal, '#84b5ae');
            for(const x of [-8,.6,8])plane(x, 2.26, -5.62, 3.25, .66, platformSign);
            for (let i = 0; i < 3; i++)
                posterFrame(-5.5 + 1.15 * i, 2.96, -5.57, .78, 1.13, Prints.get('platform',i));
        });
        const board=A.textured(320,40,()=>{});
        const led=board.image.getContext('2d');
        for(const z of [-9.3,-18.5,-26])plane(19.3,3.89,z,4.52,.566,board,-PI/2);
        const train = new T.Group();
        const beams=[];
        let previous=-1;
        train.indicators=(t,z)=>{
            for (const [lamp,offset] of beams) {
                const d=Math.abs(z+offset-mid);
                lamp.material.opacity=.6*(1-T.MathUtils.smoothstep(d,half+2,half+14));
            }
            const second=Math.floor(t);
            if(second===previous)return;
            previous=second;
            const arriving=second<8,stopped=second>=8 && second<14;
            const seconds=(arriving?8:stopped?14:40)-second;
            const message=arriving?'列车进站':stopped?'千禧街口':second<22?'列车驶离':'下班列车';
            A.rect(led,0,0,320,40,'#101c22');
            A.text(led,'02',12,29,24,'#95ffd1',true,'Consolas');
            A.text(led,message,61,28,21,stopped?'#ffab93':'#ffcf8e');
            A.text(led,stopped?'DEP':'ETA',189,27,16,'#a8c6ba',true,'Consolas');
            A.text(led,'00:'+String(seconds).padStart(2,'0'),235,28,22,'#ffdf98',true,'Consolas');
            for(let y=2;y<40;y+=3) A.rect(led,0,y,320,1,'#05101844');
            board.needsUpdate=true;
        };
        train.rotation.y = -PI / 2;
        train.position.set(21.33, 0, -52);
        scene.add(train);
        // Only the stretch opposite the station is lit. Each carriage passes
        // progressively through this fixed pool of light, including its ends.
        function carriageMaterial(options) {
            const material=new T.MeshBasicMaterial(options);
            material.onBeforeCompile=shader=>{
                shader.vertexShader='varying float trackZ;\n'+shader.vertexShader.replace(
                    '#include <worldpos_vertex>',
                    '#include <worldpos_vertex>\ntrackZ = (modelMatrix * vec4(transformed, 1.0)).z;');
                shader.fragmentShader='varying float trackZ;\n'+shader.fragmentShader.replace(
                    '#include <color_fragment>',
                '#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.012, smoothstep(12., 24., abs(trackZ + 18.)));');
            };
            return material;
        }
        const shell = carriageMaterial({color: '#596876'});
        const doorArt = car=>A.textured(512, 160, (g, w, h) => {
            for (let y = 0; y < h; y++) {
                const shade = 108 + Math.round(40 * Math.sin(y / 62)) - Math.max(0, y - 123);
                A.rect(g, 0, y, w, 1, 'rgb(' + [shade, shade + 9, shade + 15] + ')');
            }
            A.rect(g, 0, 7, w, 3, '#637584');
            A.rect(g, 0, 96, w, 12, '#4d817d');
            A.rect(g, 0, 110, w, 3, '#9ec7ac');
            for (let i = 0; i < 2; i++) {
                const x = 256 * i;
                A.rect(g, x + 6, 16, 88, 137, '#354753');
                for (let k = 0; k < 2; k++) {
                    const d = x + 8 + k * 43;
                    A.rect(g, d, 18, 41, 132, '#889da6');
                    A.rect(g, d + 4, 27, 33, 62, '#263e4a');
                    A.rect(g, d + 7, 30, 27, 56, '#a6b7aa');
                    A.rect(g, d + 7, 32, 27, 4, '#ece7c6');
                    A.rect(g, d + 7, 49, 27, 28, '#455965');
                    A.rect(g, d + 19, 36, 2, 49, '#d2cdb2');
                }
                A.rect(g, x + 108, 25, 137, 62, '#26323c');
                A.rect(g, x + 112, 29, 129, 54, '#b4bfb0');
                A.rect(g, x + 112, 31, 129, 5, '#fff4ce');
                A.rect(g, x + 112, 47, 129, 29, '#556876');
                const seat=['#9b6f78','#5f8290','#a07c85','#5b8c88'][car];
                A.rect(g, x + 112, 73, 129, 10, seat);
                for(let p=0;p<3;p++){
                    const d=x+119+39*p;
                    A.rect(g,d,71,32,3,'#c6b5a3');
                    A.rect(g,d,75,1,8,'#5b545d');
                }
                const ad=x+121+((car+i)%3)*39;
                const placard=['#456887','#975365','#439693','#ae7a4b'][(car+i)%4];
                A.rect(g,ad,48,22,22,'#e4daba');
                A.rect(g,ad+2,50,18,13,placard);
                A.text(g,['FM','星','CD','夜'][(car+i)%4],ad+5,60,10,'#e9edd0');
                A.rect(g,ad+3,65,14,2,'#7d7873');
                A.path(g,[[x+116,80],[x+172,30],[x+195,30],[x+140,80]],'#ddffff1a',true);
                for (let j = 0; j < 4; j++) {
                    A.rect(g, x + 118 + j * 33, 37, 2, 45, '#e4d9ba');
                    A.rect(g, x + 132 + j * 33, 36, 1, 9, '#655d54');
                    A.rect(g, x + 129 + j * 33, 44, 7, 5, '#e5d4aa');
                }
                A.rect(g, x + 173, 26, 5, 61, '#364951');
                A.text(g, 'AH–070' + (car + 1), x + 109, 131, 10, '#405261', true, 'Consolas');
                A.rect(g,x+107,9,18,13,'#325461');
                A.text(g,'0'+(car+1),x+110,19,10,'#f6f8de',true,'Consolas');
                for(let j=0;j<7;j++)A.rect(g,x+204,127+j*3,33,1,'#495a66');
                for(let j=0;j<9;j++)A.rect(g,x+3+j*31,156,2,2,'#b3c0b9');
                A.rect(g, x + 16, 5, 70, 10, '#233339');
                A.text(g, '千 禧 街 口', x + 20, 13, 8, '#ffd194', true, 'Consolas');
            }
            A.grain(g, w, h, 1800, .2);
        });
        const bodyGeo = new T.BoxGeometry(10.55, 3.12, 2.34);
        const sideGeo = new T.PlaneGeometry(10.55, 3.12);
        const gangway=new T.BoxGeometry(.32,2.63,1.98);
        const dark=carriageMaterial({color:'#242e3a'});
        const gasket=new T.BoxGeometry(.052,2.96,.06);
        const sill=new T.BoxGeometry(1.84,.061,.102);
        for (let car = 0; car < 4; car++) {
            const body = new T.Mesh(bodyGeo, shell);
            body.position.set(-car * 10.86, 1.54, -1.17);
            const side = new T.Mesh(sideGeo, carriageMaterial({map:doorArt(car)}));
            side.position.z = 1.173;
            body.add(side);
            if(car>0){
                const connector=new T.Mesh(gangway,dark);
                connector.position.x=5.43;
                body.add(connector);
            }
            for(const x of [-4.245,1.03]){
                const join=new T.Mesh(gasket,dark);
                join.position.set(x,-.147,1.179);
                join.scale.y=.89;
                body.add(join);
                const step=new T.Mesh(sill,shell);
                step.position.set(x,-1.464,1.193);
                body.add(step);
            }
            const bogie = new T.Mesh(new T.BoxGeometry(9.8, .26, 1.95), shell);
            bogie.position.y = -1.69;
            body.add(bogie);
            if (car === 0 || car === 3) {
                const front = car === 0;
                const cabArt = A.textured(96, 128, (g, w, h) => {
                    A.rect(g, 0, 0, w, h, '#8c999b');
                    A.rect(g, 4, 7, 88, 71, '#24303d');
                    A.rect(g, 10, 26, 76, 40, '#455964');
                    A.rect(g, 45, 26, 4, 40, '#26333e');
                    A.text(g, '02   夜 行', 19, 21, 11, '#f8d497');
                    A.rect(g, 0, 80, w, 14, '#407a77');
                    for (const x of [10, 69])
                        A.rect(g, x, 99, 17, 10, front ? '#fff4cf' : '#f6656e');
                });
                const cab = new T.Mesh(new T.PlaneGeometry(2.34, 3.12), carriageMaterial({map:cabArt}));
                cab.position.x = front ? 5.28 : -5.28;
                cab.rotation.y = front ? PI / 2 : -PI / 2;
                body.add(cab);
                for (const z of [-.72, .72]){
                    const lamp=glow(cab.position.x * 1.002, -.97, z, 1.42, 1.08, front ? '#fff1bb' : '#ff5065', .6, body);
                    beams.push([lamp,body.position.x+cab.position.x]);
                }
            }
            train.add(body);
        }
        return train;
    }
    function workshopDetails() {
        // A green payphone with a coiled lead beside the night shift's workbench.
        local(-15.69, -7.97, PI / 2, () => {
            box(0, 1.63, 0, .84, 1.46, .25, A.metal, '#437c70');
            box(0, 2.41, .07, .96, .17, .54, A.metal, '#638e84');
            box(0, 2.298, .18, .76, .038, .26, null, '#ceffda', 0, true);
            box(0, .91, .12, .94, .09, .54, A.metal, '#628478');
            box(.12, 1.79, .14, .43, .82, .05, A.metal, '#a9bcb0');
            box(.12, 2.04, .174, .34, .135, .03, null, '#436d61');
            box(.12, 2.05, .191, .27, .022, .012, null, '#c7f49b', 0, true);
            for (let i = 0; i < 12; i++)
                box(.005 + i % 3 * .116, 1.87 - Math.floor(i / 3) * .117, .196, .084, .075, .042, A.metal, '#38474d');
            box(-.226, 1.74, .23, .082, .58, .125, null, '#162c33');
            for (const y of [1.43, 2.035])
                cylinder(-.226, y, .23, .104, .104, .19, '#24363e', 'z');
            for (let i = 0; i < 18; i++) {
                const a = i * PI / 17;
                box(-.24 + i * .02, 1.369 - .31 * Math.sin(a), .24, .028, .064, .026, null, '#1d2e35');
            }
            const panel = A.textured(128, 42, (g, w, h) => {
                A.rect(g, 0, 0, w, h, '#3c756d');
                A.text(g, '公 用 电 话', 10, 22, 17, '#ddf9e4');
                A.text(g, 'PUBLIC PHONE   /  02', 10, 34, 8, '#b5eacf', true, 'Consolas');
            });
            plane(0, 2.68, .075, .96, .315, panel);
        });
        solid(-15.67, -7.97, .62, .94);
        glow(-15.28, 2.18, -7.97, 1.3, 1.7, '#91fdbf', .35);
        for (const depth of [-11.62, -6.8]) {
            cylinder(-10.2, 3.83, depth, .098, .098, 10.75, '#869993', 'x');
            for (const x of [-15, -12, -9, -6])
                cylinder(x, 3.83, depth, .13, .13, .12, '#566266', 'x');
        }
        for (const z of [-6.3, -6.62]) {
            cylinder(-15.7, 2.12, z, .094, .094, 4.24, '#8d9a91');
            for (const y of [.3, 1.7, 3.53])
                cylinder(-15.7, y, z, .125, .125, .096, '#46555e');
        }
        surfaceShadow(-13.7, -9.6, 3.4, 1.95, .47);
        const file = A.textured(80, 105, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#cac3a4');
            A.text(g, '夜班记录', 7, 18, 13, '#3a4b4a');
            for (let j = 0; j < 9; j++)
                A.rect(g, 7, 26 + j * 8, 39 + (j * 17 % 24), 2, '#737872');
            A.text(g, '23 : 59', 29, 97, 9, '#9b5a57', true, 'Consolas');
        });
        posterFrame(-15.84, 1.88, -11.14, .49, .64, file, PI / 2);
        box(-14.4, 1.02, -9.54, .32, .074, .45, null, '#d7ceab', .3);
        box(-14.52, 1.09, -9.9, .17, .22, .16, A.metal, '#4d786c');
        for (let i = 0; i < 4; i++)
            cylinder(-14.57 + i * .028, 1.27 + (i % 2) * .05, -9.9, .01, .01, .32, '#d6bd85');
        for (const x of [-10.5, -13.2]) {
            box(x, 1.22, -5.4, 2.21, 2.44, .63, A.metal, '#637681');
            for (let j = 0; j < 4; j++) {
                const y = .36 + j * .57;
                box(x, y, -5.72, 2.05, .48, .055, A.metal, '#94a0a0');
                box(x, y + .03, -5.774, .45, .053, .075, A.metal, '#43525b');
                box(x - .71, y, -5.756, .32, .14, .017, null, '#dad2a7');
            }
            solid(x, -5.4, 2.21, .76);
        }
    }
    const levels = new Map();
    let entries,overrides,needed,grouping=false,seatList,owner;
    function seat(x,y,z,yaw,kind){
        seatList.push({x,y,z,yaw,kind,owner});
    }
    function part(id,name,x,z,build){
        // Seats follow the outer editable group even when its meshes are batched.
        if(owner)return buildPart(id,name,x,z,build);
        owner={id,x,z};
        try{return buildPart(id,name,x,z,build)}
        finally{owner=null}
    }
    function buildPart(id,name,x,z,build){
        // Retain normal batching for untouched objects in the playable edition.
        if(grouping||(!Layout.editor&&!needed.has(id)))return build();
        if(entries.has(id))throw Error('Duplicate scene object: '+id);
        const old=groups,first=scene.children.length,start=solids.length;
        groups=new Map();grouping=true;
        let result;
        try{result=build();finishGeometry()}finally{groups=old;grouping=false}
        const content=new T.Group();
        for(const child of scene.children.slice(first))content.add(child);
        const entry=Layout.wrap(Layout.base(id,name,x,z),content,solids.splice(start));
        entries.set(id,entry);
        const spec=overrides[id]||entry.home;
        Layout.set(entry.node,spec);
        scene.add(entry.node);
        solids.push(...Layout.collision(entry,spec));
        return result;
    }
    const kit = {T, A, PI, part,box, plane, cylinder, add, local, light, illumination, solid, flight, panel, glow, surfaceShadow,
        bench, seat, ceilingLamp, posterFrame, get scene() { return scene; }};
    function finishGeometry() {
        for (const b of groups.values()) {
            const geo = new T.BufferGeometry();
            geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
            geo.setAttribute('color', new T.Float32BufferAttribute(b.col, 3));
            geo.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
            const mat = new T.MeshBasicMaterial({ map: b.tex || null, vertexColors: true,
                transparent: b.transparent, depthWrite: !b.transparent, alphaTest: b.transparent ? .04 : 0 });
            if(b.normals.length){
                geo.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));
                Furnishings.polish(mat,b.tex.userData.finish);
            }
            scene.add(new T.Mesh(geo, mat));
        }
        groups.clear();
    }
    function activate(root, name) {
        for (const level of levels.values()) level.group.visible = false;
        if (!levels.has(name)) {
            building = name;
            A.beginLevel();
            lampData.length = 0;
            scene = new T.Group();
            root.add(scene);
            solids = [];
            entries=new Map();
            seatList=[];
            overrides=Layout.editor?{}:Layout.config.levels[name]||{};
            needed=new Set(Object.keys(overrides).concat(Object.values(overrides).map(v=>v.source)));
            const level = name === 'station' ? makeStation() : District.build(name, kit);
            // Layer 1 contains only UI indicators. The objects themselves stay in the scene.
            for(const marker of level.pins || level.markers || [])marker.layers.set(1);
            finishGeometry();
            level.group = scene;
            level.solids = solids;
            level.rooms = name === 'station' ? rooms : District.floors[name].rooms;
            Layout.finish(level,entries,name);
            if(!Layout.editor)level.seats=Seating.collect(seatList,overrides);
            level.flights=solids.filter(b=>b.rise!==undefined);
            levels.set(name, level);
        }
        const current = levels.get(name);
        current.group.visible = true;
        activeRooms = current.rooms;
        solids = current.solids;
        root.background = new T.Color('#354753');
        root.fog = name === 'station' ? new T.FogExp2('#415462', .03) : new T.FogExp2('#384b54', name === 'street' ? .029 : name === 'river' ? .024 : .022);
        if(Layout.editor&&name==='street')root.fog=null;
        if(name==='ocean'){
            root.background=new T.Color('#052d67');
            root.fog=Layout.editor?null:new T.FogExp2('#073478',.035);
        }
        if(name==='aero'){
            root.background=new T.Color('#09274f');
            root.fog=Layout.editor?null:new T.FogExp2('#246caa',.0136);
        }
        if(name==='harbor'){
            root.background=new T.Color('#142853');
            root.fog=Layout.editor?null:new T.FogExp2('#445480',.0105);
        }
        return current;
    }
    function make(root) {
        if(Layout.editor)root.add(new T.HemisphereLight('#ece7d9','#8e99ac',1.28));
        context = new T.Matrix4();
        shadowTex = A.textured(32, 32, g => {
            const v = g.createRadialGradient(16, 16, 1, 16, 16, 16);
            v.addColorStop(0, '#ffffffff');
            v.addColorStop(.58, '#ffffffa8');
            v.addColorStop(1, '#ffffff00');
            g.fillStyle = v;
            g.fillRect(0, 0, 32, 32);
        });
        scene = root;
        const shadow = surfaceShadow(0, 0, 1.45, 1.17, .62);
        return { shadow, activate: name => activate(root, name) };
    }
    function makeStation() {
        for (const z of [9, 2, -6, -14, -23, -29]) {
            light(-1.8, 3.9, z, 3.0, '#c2deef', 1.47);
            light(-2, .4, z, 2.0, '#adc7db', .39);
        }
        // Bake light in front of the relocated machines, before batching the hall floor.
        const machines=Layout.config.levels.station||{};
        const vendA=machines['vendor2.04-2.43']||{x:2.04,z:2.43,angle:0};
        const vendB=machines['vendor3.55-2.62']||{x:3.55,z:2.62,angle:0};
        for(const v of [vendA,vendB]){
            if(v.deleted)continue;
            const yaw=v.angle*PI/180-.12;
            light(v.x+Math.sin(yaw)*.8,1.6,v.z+Math.cos(yaw)*.8,
                v===vendA?2.8:1.95,v===vendA?'#e79d67':'#e0aa7a',v===vendA?3.12:1.95);
        }
        light(-3.2, 2.5, -8, 3.0, '#83e6bb', 2.8);
        light(.4, 2.6, -19, 4.1, '#a1c2e9', 1.7);
        light(8.25,3.92,-9,4.37,'#bedbe4',1.64);
        light(14.12,2.45,-6.83,2.92,'#ffbe7b',1.88);
        light(-15.12, 2.12, -7.97, 1.58, '#87fbb7', 2.5);
        light(-12, 2.7, -9, 4.6, '#9fd7cb', 1.5);
        light(0, 2, -29, 3.7, '#a4eab6', 1.8);
        for (const x of [5.5, 10, 14])
            light(x, 3.38, -18.5, 3.12, '#91d9d7', 1.38);
        for (const z of [-8.14,-12.8,-17.6, -22.4, -27.2]) {
            light(17.3, 3.48, z, 3.65, '#a7e9d8', 1.74);
            light(24.1, 2.95, z, 2.9, '#b1d7ed', 1.3);
        }
        light(-3.6, 1.3, 4.5, 1.64, '#e7a2c3', .65);
        const finishes=[A.floor,Surfaces.steel,A.floor,Surfaces.slip,A.floor,Surfaces.paving];
        for (const [room,[x0, x1, z0, z1]] of rooms.entries()) {
            box((x0 + x1) / 2, -.11, (z0 + z1) / 2, x1 - x0, .22, z1 - z0, finishes[room]);
            box((x0 + x1) / 2, H + .1, (z0 + z1) / 2, x1 - x0, .2, z1 - z0, A.ceiling, '#c0c8ce');
        }
        wall(-4.5, -18.5, 11, PI / 2);
        wall(-4.5, 4.5, 19, PI / 2);
        // Continuous tile, skirting and conduit up to the platform's south passage.
        wall(4.5, 3.4, 21.2, -PI / 2);
        const train = makePlatform();
        wall(0, 14, 9, PI);
        wall(-10.25, -13, 11.5, 0);
        wall(-10.25, -5, 11.5, PI);
        wall(-16, -9, 8, PI / 2);
        wall(0, -32, 13, 0);
        wall(-6.5, -28, 8, PI / 2);
        wall(6.5, -28, 8, -PI / 2);
        wall(-5.5, -24, 2, PI);
        wall(5.5, -24, 2, PI);
        box(-.74, .009, -7.5, .35, .018, 42, A.tactile, '#d4c79e');
        box(.845, .013, -9.04, 32.79, .02, .32, A.tactile, '#d4c79e');
        for (const z of [10, 3, -4, -12, -20, -28]) {
            ceilingLamp(-2.28, z, 2.15);
            ceilingLamp(2.35, z - .5, 1.8, 0, z === 3 ? '#ffd7e7' : '#c2cfdd');
        }
        for (const x of [-13, -8, 8, 13])
            ceilingLamp(x, -9, 1.9, PI / 2);
        for (const z of [6.5, -2, -9.8, -18, -25]) {
            box(0, 4.12, z, 9, .46, .58, A.concrete, '#c8d0d6');
            box(0, 3.89, z, 9, .055, .62, A.metal, '#79848b');
        }
        pipeRun(-3.83, -5, 37);
        pipeRun(3.61, -5, 37);
        // A suspended cable tray follows the line of the concourse.
        for (const x of [.74, 1.18])
            box(x, 4.02, -5, .055, .13, 37, A.metal, '#66717c');
        for (let z = -23; z < 14; z += .74)
            box(.96, 3.985, z, .46, .038, .052, A.metal, '#75818a');
        for (let i = 0; i < 3; i++)
            cylinder(.84 + i * .114, 4.055, -5, .045, .045, 37, i === 1 ? '#615857' : '#48505b', 'z', A.metal, 6);
        for (let z = -22; z < 14; z += 3.7) {
            box(.96, 4.0, z, .54, .07, .09, A.metal, '#6d7b81');
            for (const x of [.74, 1.18])
                box(x, 4.19, z, .028, .38, .028, A.metal, '#646d78');
        }
        const num = A.slabNumber('07');
        for (const [x, z] of [[-3.48, 3.0], [3.82, 4.1], [-3.48, -4.5], [3.69, -4.5], [-3.56, -14.8], [3.59, -14.8], [-3.6, -23.2], [3.6, -23.2]]) {
            column(x, z, num, x < 0);
            surfaceShadow(x, z, 1.75, 2.0, .45);
        }
        const sign = A.board('07', '中继大厅', 'RELAY CONCOURSE', '↑', '#c9d2b1');
        suspended(-.96, 3.54, 3.62, sign, 3.36);
        suspended(0, -14, 2.8, A.board('B1', '广播控制室', 'BROADCAST CONTROL', '↑', '#adc7b8'), 3.35);
        suspended(-6.7, -8, 2.4, A.board('W', '检修通道', 'SERVICE ACCESS', '↑'), 3.33, PI / 2);
        suspended(6.93,-9,2.49,A.board('02','站台南口','SOUTH ACCESS','↑','#a8d2ba'),3.28,-PI/2);
        posterFrame(-4.36, 2.15, 5.95, 1.86, .87, A.route, PI / 2);
        posterFrame(-4.35, 2.15, .72, .78, 1.15, Prints.get('hall',1), PI / 2);
        posterFrame(-4.35, 2.15, -.24, .76, 1.15, Prints.get('hall',0), PI / 2);
        bench(-3.85, 4.67, PI / 2);
        surfaceShadow(-3.75, 4.67, 1.28, 3.3, .52);
        const umbrella = new T.Group();
        const trim = new T.MeshBasicMaterial({ color: '#493c51' });
        const fabric = new T.MeshLambertMaterial({ color: '#ab6081', flatShading: true });
        const folded = new T.Mesh(new T.CylinderGeometry(.09, .015, .76, 8), fabric);
        const rod = new T.Mesh(new T.CylinderGeometry(.013, .013, 1.02, 6), trim);
        const loop = new T.Mesh(new T.TorusGeometry(.069, .014, 5, 9, PI), trim);
        loop.position.set(-.069, .51, 0);
        umbrella.add(folded, rod, loop);
        umbrella.position.set(-3.56, .106, 4.84);
        umbrella.rotation.set(PI / 2, -.19, 0);
        scene.add(umbrella);
        bench(-3.9, -18.2, PI / 2);
        const vendors={signal:vendor(2.04,2.43,false),aqua:vendor(3.55,2.62,true)};
        const cafe = A.textured(256, 48, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#5b354d');
            A.rect(g, 3, 3, w - 6, h - 6, '#d397b1');
            A.text(g, '24H', 9, 34, 28, '#502e4b', true, 'Consolas');
            A.rect(g, 67, 9, 2, 30, '#775069');
            A.text(g, '自 助 贩 售', 84, 26, 18, '#553247');
            A.text(g, 'NIGHT SERVICE  /  B1', 85, 39, 8, '#69435e', true, 'Consolas');
        });
        if(!vendA.deleted&&!vendB.deleted&&Math.hypot(vendB.x-vendA.x,vendB.z-vendA.z)<4)
            suspended((vendA.x+vendB.x)/2,(vendA.z+vendB.z)/2,2.30,cafe,3.03,
                -Math.atan2(vendB.z-vendA.z,vendB.x-vendA.x));
        const clockFace = A.textured(96, 96, (g) => {
            g.fillStyle = '#38454d';
            g.beginPath();
            g.arc(48, 48, 47, 0, PI * 2);
            g.fill();
            g.fillStyle = '#c1c5b9';
            g.beginPath();
            g.arc(48, 48, 42, 0, PI * 2);
            g.fill();
            g.translate(48, 48);
            for (let i = 0; i < 60; i++) {
                g.save();
                g.rotate(i * PI / 30);
                A.rect(g, -1, -38, i % 5 ? 1 : 3, i % 5 ? 3 : 7, '#45515b');
                g.restore();
            }
            A.path(g, [[0, 0], [-18, -14]], '#374450', false, 4);
            A.path(g, [[0, 0], [8, -30]], '#374450', false, 3);
            A.path(g, [[-4, -5], [20, 27]], '#9e616b', false, 1);
            A.rect(g, -2, -2, 4, 4, '#464947');
        });
        box(-3.6, 3.08, -3.97, .73, .73, .12, A.metal, '#4e5863');
        plane(-3.6, 3.08, -3.902, .70, .70, clockFace, 0, false, true);
        const warning = A.textured(72, 100, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#b69b52');
            A.rect(g, 5, 5, w - 10, h - 10, '#d2b35f');
            A.rect(g, 20, 5, 32, 6, '#4e4f46');
            A.path(g, [[36, 19], [55, 53], [17, 53], [36, 19]], '#4f4e42', false, 3);
            A.text(g, '!', 31, 48, 23, '#494941');
            A.text(g, '当心地滑', 9, 72, 13, '#494941');
            A.text(g, 'CAUTION', 11, 86, 11, '#4e4c41', true, 'Consolas');
        });
        local(.99, 2.96, -.27, () => {
            const g = new T.BoxGeometry(.38, .62, .037);
            g.rotateX(-.19);
            add(g, 0, .32, 0, 0, A.metal, '#c5ac66');
            const back = new T.BoxGeometry(.38, .62, .035);
            back.rotateX(.19);
            add(back, 0, .32, -.13, 0, A.metal, '#aa914e');
            const p = new T.PlaneGeometry(.36, .57);
            p.rotateX(-.19);
            add(p, 0, .32, .023, 0, warning, '#eeeeee', false, false, true);
        });
        solid(.99, 2.96, .39, .21, .65);
        for (const z of [4, -3, -18]) {
            local(-4.30, z, PI / 2, () => {
                cylinder(0, .97, 0, .039, .039, 2.3, '#a8b2b5', 'x');
                for (const xx of [-.9, .9])
                    box(xx, .92, -.04, .045, .15, .14, A.metal, '#6f7c82');
            });
        }
        // Lightboxes at the cross passage keep the branch visible from the concourse.
        const crossSign = A.board('←', '西侧检修间', 'MAINTENANCE  /  W-02', '↙', '#a4d5b4');
        suspended(-2.55, -8.1, 2.26, crossSign, 3.28);
        lightboxBank();
        function lightboxBank() {
            for (const z of [-6.0,-11.8]) {
                // Recess the tubes into full-height, floor-bolted jambs at the branch.
                box(-4.48,H/2,z,.29,H,.34,Surfaces.patina,'#718888');
                box(-4.48,.155,z,.42,.31,.48,Surfaces.steel,'#808985');
                box(-4.48,H-.152,z,.44,.304,.48,Surfaces.steel,'#73807e');
                box(-4.32,2,z,.084,2.73,.217,A.metal,'#263e46');
                box(-4.258,2,z,.051,2.54,.111,null,'#b6efcc',0,true);
                for(const y of [.72,3.28])box(-4.266,y,z,.105,.077,.218,Surfaces.satin,'#a0b4af');
                glow(-4.18,2,z,1.19,3.12,'#99e5bf',.23);
                solid(-4.48,z,.48,.48);
            }
            box(-4.48,H-.2,-8.9,.31,.24,5.76,Surfaces.steel,'#839697');
        }
        local(4.357, 2.46, -PI / 2, () => {
            box(0, 1.82, 0, .29, 2.44, .11, A.metal, '#854966');
            box(0, 1.82, .08, .13, 2.23, .05, null, '#ffa8d8', 0, true);
        });
        glow(4.08, 1.85, 2.46, 1.9, 3.15, '#ff76b7', .32);
        shutterDoor(-4.28, -16.1, 2.19, PI / 2, num);
        shutterDoor(0, 13.78, 3.6, PI, num);
        const notice = A.textured(64, 76, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#d1c7a9');
            A.rect(g, 4, 4, 56, 17, '#9e7156');
            A.text(g, 'NOTICE', 7, 17, 12, '#f3eace');
            for (let j = 0; j < 8; j++)
                A.rect(g, 7, 28 + j * 5, 22 + A.rand() * 29, 2, '#7e8076');
        });
        posterFrame(-4.34, 1.6, 7.06, .38, .44, notice, PI / 2);
        posterFrame(4.33, 1.77, 5.35, .37, .44, notice, -PI / 2);
        // The west workshop has open shelves, tool cases and a tape on its worktop.
        box(-13.75, .92, -9.61, 2.25, .12, 1.03, Surfaces.satin, '#9ca5a3');
        for (const dx of [-.92, .92])
            for (const dz of [-.36, .36])
                box(-13.75 + dx, .47, -9.61 + dz, .08, .94, .08, A.metal, '#58626b');
        solid(-13.75, -9.61, 2.25, 1.03, 1.18);
        for (let i = 0; i < 3; i++) {
            let x = -14.1 + i * 1.62;
            box(x, .83, -12.35, 1.22, 1.65, .64, Surfaces.satin, '#728782');
            for (let j = 0; j < 6; j++)
                box(x, 1.13 + j * .06, -12.017, .88, .019, .02, null, '#4a5959');
            box(x + .39, .77, -12.0, .07, .23, .04, A.metal, '#ced0ba');
            solid(x, -12.35, 1.22, .64);
        }
        posterFrame(-15.85, 2.26, -9.55, 1.95, .94, A.route, PI / 2);
        const toolsBoard = A.textured(200, 92, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#797e79');
            for (let y = 3; y < h; y += 5)
                for (let x = 3; x < w; x += 5)
                    A.rect(g, x, y, 1, 1, '#444e4f');
            A.rect(g, 4, 3, 191, 15, '#4e625c');
            A.text(g, 'MAINTENANCE  /  NIGHT SHIFT', 8, 14, 9, '#d2d9cb', true, 'Consolas');
            for (let i = 0; i < 8; i++) {
                let x = 13 + i * 24, l = 19 + (i * 7) % 22;
                A.rect(g, x, 36, 4, l, '#454e51');
                A.rect(g, x + 1, 37, 2, l - 2, '#abb1aa');
                A.rect(g, x - 3, 31, 10, 9, '#555c5b');
                A.rect(g, x - 1, 29, 6, 5, '#8a9088');
                A.rect(g, x - 2, 36 + l, 8, 5, i % 3 ? '#707e77' : '#9e7864');
            }
            A.grain(g, w, h, 450, .23);
        });
        posterFrame(-13.45, 2.36, -12.79, 2.1, .97, toolsBoard);
        box(-13.07, 1.08, -9.78, .41, .18, .28, A.metal, '#576562');
        box(-13.07, 1.19, -9.78, .19, .045, .04, A.metal, '#abb3a5');
        for (let i = 0; i < 2; i++) {
            const xx = -8.0 + i * .97;
            box(xx, .42, -12.26, .92, .83, .73, Surfaces.kraft, '#eddfc8');
            box(xx, .42, -11.885, .09, .80, .02, A.metal, '#8b8779');
            box(xx, .65, -11.871, .24, .15, .015, null, '#c7c3a6');
            solid(xx, -12.26, .92, .73, .85);
        }
        // North transmitter bank.
        function desk(x, z, w) {
            box(x, .55, z, w, 1.1, .84, A.metal, '#74818a');
            box(x, 1.12, z, w + .1, .10, .94, Surfaces.planks, '#cab8ad');
            solid(x, z, w + .1, .94);
        }
        function crt(x, y, z) {
            box(x, y, z, .96, .72, .60, Surfaces.ivory, '#d6d6cd');
            for(let j=0;j<7;j++) box(x-.235+j*.08,y+.36,z-.1,.032,.014,.244,null,'#4f5565');
            box(x+.31,y-.31,z+.312,.048,.027,.042,null,'#b4f7c0',0,true);
            box(x, y, z + .31, .78, .54, .045, null, '#36434a');
            plane(x, y, z + .339, .68, .44, A.terminal);
            box(x, y - .39, z, .65, .08, .49, A.metal, '#586166');
            glow(x, y, z + .35, .96, .63, '#9ae9a7', .14);
        }
        function mixingDesk(x, z) {
            box(x, 1.219, z, 1.12, .085, .48, A.metal, '#586571');
            for (let i = 0; i < 9; i++) {
                const xx = x - .45 + i * .11;
                box(xx, 1.269, z + .05, .014, .018, .205, null, '#303c43');
                box(xx, 1.289, z - .015 + (i * 3 % 7) * .021, .065, .032, .033, A.metal, '#c8cdc2');
                cylinder(xx, 1.282, z - .134, .025, .028, .039, i % 3 ? '#95a8aa' : '#c08a9e', 'y', null);
            }
        }
        workshopDetails();
        desk(0, -30.33, 3.8);
        crt(0, 1.59, -30.4);
        suspended(0, -30.7, 3.18, A.board('FM', '广播终端', 'TRANSMITTER  /  07', '■'), 3.33);
        mixingDesk(-1.17, -30.22);
        const vu = A.textured(256, 94, (g, w, h) => {
            A.rect(g, 0, 0, w, h, '#293b42');
            A.rect(g, 4, 4, w - 8, 17, '#40555c');
            A.text(g, 'STEREO MONITOR  /  A+B', 10, 16, 11, '#d0d9cf', true, 'Consolas');
            for (let i = 0; i < 26; i++) {
                let v = 2 + Math.floor((.55 + Math.sin(i * .62) * .26 + Math.cos(i * 1.8) * .19) * 9);
                for (let j = 0; j < v; j++)
                    A.rect(g, 9 + i * 9, 79 - j * 5, 6, 3, j < 7 ? '#96bca6' : '#d4b6a3');
            }
            A.text(g, '40Hz         160         1K          5K         12K', 9, 90, 7, '#b6c7be', false, 'Consolas');
        });
        posterFrame(-2.12, 2.31, -31.79, 1.57, .60, vu);
        box(1.31, 1.32, -30.49, .57, .31, .42, A.metal, '#76828a');
        box(1.31, 1.33, -30.268, .43, .14, .035, null, '#344149');
        for (const dx of [-.15, .15])
            cylinder(1.31 + dx, 1.33, -30.236, .052, .052, .045, '#b7bfbc', 'z');
        const statusArt = (on) => A.textured(128, 40, (g, w, h) => {
            A.rect(g, 0, 0, w, h, on ? '#60866c' : '#655b50');
            A.rect(g, 3, 3, w - 6, h - 6, on ? '#334e40' : '#3b3938');
            A.rect(g, 9, 15, 8, 8, on ? '#c9ffbd' : '#d9b18b');
            A.text(g, on ? 'ON AIR' : 'STANDBY', 25, 28, 20, on ? '#c6f5b8' : '#d1b299', true, 'Consolas');
        });
        const standby = statusArt(false), onAir = statusArt(true), statusMesh = new T.Mesh(new T.PlaneGeometry(.98, .31), new T.MeshBasicMaterial({ map: standby }));
        statusMesh.position.set(0, 2.53, -31.775);
        scene.add(statusMesh);
        box(0, 2.53, -31.84, 1.08, .39, .11, A.metal, '#4c5961');
        for (const x of [-4.9, -3.8, 3.8, 4.9]) {
            box(x, 1.47, -30.96, .95, 2.93, .8, A.metal, '#666e79');
            for (let j = 0; j < 12; j++) {
                box(x, .28 + j * .21, -30.53, .77, .16, .06, A.shutter, '#7b838b');
                box(x - .26, .28 + j * .21, -30.488, .04, .04, .02, null, j % 4 ? '#c0ce9d' : '#dc8eaa', 0, true);
            }
            solid(x, -30.96, .95, .8);
        }
        // Floor drains, thresholds, access panels and a few abandoned paper slips.
        for (const z of [5, -1, -16, -23]) {
            box(-4.09, .014, z, .34, .025, .78, A.metal, '#616972');
            for (let j = 0; j < 8; j++)
                box(-4.09, .032, z - .28 + j * .08, .23, .009, .022, null, '#343d46');
        }
        for (let i = 0; i < 19; i++) {
            const x = (A.rand() - .5) * 7, z = 10 - A.rand() * 32;
            if (Math.abs(x + .74) < .45)
                continue;
            box(x, .022, z, .11 + A.rand() * .13, .008, .16 + A.rand() * .11, null, i % 3 ? '#aaa89c' : '#c1b6b4', A.rand() * 2);
        }
        for (const [cx, cz] of [[-4.24, 8.5], [4.22, -2], [-15.77, -7.3]]) {
            cylinder(cx, .46, cz, .254, .215, .88, '#7c8a90');
            cylinder(cx, .91, cz, .26, .26, .06, '#424b53');
            solid(cx, cz, .52, .52, .96);
        }
        const markerArt = A.textured(32, 32, (g) => {
            A.path(g, [[16, 3], [29, 16], [16, 29], [3, 16], [16, 3]], '#572d48', false, 6);
            A.path(g, [[16, 3], [29, 16], [16, 29], [3, 16], [16, 3]], '#ffc3e2', false, 3);
            A.rect(g, 13, 13, 6, 6, '#ffe3f2');
        });
        const markerMat = new T.SpriteMaterial({ map: markerArt, transparent: true, depthWrite: false });
        const tapes = items.map((it, i) => {
            const g = new T.Group(), body = new T.Mesh(new T.BoxGeometry(.38, .24, .07), new T.MeshBasicMaterial({ color: '#cf88a6' }));
            g.add(body);
            const label = A.textured(64, 40, (c) => {
                A.rect(c, 0, 0, 64, 40, '#432e40');
                A.rect(c, 3, 3, 58, 28, '#e6b1bd');
                A.rect(c, 7, 10, 50, 15, '#76566e');
                for (const x of [16, 48]) {
                    c.fillStyle = '#d6b7bb';
                    c.beginPath();
                    c.arc(x, 17, 6, 0, 7);
                    c.fill();
                    A.rect(c, x - 2, 15, 4, 4, '#413645');
                }
                A.text(c, 'SIDE 0' + (i + 1), 7, 37, 6, '#eac5c7', true, 'Consolas');
            });
            for (const s of [-1, 1]) {
                const m = new T.Mesh(new T.PlaneGeometry(.38, .24), new T.MeshBasicMaterial({ map: label }));
                m.position.z = s * .037;
                m.rotation.y = s === 1 ? 0 : PI;
                g.add(m);
            }
            glow(0, 0, 0, 1.08, .92, '#ff99ce', .48, g);
            const marker = new T.Sprite(markerMat);
            marker.layers.set(1);
            marker.position.y = .42;
            marker.scale.setScalar(.24);
            g.add(marker);
            g.position.set(it.x, it.y + .18, it.z);
            scene.add(g);
            return g;
        });
        return {
            train, tapes, vendors,
            setBroadcast(on) {
                umbrella.visible = !on;
                statusMesh.material.map = on ? onAir : standby;
                statusMesh.material.needsUpdate = true;
            }
        };
    }
    function inside(x, z) {
        for (const room of activeRooms) {
            if (x >= room[0] && x <= room[1] && z >= room[2] && z <= room[3])
                return true;
        }
        return false;
    }
    function overlaps(b,x,z,r){
        if(x<=b[0]-r||x>=b[1]+r||z<=b[2]-r||z>=b[3]+r)return false;
        if(!b.axes)return true;
        const {cx,cz,c,s,w,l}=b.axes,dx=x-cx,dz=z-cz;
        const u=Math.max(0,Math.abs(dx*c-dz*s)-w);
        const v=Math.max(0,Math.abs(dx*s+dz*c)-l);
        return u*u+v*v<=r*r;
    }
    function slope(b,x,z){
        if(!b.rise)return 0;
        const a=b.axes;
        const u=a?((x-a.cx)*a.s+(z-a.cz)*a.c)/(2*a.l):(z-b[2])/(b[3]-b[2])-.5;
        return T.MathUtils.clamp(u,-.5,.5)*b.rise;
    }
    function stairHeight(flights,x,z,feet){
        // Only snap to the adjacent tread, never to an overlapping flight above it.
        for(const b of flights){
            if(!overlaps(b,x,z,.0001))continue;
            const y=b[4]-.5*Math.abs(b.rise)+slope(b,x,z);
            if(Math.abs(feet-y)<.17)return y;
        }
        return feet;
    }
    function clearance(x,z,feet,radius=.23){
        let ground=0,ceiling=Infinity,surface,rise;
        for(const b of solids){
            const stair=b.rise!==undefined;
            if(!overlaps(b,x,z,stair?.0001:radius))continue;
            const shift=slope(b,x,z),half=Math.abs(b.rise||0)*.5;
            const top=b[4]-half+shift,bottom=(b[5]||0)+half+shift;
            if(top<=feet+.001){
                if(top>=ground){ground=top;surface=b.surface;rise=b.rise}
            }
            else if(bottom>feet)ceiling=Math.min(ceiling,bottom);
        }
        return {ground,ceiling,surface,rise};
    }
    function canWalk(x, z, r = .23, height = 0, head = height || 1.57) {
        // Shared room edges are portals, so test the continuous union at the rim.
        const margin = r + .14;
        if (!inside(x - margin, z - margin) || !inside(x + margin, z - margin) ||
            !inside(x - margin, z + margin) || !inside(x + margin, z + margin))
            return false;
        for (const b of solids) {
            if(height>b[4]||(b[5]||0)>=head)continue;
            if(b.rise===undefined){
                if(overlaps(b,x,z,r))return false;
            }else if(overlaps(b,x,z,.0001)){
                const shift=slope(b,x,z),half=Math.abs(b.rise)*.5;
                if(height<=b[4]-half+shift&&b[5]+half+shift<head)return false;
            }
        }
        return true;
    }
    // If an edited prop covers the saved entrance, use the nearest free landing.
    function freeSpawn(p,accept=canWalk,limit=64){
        if(accept(p.x,p.z))return p;
        for(let r=.35;r<=limit;r+=.35){
            const steps=Math.ceil(r*16);
            for(let i=0;i<steps;i++){
                const a=2*PI*i/steps,x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a);
                if(accept(x,z))return {...p,x,z};
            }
        }
        return p;
    }
    return { make, items, endpoint, platform, canWalk, clearance, stairHeight, freeSpawn };
})();
