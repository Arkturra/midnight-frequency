// The district shares the station's baked vertex lighting and pixel texture atlas.
const District = (() => {
    const T = THREE, A = Art, S=Surfaces, PI = Math.PI;
    const floors = {
        flat:Apartment.floor,
        harbor:Harbor.floor,
        aero:Aero.floor,
        ocean:Ocean.floor,
        river:River.floor,
        station: { id: 'B1', name: '深夜中继站', detail: '磁带广播 · 02 站台',
            spawn: { x: -1.73, z: 6.45, yaw: .09, pitch: -.095, angle: .62 } },
        street: { id: '1F', name: '千禧街口', detail: '南方百货 · 音像店 · 街心花园 · 公交站', stairs: [17.52, -2.65],
            spawn: { x: -2.4, z: 4.52, yaw: .17, pitch: -.085, angle: .49 },
            rooms: [Avenue.road,Avenue.store,Avenue.garden,[-16,-6,-12,-3],[-5,5,-12,-3],[6,16,-12,-3]] },
        roof: { id: '7F', name: '阁楼与天台', detail: '卧室 · 菜园 · 葡萄架 · 屋顶天线', stairs: [20.78,1.22],
            spawn: { x: 17.28, z: 1.06, yaw: -1.55, pitch: -.094, angle: -1.4 },
            rooms: [[-5,5,-5,4], [5,21,-10,9],[-5,5,-10,-5],[-5,5,4,9]] }
    };
    const shops = [
        {x: -11, title: '蓝港网吧', sub: 'BLUE PORT   /   INTERNET', tint: '#b4d5c7', base: '#2c5055',
            point: [-13.95,-6.2], label:'读取 03 号机的留言', digit:3, clue:'03 号机的聊天窗口停在最后一句。「拿我的机位号，去掉前面的零。」'},
        {x: 0, title: '星河音像', sub: 'GALAXY RECORDS   ·   CD / VCD', tint: '#e9c696', base: '#753e31',
            point: [2.8,-7.35], label:'翻看试听架上的唱片', digit:8, clue:'试听机里只有一张刻录盘。盘面用蓝色水笔写着「第 8 轨，给跨年夜」。'},
        {x: 11, title: '极光游艺', sub: 'AURORA   /   GAME CENTER', tint: '#c5c7a3', base: '#505a4f',
            point: [11,-10.25], label:'查看街机的最高分', digit:6, clue:'排行榜的第一名叫小鱼，得分 002006。投币槽旁贴着「只取最后一位」。'}
    ];
    function sign(title, sub, tint, base, width = 384) {
        return A.textured(width, 88, (g,w,h) => {
            A.rect(g,0,0,w,h,base);
            A.rect(g,3,3,w-6,2,tint);
            A.rect(g,3,h-5,w-6,2,tint);
            g.textAlign = 'center';
            g.shadowColor = tint;
            g.shadowBlur = 2;
            A.text(g, title, w/2, 53, Math.min(45,Math.round((w-15)/title.length)), '#fffbec');
            g.shadowBlur = 0;
            A.text(g, sub, w/2, 76, Math.min(15, Math.floor(w*1.45/sub.length)), tint, true, 'Consolas');
            A.grain(g,w,h,1450,.22);
        });
    }
    function stairs(k,x,z,angle,floor) {
        Furnishings.stairs(k,x,z,angle,floor,sign);
    }
    function skyline(k,roof,river,courtyard=false) {
        const {box,plane} = k;
        const sky=Furnishings.firmament(k.scene);
        const blocks = Array.from({length:5},(_,variant) => A.textured(144,256,(g,w,h)=>{
            A.rect(g,0,0,w,h,['#191e35','#222139','#262740','#302a44','#252837'][variant]);
            for (let j=0;j<18;j++) {
                A.rect(g,0,14*j+13,w,1,'#10172b');
                for (let i=0;i<9;i++) {
                    const col = A.rand()>.66 ? ['#ceaa86','#948e92','#9fbae2','#edc491','#97b4c5'][Math.floor(A.rand()*5)] : '#131a2c';
                    A.rect(g,i*16+4,j*14+3,9,7,col);
                    A.rect(g,i*16+8,j*14+3,1,7,'#273049');
                    if (A.rand()>.6) A.rect(g,i*16+4,j*14+3,9,3,'#30324899');
                }
            }
            A.grain(g,w,h,1200,.17);
        }));
        for (let i=0;i<34;i++) {
            // Leave the modelled 301 courtyard clear. Keep the same random draws
            // as the rooftop version so the weather and skyline stay repeatable.
            const a = i * PI / 17, distance = river?50+A.rand()*11:roof ? (courtyard?45:51)+A.rand()*15 : 34+A.rand()*15;
            const x = Math.sin(a)*(roof||river?distance:distance*2.46)+(roof&&!courtyard?8:0);
            const z = Math.cos(a)*distance-(!roof&&!river&&x>14&&x<51&&Math.cos(a)<0?16:0);
            if(!river&&!roof && z>-10&&z<21)continue;
            const height = (roof?10:15)+A.rand()*20, width = 5+A.rand()*6, base = courtyard?-10:roof ? -18.8 : -3;
            if(Layout.editor&&!roof&&!river)continue;
            const m = blocks[i%5];
            const high=roof&&!courtyard?height+6:height;
            box(x,base+high/2,z,width,high,width,m,'#d9e3ff',a,true);
            box(x,base+high+.45,z,width*.57,.91,width*.44,null,'#1c2032',a,true);
            if (i%3===0) {
                box(x,base+high+1.8,z,.075,2.3,.075,null,'#141928',0,true);
                box(x,base+high+3,z,.14,.13,.14,null,'#fc8198',0,true);
            }
        }
        // A second, lower row breaks up the far clip line between the
        // taller blocks when seen from the upper landings on Wutong Lane.
        const span=courtyard?9:6;
        if(river||courtyard)for(let i=-span;i<span;i++){
            const a=(i+.5)*PI/17,h=8.2+((i+17)*7%11)*.42;
            const block=new T.BoxGeometry(12.86,h+1.2,4.3);
            const uv=block.attributes.uv;
            for(let j=0;j<uv.count;j++)uv.setY(j,uv.getY(j)*(h+1.2)/25);
            k.add(block,69*Math.sin(a),h/2-.6-(courtyard?6.24:0),-69*Math.cos(a),-a,blocks[(i+11)%5],'#8795aa',true);
        }
        if(!roof&&!river&&!Layout.editor)Avenue.backdrop(k,blocks);
        return sky;
    }
    // Snow sits in world space. Build the lighting grid while this level's lamps are active,
    // then paint the irregular snowy patches only when snow is first selected.
    function snowCover(k,level,court=false){
        const rooms=court?[[-19,19,-42,-29.75]]:floors[level].rooms;
        const left=Math.min(...rooms.map(r=>r[0])),top=Math.min(...rooms.map(r=>r[2]));
        const width=Math.max(...rooms.map(r=>r[1]))-left,depth=Math.max(...rooms.map(r=>r[3]))-top;
        const street=level==='street',river=level==='river';
        const up=new T.Vector3(0,1,0),geo=new T.PlaneGeometry(width,depth,Math.ceil(width),Math.ceil(depth));
        geo.rotateX(-PI/2).translate(left+width/2,.024,top+depth/2);
        const p=geo.attributes.position,colors=[];
        for(let i=0;i<p.count;i++){
            const [r,g,b]=k.illumination(p.getX(i),.024,p.getZ(i),up);
            colors.push(.21+.73*r/(1+r),.28+.62*g/(1+g),.38+.5*b/(1+b));
        }
        geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        const layer=new T.Mesh(geo,new T.MeshBasicMaterial({
            transparent:true,vertexColors:true,depthWrite:false,alphaTest:.045
        }));
        layer.renderOrder=-1; // Shadows and the warm pools beneath the lamps fall on the snow.
        layer.visible=false;
        layer.name=court?'courtyardSnow':'snowCover';
        k.scene.add(layer);

        // A lower threshold gives deeper drifts along curbs and parapets. Leave traffic
        // paths, the basketball markings and sheltered entrances mostly bare.
        function threshold(x,z){
            if(court){
                if(z< -39.5&&Math.abs(x-.14)<3.28)return 1;
                const d=Math.abs(z+35.56);
                const curb=Math.max(0,1-Math.abs(d-1.86)/.59);
                return (d<1.86?.68:.56)-.17*curb;
            }
            if(level==='harbor'){
                // The rectangles meet along the pier. Accumulate snow by the
                // rails, but leave the sea between the walkways completely clear.
                if(Harbor.indoors(x,z))return 1;
                for(const [west,east,north,south] of rooms){
                    if(x<west||x>east||z<north||z>south)continue;
                    const edge=Math.min(x-west,east-x);
                    return .62-.18*Math.max(0,1-edge/.86);
                }
                return 1;
            }
            if(street){
                if(!Avenue.outside(x,z))return 1;
                if(z< -3){
                    const edge=Math.min(x-21,43-x,z+17);
                    return .59-.23*Math.max(0,1-edge/1.4);
                }
            }else if(river){
                if(z>18&&Math.abs(x-18)>1.79)return 1;
                if(!River.outside(x,z)||z< -13&&x< -7)return 1;
                if(x< -8&&z<8){
                    const fence=Math.hypot(x+8,Math.max(0,2.4-Math.abs(z+4.125)));
                    const edge=Math.min(x+30,fence,8-z,z+10);
                    return .72-.31*Math.max(0,1-edge/2.8);
                }
                if(z>15.9)return .615-.18*Math.min(1,z-15.9);
                if(z< -6.8&&x< -5.8)return .615-.18*Math.min(1,-5.8-x,-6.8-z);
            }else{
                if(x<5.3&&z> -5.3&&z<4.3||x>20&&z>-.4&&z<2.9)return 1;
                const edge=Math.min(x+5,21-x,z+10,9-z);
                return .589-.21*Math.max(0,1-edge/1.55);
            }
            const mid=street?5.83:10.92,half=street?3.08:2.12;
            const lane=Math.abs(z-mid),curb=Math.abs(lane-half);
            const tracks=Math.abs(Math.abs(lane-half*.5)-.72);
            const wear=lane<half ? .085+.19*Math.max(0,1-tracks/.24) : 0;
            return .615+wear-.28*Math.max(0,1-curb/.97);
        }
        return visible=>{
            layer.visible=visible;
            if(visible&&!layer.material.map)layer.material.map=S.snowMap(left,top,width,depth,threshold);
        };
    }
    function footing(s,level){
        const {floor,x,z}=s;
        if(floor==='flat')return Apartment.footing(x,z);
        if(floor==='aero')return Aero.inside(x,z)?'tile':'grass';
        if(floor==='ocean')return Math.abs(z)<12?'rubber':'tile';
        if(floor==='station')return 'tile';
        if(s.weather==='snow'){
            const layer=level.snowLayer??=level.group.getObjectByName('snowCover');
            if(layer?.material.map?.userData.snowAt(x,z))return 'snow';
        }
        if(floor==='harbor')return Harbor.indoors(x,z)?'tile':z<3||z>14?'wood':'paving';
        if(floor==='river'&&z>18)return 'wood';
        if(floor==='roof'&&x<5&&z> -5&&z<4){
            return Math.abs(x+.3)<1.81&&Math.abs(z-.22)<1.375?'carpet':'wood';
        }
        if(floor==='river'){
            if(Stairwell.inside(x,z))return 'terrazzo';
            if(z< -13&&x< -8)return 'wood';
            if(x>8&&z< -5)return 'tile';
            if(Math.abs(x+17.7)<7.5&&Math.abs(z+.55)<7.9)return 'rubber';
        }
        if(floor==='street'&&z< -3){
            if(x< -22||Math.abs(x)<5)return 'tile';
            if(Math.abs(x+11)<5)return 'rubber';
            if(Math.abs(x-11)<5)return 'carpet';
        }
        return 'paving';
    }
    function makeWeather(k,level,seeds) {
        const {scene}=k,count=seeds.length;
        const cover=Layout.editor||level==='flat'?null:snowCover(k,level);
        const rearCover=level==='river'&&!Layout.editor?snowCover(k,level,true):null;
        const drops = new Float32Array(count*6);
        const flakes = new Float32Array(count*3);
        const rainGeo = new T.BufferGeometry(), snowGeo = new T.BufferGeometry();
        rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));
        snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3));
        const rain = new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:'#bbdeff',transparent:true,opacity:.33,depthWrite:false}));
        const snow = new T.Points(snowGeo,new T.PointsMaterial({color:'#f8f4ff',size:.046,transparent:true,opacity:.92,depthWrite:false}));
        rain.frustumCulled = snow.frustumCulled = false;
        scene.add(rain,snow);
        return (time,weather) => {
            rain.visible=weather==='rain';
            snow.visible=weather==='snow';
            cover?.(snow.visible);
            rearCover?.(snow.visible);
            if (!rain.visible && !snow.visible) return;
            const raining=rain.visible;
            let n=0;
            for(const [u,v,d,speed] of seeds){
                const x = level==='flat'?-13+u*26:level==='harbor'?-24+u*48:level==='river'?-31+u*62:level==='roof' ? -10+u*35 : -48+u*96;
                const z = level==='flat'?-6.95-d*14:level==='harbor'?-26+d*45:level==='river'?-24+d*54:level==='roof' ? -15+d*28 : x>20&&x<44?-17+d*31:-3+d*17;
                const px=x+(raining?.07:1)*Math.cos(time*.75+v*15);
                const y = ((v*11 + 11 - time*(raining?8.3:1.1)*(.7+speed*.49)%11)%11)-(level==='flat'?4.5:0);
                if(level==='street'&&px>15.89&&px<19.15&&z< -2.28)continue;
                if(level==='river'&&!River.outside(px,z))continue;
                if(level==='harbor'&&y<4.6&&Harbor.indoors(px,z))continue;
                if (level==='roof' && px<5.18 && px>-5.18 && z>-5.18 && z<4.18) continue;
                if (level==='street' && !Avenue.outside(px,z) && y<3.9)continue;
                if (raining) {
                    drops[n++]=px; drops[n++]=y; drops[n++]=z;
                    drops[n++]=px-.034; drops[n++]=y+.12+speed*.14; drops[n++]=z;
                } else {
                    flakes[n++]=px; flakes[n++]=y; flakes[n++]=z;
                }
            }
            const geo=raining?rainGeo:snowGeo;
            geo.setDrawRange(0,n/3);
            geo.attributes.position.needsUpdate=true;
        };
    }
    function makeDisplay(style) {
        return A.textured(128,96,(g,w,h)=>{
            if (style==='arcade') {
                A.rect(g,0,0,w,h,'#201946');
                for(let j=0;j<50;j++) A.rect(g,A.rand()*w,A.rand()*h,1,1,'#aba3ed');
                for (let j=0;j<6;j++) A.rect(g,0,62+j*j,w,1,'#91538a');
                for (let j=-7;j<=7;j++) A.path(g,[[64,50],[64+j*18,96]],'#91538a');
                A.text(g,'HIGH SCORE',18,23,16,'#ffd9a4',true,'Consolas');
                A.text(g,'小鱼  002006',12,50,19,'#dfa671',true,'Consolas');
                A.text(g,'INSERT COIN',25,79,12,'#94ece6',true,'Consolas');
            } else {
                A.rect(g,0,0,w,h,'#275e8b');
                for(let i=0;i<24;i++) A.rect(g,0,i*4,128,4,'rgba(68,202,211,'+(i/33)+')');
                for(let i=0;i<4;i++) {
                    A.rect(g,4,i*20+6,9,9,'#dae4e7');
                    A.rect(g,5,i*20+7,7,5,'#49649e');
                    A.rect(g,3,i*20+16,12,1,'#b5dce1');
                }
                A.rect(g,0,87,128,9,'#b2c4cf');
                A.rect(g,3,89,22,5,'#417993');
                A.text(g,'00:17',100,94,7,'#233853',true,'Consolas');
                if (style==='chat') {
                    A.rect(g,23,16,94,62,'#bed1d6');
                    A.rect(g,25,18,90,10,'#3d4e98');
                    A.text(g,'CHAT / 99',28,26,8,'#e5edf8',true,'Consolas');
                    A.rect(g,28,32,84,30,'#e7e7dd');
                    for(let j=0;j<4;j++) A.rect(g,32,36+j*6,27+8*j,2,j%2?'#717e8c':'#8387be');
                    A.rect(g,88,66,22,8,'#617ba5');
                } else {
                    A.path(g,[[30,30],[65,47],[111,15],[87,55],[69,60],[48,72],[55,52]],'#f7c6db',true);
                    A.path(g,[[30,30],[58,40],[69,60],[55,52]],'#fff8ec',true);
                    A.path(g,[[69,60],[111,15],[65,47]],'#f9edf4',true);
                    A.path(g,[[65,47],[49,17],[44,21],[51,21],[55,46]],'#f2a3c1',true);
                    A.path(g,[[69,60],[87,55],[65,47]],'#bb80ae',true);
                }
            }
            for(let i=0;i<96;i+=3) A.rect(g,0,i,128,1,'#14253b22');
        });
    }
    function crt(k,x,y,z,map,body='#ded5b8',angle=0) {
        const {box,local,plane}=k;
        local(x,z,angle,()=>{
            box(0,y-.47,0,.73,.14,.67,S.ivory,body);
            // Taper the rear casing down to the deep tube neck.
            const shell=new T.BoxGeometry(1.11,.84,.61);
            const p=shell.attributes.position;
            for(let i=0;i<p.count;i++){
                if(p.getZ(i)<0)p.setXYZ(i,p.getX(i)*.68,p.getY(i)*.77,p.getZ(i));
            }
            shell.computeVertexNormals();
            k.add(shell,0,y,-.28,0,S.ivory,body);
            box(0,y,.129,1.18,.91,.38,S.ivory,body);
            box(0,y,-.59,.681,.467,.053,S.vent,'#9b979b');
            box(.15,y-.126,-.622,.268,.115,.014,S.ivory,'#f4f5e5');
            for(let i=0;i<6;i++)box(.056+.026*i,y-.126,-.63,.013,.066,.004,null,'#34383b');
            const cord=new T.CatmullRomCurve3([new T.Vector3(-.16,y-.19,-.626),new T.Vector3(-.19,y-.48,-.72),
                new T.Vector3(.09,y-.63,-.743),new T.Vector3(.2,y-.91,-.695)]);
            k.add(new T.TubeGeometry(cord,10,.018,5,false),0,0,0,0,null,'#25212a');
            for(const dir of [-1,1]){
                box(.568*dir,y,.322,.023,.83,.013,null,'#f0e9d2');
            }
            box(0,y+.041,.325,1.02,.71,.028,null,'#314258');
            const screen=new T.PlaneGeometry(.95,.646,8,6);
            const half=map.userData.desktop?.431:.475;
            const face=screen.attributes.position;
            for(let i=0;i<face.count;i++){
                const xx=face.getX(i)/.475,yy=face.getY(i)/.323;
                face.setXYZ(i,xx*half*(1-.045*yy*yy),yy*.323*(1-.046*xx*xx),.046*(1-xx*xx)*(1-yy*yy));
            }
            k.add(screen,0,y+.04,.344,0,map,'#ffffff',true,false,true);
            box(.45,y-.37,.342,.047,.018,.016,null,'#c2ff96',0,true);
            for(let j=0;j<4;j++) box(.154+j*.057,y-.373,.345,.034,.031,.013,A.metal,'#919292');
            for(let j=0;j<6;j++) box(0,y+.46,.01+j*.036,.51,.012,.018,null,'#687379');
        });
    }
    function keyboard(k,x,y,z) {
        k.box(x,y,z,.975,.043,.328,S.ivory,'#cccac7');
        for(let r=0;r<5;r++)
            for(let c=0;c<15;c++)
                k.box(x-.437+c*.062,y+.033,z-.124+r*.06,.053,.028,.047,S.ivory,c===14?'#af9fb3':'#f3eddf');
        k.box(x+.74,y,z,.364,.017,.41,S.linen,'#456281');
        k.box(x+.74,y+.04,z,.119,.065,.201,S.ivory,'#d7dae0');
    }
    function plant(k,x,z,h=1){return k.part('plant'+x+'-'+z,'盆栽',x,z,()=>buildPlant(k,x,z,h))}
    function buildPlant(k,x,z,h=1) {
        const kind=Math.abs(Math.round(x*4+z))%3;
        const pot=['#c77f61','#98aaaf','#a5816e'][kind];
        k.cylinder(x,h*.21,z,h*.236,h*.16,h*.42,pot);
        k.cylinder(x,h*.405,z,h*.25,h*.25,h*.076,pot);
        k.cylinder(x,h*.447,z,h*.205,h*.205,h*.01,'#473639');
        k.cylinder(x,h*.27,z,h*.218,h*.212,h*.03,'#cda883');
        k.surfaceShadow(x,z,h*.84,h*.77,.51);
        for (let i=0;i<13;i++) {
            const a=i*2.4, length=h*(.48+(i%4)*.13),r=h*(.26+.055*(i%3));
            const leaf=new T.PlaneGeometry(1,1,2,5);
            const positions=leaf.attributes.position;
            for(let j=0;j<positions.count;j++){
                const f=positions.getY(j)+.5, v=positions.getX(j);
                const w=h*(kind===2?.31:.19)*Math.sin(f*PI);
                positions.setXYZ(j,v*w,.43*h+f*length-(kind===0?.12:.4)*f*f*f*h,
                    r*f*f+.052*h+Math.abs(v)*w*.5);
            }
            leaf.computeVertexNormals();
            const back=leaf.clone(),indices=back.index.array;
            for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]];
            back.computeVertexNormals();
            const shade=['#72ac86','#94a768','#59947c','#478078'][i%4];
            k.add(leaf,x,0,z,a,null,shade);
            k.add(back,x,0,z,a,null,shade);
        }
        if(kind===1)for(let i=0;i<4;i++){
            const dx=Math.sin(i*5)*.18, dz=Math.cos(i*5)*.18, y=h*(.812+i*.068);
            k.cylinder(x+dx,y*.5,z+dz,.012,.012,y,'#668960');
            addBall(k,x+dx,y,z+dz,.076,i%2?'#ed96ad':'#ffbf70');
        }
        k.solid(x,z,.43*h,.43*h,h);
    }
    function storefront(k,shop,index) {
        const {box,plane,solid,cylinder,glow,posterFrame}=k;
        const {x,tint,base,title,sub}=shop;
        const wall=[S.slip,S.brick,S.foam][index];
        const floor=[S.rubber,S.checker,S.carpet][index];
        solid(x,-12,10,.2,4.3);
        for(const d of [-1,1])solid(x+d*4.97,-7.5,.15,9,4.2);
        box(x,-.11,-7.5,10,.22,9,floor,['#b2c7cd','#bda8a1','#c8bbab'][index]);
        box(x,2.15,-12,10,4.3,.2,wall,'#d7d2d5');
        box(x,4.21,-7.5,10,.21,9,[S.vent,S.planks,A.ceiling][index],'#a59caa');
        box(x,1.06,-11.865,9.91,.14,.076,S.planks,'#654757');
        for(const side of [-1,1]) {
            box(x+4.97*side,2.09,-7.5,.15,4.2,9,wall,'#d3d5da');
            box(x+4.86*side,1.06,-7.5,.08,.125,8.88,A.metal,base);
            box(x+4.86*side,.14,-7.5,.08,.28,8.88,A.metal,'#514559');
            const xx=x+side*3.29;
            box(xx,.285,-3.03,3.39,.57,.21,[A.tiles,S.brick,S.slip][index],'#b6a4b1');
            solid(xx,-3.03,3.4,.23);
            for (let j=-1;j<=1;j++)
                box(xx+j*1.65,1.78,-3.03,.076,3.56,.17,A.metal,'#5e535e');
            box(xx,2.576,-3.05,3.32,.058,.102,A.metal,'#625761');
            box(xx,1.42,-2.92,3.33,.086,.032,null,tint,0,true);
            const glass=A.textured(96,86,(g,w,h)=>{
                A.rect(g,0,0,w,h,'#5baaff10');
                for(let j=0;j<4;j++)
                    A.path(g,[[j*31-50,h],[j*31+9,0],[j*31+16,0],[j*31-42,h]],'#c5f2ff0f',true);
                A.grain(g,w,h,115,.08);
            });
            plane(xx,1.81,-3.01,3.34,2.47,glass,0,false,true);
            Shopfront.glassCard(k,xx+.43,index,side);
            if(index!==1||side>0)posterFrame(x+side*4.83,2.21,-8.7,1.2,1.69,Prints.get(['cafe','record','arcade'][index],index===1?4:side>0?1:0),-side*PI/2);
        }
        const fascia=Shopfront.fascia(index);
        box(x,3.813,-3.095,10,1.44,.51,A.metal,'#79787b');
        plane(x,3.84,-2.819,9.87,1.37,fascia);
        for(const y of [3.152,4.523])box(x,y,-2.789,9.99,.057,.101,S.satin,'#b1966c');
        box(x,3.048,-2.68,10,.14,1.13,A.metal,base);
        for (let j=0;j<5;j++)
            box(x-4+j*2,2.959,-2.34,1.84,.044,.137,null,tint,0,true);
        glow(x,3.48,-2.49,10.4,2.67,tint,.094);
        // Each shop has its own street furniture and lintel.
        if(index===1){
            for(const dir of [-1,1]){
                const xx=x+dir*3.53;
                for(let j=-5;j<=5;j++){
                    const fabric=new T.BoxGeometry(.31,.065,1.25);
                    fabric.rotateX(.19);
                    const col=j%2?'#a54b3c':'#d7bf9c';
                    k.add(fabric,xx+j*.31,2.914,-2.38,0,null,col);
                    box(xx+j*.31,2.693,-1.765,.31,.219,.055,null,col);
                }
                const discX=x+(dir<0?-4.21:2.16);
                box(discX,2.42,-2.786,.012,.74,.016,null,'#e1d9a9');
                cylinder(discX,1.99,-2.784,.421,.421,.055,'#1d1722','z',null,20);
                for(const r of [.225,.32,.37]){
                    k.add(new T.TorusGeometry(r,.008,4,20),discX,1.99,-2.743,0,null,'#5a4358');
                }
                cylinder(discX,1.99,-2.736,.148,.148,.018,dir<0?'#ee9691':'#e7c074','z',null,14);
                cylinder(discX,1.99,-2.72,.039,.039,.021,'#291537','z');
            }
        }else if(index===2){
            for(let j=0;j<22;j++)box(x-4.83+j*.46,2.89,-2.148,.164,.102,.127,null,j%2?tint:'#ffc1d1',0,true);
            for(const side of [-1,1])for(let j=0;j<9;j++){
                box(x+side*1.76,.55+j*.23,-2.874,.11,.115,.046,null,j%2?'#5e4475':'#e6a6fb',0,true);
            }
        }else{
            for(const side of [-1,1])for(let i=0;i<4;i++)
                box(x+side*3.28,2.34+i*.136,-2.885,3.29,.065,.11,A.metal,'#8296ac');
        }
        const upper=A.textured(384,220,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#373d40');
            for(let j=0;j<35;j++) A.rect(g,0,j*7,w,1,'#4b4d50');
            for (let r=0;r<3;r++) for(let i=0;i<5;i++){
                const u=i*76+12,v=r*73+8;
                A.rect(g,u,v,56,52,'#191d2c');
                A.rect(g,u+3,v+3,50,46,A.rand()<.4?['#d69f72','#bfb49f','#96b2d0'][i%3]:'#394654');
                for (const off of [3,27,52]) A.rect(g,u+off,v+2,2,47,'#2b2934');
                A.rect(g,u+2,v+12,52,2,'#2b2934');
                A.rect(g,u+7,v+15,10,31,'#37374d94');
                if(i%3===index)for(let n=0;n<6;n++)A.rect(g,u+5,v+15+n*5,46,3,'#24274288');
                A.rect(g,u-4,v+50,66,4,'#6a6874');
            }
            A.grain(g,w,h,6700,.24);
        });
        box(x,9.4,-7.8,10,10.1,9.56,A.concrete,'#717076');
        plane(x,9.45,-3,9.92,9.95,upper);
        for(const y of [4.65,7.79,11.1,14.41]) box(x,y,-2.96,10.07,.19,.56,A.concrete,'#aeabb3');
        for(const xx of [x-3.1,x+2.9]) {
            box(xx,5.22,-2.72,1.24,.76,.54,A.metal,'#a6a5ac');
            for(let j=0;j<8;j++) box(xx,4.94+j*.069,-2.439,1.03,.033,.019,null,'#414357');
            cylinder(xx+.75,7.64,-2.89,.052,.052,6.14,'#696b7a');
        }
        for(let i=0;i<2;i++){
            const xx=x+(index===0?1.8:index===1?-1.03:.35);
            const y=4.95+i*3.16;
            box(xx,y,-2.54,2.69,.135,1.11,A.concrete,'#aba6ab');
            for(let j=0;j<10;j++)box(xx-1.22+j*.27,y+.454,-2.046,.045,.84,.041,A.metal,'#6f7a8d');
            box(xx,y+.86,-2.046,2.68,.052,.061,A.metal,'#a79091');
            for(const side of [-1,1])box(xx+side*1.28,y+.86,-2.501,.05,.054,.96,A.metal,'#a79091');
            for(let j=0;j<3;j++){
                const xx2=xx+.72-j*.389;
                cylinder(xx2,y+.194,-2.41,.163,.119,.253,'#b77963');
                addBall(k,xx2,y+.378,-2.41,.191,'#526a58');
            }
        }
        const vertical=A.textured(56,232,(g,w,h)=>{
            A.rect(g,0,0,w,h,base);
            A.rect(g,3,3,w-6,h-6,tint);
            A.rect(g,5,5,w-10,h-10,base);
            for(let i=0;i<4;i++) A.text(g,title[i],9,48+i*53,36,'#ffefda');
        });
        box(x-4.35,5.36,-1.91,.22,3.11,1.19,A.metal,'#453442');
        for(const side of [-1,1]) plane(x-4.35+side*.12,5.36,-1.91,1.15,3.05,vertical,side*PI/2);
        box(x-4.35,5.32,-1.3,.125,3.03,.045,null,tint,0,true);
        for(let i=0;i<2;i++) k.ceilingLamp(x+(i?2.8:-2.8),-7.58,3.58,0,tint);
        for(const xx of [x-1.57,x+1.57])
            box(xx,1.51,-2.915,.045,2.98,.036,null,tint,0,true);
    }
    function records(k) {
        const {box,plane,solid,posterFrame}=k;
        let bin=0;
        function covers(){return A.textured(288,168,(g,w,h)=>{
            const palette=['#8088a4','#749494','#915970','#e4b680','#a9ab74','#db9ba1','#b7a0b6','#b55158','#93bdc3','#e6d6b4'];
            const letters=['99','春','3','雾','M','01','初','X','12','E','冬','77'];
            const bg=['#333347','#281920','#364651','#393331','#314147','#234339'];
            const seed=bin++*5;
            A.rect(g,0,0,w,h,'#372736');
            for(let r=0;r<4;r++) {
                for(let j=0;j<8;j++) {
                    const x=3+j*36,y=r*42+3;
                    const c=palette[Math.floor(A.rand()*palette.length)];
                    const accent=palette[(j+2*r+seed)%palette.length];
                    A.rect(g,x,y,31,32,c);
                    A.rect(g,x+2,y+2,27,28,bg[(j+r*3+seed)%bg.length]);
                    const art=(seed+j*5+r*7+Math.floor(A.rand()*3))%12;
                    g.save();g.beginPath();g.rect(x+2,y+2,27,28);g.clip();
                    if(art===0){
                        A.rect(g,x+3,y+9,25,14,c);
                        for(let a=0;a<6;a++)A.rect(g,x+3+a*4,y+11+A.rand()*9,4,13,'#282435');
                    }else if(art===1){
                        for(let a=0;a<4;a++)A.rect(g,x+5+a*5,y+8+A.rand()*8,3,11,c);
                    }else if(art===2) {
                        A.rect(g,x+2,y+2,27,28,c);
                        A.text(g,letters[(seed+j+3*r)%12],x+5,y+23,17,'#35294a');
                    }else if(art===3){
                        for(let a=0;a<5;a++)A.path(g,[[x+4,y+7+a*4],[x+27,y+2+a*4]],c,false,2);
                    }else if(art===6){
                        A.rect(g,x+2,y+2,27,28,c);
                        A.path(g,[[x+15,y+25],[x+4,y+14],[x+8,y+8],[x+16,y+12],[x+23,y+7],[x+27,y+14]],'#8f304b',true);
                    }else if(art===7){
                        for(let a=0;a<9;a++)A.path(g,[[x+3+a*3,y+6],[x+15,y+24],[x+6+a*3,y+27]],a%2?c:accent);
                    }else if(art===8){
                        A.rect(g,x+3,y+11,26,17,c);
                        A.rect(g,x+3,y+17,26,12,accent);
                        A.rect(g,x+3,y+21,26,8,'#594468');
                        A.rect(g,x+18,y+6,5,5,'#fff5d2');
                    }else if(art===9){
                        for(let a=0;a<12;a++)A.rect(g,x+4+(a%4)*6,y+7+Math.floor(a/4)*6,5,5,(a+j)%3?c:accent);
                    }else if(art===10){
                        A.rect(g,x+2,y+2,27,28,c);
                        A.path(g,[[x+3,y+2],[x+26,y+2],[x+13,y+22]],'#293346',true);
                        A.path(g,[[x+8,y+28],[x+20,y+10],[x+30,y+28]],accent,true);
                    }else if(art===11){
                        A.text(g,['FM','CD','AH','EP'][r],x+4,y+20,13,c);
                        A.rect(g,x+3,y+23,24,2,accent);
                    }else{
                        g.fillStyle=c;
                        g.beginPath();g.arc(x+15,y+14,6+A.rand()*5,0,7);g.fill();
                        if(art===4)A.path(g,[[x+3,y+24],[x+18,y+12],[x+29,y+26]],'#bdadbe',true);
                        else A.rect(g,x+13,y+12,4,4,'#272532');
                    }
                    g.restore();
                    if(art%2) A.rect(g,x+3,y+4,9+art,2,'#f0dfcd');
                    if(art%3) A.rect(g,x+6,y+27,21,1,'#ffeddf');
                }
                A.rect(g,0,r*42+35,w,6,'#8f735e');
                A.rect(g,0,r*42+35,w,1,'#ead1a5');
            }
            A.grain(g,w,h,1700,.26);
        })}
        for (const x of [-2.38,2.38]) {
            k.part('shelf'+x,'唱片墙',x,-11.45,()=>{
                box(x,1.39,-11.45,4.49,2.78,.69,S.planks,'#ddaf84');
                plane(x,1.48,-11.09,4.37,2.48,covers());
                for(let i=0;i<5;i++)box(x,.213+.62*i,-11.052,4.54,.051,.149,S.planks,'#daa77d');
                for(const dx of [-2.23,0,2.23])box(x+dx,1.46,-11.05,.051,2.63,.14,S.planks,'#cd9369');
                solid(x,-11.45,4.49,.69);
            });
        }
        plane(0,3.31,-11.81,5.25,.66,sign('今 日 新 到','NEW RELEASES   /   WINTER','#fedeb8','#6f454a'));
        for (const x of [-3.04,3.04]) {
            k.part('bin'+x,'唱片架',x,-6.44,()=>{
                box(x,.655,-6.44,2.78,1.3,1.63,S.planks,'#daad81');
                plane(x,.74,-5.618,2.68,1.08,covers());
                plane(x,.736,-7.267,2.661,1.04,covers(),PI);
                const side=Math.sign(x);
                plane(x-side*1.406,.778,-6.44,1.411,.917,covers(),-side*PI/2);
                for(const y of [.184,.733,1.281]){
                    box(x,y,-7.284,2.78,.045,.085,S.oak,'#d5a47e');
                    box(x-1.408*side,y,-6.44,.055,.045,1.632,S.oak,'#d5a47e');
                }
                k.surfaceShadow(x,-6.44,4.17,2.934,.5);
                for(const dx of [-1.38,1.38]) box(x+dx,1.39,-6.44,.062,.24,1.66,S.planks,'#deb889');
                for(let row=0;row<(x<0?2:4);row++) for(let j=0;j<6;j++) {
                    if(x>0&&row<2&&j<5)continue;
                    const xx=x-1.118+.44*j;
                    box(xx,1.35,-6.962+row*.36,.39,.18+A.rand()*.22,.268,S.paper,
                        ['#e9d4ba','#cf8f95','#b2b1cc','#98b5b5'][(row+j)%4]);
                }
                solid(x,-6.44,2.78,1.63,1.59);
            });
        }
        k.part('disc','试听机',2.8,-7.06,()=>{
            box(2.8,1.369,-6.94,1.959,.141,.721,S.oak);
            box(2.8,1.667,-6.956,1.811,.497,.621,S.patina,'#574d45');
            const disc=A.textured(204,78,(g,w,h)=>{
                A.rect(g,0,0,w,h,'#202e32');A.text(g,'TRACK 08',15,36,32,'#b8e0af',true,'Consolas');
                A.text(g,'STEREO   04:19',18,63,18,'#8cbcac',true,'Consolas');
                for(let j=0;j<9;j++)A.rect(g,149+5*j,49-j*3,3,17+j*3,j<6?'#a9d38d':'#ec9871');
            });
            for(const d of [-1,1]){
                plane(2.588,1.688,-6.956+d*.318,1.164,.391,disc,d<0?PI:0);
                k.cylinder(3.435,1.678,-6.956+d*.329,.16,.16,.06,'#b2aaa0','z',S.satin,16);
                box(3.435,1.741,-6.956+d*.363,.015,.081,.015,null,'#202628');
            }
            for(const [radius,c] of [[.256,'#869aa8'],[.215,'#bfd3c9'],[.096,'#974844'],[.042,'#32343d']])
                k.cylinder(2.554,1.928-.03*radius,-6.941,radius,radius,.009,c,'y',null,24);
            solid(2.8,-6.942,1.869,.663,1.952);
        });
        for (let i=0;i<4;i++) posterFrame(-4.82,2.68,-4.57-i*1.57,1.17,1.61,Prints.get('record',i),PI/2);
        plant(k,-4.13,-9.84,1.55);
    }
    function netCafe(k) {
        const {box,solid,plane,glow}=k;
        const pulse=A.textured(128,96,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#0b1921');A.rect(g,0,0,w,16,'#36466a');
            A.text(g,'WAVE  /  128 K',7,12,11,'#c9f4cc',true,'Consolas');
            for(let i=0;i<28;i++){
                const v=Math.floor(A.rand()*9)+1;
                for(let j=0;j<v;j++)A.rect(g,8+4*i,68-j*5,3,4,j<6?'#a8e47b':'#edc17b');
            }
            for(let i=0;i<8;i++)A.rect(g,6+i*15,79,12,8,'#63808c');
        });
        const cards=A.textured(128,96,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#186058');A.rect(g,0,0,w,9,'#285087');
            for(let i=0;i<7;i++){
                for(let j=0;j<=i;j++){
                    A.rect(g,4+i*17,23+j*6,15,21,'#dbdec9');
                    A.rect(g,6+i*17,25+j*6,11,17,'#58699b');
                }
                A.rect(g,4+i*17,28+i*6,15,21,'#fff6de');
                A.text(g,'7AQ2KJ6'[i],6+i*17,41+i*6,11,i%2?'#e4484b':'#26294a');
            }
        });
        const map=A.textured(128,96,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#172946');
            for(let i=0;i<50;i++)A.rect(g,A.rand()*w,A.rand()*h,1,1,'#93aebb');
            A.text(g,'拨号连接',12,40,17,'#b4ffef');
            for(let i=0;i<16;i++)A.rect(g,12+6*i,52,4,7,i<11?'#7ae8dc':'#456079');
        });
        const maps=[pulse,makeDisplay('chat'),cards,map,Shopfront.monitor(),map,pulse,cards];
        let seat=0;
        for(const x of [-14.02,-8.06]) {
            for(const z of [-6.24,-10.36]){
                k.part('pc'+x+'-'+z,'双人电脑桌',x,z,()=>{
                    box(x,.86,z,3.82,.13,1.26,S.planks,'#afaca7');
                    box(x,.42,z-.39,3.8,.84,.24,S.upright,'#71707e');
                    solid(x,z,3.82,1.27,2.06);
                    for(const side of [-1,1]) {
                        const xx=x+side*.86;
                        crt(k,xx,1.473,z-.24,maps[seat++]);
                        keyboard(k,xx,.956,z+.405);
                        if(side===1&&(x> -12||z< -9))Shopfront.headset(k,xx,z,seat-1);
                        box(xx-.64,.382,z-.08,.31,.74,.72,S.ivory,'#acaaad');
                        box(xx-.64,.276,z+.291,.262,.368,.024,S.vent,'#959c9d');
                        box(xx-.64,.628,z+.291,.245,.039,.026,null,'#414049');
                        box(xx-.56,.509,z+.291,.031,.019,.025,null,'#83f3cc',0,true);
                        glow(xx,1.52,z+.16,1.95,1.43,'#78c3ff',.29);
                        box(xx,.53,z+1.36,.72,.14,.62,S.linen,'#45567b');
                        k.seat(xx,.60,z+1.36,PI,'pc');
                        box(xx,.91,z+1.64,.72,.86,.13,S.upholstery,'#829aca');
                        box(xx,1.27,z+1.64,.743,.184,.19,null,'#334a71');
                        for(const dir of [-1,1]){
                            box(xx+dir*.361,.715,z+1.41,.064,.382,.058,null,'#425167');
                            box(xx+dir*.361,.892,z+1.41,.089,.058,.51,null,'#283649');
                        }
                        k.cylinder(xx,.29,z+1.36,.058,.073,.53,'#9aa8b1');
                        solid(xx,z+1.36,.72,.69,1.36);
                    }
                });
            }
        }
        plane(-11,2.66,-11.85,4.95,.97,sign('通 宵 五 元','DIAL-UP   /   56 Kbps','#afffff','#293969'));
        box(-14.02,1.5,-6.09,.38,.76,.45,S.ivory,'#a1a1ad');
        plane(-14.02,1.66,-5.85,.335,.32,sign('03','ONLINE','#85efa5','#234941',80));
    }
    function arcade(k){
        const {box,local,solid,plane,glow,cylinder}=k;
        const display=makeDisplay('arcade');
        const orbit=A.textured(128,96,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#231b41');
            for(let i=0;i<86;i++) A.rect(g,A.rand()*w,A.rand()*h,1,1,'#ffdae5');
            for(let j=0;j<10;j++){
                const len=27*Math.sin((j+.5)*Math.PI/10);
                A.rect(g,69-len,8+5*j,2*len,5-j*.3,'hsl('+(38-4*j)+',85%,70%)');
            }
            for(let i=0;i<54;i++){
                let height=6+A.rand()*26;
                A.rect(g,i*2.5,74-height,3,height+1,'#101029');
                A.rect(g,i*2.5,78-height,2,1,'#b46b9b');
            }
            A.text(g,'ORBIT    DX',10,61,17,'#96e6ff',true,'Consolas');
            A.text(g,'PRESS START',31,87,11,'#f3b8d8',true,'Consolas');
        });
        const pulse=A.textured(128,96,()=>{});
        pulse.generateMipmaps=false;
        pulse.minFilter=T.LinearFilter;
        const g=pulse.image.getContext('2d');
        const open=sign('今 夜 不 打 烊','CREDIT   01   /   CONTINUE ?','#dccba9','#74382c');
        const win=sign('新 纪 录   小鱼','PERFECT   •   PULSE   /   EX','#e1d6ac','#345d55');
        const marquee=new T.Mesh(new T.PlaneGeometry(5.1,.78),new T.MeshBasicMaterial({map:open}));
        marquee.position.set(11,3.21,-11.82);
        k.scene.add(marquee);
        const banners=[sign('星际飞行','ORBIT DX','#ffd2b2','#8d445b',184),sign('幻彩节拍','PULSE!','#92f8f0','#345990',184)];
        function cabinet(x,z,angle,n) {
            k.part('arc'+x+'-'+z,'街机',x,z,()=>{
                const main=x===11;
                const tint=main?'#ffe38d':n%2?'#8bc7bd':'#e79563';
                local(x,z,angle,()=>{
                    box(0,1.16,0,1.24,2.31,.91,A.metal,n%2?'#456261':'#914b39');
                    box(0,1.55,.48,1.14,1.07,.11,null,'#151328');
                    plane(0,1.57,.542,.98,.79,main?display:n%2?pulse:orbit);
                    box(0,2.28,.129,1.28,.36,1.05,A.metal,'#493550');
                    plane(0,2.29,.663,1.21,.29,banners[main?1:n%2]);
                    box(0,.98,.585,1.28,.16,.51,S.ivory,'#a296bb');
                    box(0,.5,.476,.62,.53,.046,null,'#211f32');
                    box(0,.63,.51,.17,.06,.042,null,tint,0,true);
                    for (const dx of [-.58,.58]) box(dx,1.57,.555,.034,1.04,.033,null,tint,0,true);
                    cylinder(-.28,1.145,.72,.034,.034,.195,'#bcc5cc');
                    addBall(k,-.28,1.25,.72,.082,'#bd452c');
                    for(let i=0;i<3;i++) cylinder(.11+i*.125,1.086,.724,.052,.052,.045,i%2?'#d1d790':'#b1679a');
                });
                solid(x,z,1.28,1.36,2.47);
                glow(x,1.66,z+.6,1.54,1.54,tint,.18);
            });
        }
        for(let j=0;j<5;j++) cabinet(7.74+j*1.63,-10.56,0,j);
        for(let j=0;j<3;j++) {
            cabinet(6.97,-8.32+j*1.89,PI/2,j);
            cabinet(15.03,-8.32+j*1.89,-PI/2,j+1);
        }
        for (let i=0;i<6;i++) box(11,3.94,-11+i*1.24,8.5,.053,.049,null,i%2?'#d0c6a5':'#94b1b3',0,true);
        let last=-1;
        return (time,state)=>{
            const tick=Math.floor(time*7);
            if(tick===last)return;
            last=tick;
            marquee.material.map=state.perfect?win:open;
            A.rect(g,0,0,128,96,'#102643');
            A.text(g,'PULSE!',23,26,23,'#9bf5db',true,'Consolas');
            for(let i=0;i<12;i++){
                const height=3+Math.floor(3.4*(1+Math.sin(tick*.9+i*1.55)));
                for(let j=0;j<height;j++) A.rect(g,5+i*10,72-j*4,8,3,j<6?'#70c4eb':'#faaaec');
            }
            A.text(g,'FREE PLAY',36,89,11,'#fffbb4',true,'Consolas');
            pulse.needsUpdate=true;
        };
    }
    function addBall(k,x,y,z,r,color) {
        k.add(new T.SphereGeometry(r,8,6),x,y,z,0,null,color);
    }
    function busStop(k){
        const {box,plane,solid,cylinder}=k;
        k.part('bus','07 路末班公交',10,7.18,()=>NightBus.exterior(k));
        k.part('busShelter','公交站 · 候车亭',9.6,10.02,()=>{
            box(9.6,3.09,10.02,6.51,.16,2.19,S.patina,'#758998');
            for(const x of [6.58,12.65]){
                box(x,1.52,10.51,.119,3.05,.119,S.patina,'#80989a');
                box(x,.13,10.51,.298,.26,.298,A.concrete);
                box(x,2.97,10.02,.104,.133,1.975,S.patina);
            }
            box(9.6,2.98,9.43,5.84,.068,.132,null,'#d0f9ef',0,true);
            box(9.6,1.63,10.56,5.98,2.47,.098,A.metal,'#819198');
            plane(9.6,1.96,10.49,5.61,1.07,sign('07   千 禧 街 口','00:17   →   南 塘 里','#aaf5d8','#2d5759'),PI);
            solid(9.6,10.53,6.23,.27);
        });
        k.part('busBench','公交站 · 候车长椅',9.61,10.03,()=>k.bench(9.61,10.03,PI));
        k.part('busStop','公交站 · 07 路站牌',4.41,9.36,()=>{
            cylinder(4.41,1.55,9.36,.049,.049,3.1,'#819b9f');
            cylinder(4.41,.076,9.36,.171,.197,.152,'#767a73','y',S.patina);
            solid(4.41,9.36,.26,.24);
            box(4.41,2.68,9.36,.954,1.025,.115,S.patina);
            for(const a of [0,PI])plane(4.41,2.68,9.36+.069*Math.cos(a),.88,.94,sign('07','BUS STOP','#7ce6d0','#204955',80),a);
        });
    }
    function newsStand(k){
        const {box,plane,solid,glow}=k;
        box(-17.5,5.31,-7.51,3,10.62,9.01,A.shutter,'#84848c');
        plane(-17.46,3.43,-2.95,2.87,.76,sign('报 刊 亭','NEWS STAND','#ffcb9e','#804240'));
        for(let i=0;i<3;i++) k.posterFrame(-18.42+i*.94,2.03,-2.84,.76,1.15,Prints.get('news',i));
        box(-17.5,2.95,-2.44,2.98,.095,1.1,A.metal,'#d67962');
        box(-17.5,2.86,-2.17,2.42,.056,.094,null,'#ffebc5',0,true);
        glow(-17.5,2.75,-2.07,3.29,1.4,'#ffbe7f',.32);
        for(let i=0;i<16;i++)box(-18.88+i*.184,2.81,-1.91,.183,.217,.046,null,i%2?'#ca5f57':'#edcca9');
        box(-17.5,.45,-2.52,2.84,.91,.95,A.metal,'#73514e');
        solid(-17.5,-2.52,2.87,1.03,1.45);
        const papers=A.textured(288,96,(g,w,h)=>{
            const palette=['#8e4148','#47658a','#576953','#985560','#4c577f','#a86436'];
            ['晚报','电脑报','旅行','音乐','游艺','摄影'].forEach((name,i)=>{
                const x=i*48;
                A.rect(g,x,0,47,h,'#e8d0ab');
                A.rect(g,x+1,3,45,19,palette[i]);
                A.text(g,name,x+3,18,i===1?13:16,'#ffeccd');
                A.rect(g,x+4,26,40,29,palette[(i+2)%6]);
                A.rect(g,x+9,34,17,19,palette[i]);
                for(let j=0;j<9;j++){
                    A.rect(g,x+4,59+j*4,16,2,'#74635b');
                    A.rect(g,x+25,59+j*4,j%3===1?11:18,2,'#685853');
                }
            });
            A.grain(g,w,h,1300,.18);
        });
        for(let j=0;j<2;j++){
            plane(-17.5,.55+j*.61,-2.01-j*.318,2.73,.71,papers);
            box(-17.5,.32+j*.61,-1.973-j*.318,2.76,.046,.042,A.metal,'#e1af77');
        }
        k.surfaceShadow(-17.5,-2.29,3.39,1.64,.6);
    }
    function street(k) {
        const {box,plane,solid,light,cylinder,glow}=k;
        for (const shop of shops) {
            light(shop.x,3,-2.1,5.29,shop.tint,1.31);
            light(shop.x,.58,.9,3.65,shop.tint,.64);
            for(const side of [-1,1]) {
                light(shop.x+side*2.82,2.2,-7.3,4.35,shop.tint,1.48);
                light(shop.x+side*3.76,3.58,-2.45,2.98,shop.tint,1.13);
            }
        }
        light(-12,.64,6,4.62,'#84bfd1',1.38);
        light(-17.28,2.33,-1.82,3.39,'#ffb78b',2.16);
        light(3.54,1.37,6.8,3.39,'#ffbf80',2.34);
        light(10,2.48,9.55,3.7,'#96d7dc',1.63);
        light(17.4,2.45,-1.96,3.65,'#acf1cd',2.15);
        light(-3,3.48,6.16,4.02,'#96bedf',1.69);
        const avenue=Avenue.build(k);
        shops.forEach((shop,i)=>k.part('shop'+i,shop.title+' · 店面',shop.x,-7.5,()=>storefront(k,shop,i)));
        for(const x of [-5.5,5.5]){
            box(x,6.4,-7.6,1.06,12.8,9.4,A.tiles,'#788893');
            cylinder(x,5.23,-2.79,.087,.087,10.45,'#91969e');
        }
        box(17.52,5.52,-9.32,3.05,11.04,5.41,A.tiles,'#94a6a7');
        box(17.52,7.16,-4.78,3.05,7.69,3.71,S.brick,'#958880');
        stairs(k,17.52,-2.77,0,'1F');
        k.part('news','报刊亭',-17.5,-2.29,()=>{
            newsStand(k);
        });
        for(const x of [-18,-5.5,5.5,16.86]){
            k.part('lamp'+x,'街道路灯',x,1.87,()=>{
                cylinder(x,2.93,1.87,.062,.097,5.86,'#727c89');
                solid(x,1.87,.23,.23);
                box(x,5.74,2.59,.115,.11,1.52,A.metal,'#849199');
                box(x,5.64,3.24,.49,.15,.98,A.metal,'#6d707a');
                box(x,5.53,3.24,.375,.065,.87,null,'#f8e2b2',0,true);
                glow(x,5.42,3.24,2.63,1.87,'#ffd89e',.41);
                k.surfaceShadow(x,1.87,.94,.69,.46);
            });
        }
        for(const x of [-16.4,-6.57,4.42,15.47]) plant(k,x,-1.66,1.34);
        for(let i=0;i<3;i++){
            const curve=new T.CatmullRomCurve3([-18,-12,-5.5,0,5.5,11.5,16.86].map((x,j)=>
                new T.Vector3(x,5.64-(j%2)*(.81+i*.126)+i*.143,1.87+i*.155)));
            k.add(new T.TubeGeometry(curve,48,.016,4,false),0,0,0,0,null,'#16242c',true);
        }
        records(k);
        netCafe(k);
        const screens=arcade(k),retail=Shopfront.build(k);
        busStop(k);
        return {retail,update(time,state){
            avenue(time,state);
            screens(time,state);
            retail.update(time,state);
        }};
    }
    function deskChair(k){
        const x=-.39,z=-2.12,angle=-.145;
        k.part('deskChair','电脑桌前的旧木椅',x,z,()=>{
            k.seat(x,.581,z,PI+angle,'home');
            k.local(x,z,angle,()=>{
                // The rear stiles continue up past the seat, with a slight backward rake.
                for(const d of [-1,1]){
                    k.box(.318*d,.267,-.27,.076,.534,.076,S.upright,'#bf9a76');
                    const back=new T.BoxGeometry(.074,1.291,.076).rotateX(.082);
                    k.add(back,.318*d,.645,.275,0,S.upright,'#c89e7b');
                    k.box(.312*d,.212,-.01,.042,.053,.536,S.oak,'#b58969');
                    k.box(.315*d,.446,0,.057,.114,.59,S.oak,'#ac8666');
                    k.box(0,.44,.262*d,.58,.128,.055,S.oak,'#bb9169');
                    k.cylinder(.317*d,1.191,.375,.015,.015,.012,'#8a754b','z',S.satin,6);
                }
                for(let i=-1;i<=1;i++){
                    k.box(0,.542,i*.207-.028,.765,.078,.204,S.seatWood[i+1],'#dfbe90');
                    const slat=new T.BoxGeometry(.083,.519,.04).rotateX(.082);
                    k.add(slat,i*.156,.869,.29,0,S.upright,'#d4ad7c');
                }
                k.box(0,.682,.272,.623,.081,.063,S.seatWood[2],'#bc936c');
                k.box(0,1.192,.319,.582,.184,.066,S.seatWood[0],'#d3b185');
                k.box(0,.184,-.268,.607,.049,.042,S.oak,'#bc9871');
                for(let j=0;j<3;j++)k.box(.318,.197+.026*j,-.27,.08,.022,.08,S.linen,'#ccb893');
            });
            k.solid(x,z,.76,.66,.581);
            k.solid(x-.042,z+.304,.71,.102,1.29);
            k.surfaceShadow(x,z,1.47,1.19,.59);
        });
    }
    function deskCorner(k) {
        const {box,plane,solid,glow,cylinder,scene}=k;
        box(.07,.927,-3.45,5.54,.13,1.55,S.oak,'#ffe6c9');
        box(.07,.853,-3.45,5.55,.024,1.57,S.oak,'#945863');
        for(const x of [-2.18,2.28]){
            box(x,.436,-3.55,.87,.872,1.286,S.upright,'#b1a598');
            for(let j=0;j<3;j++){
                box(x,.17+j*.273,-2.889,.78,.247,.055,S.oak,'#d3bca0');
                box(x,.21+j*.273,-2.843,.25,.025,.06,S.satin,'#614f5d');
            }
        }
        solid(.07,-3.45,5.54,1.55,2.18);
        k.surfaceShadow(0,-3.24,6.5,3.6,.68);
        const wallpaper=Desktop.desktop();
        wallpaper.userData.desktop=true;
        crt(k,-.35,1.546,-3.603,wallpaper,'#ffe2bc');
        const computer=Bedroom.computer(k);
        glow(-.35,1.61,-3.21,2.38,1.93,'#8dcfff',.27);
        const capsule=new T.Mesh(new T.CylinderGeometry(.078,.166,.64,10),
            new T.MeshBasicMaterial({color:'#6c7bfa',transparent:true,opacity:.42,depthWrite:false}));
        capsule.position.set(2.37,1.54,-3.54);
        scene.add(capsule);
        cylinder(2.37,1.115,-3.54,.161,.223,.247,'#c89599');
        cylinder(2.37,1.92,-3.54,.066,.1,.174,'#c6b0b1');
        const blobs=[];
        for(let j=0;j<3;j++){
            const blob=new T.Mesh(new T.SphereGeometry(.078,8,7),new T.MeshBasicMaterial({color:j===0?'#f7b8b6':'#adaaff'}));
            blob.scale.set(.89,1.52,.89);
            blob.position.set(2.37,1.45,-3.54);
            blobs.push(blob);
            scene.add(blob);
        }
        const halo=glow(2.37,1.57,-3.49,1.98,2.28,'#f3b38d',.65);
        return time=>{
            computer(time);
            halo.material.opacity=.43+.17*Math.sin(time*2.1);
            blobs.forEach((blob,i)=>{
                blob.position.y=1.55+Math.sin(time*.93+i*2.43)*.212;
                blob.scale.y=1+.54*Math.cos(time*1.57+i);
            });
        };
    }
    function rooftop(k) {
        const {box,solid,light,cylinder,plane,glow}=k;
        box(13,-.137,-.5,16,.274,19,S.roof,'#b2acb6');
        for(const z of [-10,9]) {
            box(13,.341,z,16,.682,.28,A.concrete,'#999bab');
            box(13,.94,z,16,.053,.081,A.metal,'#b3b6b7');
            for(let i=0;i<=8;i++) box(5+2*i,.681,z,.06,.67,.06,A.metal,'#979ca8');
        }
        box(21,.44,-5.19,.21,.88,9.62,A.concrete,'#a2a5a8');
        box(21,.44,5.91,.21,.88,6.18,A.concrete,'#a2a5a8');
        stairs(k,20.95,1.22,-PI/2,'7F');
        k.part('tank','旧水塔',7,6.54,()=>{
            Furnishings.tank(k,7);
        });
        for(let j=0;j<4;j++)plant(k,19.83,4.75+j*1.01,.8+.35*j);
        k.bench(18.06,7.66,PI);
        for(const z of [-4.1,-1.88]) {
            k.part('ac'+z,'空调机',19.98,z,()=>{
                box(19.98,.67,z,1.51,1.34,1.82,A.metal,'#959ba2');
                for(let i=0;i<10;i++) box(19.21,.13+i*.11,z,.035,.049,1.58,A.metal,'#384453');
                solid(19.98,z,1.56,1.82,1.392);
            });
        }
        const wind=k.part('clothes','晾衣绳',12.81,3.9,()=>Furnishings.laundry(k));
        for(let j=0;j<4;j++) plant(k,6.6+j*1.18,-8.71,1.25+j*.13);
        k.bench(9.03,-7.14,0);
        k.part('radio','天台收音机',14,-7.6,()=>{
            box(14,.452,-7.61,2.8,.904,1.17,A.concrete);
            box(14,.995,-7.61,2.94,.182,1.28,S.oak,'#b7b4a7');
            solid(14,-7.61,2.94,1.28,1.66);
            box(14,1.38,-7.49,1.54,.591,.66,S.planks,'#c9a77e');
            box(13.59,1.385,-7.144,.612,.49,.055,S.vent,'#7d7066');
            for(const x of [13.58,14.42])box(x,1.756,-7.53,.055,.235,.077,A.metal,'#bcb3ad');
            box(14,1.875,-7.53,.92,.074,.101,null,'#52484b');
            plane(14.31,1.493,-7.148,.77,.24,sign('FM  ·  ??.?','MANUAL TUNING','#f5db8c','#44483d',238));
            for(const x of [14.12,14.54]) {
                cylinder(x,1.24,-7.13,.09,.09,.085,'#232f39','z');
                cylinder(x,1.24,-7.083,.069,.069,.019,'#cbc3b5','z');
                box(x,1.269,-7.066,.009,.055,.006,null,'#343038');
            }
            cylinder(15.11,3.32,-7.83,.027,.083,5.33,'#a3a094');
            for(let j=0;j<5;j++) cylinder(15.1,5.7-j*.37,-7.83,.025,.025,1.13+j*.38,'#aaa9ad','x');
            box(15.11,6.03,-7.83,.124,.16,.124,null,'#ff6b8a',0,true);
            glow(15.11,6.03,-7.83,1.17,1.25,'#ff668a',.64);
            glow(14,1.5,-7.01,1.55,1.21,'#ecc277',.31);
        });
        const sparks=fireworks(k);
        return (time,state,view)=>{wind(time,state,view);sparks(time,state.tuned)};
    }
    function fireworks(k) {
        const count=128, pos=new Float32Array(count*3);
        const geom=new T.BufferGeometry();
        geom.setAttribute('position',new T.BufferAttribute(pos,3));
        const sparks=new T.Points(geom,new T.PointsMaterial({color:'#ffb5d7',size:.18,transparent:true,
            blending:T.AdditiveBlending,depthWrite:false,fog:false}));
        sparks.frustumCulled=false;
        k.scene.add(sparks);
        let start;
        return (time,solved)=>{
            sparks.visible=solved;
            if(!solved){start=undefined;return}
            start??=time;
            const elapsed=time-start, n=Math.floor(elapsed/2.54), t=elapsed%2.54;
            sparks.position.set(13+Math.sin(n*5)*8,8.2+Math.sin(n*1.6)*2.54,-19);
            sparks.material.color.set(['#ff96c1','#c3ffe8','#ffd399'][n%3]);
            sparks.material.opacity=Math.max(0,1-t*.42);
            for(let i=0;i<count;i++){
                const a=i*2.4, h=1-2*i/count;
                const r=(1-Math.exp(-t*2.1))*(3.98+.68*Math.cos(i));
                const ring=Math.sqrt(1-h*h)*r;
                pos[3*i]=ring*Math.cos(a);
                pos[3*i+1]=h*r-t*t*.92;
                pos[3*i+2]=ring*Math.sin(a);
            }
            geom.attributes.position.needsUpdate=true;
        };
    }
    function garden(k){
        const {solid,box,cylinder,glow,add,plane,surfaceShadow}=k;
        
        const stalk=(x,z,h)=>{
            cylinder(x,h*.5+.24,z,.014,.033,h,'#676c42','y',null,5);
            for(let j=0;j<7;j++){
                const a=j*2.39,h1=.32+(j+1)*h/8;
                const leaf=new T.OctahedronGeometry(.22);
                leaf.scale(.65,.26,1.49);leaf.rotateX(j%2?.52:-.52);
                add(leaf,x+.146*Math.sin(a),h1,z+.146*Math.cos(a),a,null,j%2?'#809853':'#55734c');
                if(j%3===2)addBall(k,x+.112*Math.cos(a),h1,z+.145*Math.sin(a),.099,j===2?'#d66234':'#b0aa57');
            }
        };
        for(const z of [-9.16,-5.79])for(const x of [-3.13,.08,3.31]){
            k.part('bed'+x+'-'+z,'菜圃',x,z,()=>{
                box(x,.197,z,2.74,.382,1.013,S.oak,'#966b42');
                box(x,.386,z,2.572,.103,.879,null,'#4b3828');
                for(const d of [-1,1])box(x+d*1.11,.202,z,.079,.404,1.083,S.patina);
                for(let j=0;j<6;j++)stalk(x-1.064+j*.421,z+(j%2?.155:-.155),.429+Math.sin(x+j)**2*.81);
                solid(x,z,2.75,1.13,1.35);surfaceShadow(x,z,3.741,1.97,.536);
            });
        }
        const seed=A.textured(96,48,g=>{
            A.rect(g,0,0,96,48,'#b99560');A.rect(g,3,3,90,42,'#ecdab3');
            A.text(g,'西红柿',12,33,24,'#844834',true,'SimSun,serif');
        });
        box(-1.62,.682,-8.71,.043,1.36,.046,S.upright);
        plane(-1.62,1.184,-8.678,.68,.34,seed);
        box(3.86,2.94,-5.23,.47,.368,.235,S.patina);
        box(3.86,2.94,-5.36,.353,.248,.053,null,'#ffdca3',0,true);
        glow(3.86,2.94,-5.46,2.16,1.86,'#efa863',.41);
        k.part('arbor','葡萄架',-1.18,6.47,()=>{
            for(const x of [-4.2,-1.18,1.86]){
                for(const z of [4.784,8.15]){
                    box(x,1.586,z,.141,3.17,.141,S.upright,'#946d45');
                    box(x,.173,z,.36,.346,.36,S.brick);
                    solid(x,z,.374,.374,3.3);
                }
                box(x,3.18,6.47,.14,.16,4.21,S.oak,'#816842');
            }
            for(let j=0;j<14;j++){
                const z=4.485+j*.312;
                box(-1.15,3.273,z,6.952,.101,.092,S.oak,'#97734b');
                for(let i=0;i<18;i++){
                    const x=-4.41+i*.381+.25*Math.sin(7*j+i);
                    const leaf=new T.OctahedronGeometry(.383);
                    leaf.scale(1,.23,.73);leaf.rotateZ(.44*Math.cos(i*4));
                    add(leaf,x,3.13+.132*Math.cos(i+j),z,i+j*.41,null,['#596738','#94a456','#72793c','#3a5e40'][(i+3*j)%4]);
                    if((i*7+j*5)%19===1){
                        cylinder(x,2.931,z,.011,.013,.441,'#476047','y',null,4);
                        for(let n=0;n<12;n++)addBall(k,x+.09*Math.cos(n*2.4),2.88-.027*n,z+.086*Math.sin(n*2.4),.081,n%3?'#71617a':'#423954');
                    }
                }
            }
            for(const x of [-2.74,.37]){
                cylinder(x,2.92,6.38,.011,.011,.64,'#422e22');
                cylinder(x,2.732,6.38,.084,.228,.156,'#647d68','y',S.patina);
                box(x,2.59,6.38,.136,.141,.136,null,'#ffdc9f',0,true);
                glow(x,2.58,6.38,1.84,1.65,'#f6b56a',.5);
            }
        });
        k.part('chess','棋桌和凳子',-2.97,6.32,()=>{
            const cx=-2.97,cz=6.32;
            cylinder(cx,.394,cz,.112,.236,.78,'#846448','y',S.upright);
            cylinder(cx,.818,cz,.866,.861,.109,'#ae8d68','y',S.oak,12);
            for(const z of [cz-1.13,cz+1.23]){
                cylinder(cx,.26,z,.122,.201,.51,'#966b4b','y',S.upright);
                cylinder(cx,.516,z,.31,.274,.097,'#bc8958','y',S.oak,10);
                k.seat(cx,.565,z,z<cz?0:PI,'chess');
            }
            solid(cx,cz,1.72,3.07,1.155);
            for(const z of [cz-.56,cz+.57])cylinder(cx,.974,z,.123,.104,.2,'#c8d7c9','y',S.ivory);
            const chess=A.textured(96,112,g=>{
                A.rect(g,0,0,96,112,'#dabc8a');
                for(let i=0;i<=8;i++)A.rect(g,4+i*11,5,1,101,'#5b402b');
                A.rect(g,4,49,89,12,'#dabc8a');
                for(let i=0;i<=9;i++)A.rect(g,4,5+i*11,89,1,'#5b402b');
                A.text(g,'楚河     汉界',14,58,10,'#633424');
            });
            const board=new T.PlaneGeometry(.7,.814);board.rotateX(-PI/2);
            add(board,cx,.878,cz,0,chess,'#fbe3bc');
            for(const [x,z] of [[0,-4],[1,-3],[-2,-1],[4,1],[2,2],[1,3],[0,4]])
                cylinder(cx+x*.081,.897,cz+z*.082,.039,.039,.035,z<0?'#b44225':'#443628','y',null,8);
            for(const z of [5.08,7.92])plant(k,3.52,z,1.19);
            surfaceShadow(cx,cz,3.28,3.61,.66);
        });
    }
    function apartment(k) {
        const {box,plane,light,solid}=k;
        light(-.47,1.85,-2.92,2.78,'#85c9ff',3.31);
        light(2.41,1.74,-3.12,2.62,'#ffab71',1.25);
        light(-4.16,1.46,-2.898,1.9,'#ffb768',2.42);
        light(-3.02,2.23,-3.86,2.13,'#91baff',.94);
        light(3.85,2.45,1.05,3.28,'#94afc4',1.44);
        light(2.72,2.39,3.57,2.46,'#ffce95',1.12);
        light(14.09,2.51,-7.39,3.95,'#ffb684',1.62);
        light(6.62,2.02,.51,3.67,'#88bfec',1.29);
        light(15.16,2.01,5.12,4.24,'#baaf94',.69);
        light(-1,2.21,2.4,3.38,'#ffc8a0',1.36);
        light(9.2,3.38,4.73,4.7,'#adcdff',.93);
        light(3.86,2.91,-5.59,3.63,'#fed199',1.87);
        light(-2.31,1.81,-6.03,3.72,'#b7cdd1',.82);
        for(const x of [-2.74,.37])light(x,2.58,6.38,2.98,'#ffcf86',2.33);
        // The room sits on the seventh-floor slab. Cladding wraps the window reveals.
        box(8,-.49,-.5,26.3,.44,19.18,A.concrete,'#88847c');
        box(8,-10.16,-.5,26,18.96,19,S.brick,'#655e58',0,true);
        for(const z of [-7.5,6.5]){
            box(.02,-.137,z,10.04,.274,5,S.roof,'#b4ada3');
            box(-4.88,.47,z,.24,.94,5,S.plaster,'#9d9b87');
            box(0,.47,z<0?-9.9:8.9,10,.94,.24,S.plaster,'#9d9b87');
        }
        garden(k);
        box(0,-.135,-.5,10,.27,9,S.planks,'#a39989');
        k.part('ceiling','卧室木顶',0,-.5,()=>{
            // Reserve the beam depth and camera near plane when looking down from the bed.
            solid(0,-.5,10.44,9.44,4.053,3.44);
            box(0,3.82,-.5,10.44,.22,9.44,S.planks,'#bfa488');
            box(0,3.99,-.5,10.61,.125,9.61,S.roof,'#776858');
            for(const z of [-4.73,-2.68,-.5,1.64,3.74])box(0,3.66,z,9.85,.135,.11,S.oak,'#96795d');
        });
        k.part('room','卧室外墙和窗',0,-.5,()=>{
            for(const z of [-5,4])solid(0,z,10.22,.266);
            solid(-5,-.5,.19,9,3.78);
            const wall=(x,y,z,w,h,d,dx,dz)=>{
                box(x,y,z,w,h,d,S.wallpaper,'#e1dcd0');
                box(x+dx*(w*.5+.025),y,z+dz*(d*.5+.025),dx?.052:w,h,dz?.052:d,S.brick,'#b9b6ac');
                if(y-h/2<.04)box(x-dx*(w*.5+.02),.106,z-dz*(d*.5+.02),dx?.064:w,.212,dz?.064:d,S.oak,'#977a67');
            };
            wall(-5,1.89,-.5,.19,3.78,9,-1,0);
            wall(0,1.89,4,10,3.78,.18,0,1);
            for(const [z,w] of [[-2.5,5],[3.08,1.84]]){
                wall(5,1.89,z,.19,3.78,w,1,0);
                solid(5,z,.19,w);
            }
            wall(5,3.252,1.08,.19,1.056,2.16,1,0);
            box(5,2.709,1.08,.31,.115,2.29,S.oak,'#977860');
            for(const z of [-4.79,3.79])cylinderPipe(z);
            function cylinderPipe(z){
                k.cylinder(5.27,1.83,z,.058,.063,3.66,'#afa89c','y',S.patina);
                for(const y of [.56,2.76])box(5.218,y,z,.217,.057,.172,S.patina);
            }
            box(5.171,3.67,-.5,.53,.203,9.44,A.concrete,'#a8acc1');
            const unit=A.textured(136,61,g=>{
                A.rect(g,0,0,136,61,'#cbc4a9');
                for(let j=0;j<13;j++)A.rect(g,4,4+j*4,67,2,'#4a514d');
                A.rect(g,76,4,57,54,'#343a39');
                for(let r=4;r<27;r+=3){
                    g.beginPath();g.arc(105,31,r,0,2*PI);g.strokeStyle='#bdb7a5';g.stroke();
                }
                A.text(g,'清风',41,58,10,'#344d50');
                A.grain(g,136,61,1300,.21);
            });
            box(5.352,2.73,-3.085,.499,.961,2.176,S.ivory,'#aaadad');
            plane(5.611,2.73,-3.085,2.141,.94,unit,PI/2,true);
            for(const z of [-3.85,-2.27])box(5.392,2.202,z,.582,.082,.094,S.patina);
            plane(5.171,1.811,-.609,.63,.367,sign('7 0 1','南 塘 新 村','#cdc5a5','#334d4b',128),PI/2,true);
            box(5.472,2.861,1.076,1.06,.11,2.43,S.patina,'#687965');
            box(5.71,2.774,1.077,.12,.07,1.49,null,'#faddac',0,true);
            k.glow(5.712,2.76,1.08,2.73,1.71,'#fbcab2',.33);
            for (const z of [0,2.16]) box(5,1.38,z,.29,2.76,.13,S.upright,'#996a54');
            wall(0,.69,-5,10,1.38,.19,0,-1);
            wall(0,3.527,-5,10,.506,.19,0,-1);
            for(const side of [-1,1]){
                wall(4.08*side,2.327,-5,1.84,1.894,.19,0,-1);
            }
            box(0,1.41,-4.856,6.4,.154,.37,S.oak,'#bdb3a5');
            Bedroom.windowDress(k);
        });
        Furnishings.bed(k,-3.82,.87);
        const prizes=[1,2,3].map(i=>k.scene.getObjectByName('arcadeBunny'+i));
        k.part('rug','地毯',-.3,.22,()=>Bedroom.rug(k));
        Bedroom.corner(k);
        Bedroom.storage(k);
        WallPrints.bedroom(k);
        plant(k,4.03,-3.74,1.85);
        WallPrints.calendar(k);
        k.part('bookcase','木书柜',-.99,3.5,()=>Furnishings.bookcase(k));
        const desk=k.part('desk','电脑桌',-.35,-3.13,()=>deskCorner(k));
        deskChair(k);
        const show=rooftop(k);
        const below=Layout.editor?null:RoofTown.build(k);
        return (time,state,view)=>{
            below?.(time);
            prizes.forEach((p,i)=>{if(p)p.visible=state.bunny===i+1});
            desk(time);
            show(time,state,view);
        };
    }
    function build(name,k) {
        if(name==='flat'){
            const home=Apartment.build(k,Layout.editor?Furnishings.firmament(k.scene):skyline(k,true,false,true));
            const weather=makeWeather(k,name,Array.from({length:750},()=>[A.rand(),A.rand(),A.rand(),A.rand()]));
            const animate=home.update;
            home.update=(time,state,dt)=>{
                animate(time,state,dt);
                weather(time,state.weather);
            };
            return home;
        }
        if(name==='aero')return Aero.build(k);
        if(name==='ocean')return Ocean.build(k);
        if(name==='harbor'){
            const bay=Harbor.build(k);
            const weather=makeWeather(k,name,Array.from({length:5500},()=>[A.rand(),A.rand(),A.rand(),A.rand()]));
            return {...bay,update(time,state,dt){
                weather(time,state.weather);
                bay.update(time,state,dt);
            }};
        }
        const sky=skyline(k,name==='roof',name==='river');
        const count=name==='river'?4100:name==='street'?5400:2100;
        const seeds=Array.from({length:count},()=>[A.rand(),A.rand(),A.rand(),A.rand()]);
        const walk=name==='river'?River.build(k):null;
        if(walk){
            Harbor.riverGate(k);
            // Extend the same precipitation past the north wall without moving
            // any drops in the playable streets or letting them enter the stairs.
            for(let i=0;i<220;i++){
                const [u,v,d,speed]=seeds[i];
                const x=-7.3+u*14.6,z=-30.12-d*10.7;
                seeds.push([(x+31)/62,v,(z+24)/54,speed]);
            }
            const weather=makeWeather(k,name,seeds);
            return {sky,reflect:walk.reflect,stairwell:walk.stairwell,swing:walk.swing,launch:walk.launch,markers:walk.markers,linkPoles:walk.linkPoles,nets:walk.nets,glider:walk.glider,printPhoto:walk.printPhoto,update(time,state){weather(time,state.weather);walk.update(time,state)}};
        }
        const shopsLevel=name==='street'?street(k):null;
        const animate=shopsLevel?.update||apartment(k);
        const weather=makeWeather(k,name,seeds);
        const icon=A.textured(40,40,g=>{
            const path=[[20,3],[37,20],[20,37],[3,20],[20,3]];
            A.path(g,path,'#513b29',false,6);
            A.path(g,path,'#ffd29a',false,3);
            A.rect(g,17,17,6,6,'#f5ecd7');
        });
        const material=new T.SpriteMaterial({map:icon,transparent:true,depthWrite:false});
        const points=name==='street'?shops.map(shop=>shop.point):[[14,-7.3],[-.35,-3.13]];
        const markers=points.map(([x,z],i)=>{
            const marker=new T.Sprite(material);
            marker.scale.setScalar(.33);
            marker.position.set(x,2.43,z+.26);
            if(name==='street' && i===2) marker.position.z+=.68;
            k.scene.add(marker);
            return marker;
        });
        return {sky,pins:markers,retail:shopsLevel?.retail,update(time,state,dt,view) {
            weather(time,state.weather);
            animate(time,state,view);
            markers.forEach((marker,i)=>{
                marker.visible=name==='street'?!state.clues.includes(i):!state.tuned;
                marker.position.y=(name==='street' && i===2?2.77:2.38)+.053*Math.sin(time*2.2);
            });
        }};
    }
    return { floors, shops, stairs, build, footing };
})();
