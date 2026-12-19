// 梧桐巷 7 号. The stairwell occupies the middle bay of the rear apartment block.
const Stairwell=(()=>{
    const T=THREE,A=Art,S=Surfaces,PI=Math.PI;
    const treadVariants=9;
    const front=-23.06,back=-29.64,width=3.84,wall=1.75;
    const storey=3.12,half=storey/2,steps=9,tread=.31,run=steps*tread;
    const start=-25.12,turn=start-run,face=front-.1,end=back+.1;
    const scope={x:-.41,z:front-.146,floor:storey*3};
    const room=[-width/2,width/2,back-.11,front+.16];
    const inside=(x,z)=>Math.abs(x)<width/2&&z<front+.04&&z>back-.1;
    const approach=[406,[-2.48,-18.11,3.41]];
    const atEntry=bank=>bank===approach;
    // The landing's single lens sees both runs. Reuse its position across
    // neighbouring banks so crossing a half-storey cannot itself force a cut.
    const lenses=Array.from({length:7},(_,i)=>[0,i%2?-29.31:-23.35,i*half+2.46]);
    const shots=lenses.map((lens,i)=>[410+8*i,...lenses.slice(Math.max(0,i-1),i+2)]);
    function cameraBank(x,z,ground){
        if(Math.abs(x)<1.56&&z>=front+.04&&z<front+1.71)return approach;
        if(!inside(x,z))return null;
        return shots[T.MathUtils.clamp(Math.round(ground/half),0,6)];
    }
    // Same timber door, seen from opposite sides of the threshold.
    function door301(k,x,y,z,yaw,inside=false){
        const {box,local}=k;
        const root=new T.Group(),hinge=new T.Group();
        root.position.set(x,y,z);root.rotation.y=yaw;
        const d=inside?-1:1;
        k.scene.add(root);root.add(hinge);hinge.position.set(d*.515,.013,.131);
        const panel=A.textured(112,228,(g,w,h)=>{
            let seed=1248;
            const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
            A.rect(g,0,0,w,h,'#75442f');
            for(let i=0;i<1330;i++)A.rect(g,r()*w,r()*h,.6+r(),r()*48,i%2?'#e6b27517':'#190f181c');
            for(const a of [20,121]){
                for(const [n,col] of [[0,'#311c18'],[1,'#ad7451'],[3,'#57321f'],[6,'#291b16'],[7,'#c98f5c'],[8,'#6e422e']]){
                    g.strokeStyle=col;g.lineWidth=1.6;g.strokeRect(9+n,a+n,94-n*2,87-n*2);
                }
            }
            for(let i=0;i<208;i++)A.rect(g,r()*w,h-r()**2*31,1,r()*3,'#f9c39434');
            // Hands have polished the varnish just below the metal escutcheon.
            const hx=inside?101:11;
            const wear=g.createRadialGradient(hx,126,0,hx,126,19);
            wear.addColorStop(0,'#dea36352');wear.addColorStop(1,'#dea36300');
            g.fillStyle=wear;g.fillRect(hx-20,106,40,42);
            for(let i=0;i<16;i++){
                const ax=hx-7+r()*13,ay=129+r()*7;
                A.path(g,[[ax,ay],[ax+r()*4,ay+1.3]],i%3?'#f9c78664':'#2514175c',false,.65);
            }
            g.textAlign='center';
            if(!inside){
                A.rect(g,39,3,34,14,'#244254');g.strokeStyle='#e7e9d3';g.lineWidth=1;g.strokeRect(40,4,32,12);
                A.text(g,'301',56,14,11,'#fff3db');
                A.path(g,[[56,56],[84,84],[56,112],[28,84]],'#aa261c',true);
                A.path(g,[[56,59],[81,84],[56,109],[31,84],[56,59]],'#f8b047',false);
                A.text(g,'福',56,93,23,'#ffcc5e',true,'SimSun,serif');
            }else{
                g.translate(52,78);g.rotate(-.084);
                A.rect(g,-19,-25,38,46,'#eed39a');
                for(let j=0;j<5;j++)A.rect(g,-18,-15+j*8,36,1,'#b6674a99');
                A.text(g,'带钥匙',0,-4,11,'#553929',true,'KaiTi,SimSun');
                A.text(g,'关煤气',0,11,11,'#553929',true,'KaiTi,SimSun');
                A.rect(g,-10,-28,19,7,'#d3b584d0');
            }
        });
        local(x,z,yaw,()=>{
            for(const side of [-1,1]){
                box(side*.553,y+1.12,.081,.088,2.24,.146,S.upright,'#b39b7d');
                box(side*.541,y+1.12,.162,.036,2.24,.022,S.upright,'#c8a784');
            }
            box(0,y+2.238,.092,1.197,.086,.164,S.oak,'#c9a381');
            const spill=A.textured(32,64,g=>{
                const wash=g.createLinearGradient(0,0,0,64);
                for(const [i,c] of (inside?['#9ba5a7','#c1d4c1','#64796a','#5f7159']:['#bb7544','#fff8db','#ffe7ab','#c9854b']).entries())wash.addColorStop(i/3,c);
                g.fillStyle=wash;g.fillRect(0,0,32,64);
            });
            k.plane(0,y+1.11,.074,1.036,2.196,spill);
            box(0,y+.012,.155,1.065,.024,.28,S.oak,'#b4ac91');
        });
        function put(geometry,x,y,z,color,map){
            const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,map:map||null}));
            hinge.add(mesh);mesh.position.set(x,y,z);return mesh;
        }
        put(new T.BoxGeometry(1.028,2.176,.068),-d*.514,1.096,0,'#4c3023');
        put(new T.PlaneGeometry(1.027,2.174),-d*.514,1.096,.035,inside?'#f9e6c8':'#c3af9f',panel);
        put(new T.BoxGeometry(.096,.252,.025),-d*.93,.984,.052,'#715434');
        put(new T.BoxGeometry(.084,.241,.006),-d*.93,.984,.065,'#a07d47');
        for(const [u,v,a,r,c] of [[.512,1.68,.04,.033,'#cca274'],[.512,1.68,.046,.021,'#211c20'],
            [.93,1.019,.076,.037,'#6b4b32'],[.93,1.019,.088,.024,'#ad844b'],
            [.93,.925,.052,.021,'#735537'],[.93,.928,.055,.011,'#34251b']])
            put(new T.CylinderGeometry(r,r,.044,10).rotateX(PI/2),-d*u,v,a,c);
        put(new T.BoxGeometry(.013,.019,.01),-d*.93,.913,.073,'#36201b');
        for(const v of [.878,1.089])put(new T.CylinderGeometry(.006,.006,.005,6).rotateX(PI/2),-d*.93,v,.07,'#594130');
        const lever=put(new T.CylinderGeometry(.021,.024,.081,10).rotateX(PI/2),-d*.93,1.019,.118,'#b8864c');
        const grip=new T.Mesh(new T.CylinderGeometry(.016,.021,.176,9).rotateZ(d*PI/2),new T.MeshBasicMaterial({color:'#c0985a'}));
        grip.position.set(d*.074,0,.043);lever.add(grip);
        const glint=new T.Mesh(new T.BoxGeometry(.112,.005,.008),new T.MeshBasicMaterial({color:'#ddbb7d'}));
        glint.position.set(d*.078,.012,.055);lever.add(glint);
        const bolt=put(new T.BoxGeometry(.026,.042,.031),-d*1.034,1.02,0,'#988362');
        const glow=k.glow(-d*.4,.855,.22,1.3,2.52,inside?'#d4eee2':'#ffcb7b',0,root);
        let start=null,active=false;
        function update(t){
            if(!active)return;
            if(start===null)start=t;
            const delay=t-start,amount=T.MathUtils.smoothstep(delay,.036,.42)*(1-T.MathUtils.smoothstep(delay,.86,1.28));
            hinge.rotation.y=.5*d*amount;
            glow.material.opacity=.32*amount;
            const press=Math.sin(Math.min(1,delay/.198)*PI);
            lever.rotation.z=-d*.45*press;
            bolt.position.x=-d*(1.034-.023*press);
            if(delay>1.28)active=false;
        }
        return {open(){start=null;active=true},update};
    }

    // Use a separate seed: adding chips to a tread must not change trees and windows across town.
    let finishes;
    function materials(){
        if(finishes)return finishes;
        let state=7081;
        const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
        function tile(size,base,draw){
            const t=A.textured(160,160,(g,w,h)=>{
                A.rect(g,0,0,w,h,base);
                draw(g);
            },true);
            t.userData.scale=size;
            return t;
        }
        function chips(g,n,range,colors){
            for(let i=0;i<n;i++){
                const x=rand()*160,y=rand()*160,r=.42+range*rand()**2;
                const color=colors[Math.floor(rand()*colors.length)];
                if(r<1)A.rect(g,x,y,1,1,color);
                else A.path(g,[[x-r,y],[x-r*.35,y-.72*r],[x+.83*r,y-r*rand()],[x+r,y+.38*r],[x,y+.81*r]],color,true);
            }
        }
        function wash(g,x,y,rx,ry,color){
            g.save();g.translate(x,y);g.scale(rx,ry);
            const fade=g.createRadialGradient(0,0,0,0,0,1);
            fade.addColorStop(0,color);fade.addColorStop(1,color.slice(0,7)+'00');
            g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
        }
        function tileWash(g,x,y,rx,ry,color){
            const {width:w,height:h}=g.canvas;
            for(let u=x-w;u<w+rx;u+=w)for(let v=y-h;v<h+ry;v+=h)
                if(u>-rx&&v>-ry)wash(g,u,v,rx,ry,color);
        }
        // Broken flakes have a shadow on the intact edge and a paler coat underneath.
        function flake(g,x,y,w,h,lip,base){
            for(let j=0;j<h;j++){
                const dx=w*(.08+.22*rand()+.52*Math.abs(j/h-.5));
                const span=(w-dx)*(1-rand()*.42);
                A.rect(g,x+dx-1,y+j-1,span+1,2,lip);
                A.rect(g,x+dx,y+j,span,1,base);
            }
            for(let j=0;j<w*.54;j++)A.rect(g,x+rand()*w*1.4,y+rand()*(h+3),1,1,base);
        }
        const stone=tile(1.46,'#a09e93',g=>{
            chips(g,1600,2.1,['#cec9b8','#b4b4a7','#827f78','#71736e','#8a8272','#bdbdb2']);
            chips(g,3500,.54,['#3a3a3639','#ffffee58']);
            for(let i=0;i<17;i++)tileWash(g,rand()*160,rand()*160,12+rand()*20,11+rand()*24,'#634f3325');
        });
        // Matte oil paint. Keep the colour continuous, with a faded band at hand height
        // and a little darkening above the skirting, including on sloped sections.
        const paint=A.textured(768,112,(g,w,h)=>{
            const coat=g.createLinearGradient(0,0,0,h);
            coat.addColorStop(0,'#23503f');coat.addColorStop(.32,'#2c5845');
            coat.addColorStop(.79,'#244f3d');coat.addColorStop(1,'#1d4034');
            A.rect(g,0,0,w,h,coat);
            for(let i=0;i<460;i++)A.rect(g,rand()*w,0,1+rand()*4,h,i%2?'#bfceb003':'#0d171105');
            for(let i=0;i<80;i++)tileWash(g,rand()*w,rand()*h,12+rand()*44,8+rand()*48,
                i%3?'#b6b38709':'#101c1918');
            for(let i=0;i<37;i++){
                const x=rand()*w;
                wash(g,x,94,16+rand()*14,7+rand()*8,'#302d2021');
                if(i%5===0)flake(g,x,90+rand()*7,2+rand()*3,2,'#172e2763','#888e7263');
            }
            for(let i=0;i<9;i++)wash(g,rand()*w,24+rand()*48,26,7,'#e5cd9610');
            for(let i=0;i<2600;i++)A.rect(g,rand()*w,rand()*h,1,1,i%2?'#d8dbbf0d':'#01080718');
        },true);
        // Keep the original plaster and stone patterns independent of the paint and doors.
        state=3487876383;
        const lime=tile(3.07,'#d8cfb5',g=>{
            for(let i=0;i<54;i++){
                const x=160*rand(),y=160*rand(),r=27*rand()+4;
                tileWash(g,x,y,r,r*1.5,'#886e491e');
            }
            chips(g,1400,.47,['#a7927044','#6f614126','#fffcea33']);
            for(let i=0;i<7;i++){
                const x=rand()*160,y=rand()*160;
                A.path(g,[[x,y],[x+3,y-4],[x+2,y-6],[x+7,y-11]],'#6e644360',false,.8);
                if(i%2)flake(g,x-3,y,3+rand()*4,2,'#7e745b63','#b5a98a90');
            }
        });
        const wood=tile(1.32,'#67402b',g=>{
            for(let i=0;i<245;i++)A.rect(g,0,rand()*160,160,1,i%3?'#59281826':'#ffbb8037');
            chips(g,165,.76,['#fac48b75','#42220d67']);
            for(let i=0;i<42;i++)A.rect(g,rand()*160,rand()*160,3+rand()*14,1,'#dfac705a');
        });
        wood.userData.finish=.075;
        // Paint the whole door at 100 px/m. The frame, stiles and raised panels use
        // the same coordinates, so the marks are centred on the actual fittings.
        const doors=A.textured(512,232,g=>{
            for(const [i,base] of ['#704735','#664337','#465853','#49554b'].entries()){
                g.save();g.translate(128*i,0);g.beginPath();g.rect(0,0,128,232);g.clip();
                const metal=i===2,store=i===3;
                const light=metal?'#a39071':'#d89d66',dark=metal?'#764123':'#381d10';
                A.rect(g,0,0,128,232,base);
                for(let j=0;j<(metal?42:149);j++){
                    const x=rand()*128;
                    A.rect(g,x,0,1+rand()*2,232,metal?'#200e0b05':j%2?'#ffdfa506':'#200e0b0b');
                    if(!metal){
                        const y=rand()*232;
                        A.path(g,[[x,y],[x+.72,y-13],[x-.34,y-51],[x,y-74]],j%2?'#ffd2a114':'#290e0a21');
                    }
                }
                // Sun-bleached varnish, rubbed around the lock, dark wax at the joints.
                wash(g,64,97,72,152,metal?'#b5bea92c':'#e5b37830');
                for(let j=0;j<72;j++)wash(g,rand()*128,rand()*232,4+rand()*19,8+rand()*40,
                    j%2?'#4525171c':'#e1bd8513');
                const latch=store?12:23;
                wash(g,latch+4,130,29,34,'#311d178c');
                wash(g,latch+4,132,16,21,light+'76');
                wash(g,64,228,104,38,'#1f1a1378');
                const edges=store?[4,9,118,123]:[6,13,23,105,114,121];
                for(const x of edges){
                    wash(g,x,127,5,169,dark+'44');
                    A.rect(g,x,4,1,222,light+'28');
                    for(let j=0;j<4;j++)A.rect(g,x,rand()*219,1,8+rand()*28,light+'29');
                }
                if(!store)for(const y of [41,116,147,222]){
                    A.rect(g,22,y,84,2,'#1d16105b');
                    A.rect(g,23,y+2,82,1,light+'67');
                }
                for(let j=0;j<6;j++){
                    const x=latch+rand()*13-6,y=134+rand()*13;
                    A.path(g,[[x,y],[x+rand()*5-2,y+rand()*5]],j%3?light+'55':dark+'76',false,.75);
                }
                for(let j=0;j<5;j++)wash(g,24+rand()*76,198+rand()*24,19,6,dark+'34');
                if(metal)for(const x of [13,114])flake(g,x,218,2,3,'#55362878','#aa765590');
                g.restore();
            }
        });
        // Each strip holds a tread (top), its worn lip and its riser (bottom).
        state=4273152848;
        const treads=A.textured(192,64*treadVariants,(g,w)=>{
            g.fillStyle=g.createPattern(stone.image,'repeat');
            g.fillRect(0,0,w,64*treadVariants);
            for(let i=0;i<treadVariants;i++){
                g.save();g.translate(0,64*i);g.beginPath();g.rect(0,0,w,64);g.clip();
                const foot=92+rand()*19;
                A.rect(g,0,39,w,25,'#3e322833');
                wash(g,foot,14,72,31,'#ece3cb46');
                for(const x of [2,190])wash(g,x,32,28+rand()*23,61,'#352c2177');
                for(let j=0;j<110;j++){
                    const x=rand()*w;
                    A.rect(g,x,31+rand()*6,2+rand()*14,5,'#2b201c1e');
                    A.rect(g,x,55+rand()*6,rand()*14,5,'#27211629');
                }
                for(const y of [5,9]){
                    A.rect(g,4,y,184,2,'#3a3730b8');
                    A.rect(g,4,y+2,184,1,'#e4d9b77d');
                    for(let j=0;j<15;j++)A.rect(g,foot+rand()*84-48,y,2+rand()*8,2,'#d8d2bd58');
                }
                A.rect(g,0,39,w,5,'#dfd6bd60');
                A.rect(g,0,44,w,2,'#241d175b');
                for(let j=0;j<2+(i*5)%8;j++)flake(g,rand()*w,39+rand()*4,rand()*5+1,1+rand()*2,'#423b30aa','#938776');
                for(let j=0;j<4;j++){
                    const x=foot-43+rand()*82,y=15+rand()*15;
                    A.path(g,[[x,y],[x+4,y+1],[x+7,y+4]],'#3229205e',false,1.5);
                }
                if(i===1||i===6){
                    const x=i===1?35:152;
                    A.path(g,[[x,1],[x+3,9],[x+1,16],[x+6,20],[x+7,27]],'#41383099');
                    A.path(g,[[x+1,16],[x-4,19],[x-10,27]],'#41383077');
                }
                g.restore();
            }
        });
        const landingStone=A.textured(384,212,(g,w,h)=>{
            g.fillStyle=g.createPattern(stone.image,'repeat');g.fillRect(0,0,w,h);
            for(const x of [0,w])wash(g,x,108,58,271,'#24190887');
            wash(g,192,0,358,38,'#3528128d');
            for(let j=0;j<24;j++){
                const x=24+rand()*(w-62),y=30+rand()*149,d=4+rand()*10;
                A.path(g,[[x,y],[x+d*.5,y+4],[x+d,y+4]],'#38281a48',false,1+rand());
            }
        });
        const panes=A.textured(64,96,(g,w,h)=>{
            const grad=g.createLinearGradient(0,0,0,h);
            grad.addColorStop(0,'#284d76');grad.addColorStop(.6,'#6693ac');grad.addColorStop(1,'#23435a');
            g.fillStyle=grad;g.fillRect(0,0,w,h);
            for(let u=1;u<w;u+=3)A.rect(g,u,0,1,h,'#c1eafa24');
            for(let i=0;i<90;i++)A.rect(g,rand()*w,rand()*h,1,rand()*13,'#aacde921');
        });
        const light=A.textured(64,64,g=>{
            const grad=g.createRadialGradient(32,32,1,32,32,32);
            grad.addColorStop(0,'#fff9d276');grad.addColorStop(.5,'#ffc77341');grad.addColorStop(1,'#ffb79200');
            g.fillStyle=grad;g.fillRect(0,0,64,64);
        });
        return finishes={stone,paint,lime,wood,panes,light,doors,treads,landingStone};
    }
    const iron='#34413b',trim='#213a30',aged='#89978a';
    // The street and rooftop entrances use the same stone, timber and folding gates.
    function masonry(k){
        const {box,add}=k;
        const {stone,paint,lime,wood,treads}=materials();
        // Map by physical width, but always line up the bottom of the paint with the floor.
        let paintOffset=0;
        function coat(geo,span){
            const uv=geo.attributes.uv;
            for(let i=0;i<uv.count;i++)uv.setX(i,paintOffset+uv.getX(i)*span/7.68);
            paintOffset=(paintOffset+.381966)%1;
        }
        function painted(x,y,z,w,h,d){
            const geo=new T.BoxGeometry(w,h,d,Math.ceil(w/.58),2,Math.ceil(d/.58));
            coat(geo,Math.max(w,d));add(geo,x,y,z,0,paint,'#ffffff');
        }
        // Sloped slabs, skirt lines and the paint boundary all use the tread gradient.
        function wedge(x,z0,z1,y0,y1,w,h,tex,color='#ffffff'){
            const length=z1-z0;
            const geo=new T.BoxGeometry(w,h,Math.abs(length),Math.ceil(w/.58),Math.ceil(h/.6),Math.ceil(Math.abs(length)/.51));
            const p=geo.attributes.position;
            if(tex===paint)coat(geo,Math.abs(length));
            for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+p.getZ(i)*(y1-y0)/length);
            geo.computeVertexNormals();
            add(geo,x,(y0+y1)/2,(z0+z1)/2,0,tex,color);
        }
        function rod(a,b,r,col,tex=null,sides=7){
            const p=new T.Vector3(...a),q=new T.Vector3(...b),axis=q.clone().sub(p);
            const geo=new T.CylinderGeometry(r,r,axis.length(),sides);
            // Keep the grain lengthwise all the way up the sloping handrail.
            if(tex===wood){
                const uv=geo.attributes.uv,scale=tex.userData.scale;
                for(let j=0;j<uv.count;j++)
                    uv.setXY(j,uv.getY(j)*axis.length()/scale,uv.getX(j)*2*PI*r/scale+.19*a[1]);
            }
            geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
            p.lerp(q,.5);add(geo,p.x,p.y,p.z,0,tex,col,false,false,tex===wood);
        }
        function stripe(side,z0,z1,y0,y1){
            const x=side*(wall+.06);
            wedge(x,z0,z1,y0+.56,y1+.56,.12,1.12,paint);
            wedge(x,z0,z1,y0+2.12,y1+2.12,.12,2,lime);
            wedge(side*wall,z0,z1,y0+1.122,y1+1.122,.015,.041,null,trim);
            wedge(side*wall,z0,z1,y0+1.175,y1+1.175,.012,.013,null,'#48604e');
            wedge(side*(wall-.018),z0,z1,y0+.055,y1+.055,.049,.202,stone,'#6e736c');
        }
        function rail(x,z0,z1,y0,y1){
            rod([x,y0+.131,z0],[x,y1+.131,z1],.021,iron);
            rod([x,y0+.866,z0],[x,y1+.866,z1],.029,iron);
            rod([x,y0+.922,z0],[x,y1+.922,z1],.055,'#fff1e2',wood,10);
            for(let j=0;j<=steps*2;j++){
                const t=j/(steps*2),z=z0+(z1-z0)*t,y=y0+(y1-y0)*t;
                if(j%2)box(x,y+.503,z,.023,.747,.021,null,iron);
                else{
                    box(x,y+.412,z,.038,.966,.039,null,iron);
                    if(j%6===0)box(x,y+.059,z,.078,.102,.082,S.patina,'#967765');
                }
            }
        }
        function stairRun(x,z0,z1,y,span){
            const dir=Math.sign(z1-z0),rise=half/steps;
            wedge(x,z0,z1,y-.2,y+half-.2,span+.01,.2,lime,'#b8b8b2');
            for(let i=1;i<=steps;i++){
                const h=y+i*rise,z=z0+dir*tread*i;
                // Bevel just the approach edge. Both directions use the same worn strip
                // with the grooves towards the person climbing the stairs.
                const slab=new T.BoxGeometry(span,rise*1.06,tread,6,2,1);
                const pos=slab.attributes.position,uv=slab.attributes.uv,n=slab.attributes.normal;
                const variant=(i*5+Math.round(y/half)*2)%treadVariants;
                for(let j=0;j<pos.count;j++){
                    const x=pos.getX(j),v=pos.getY(j),z=pos.getZ(j);
                    const depth=.5+dir*z/tread;
                    const row=n.getY(j)>.9?1+depth*35:v>.001?39:v<-.001?61:42;
                    const u=Math.abs(n.getX(j))>.9?depth:dir*x/span+.5;
                    uv.setXY(j,u,1-(variant+row/64)/treadVariants);
                    if(depth<.01&&v>.001)pos.setZ(j,z+dir*.011);
                    if(Math.abs(v)<.001)pos.setY(j,rise*.53-.012);
                }
                add(slab,x,h-rise*.53,z,0,treads,'#f3f0e9');
            }
            box(x,y-.084,z0+dir*tread*.25,span+.001,.168,tread*.5,stone);
        }
        function grille(side,z){
            for(let j=0;j<4;j++){
                const u=side*(1.18+j*.066);
                box(u,1.18,z+.184,.029,2.342,.041,null,iron);
                if(j<3)for(let m=0;m<6;m++){
                    const h=.12+m*.359;
                    rod([u,h,z+.211],[u+.066*side,h+.358,z+.211],.009,iron);
                    rod([u,h+.358,z+.216],[u+.066*side,h,z+.216],.009,iron);
                }
            }
            for(const y of [.067,1.09,2.31])box(side*1.278,y,z+.178,.26,.078,.091,S.patina,'#597269');
        }
        return {painted,wedge,rod,stripe,rail,stairRun,grille,half,run,tread,...materials()};
    }
    function build(k){
        const {box,add,plane,cylinder,local,solid,flight}=k;
        const {stone,lime,wood,panes,light,doors,landingStone,painted,rod,stripe,rail,stairRun,grille}=masonry(k);
        const lamps=[];
        let entry;
        function climb(side,z0,z1,y){
            const x=side*.88;
            flight(x,1.76,z0,z1,y,y+half,.3);
            stairRun(x,z0,z1,y,1.735);
            stripe(side,z0,z1,y,y+half);
            rail(side*.081,z0,z1,y,y+half);
        }
        function landing(y,rear){
            const z0=rear?turn:start,z1=rear?end:face;
            flight(0,2*wall,z0,z1,y,y,.19);
            box(0,y-.11,(z0+z1)/2,wall*2,.16,Math.abs(z1-z0),lime,'#b2ae9e');
            // Leave out the last half-tread on the arrival side to avoid coplanar faces.
            for(const side of [-1,1]){
                const cut=rear?side<0:side>0&&y>0;
                const a=z0+(cut?Math.sign(z1-z0)*tread*.5:0);
                const slab=new T.BoxGeometry(wall,.036,Math.abs(z1-a),4,1,4);
                const p=slab.attributes.position,uv=slab.attributes.uv;
                for(let j=0;j<p.count;j++){
                    const u=(p.getX(j)+side*wall/2)/(wall*2);
                    uv.setXY(j,.5+(Math.round(y/half)%2?-u:u),
                        ((z1+a)/2+p.getZ(j)-z0)/(z1-z0));
                }
                add(slab,side*wall/2,y-.018,(z1+a)/2,0,landingStone,'#ffffff');
                for(const lane of [.51,1.51])box(side*lane,y+.001,(z1+a)/2,.013,.003,Math.abs(z1-a),null,'#797568');
                stripe(side,z0,z1,y,y);
            }
            box(0,y+.001,z1+(rear?.242:-.242),wall*2,.003,.019,null,'#797568');
            const tip=z0;
            if(rear||y>0&&y<storey*3){
                rod([-.081,y+.922,tip],[.081,y+.922,tip],.057,'#ffe8cf',wood,10);
                for(const side of [-1,1])add(new T.SphereGeometry(.058,8,6),side*.081,y+.922,tip,0,wood,'#ffe8cf');
            }
        }
        function placard(w,h,background,ink,title,sub='',font='SimSun, serif'){
            return A.textured(w,h,g=>{
                if(background){
                    A.rect(g,0,0,w,h,background);
                    g.strokeStyle=ink;g.lineWidth=1.5;g.strokeRect(3,3,w-6,h-6);
                }
                g.textAlign='center';
                A.text(g,title,w/2,h*(sub?.585:.72),Math.floor(Math.min(h*(sub?.48:.62),(w-12)/title.length)),ink,true,font);
                if(sub)A.text(g,sub,w/2,h*.855,Math.floor(Math.min(h*.2,(w-12)/sub.length)),ink,true,font);
            });
        }
        const address=placard(232,72,'#174d86','#fff7dc','梧 桐 巷   7 号','南 塘 新 村    ·    一 单 元');
        const shutter=placard(120,42,'#39574d','#ffedbe','杂 物 间');
        const fortune=A.textured(64,64,g=>{
            A.path(g,[[32,0],[64,32],[42,54],[39,53],[39,57],[32,64],[0,32]],'#a42717',true);
            g.clip();
            A.path(g,[[32,3],[61,32],[32,61],[3,32],[32,3]],'#dea14d',false,1.5);
            g.textAlign='center';A.text(g,'福',32,44,31,'#efbc64',true,'KaiTi,serif');
            A.rect(g,31,0,1,64,'#68251542');A.rect(g,0,32,64,1,'#ffcf912d');
            for(let i=0;i<84;i++)A.rect(g,(i*29)%61,(i*i*19)%67,1+i%3,1,'#f1d49847');
        });
        function windowWall(y,rear,index){
            // Face into the stairwell. The middle panes look straight through to the city.
            const z=rear?back:front,ry=rear?0:PI,w=rear?2.23:2.11;
            const unit=w/4,sill=.866,head=2.48;
            local(0,z,ry,()=>{
                const part=(x,bottom,h,len,mat)=>box(x,y+bottom+h/2,0,len,h,.198,mat);
                for(const d of [-1,1]){
                    const len=(width-w)/2;
                    painted(d*(w+len)/2,y+.56,0,len,1.12,.198);
                    if(!rear)box(d*(w+len)/2,y+.57,-.12,len,1.14,.051,S.plaster,'#ae9988');
                    part(d*(w+len)/2,1.12,2,len,lime);
                    box(d*(w+len)/2,y+1.12,.105,len,.049,.017,null,trim);
                }
                painted(0,y+sill/2,0,w,sill,.198);
                part(0,head,storey-head,w,lime);
                box(0,y+.091,.119,wall*2,.181,.055,stone,'#676955');
                box(0,y+sill,.084,w+.21,.095,.384,stone,'#eeeeea');
                box(0,y+sill-.068,.131,w+.165,.045,.187,null,'#4f574c');
                for(let i=-2;i<=2;i++)box(i*unit,y+(head+sill)/2,0,.051,head-sill,.102,S.patina,aged);
                for(const dy of [sill+.067,2.067,head-.014])box(0,y+dy,0,w,.057,.094,S.patina,aged);
                for(let i=0;i<4;i++){
                    const px=(i-1.5)*unit;
                    const frosted=i===0||i===3&&index!==3;
                    if(frosted){
                        for(const r of [0,PI])plane(px,y+1.488,r?-.018:.018,unit-.028,1.16,panes,r);
                    }
                    for(const r of [0,PI])plane(px,y+2.277,r?-.014:.014,unit-.022,.389,panes,r);
                }
                // Faded pipework and a guard rail below the opening casement.
                for(const dy of [1.17,1.398]){
                    cylinder(0,y+dy,.044,w*.009,w*.009,w+.18,'#697773','x',S.patina);
                    for(const d of [-1,1])box(d*(w*.5+.055),y+dy,.076,.061,.084,.09,S.patina,aged);
                }
                for(const side of [-1,1]){
                    cylinder(side*1.62,y+1.56,.173,.038,.038,3.12,side<0?'#88918a':'#9c9575','y',S.patina);
                    for(const dy of [.38,2.31])box(side*1.62,y+dy,.153,.127,.048,.151,S.patina,aged);
                }
                const n=rear?index+2:index+1;
                const numeral=placard(80,104,null,'#9d3929',String(n),'','Arial');
                plane(-1.37,y+1.8,.104,.444,.593,numeral,0,true,true);
                if(rear){
                    const arrow=placard(80,43,null,'#a23c27','上 →');
                    plane(-1.37,y+1.488,.105,.429,.221,arrow,0,true,true);
                }
                if(!rear){
                    box(0,y+sill/2,-.12,w,sill,.051,S.plaster,'#ae9988');
                    box(0,y-.044,-.162,width+.021,.113,.189,S.plaster,'#a4a18e');
                }
                if(index!==1||!rear)fern(index===3?-.69:index%2?.77:-.77,y+.913,.19,index);
            });
        }
        function fern(x,y,z,index){
            const pot=['#ad5736','#c5c6ad','#4e7f76','#a57659'][index];
            const rim=['#c67e54','#365b80','#789887','#82523c'][index];
            cylinder(x,y+.095,z,.111,.081,.19,pot,'y',null,12);
            cylinder(x,y+.183,z,.117,.117,.037,rim,'y',null,12);
            cylinder(x,y+.016,z,.106,.113,.033,rim,'y',null,12);
            cylinder(x,y+.091,z,.098,.097,.012,index%2?'#e7ddd4':'#d49167','y',null,12);
            cylinder(x,y+.204,z,.099,.099,.013,'#352d26','y',null,9);
            for(let i=0;i<23;i++){
                const a=i*2.4+index,f=i/22;
                const span=(.26-.203*f)*(.79+.23*Math.sin(i*5))*(Math.cos(a)<0?.5:1);
                const h=.143+.244*f+.084*Math.cos(2*i),dy=.21+y;
                const leaf=new T.PlaneGeometry(1,1,2,6),p=leaf.attributes.position;
                for(let n=0;n<p.count;n++){
                    const t=p.getY(n)+.5,q=p.getX(n),w=.013+(index===2?.089:.054)*Math.sin(PI*t);
                    const lift=h*Math.sin(t*(3.21-1.76*f))-.08*(1-f)*t*t;
                    p.setXYZ(n,q*w,dy+lift+.011*Math.abs(q),.029+span*t*(.55+.45*t));
                }
                leaf.computeVertexNormals();
                const under=leaf.clone();
                under.index.array.reverse();under.computeVertexNormals();
                add(leaf,x,0,z,a,null,['#baca8c','#517d50','#83ad64','#357445'][i%4]);
                add(under,x,0,z,a,null,'#647f42');
            }
            if(index===2||index===3)for(const j of [-1,0,1]){
                const h=y+.624-.039*j*j,a=x+j*.07;
                rod([x,y+.205,z],[a,h,z],.006,'#6f9644');
                for(let i=0;i<5;i++){
                    const dx=.021*Math.cos(2*PI*i/5),dy=.022*Math.sin(2*PI*i/5);
                    add(new T.IcosahedronGeometry(.022),a+dx,h+dy,z+.01,0,null,index===2?'#feaa82':'#fee4b8');
                }
                add(new T.IcosahedronGeometry(.016),a,h,z+.027,0,null,'#f0ac1c');
            }
        }
        function doorPanel(style,x,y,z,w,h,d,tint='#ffffff',floor=0){
            const panel=new T.BoxGeometry(w,h,d,2,Math.ceil(h/.68),1);
            const p=panel.attributes.position,uv=panel.attributes.uv;
            for(let j=0;j<p.count;j++){
                uv.setXY(j,(style+.5+p.getX(j)/1.28)/4,(y+p.getY(j))/2.32);
            }
            add(panel,x,y+floor,z,0,doors,tint);
        }
        function entrance(){
            for(const side of [-1,1]){
                const x=side*1.525;
                box(x,1.24,front,.79,2.48,.201,lime,'#aaa594');
                box(x,.55,front+.028,.8,1.1,.24,S.brick,'#ab9a84');
                painted(x,.557,front-.105,.78,1.114,.021);
                box(x,1.114,front-.124,.79,.047,.038,null,trim);
                solid(x,front,.795,.23,2.49);
                box(side*1.12,1.231,front,.084,2.46,.264,S.patina,'#54635a');
                // Folded steel security grilles stand against the jambs.
                grille(side,front);
            }
            solid(0,front,width,.23,storey*4,2.435);
            box(0,2.77,front,width,.68,.209,lime,'#b8af99');
            box(0,2.417,front,2.32,.07,.256,S.patina,aged);
            box(0,3.048,front+.39,width+.21,.145,1.21,S.plaster,'#938579');
            box(0,2.714,front+.128,1.66,.51,.057,S.patina,'#74838a');
            plane(0,2.711,front+.16,1.616,.483,address);
            box(0,2.947,front+.638,.82,.092,.148,S.ivory);
            box(0,2.887,front+.645,.721,.051,.112,null,'#ffecb8',0,true);
            k.glow(0,2.84,front+.635,1.53,.54,'#ffd883',.36);
            const keypad=A.textured(32,76,g=>{
                A.rect(g,0,0,32,76,'#797e78');A.rect(g,3,3,26,15,'#353731');
                A.rect(g,6,9,6,2,'#ee7247');
                for(let j=0;j<12;j++)A.rect(g,4+j%3*9,23+9*(j/3|0),6,6,'#292e2c');
                for(let i=0;i<4;i++)A.rect(g,5,62+i*3,22,1,'#383825');
            });
            box(1.557,1.43,front+.139,.202,.482,.092,null,iron);
            plane(1.557,1.43,front+.19,.178,.449,keypad,0,true);
            // A locked store under the returning half-flight closes off the low headroom.
            solid(.91,(start+turn)/2,1.68,run,1.32);
            solid(.914,start+.018,1.68,.223,2.817);
            box(.9,1.442,start-.072,1.73,2.884,.135,lime,'#c8bca5');
            painted(.9,.56,start+.013,1.732,1.12,.05);
            box(.9,1.12,start+.043,1.731,.047,.018,null,trim);
            doorPanel(3,.91,1.126,start+.048,1.218,2.252,.049,'#cab6a1');
            doorPanel(3,.91,1.099,start+.083,1.101,2.198,.041);
            for(let j=0;j<12;j++)box(.415+.09*j,1.094,start+.107,.009,2.185,.011,null,'#283930');
            for(const y of [.175,1.009,2.066])doorPanel(3,.91,y,start+.123,1.103,.088,.057,'#d3cfba');
            plane(.913,1.622,start+.134,.544,.19,shutter,0,true);
            box(.389,1.011,start+.156,.279,.077,.025,S.patina,'#c8bda6');
            box(.36,.951,start+.192,.086,.113,.057,null,'#88734e');
            cylinder(.36,.938,start+.224,.009,.009,.01,'#362c20','z',null);
            painted(.028,.56,(turn+start)/2,.112,1.12,run);
            box(-.03,1.12,(turn+start)/2,.024,.047,run,null,trim);
            const infill=new T.BoxGeometry(.112,1,run,1,3,6),p=infill.attributes.position;
            for(let i=0;i<p.count;i++){
                const height=1.748-half*(.5-p.getZ(i)/run);
                p.setY(i,1.12+height*(p.getY(i)+.5));
            }
            infill.computeVertexNormals();
            add(infill,.028,0,(turn+start)/2,0,lime,'#c8bca5');
            cylinder(.037,1.442,start+.066,.046,.046,2.883,'#aca081','y',S.patina);
            for(const h of [.23,1.61,2.595])box(.037,h,start+.08,.124,.037,.091,S.patina);
            box(0,-.083,front+.004,2.21,.166,.211,stone);
        }
        // Small letterpress service stickers, printed together so all of them share a draw.
        // The torn edge cuts through the last digits of the local phone numbers.
        const adverts=A.textured(256,240,g=>{
            const jobs=[
                ['疏通管道','8732 169','#e9dcb5','#9a3424'],
                ['修 彩 电','8065 338','#b5d1ce','#27446a'],
                ['开　锁','8672 619','#e6c773','#552b24'],
                ['换 纱 窗','8614 237','#e6dac5','#35352d'],
                ['送水上楼','8725 460','#c3d6cf','#244f7f'],
                ['旧货回收','8627 167','#e1b098','#612e29']
            ];
            jobs.forEach(([job,tel,paper,ink],i)=>{
                g.save();g.translate(i%2*128,Math.floor(i/2)*80);
                const edge=[
                    [[122,42],[114,46],[110,53],[103,51],[101,59],[90,63],[88,71],[81,70],[79,74]],
                    [[121,71],[102,73],[97,59],[86,54],[77,68],[68,66],[66,72]],
                    [[120,68],[81,72],[54,70],[49,59],[45,62],[35,42],[28,46],[17,40],[4,44]],
                    [[119,74],[114,71],[112,60],[94,48],[89,58],[82,62],[83,73]],
                    [[123,48],[99,47],[93,55],[82,55],[71,69],[67,60],[58,73]],
                    [[122,73],[75,73],[65,67],[48,70],[42,55],[34,58],[28,49],[4,46]]
                ][i];
                const shape=[[4,6],[119,4],...edge];
                if(edge.at(-1)[0]>5)shape.push([7,73],[4,68]);
                g.save();g.translate(2,2);A.path(g,shape,'#22190670',true);g.restore();
                A.path(g,shape,paper,true);g.clip();
                g.textAlign='center';
                if(i===1||i===4){
                    A.rect(g,6,7,113,31,ink);
                }else{
                    g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(9,10,108,59);
                }
                g.font='bold 26px SimHei, "Microsoft YaHei", sans-serif';
                g.fillStyle=i%3===1?paper:ink;g.fillText(job,63,34,104);
                A.rect(g,13,40,99,1,ink);
                A.text(g,tel,63,62,22,ink,true,'Arial');
                for(let j=0;j<156;j++)
                    A.rect(g,(j*37+i*11)%121,(j*j*9+j*17+i*5)%77,1+j%4,1,j%3?'#eee1bd51':'#73402928');
                if(i%2)A.path(g,[[6,5],[23,5],[6,22]],'#c5ac82',true);
                if(i===2||i===5)A.rect(g,23,6,78,4,'#86612e66');
                g.restore();
            });
        });
        function sticker(id,x,y,w,angle){
            const geo=new T.PlaneGeometry(w,w*.625);
            geo.rotateZ(angle);
            const uv=geo.attributes.uv;
            for(let j=0;j<uv.count;j++){
                uv.setXY(j,(id%2+uv.getX(j))/2,(2-Math.floor(id/2)+uv.getY(j))/3);
            }
            add(geo,x,y,.007,0,adverts,'#ffffff',false,true);
        }
        const slips=[
            ['停水通知','本周三上午检修水管','请各户提前蓄水','南塘居委会'],
            ['寻物启事','在楼下拾到一串钥匙','失主请到门卫室认领','七号楼'],
            ['温馨提示','夜深了，轻声上楼','请随手关好单元门','南塘新村']
        ].map(([title,one,two,sign],i)=>A.textured(120,142,g=>{
            A.rect(g,0,0,120,142,i===1?'#deb688':'#e2d3ac');
            g.textAlign='center';
            A.text(g,title,60,32,21,i===2?'#2a4648':'#923c29',true,'SimSun,serif');
            A.rect(g,9,39,102,1,'#906957');
            A.text(g,one,60,66,11,'#46392c',true,'SimSun,serif');
            A.text(g,two,60,86,11,'#46392c',true,'SimSun,serif');
            A.text(g,sign,82,124,9,'#674532');
            A.rect(g,41,1,36,6,'#c69e68ad');
            A.rect(g,0,138,120,4,'#aa87647a');
        }));
        function apartment(side,index){
            const y=index*storey,no=String((index+1)*100+(side<0?1:2));
            const steel=(index+(side>0?1:0))%3===0;
            if(no==='301'){
                entry=door301(k,-wall,y,-24.135,PI/2);
                solid(-wall+.189,-24.135,.386,1.16,y+2.25,y);
                local(-wall,-24.135,PI/2,()=>{
                    box(0,y+.015,.459,.972,.024,.534,S.upholstery,'#974539');
                    for(const h of [.247,.675])box(0,y+.029,h,.898,.004,.021,null,'#e6bb74');
                    box(.699,y+1.336,.042,.114,.156,.06,S.ivory,'#d1c4a3');
                    box(.699,y+1.337,.075,.059,.084,.024,null,'#bfb79d');
                    box(.699,y+1.395,.087,.025,.009,.012,null,'#ffb96c',0,true);
                    box(0,y+.033,.183,1.01,.012,.055,null,'#ffd381',0,true);
                });
                return;
            }
            local(side*wall,-24.135,-side*PI/2,()=>{
                const style=steel?2:(index+(side<0?1:0))%2;
                const base=steel?['#e0e8ea','#ecede1','#e4dacf','#f1eee0'][index]:
                    ['#f1dece','#ffeede','#eff3ec','#e6d9d2'][index];
                const door=(h,z,w,height,d,tint=base)=>doorPanel(style,0,h,z,w,height,d,tint,y);
                door(1.137,.041,1.165,2.28,.096,'#c5bbb1');
                door(1.086,.094,1.014,2.158,.041);
                // Recessed panels, an enamel flat number, a peephole and a latch.
                for(const dy of [.47,1.535]){
                    door(dy,.122,.872,.807,.029,'#c2b6a5');
                    door(dy,.141,.81,.75,.018);
                }
                box(-.413,y+1.016,.132,.103,.24,.042,S.patina,'#d6b37c');
                for(const dy of [.92,1.115])cylinder(-.412,y+dy,.155,.006,.006,.009,'#44382b','z',null);
                cylinder(-.413,y+1.038,.167,.046,.045,.035,'#6f5940','z',null);
                cylinder(-.413,y+1.038,.202,.031,.024,.079,'#b29765','z',null);
                cylinder(-.413,y+1.038,.238,.044,.039,.046,'#907550','z',null,10);
                cylinder(-.413,y+1.038,.261,.031,.034,.008,'#be9f69','z',null,10);
                cylinder(-.413,y+.966,.157,.012,.012,.012,'#2f2c25','z',null);
                box(-.413,y+.955,.157,.011,.024,.01,null,'#2f2c25');
                for(const h of [.365,1.795]){
                    cylinder(.511,y+h,.113,.016,.016,.139,'#897557','y',S.patina);
                    cylinder(.511,y+h,.113,.018,.018,.012,'#3d342b','y',null);
                }
                cylinder(0,y+1.65,.167,.032,.032,.038,'#816953','z',null);
                cylinder(0,y+1.65,.186,.021,.021,.009,'#232627','z',null);
                if(steel){
                    for(let i=-4;i<=4;i++)box(i*.095,y+1.533,.18,.019,.766,.031,null,iron);
                    for(const h of [1.145,1.9])box(0,y+h,.181,.923,.044,.037,null,iron);
                    for(let i=0;i<4;i++)for(const d of [-1,1]){
                        const a=-.38+i*.19;
                        rod([a+d*.095+.095,y+1.3,.209],[a+.095-d*.095,y+1.749,.209],.011,iron);
                    }
                }
                if(index===0&&side===1||index===2||index===3&&side===-1)
                    plane(.015,y+1.415,.226,.48,.48,fortune,0,true,true);
                const plate=placard(74,34,'#1e4c62','#fff3d6',no,'','Arial');
                plane(0,y+2.067,.151,.296,.132,plate,0,true);
                if(index!==1||side<0){
                    box(0,y+.012,.356,.924,.021,.446,S.upholstery,index%2?'#72826d':'#98514b');
                    for(let i=0;i<3;i++)box(0,y+.024,.457+i*.036,.807,.003,.011,null,'#c9ac79');
                }
                box(.699,y+1.336,.042,.114,.156,.06,S.ivory,'#d1c4a3');
                box(.699,y+1.337,.075,.059,.084,.024,null,'#bfb79d');
                if(index===1&&side<0)sticker(3,.773,y+1.58,.275,.057);
            });
        }
        function utilities(index,y,z){
            const side=index%2?-1:1;
            local(side*wall,z,-side*PI/2,()=>{
                box(0,y+1.473,.082,.874,.697,.167,S.patina,'#73867b');
                for(const d of [-1,1]){
                    box(d*.207,y+1.508,.167,.293,.31,.042,null,'#314442');
                    cylinder(d*.207,y+1.508,.202,.121,.117,.047,'#aba991','z',null,12);
                    box(d*.207,y+1.53,.231,.164,.047,.024,null,'#232d2f');
                    for(let j=-2;j<=2;j++)box(d*.207+.029*j,y+1.53,.246,.014,.026,.003,null,j===2?'#bc3223':'#daccaa');
                    box(d*.207,y+1.241,.173,.134,.042,.009,S.paper);
                    cylinder(.308*d,y+2.312,.057,.019,.02,1.044,'#919684','y',S.patina);
                }
                for(let j=0;j<3;j++)box(0,y+1.715+j*.025,.172,.722,.01,.009,null,iron);
                if(index===0)sticker(2,.27,y+.864,.248,-.071);
            });
            local(-side*wall,z,side*PI/2,()=>{
                plane(-.12,y+1.464,.012,.418,.495,slips[index],0,true);
                if(index===1)sticker(4,.286,y+1.369,.269,-.035);
                if(index<2){
                    const stamp=placard(112,60,null,'#ded8ad80',['修家电','配钥匙'][index],'沿 河 路');
                    plane(-.229,y+.711,.009,.394,.205,stamp,0,true,true);
                }
            });
        }
        function fixture(y,z,always){
            cylinder(0,y+2.903,z,.126,.098,.072,'#6e685c','y',null,10);
            cylinder(0,y+2.831,z,.052,.039,.094,'#c9b899','y',null);
            const bulb=new T.Mesh(new T.SphereGeometry(.091,10,6),new T.MeshBasicMaterial());
            bulb.position.set(0,y+2.743,z);bulb.scale.y=1.22;k.scene.add(bulb);
            const halo=k.glow(0,y+2.725,z,1.61,1.2,'#ffb559',.68);
            const pool=new T.Mesh(new T.PlaneGeometry(3.12,1.64),new T.MeshBasicMaterial({
                map:light,transparent:true,depthWrite:false,blending:T.AdditiveBlending
            }));
            pool.rotation.x=-PI/2;pool.position.set(0,y+.009,z);k.scene.add(pool);
            lamps.push({y,z,always,halo,pool,bulb,until:-1});
        }
        let glint;
        function windowsillToy(){
            // The eyepiece faces the returning flight. The tube rests on two fat end rings.
            const paper=A.textured(128,180,(g,w,h)=>{
                A.rect(g,0,0,w,h,'#165786');
                for(let i=0;i<5;i++){
                    const y=91+i*4;
                    A.path(g,[[0,y+21],[35,y+10],[94,y+13],[128,y-3]],
                        ['#ef6041','#ffc337','#ffecb2','#4ac5a4','#3986b1'][i],false,5);
                }
                for(let i=0;i<31;i++){
                    const u=i*73%121+4,v=(i*i*53+19)%169+3,r=2+i%5;
                    A.path(g,[[u,v-r],[u+1,v-1],[u+r,v],[u+1,v+1],[u,v+r],[u-1,v+1],[u-r,v],[u-1,v-1]],i%2?'#f8d763':'#bbf9ff',true);
                }
                A.path(g,[[15,62],[108,55],[118,83],[22,94]],'#bb3f30',true);
                g.save();g.translate(65,84);g.rotate(-.103);
                g.textAlign='center';
                A.text(g,'万花筒',1,2,27,'#542c44',true,'SimHei, sans-serif');
                A.text(g,'万花筒',0,0,27,'#fff3ae',true,'SimHei, sans-serif');
                g.restore();
                for(const x of [3,120]){
                    A.rect(g,x,0,5,h,'#efbd45');
                    A.rect(g,x+2,0,1,h,'#fff1b8');
                }
                for(let i=0;i<350;i++)A.rect(g,(13*i)%127,(i*i*17+i)%179,1+i%3,1,'#efecbd26');
            });
            const top=scope.floor+.9135,axis=top+.106,angle=PI+.256;
            local(scope.x,scope.z,PI+.03,()=>{
                box(0,top+.002,0,.492,.004,.227,null,'#456a6b');
                box(0,top+.013,0,.484,.018,.218,S.paper,'#d9c9a9');
                box(0,top+.024,0,.492,.004,.227,null,'#548787');
                box(0,top+.013,.113,.492,.026,.008,null,'#395356');
            });
            local(scope.x,scope.z,angle,()=>{
                const tube=new T.CylinderGeometry(.071,.071,.33,20,3,true,-PI);
                const uv=tube.attributes.uv;
                for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),1-uv.getX(i));
                tube.rotateZ(-PI/2);
                add(tube,0,axis,0,0,paper,'#ffffff');
                const cap=(x,r,w,c)=>cylinder(x,axis,0,r,r,w,c,'x',null,20);
                for(const d of [-1,1]){
                    cap(d*.165,.075,.018,'#eab856');
                    cap(d*.187,.080,.038,'#ae392b');
                    cap(d*.203,.081,.006,'#e76146');
                    cap(d*.174,.081,.005,'#e76146');
                }
                cap(.207,.063,.003,'#eedc9d');
                cap(-.211,.061,.016,'#59293a');
                cap(-.221,.051,.007,'#e9ab45');
                cap(-.226,.031,.006,'#402035');
                cap(-.23,.018,.004,'#11243c');
                add(new T.IcosahedronGeometry(.005,0),-.234,axis+.006,.005,0,null,'#c4fcff',true);
            });
            const contact=k.surfaceShadow(scope.x,scope.z,.562,.192,.71);
            contact.position.y=top+.027;
            contact.rotation.order='YXZ';contact.rotation.y=angle;
            const star=A.textured(32,32,g=>{
                A.path(g,[[16,0],[19,13],[31,16],[19,19],[16,32],[13,19],[1,16],[13,13]],'#ffdf80',true);
                A.rect(g,14,14,5,5,'#ffffff');
            });
            glint=new T.Sprite(new T.SpriteMaterial({map:star,transparent:true,depthWrite:false}));
            glint.position.set(scope.x+.18,axis+.103,scope.z-.086);
            glint.layers.set(1);glint.scale.setScalar(.113);
            k.scene.add(glint);
        }
        k.part('stairwell','梧桐巷 7 号 · 楼梯间',0,(front+back)/2,()=>{
            for(let i=0;i<4;i++){
                const y=storey*i;
                k.light(.16,y+2.584,-24.04,2.658,'#ffd197',i===0?.77:1.18);
                if(i<3)k.light(-.13,y+half+1.63,-29.29,2.92,'#92c5fa',1.49);
                if(i)k.light(-.1,y+1.66,-23.36,2.49,'#8bc4f1',.72);
            }
            for(const side of [-1,1]){
                box(side*1.856,6.241,(face+end)/2,.161,12.48,face-end,lime);
                solid(side*1.858,(face+end)/2,.221,face-end,12.6);
            }
            solid(0,back,width,.218,12.6);
            solid(0,(start+turn)/2,.148,run+.098,12.46);
            box(0,.77,back,width,1.58,.202,S.plaster);
            box(0,11.7,back,width,1.56,.202,lime);
            box(0,12.42,(front+back)/2,width,.216,front-back+.235,S.plaster);
            solid(0,(front+back)/2,width,front-back,12.53,12.22);
            entrance();
            local(-wall,start-.99,PI/2,()=>{
                sticker(0,0,1.956,.318,-.043);
                sticker(1,.154,1.516,.218,.087);
            });
            local(wall,turn+1.05,-PI/2,()=>sticker(5,0,storey+half+1.96,.268,-.089));
            for(let i=0;i<4;i++){
                const y=storey*i;
                landing(y,false);
                for(const side of [-1,1])apartment(side,i);
                fixture(y,-24.105,i===0);
                if(i)windowWall(y,false,i);
                if(i===3)break;
                climb(-1,start,turn,y);
                landing(y+half,true);
                climb(1,turn,start,y+half);
                windowWall(y+half,true,i);
                fixture(y+half,-28.672,false);
                utilities(i,y+half,-28.692);
            }
            windowsillToy();
            // Protect the open edge above the last flight.
            const y=storey*3;
            solid(-.9,start,1.756,.094,y+1.06,y-.018);
            for(let j=0;j<11;j++)box(-1.692+j*.163,y+.481,start,.027,.956,.032,null,iron);
            for(const h of [.12,.874])box(-.872,y+h,start,1.74,.038,.039,null,iron);
            box(-.874,y+.928,start,1.761,.081,.101,wood);
        });
        const spec=Layout.config.levels.river?.stairwell;
        const top=(spec?.sy??1)*scope.floor+(spec?.y??0);
        const a=(spec?.angle??0)*PI/180;
        function landingPoint(x,z){
            const u=x*(spec?.sx??1),v=(z-(front+back)/2)*(spec?.sz??1);
            return {x:(spec?.x??0)+Math.cos(a)*u+Math.sin(a)*v,z:(spec?.z??(front+back)/2)-Math.sin(a)*u+Math.cos(a)*v};
        }
        const stairY=(spec?.sy??1)*storey*2+(spec?.y??0);
        const returnPose={...landingPoint(-.67,-24.1),yaw:PI/2-a,angle:a+PI/2,pitch:-.12,stairY};
        const door=landingPoint(-wall+.16,-24.135);
        function atDoor(s,height){
            return !spec?.deleted&&Math.abs(height-stairY)<.07&&Math.hypot(s.x-door.x,s.z-door.z)<1.84;
        }
        function update(time,s,height,moving){
            entry.update(time);
            glint.visible=height>top-.99&&height<top+.06;
            if(glint.visible)glint.material.opacity=.26+.7*Math.pow(.5+.5*Math.sin(time*2.8),3);
            for(const lamp of lamps){
                if(inside(s.x,s.z)&&Math.abs(lamp.y-height)<1.23&&Math.abs(lamp.z-s.z)<2.55&&moving)
                    lamp.until=time+7;
                const power=lamp.always||time<lamp.until?1:.08;
                lamp.halo.material.opacity=.59*power;
                lamp.pool.material.opacity=.48*power;
                lamp.bulb.material.color.setHex(power===1?0xffefd1:0x948e7f);
            }
        }
        return {update,top,atDoor,returnPose,openDoor:entry.open};
    }
    return {front,width,room,run,inside,build,cameraBank,atEntry,scope,door301,masonry};
})();
