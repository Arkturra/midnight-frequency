// 新世纪海底世界 · the aquarium beyond the east garden.
const Ocean=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI,V=T.Vector3;
    const {rect:R,text:write,path:line,textured:paint}=A;
    const floor={id:'A1',name:'新世纪海底世界',detail:'海底隧道 · 海月水母 · 纪念品柜',
        spawn:{x:0,z:13.65,yaw:0,angle:Math.PI,pitch:.055},stairs:[11.44,-15.53],
        rooms:[[-5.8,5.8,12,19],[-2.86,2.86,-12,12],[-6.4,11.8,-22,-12]]};
    const exhibits=[
        {key:'reefSign',at:[-2.44,1.9],label:'听鱼群游过',seal:'洄游',text:'银色的沙丁鱼同时转身，头顶忽然亮了一下。数到第七条蓝倒吊，一整群鱼又回到了身边。'},
        {key:'moonTank',at:[-.73,-18.61],label:'看海月水母',seal:'海月',text:'圆缸里，四瓣淡紫色的小花一开一合。隔着玻璃，小鱼也跟着它们慢慢呼吸。'},
        {key:'souvenirs',at:[5.72,-20.83],label:'翻看镭射明信片',seal:'留念',text:'柜台上留着一张没有署名的明信片。轻轻转动，银色的鱼群就从蓝色里浮了出来。背面写着「明年夏天，我们再来。」'}
    ];
    const vend=[9.47,-20.94],gate=[46,5.76],gateFacing=-P/2;
    function streetExit(spec){
        const a=gateFacing+(spec?.angle||0)*P/180;
        const step=2.94*Math.max(1,spec?.sx||1);
        return {x:(spec?.x??gate[0])+Math.sin(a)*step,z:(spec?.z??gate[1])+Math.cos(a)*step,
            yaw:P-a,angle:a,pitch:-.08};
    }
    const zone=(x,z)=>z>12?['A1','OCEAN WORLD','新世纪海底世界']:z> -12?['A1','BLUE TUNNEL','海底隧道']:
        x>3.25?['A1','SOUVENIRS','海洋纪念品店']:['A1','MOON JELLIES','海月水母厅'];
    const pool='#0f375d',trim='#4384a0',navy='#0a1a39',ice='#8bfbff';
    function grad(g,w,h,colors,across=false){
        const v=g.createLinearGradient(0,0,across?w:0,across?0:h);
        colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));
        g.fillStyle=v;g.fillRect(0,0,w,h);
    }
    function panel(title,sub,ink=ice,bg='#0d345f',w=352){
        return paint(w,80,g=>{
            R(g,0,0,w,80,bg);R(g,5,4,w-10,2,ink);R(g,5,74,w-10,2,ink);
            g.textAlign='center';
            write(g,title,w/2,sub?46:56,Math.min(sub?38:48,(w-12)/title.length),ink);
            if(sub)write(g,sub,w/2,67,15,ink,true,'Consolas');
        });
    }
    function rainbow(title,sub,width=384){
        return paint(width,128,(g,w,h)=>{
            grad(g,w,h,['#fcfee3','#cefff8','#79c4ed']);
            for(let j=0;j<9;j++){
                g.strokeStyle='#fffefa80';g.lineWidth=2;g.beginPath();
                g.arc((j*53+7)%w,(j*79+41)%h,4+j*1.4,0,2*P);g.stroke();
            }
            const fill=g.createLinearGradient(-w*.41,0,w*.41,0);
            ['#135fd4','#08a2be','#209e78','#e29312','#ef517c','#854acf'].forEach((c,i)=>fill.addColorStop(i/5,c));
            g.textAlign='center';
            const size=Math.min(60,(w-24)/title.length);
            g.save();g.translate(w*.5,77);g.transform(1,0,-.14,1,0,0);
            for(const d of [5,3,0])write(g,title,d,d,size,d===5?'#174577':d?'#fffcff':fill,true,'Microsoft YaHei, SimHei');
            g.restore();write(g,sub,w/2,111,19,'#15568f',true,'Consolas');
        });
    }
    const brand=()=>rainbow('新世纪海底世界','NEW CENTURY   •   OCEAN WORLD',512);
    function entrance(k){
        const [x,z]=gate;
        k.part('oceanGate','新世纪海底世界 · 东街入口',x,z,()=>{
            k.local(x,z,gateFacing,()=>{
                k.box(-.51,3.27,-2.5,16.5,6.54,4.56,S.slip,'#436ca2');
                k.box(-.51,6.54,-2.48,16.58,.18,4.96,S.satin,'#699cba');
                k.box(-.51,.35,-.145,16.5,.7,.24,S.slip,'#284773');
                k.box(0,3.4,-.08,7.62,.21,2.31,A.metal,'#437890');
                k.box(0,4.62,-.12,7.35,2.19,.38,S.satin,'#87bbd7');
                k.plane(0,4.62,.083,7.11,1.971,brand());
                for(const d of [-1,1]){
                    k.box(3.49*d,1.7,.06,.49,3.4,.96,S.slip,'#4481a1');
                    k.box(1.65*d,1.62,.26,3.26,3.24,.34,null,'#12345b',0,true);
                    k.box(.71*d,1.49,.447,1.32,2.98,.04,null,'#226486',0,true);
                    k.box(.71*d,.4,.49,1.32,.78,.069,S.satin);
                    k.box(.18*d,1.31,.52,.046,.61,.097,S.satin);
                    k.box(2.17*d,3.24,.52,2.04,.062,.13,null,ice,0,true);
                    k.box(5.68*d,2.27,-.108,3.12,2.05,.283,S.satin,'#9ecbde');
                    k.plane(5.68*d,2.27,.04,2.96,1.85,postcard(d<0?0:1));
                }
                k.box(0,2.44,.485,2.58,.66,.057,null,'#bfdfe6',0,true);
                k.plane(0,2.44,.518,2.51,.595,panel('夜 场 入 口','NIGHT ENTRANCE','#cdffed','#094078',260));
            });
            for(const d of [-1,1])k.glow(x-.69,3.15,z+2.17*d,2.5,1.34,'#55dcff',.44);
            k.solid(x-.19,z,.7,7.47);
            k.solid(x+2.36,z-.51,4.94,16.5);
        });
    }
    // Seamless distorted Voronoi edges. The two different spacings drift independently.
    function causticTexture(){
        const t=paint(256,256,(g,w,h)=>{
            const pixels=g.createImageData(w,h),d=pixels.data,n=7;
            const nodes=Array.from({length:n*n},(_,j)=>[.5+.32*Math.sin(139*j+7),.5+.32*Math.cos(j*813)]);
            for(let j=0;j<h;j++)for(let i=0;i<w;i++){
                const u=i/w*2*P,v=j/h*2*P;
                const x=i*n/w+.21*Math.sin(v*3+u)+.078*Math.cos(7*v+2*u);
                const y=j*n/h+.16*Math.cos(u*4-v)+.063*Math.sin(v*3+u*7);
                const a=Math.floor(x),b=Math.floor(y);
                let first=20,second=20;
                for(let yy=b-1;yy<=b+1;yy++)for(let xx=a-1;xx<=a+1;xx++){
                    const p=nodes[(yy+n)%n*n+(xx+n)%n],dist=(x-xx-p[0])**2+(y-yy-p[1])**2;
                    if(dist<first){second=first;first=dist}else if(dist<second)second=dist;
                }
                const gap=Math.sqrt(second)-Math.sqrt(first);
                const c=186*Math.exp(-gap*gap*190)+68*Math.exp(-gap*gap*16),k=(j*w+i)*4;
                d[k]=.53*c;d[k+1]=c;d[k+2]=Math.min(255,1.19*c);d[k+3]=255;
            }
            g.putImageData(pixels,0,0);
        },true);
        t.magFilter=T.LinearFilter;return t;
    }
    function build(k){
        let seed=20000101;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const {scene,light,glow,solid,surfaceShadow:shadow}=k,updates=[];
        const box=(x,y,z,w,h,d,color,map=null,angle=0)=>k.box(x,y,z,w,h,d,map,color,angle,true);
        const cyl=(x,y,z,r,h,c,segments=24)=>k.add(new T.CylinderGeometry(r,r,h,segments),x,y,z,0,null,c,true);
        const pane=(x,y,z,w,h,map,angle=0)=>k.plane(x,y,z,w,h,map,angle);
        function mesh(geo,material,x,y,z,parent=scene,order=0){
            const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);obj.renderOrder=order;parent.add(obj);return obj;
        }
        function glass(color,opacity,map=null,additive=false){
            const m=new T.MeshBasicMaterial({color,map,transparent:true,depthWrite:false,opacity,side:T.DoubleSide,
                blending:additive?T.AdditiveBlending:T.NormalBlending});
            m.forceSinglePass=true;return m;
        }
        const mosaic=paint(128,128,g=>{
            grad(g,128,128,['#ccebf5','#6daeda','#3372b3','#144071','#416baa','#9cd2eb']);
            for(let i=0;i<16;i++)for(let j=0;j<16;j++){
                R(g,i*8,j*8,8,8,'#092b5266');
                R(g,i*8+1,j*8+1,7,7,'rgba(203,244,255,'+(.1+.43*rand())+')');
                R(g,i*8+1,j*8+1,6,1,'#f2ffff5c');
            }
        },true);mosaic.userData.scale=1.77;
        const rubber=paint(128,128,g=>{
            R(g,0,0,128,128,'#244377');
            for(let i=0;i<128;i+=8)for(let j=0;j<128;j+=8){
                R(g,i+1,j+1,6,6,'#142952');R(g,i+1,j+1,5,5,'#2c4d7f');R(g,i+2,j+1,3,1,'#395588');
            }
            R(g,0,0,128,1,'#142952');R(g,0,0,1,128,'#142952');
        },true);rubber.userData.scale=1.81;
        const tile=paint(96,96,g=>{
            for(let i=0;i<96;i+=32)for(let j=0;j<96;j+=32){
                R(g,i,j,32,32,'#162346');R(g,i+1,j+1,31,31,i===32?'#364478':'#394d83');R(g,i+1,j+1,31,1,'#51689a');
            }
        },true);tile.userData.scale=1.68;
        const shimmer=causticTexture();
        function drift(geo,x,y,z,repeatU,repeatV,opacity,du,dv,color,order=-3){
            const tex=shimmer.clone();tex.repeat.set(repeatU,repeatV);
            const m=glass(color,opacity,tex,true);
            m.vertexColors=geo.hasAttribute('color');
            // Modulate both layers in object space, so light ripples dissolve into
            // the blue at the perimeter instead of revealing a rectangular lid.
            const clock={value:0};
            m.onBeforeCompile=s=>{
                s.uniforms.waveClock=clock;
                s.vertexShader='uniform float waveClock;\nvarying float waveLight;\n'+s.vertexShader.replace('#include <uv_vertex>',`
                    #include <uv_vertex>
                    float t=waveClock;
                    vec2 p=position.xz;
                    vMapUv+=.012*vec2(sin(p.y*2.5+t)+cos(p.x*1.8-t),sin(p.x*2.+p.y+t*.63));
                    waveLight=.78+.22*sin(p.x*1.22+p.y*1.7+t*1.26)*cos(t-.79*p.y);
                    if(modelMatrix[3].y>8.){
                        waveLight*=(1.-smoothstep(5.,10.6,abs(p.x)))*(1.-smoothstep(6.8,12.,abs(p.y)));
                    }
                `);
                s.fragmentShader='varying float waveLight;\n'+s.fragmentShader.replace('#include <map_fragment>',
                    '#include <map_fragment>\n diffuseColor.a*=waveLight;');
            };
            mesh(geo,m,x,y,z,scene,order);
            updates.push(time=>{
                clock.value=time+repeatU*7;
                tex.offset.set(du*time+.021*Math.sin(time*.42),dv*time+.016*Math.cos(time*.67));
                m.opacity=opacity*(.89+.11*Math.cos(time*1.77+repeatV));
            });
            return {tex,clock};
        }
        function flat(w,h){return new T.PlaneGeometry(w,h,Math.ceil(w*2.2),Math.ceil(h*2.2)).rotateX(-P/2)}
        function arc(r,len){return new T.CylinderGeometry(r,r,len,48,1,true,-P/2,P).rotateX(-P/2)}
        function ring(z,r,thick,color){
            const geo=new T.TorusGeometry(r,thick,6,48,P);
            k.add(geo,0,.57,z,0,null,color,true);
        }
        function lightbox(x,y,z,w,h,map,angle=0){
            box(x,y,z,w+.09,h+.092,.14,'#68859a',null,angle);
            box(x+.068*Math.sin(angle),y,z+.068*Math.cos(angle),w+.04,h+.04,.055,'#defff4',null,angle);
            pane(x+.105*Math.sin(angle),y,z+.105*Math.cos(angle),w,h,map,angle);
        }
        for(let z=-12;z<=12;z+=4){
            light(0,3.06,z,4.22,'#50c9ff',1.42);
            for(const d of [-1,1])light(2.61*d,.28,z,2.89,'#26ffe8',1.91);
        }
        for(const x of [-3.5,0,3.5])light(x,2.9,14.4,5.3,'#64c7ff',1.59);
        light(0,2.82,-14,6.61,'#4dc6ff',1.59);
        light(-1,1.5,-18.53,6.42,'#ba53ff',2.68);
        light(5.82,2.84,-19.48,5.63,'#ffda97',2.31);
        light(9.43,1.01,-20,3.2,'#5fb2ff',2.61);
        light(10.68,2.78,-15.52,4.8,'#4affb5',1.62);
        k.box(0,-.114,0,5.91,.228,24,rubber);
        k.box(0,-.121,15.5,11.6,.242,7,tile);
        k.box(2.7,-.121,-17,18.2,.242,10,tile);
        const poolLight=drift(flat(5.72,24),0,.014,0,1.08,4.1,.49,.023,.048,'#68ebff');
        drift(flat(5.72,24),0,.016,0,1.46,5.03,.31,-.036,.016,'#418aff');
        // Carry the same moving light onto the character, leaving the portrait untouched.
        let costume;
        function projectLight(material){
            if(costume)return costume;
            costume=material.clone();
            costume.onBeforeCompile=s=>{
                s.uniforms.poolMap={value:poolLight.tex};
                s.uniforms.poolOffset={value:poolLight.tex.offset};
                s.uniforms.waveClock=poolLight.clock;
                const varying='varying vec2 poolUV;varying float transmission;\n';
                s.vertexShader=varying+'uniform vec2 poolOffset;uniform float waveClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
                    #include <begin_vertex>
                    vec3 hit=(modelMatrix*vec4(position,1.)).xyz;
                    vec2 p=hit.xz+hit.y*vec2(.21,.28);
                    float t=waveClock;
                    vec2 wobble=vec2(sin(p.y*2.5+t)+cos(p.x*1.8-t),sin(p.x*2.+p.y+t*.63));
                    poolUV=(.5+p/vec2(5.72,-24.))*vec2(1.08,4.1)+poolOffset+.012*wobble;
                    transmission=(1.-smoothstep(11.,12.5,abs(hit.z)))*clamp(.34+normal.y,.14,1.);
                `);
                s.fragmentShader=varying+'uniform sampler2D poolMap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
                    float wave=texture2D(poolMap,poolUV).g*transmission;
                    outgoingLight+=vec3(.047,.172,.235)*wave*(.6+outgoingLight);
                    #include <opaque_fragment>
                `);
            };
            return costume;
        }
        for(const d of [-1,1]){
            box(d*2.866,.277,0,.208,.554,24,pool);
            box(d*2.831,.567,0,.299,.072,24,trim);
            box(d*2.736,.22,0,.072,.117,24,'#13baad');
            box(d*2.701,.234,0,.023,.056,24,'#9affd4');
            box(d*2.551,.007,0,.043,.01,24,'#7edccb');
            for(let j=0;j<24;j++){
                const z=j-11.5;
                box(d*2.698,.237,z,.032,.137,.049,'#1e576a');
                box(d*2.48,.009,z,.061,.01,.294,'#3c7e9f');
                if(j%2)glow(d*2.677,.252,z-.45,2.04,.56,'#17ffd2',.44);
            }
        }
        const shield=arc(3.01,24);
        mesh(shield,glass('#5adafe',.045,null,true),0,.57,0,scene,4);
        for(const z of [-12,-7.2,-2.4,2.4,7.2,12]){
            ring(z,3.03,.097,'#164878');ring(z,2.977,.057,'#387e9c');
            ring(z,2.935,.021,'#7acada');
            for(const d of [-1,1]){
                ring(z+d*.068,3.004,.015,'#88d5f1');
                box(d*2.892,.662,z,.36,.33,.31,'#235779');
                box(d*2.702,.65,z,.04,.124,.154,'#6decd8');
            }
        }
        // The tank is a closed volume behind the acrylic half-cylinder.
        const depth=paint(512,256,(g,w,h)=>{
            grad(g,w,h,['#189bd3','#1393cc','#0759a2','#083673','#081951']);
            for(let j=0;j<56;j++){
                const x=rand()*w;
                line(g,[[x,-3],[x+4+rand()*34,-3],[x-70,210],[x-90,210]],'#76f5ff06',true);
            }
            for(let n=0;n<3;n++){
                let y=122+25*n;
                for(let j=0;j<w;j+=4){
                    y=Math.max(105+25*n,Math.min(167+22*n,y+rand()*17-8.5));
                    R(g,j,y,4,h-y,['#095aa14d','#062e727c','#08236894'][n]);
                }
            }
        });
        function traceArch(shape){
            for(let j=0;j<=48;j++)shape.lineTo(-3.024*Math.cos(j*P/48),.57+3.024*Math.sin(j*P/48));
        }
        // The seawater meets the same arch profile at both ends.
        function portal(left,right,bottom,top){
            const shape=new T.Shape();
            shape.moveTo(left,bottom);shape.lineTo(-3.024,bottom);
            traceArch(shape);
            shape.lineTo(3.024,bottom);shape.lineTo(right,bottom);
            shape.lineTo(right,top);shape.lineTo(left,top);shape.closePath();
            return shape;
        }
        for(const d of [-1,1]){
            const end=portal(-11,11,-2.3,9.7);
            const geo=new T.ShapeGeometry(end),{uv,position}=geo.attributes;
            for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+11)/22,(position.getY(i)+2.3)/12);
            k.add(geo,0,0,11.954*d,d===1?P:0,depth,'#ffffff',true);
            pane(11*d,3.7,0,24,12,depth,-d*P/2);
        }
        box(0,9.18,0,22.2,.1,25.5,'#179ad2');
        box(0,-1.86,0,22.4,.23,26,'#092651');
        drift(flat(22,24),0,9.103,0,2.6,3,.46,.021,-.033,'#85fafa',0);
        drift(flat(22,24),0,9.067,0,3.5,4,.28,-.027,.016,'#ccecff',1);
        const beams=paint(128,192,(g,w,h)=>{
            for(let i=0;i<70;i++){
                const x=rand()*w;
                const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#beffff24');v.addColorStop(1,'#95eeff00');
                g.fillStyle=v;g.fillRect(x,0,1+rand()*14,h);
            }
            g.globalCompositeOperation='destination-in';
            const feather=g.createLinearGradient(0,0,w,0);
            for(const [at,alpha] of [[0,0],[.24,.93],[.62,1],[1,0]])feather.addColorStop(at,'rgba(255,255,255,'+alpha+')');
            R(g,0,0,w,h,feather);
            const fall=g.createLinearGradient(0,0,0,h);
            fall.addColorStop(0,'#ffffff00');fall.addColorStop(.195,'#ffffffff');fall.addColorStop(1,'#ffffffff');
            R(g,0,0,w,h,fall);
        });
        beams.magFilter=T.LinearFilter;
        // Face the ray fan toward the viewer in plan only. Its height stays fixed
        // even when looking straight up, and oblique views never see a thin sliver.
        const rays=glass('#64e7ff',.43,beams,true);
        rays.onBeforeCompile=s=>{
            s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                vec2 source=modelMatrix[3].xz;
                vec2 eye=cameraPosition.xz-source;
                vec2 across=vec2(eye.y,-eye.x)/max(.001,length(eye));
                float fall=.5-position.y/9.6;
                transformed.xz=across*position.x*(.58+.54*fall);
                transformed.x+=sign(source.x)*1.72*fall;
            `);
        };
        // Bake the twelve halos in the plane of the water. Camera-facing sprites
        // intersect the surface at grazing angles and leave a straight cut.
        const lamps=[];
        for(const d of [-1,1])for(let j=0;j<6;j++){
            const x=d*(3.41+rand()*2.25),z=-10+j*4;
            lamps.push([x,z]);
            const width=Math.min(2.19+rand()*2.2,Math.abs(z)===10?3.46:4.39);
            const geo=new T.PlaneGeometry(width,9.6,1,8);
            mesh(geo,rays,x,4.235,z,scene,1);
        }
        const halos=paint(528,576,(g,w,h)=>{
            g.globalCompositeOperation='lighter';
            for(const [x,z] of lamps){
                const u=w/2+x*24,v=h/2+z*24;
                const radius=Math.min(2.92,12-Math.abs(z))*24;
                const glow=g.createRadialGradient(u,v,0,u,v,radius);
                glow.addColorStop(0,'#e5fffff5');
                glow.addColorStop(.075,'#acffffc9');
                glow.addColorStop(.23,'#68faff85');
                glow.addColorStop(.53,'#50dcff33');
                glow.addColorStop(.82,'#46ceff09');
                glow.addColorStop(1,'#46ceff00');
                g.fillStyle=glow;g.fillRect(u-radius,v-radius,radius*2,radius*2);
            }
        });
        halos.magFilter=T.LinearFilter;
        mesh(flat(22,24),glass('#ffffff',.97,halos,true),0,9.044,0,scene,2);
        function branch(x,y,z,len,a,tint,n){
            const u=Math.sin(a)*len,v=Math.cos(a)*len;
            const geo=new T.CylinderGeometry(.051*len,.127*len,len,5).rotateZ(-a);
            k.add(geo,x+u*.5,y+v*.5,z,0,null,tint,true);
            if(n>0)for(const s of [-1,1])branch(x+u,y+v,z+rand()*.117,len*(.6+rand()*.2),a*.74+s*(.35+rand()*.54),tint,n-1);
        }
        const blades=[],uv=[],colors=[];
        for(const d of [-1,1])for(let j=0;j<110;j++){
            const x=d*(4.22+rand()*6.3),z=rand()*20.38-10.19;
            const h=.6+rand()*1.38+(Math.abs(x)-3.65)*.235;
            const rock=new T.DodecahedronGeometry(.53+rand()*.83);
            rock.rotateZ(rand()*4);rock.scale(1,h,1.28);
            k.add(rock,x,-1.48,z,0,null,['#0a3361','#175780','#0f435e','#103b6d','#083767'][j%5],true);
            if(j%3===0)branch(x,h*.78-1.69,z,.24+.39*rand(),rand()-.5,['#b25587','#cb7190','#588ecc','#ab6caa','#eb8968'][j%5],3);
            if(j%5===1)for(let b=0;b<6;b++){
                const r=.069+.087*rand(),ht=.26+.61*rand();
                const cup=new T.CylinderGeometry(r,r*.72,ht,7).rotateZ((rand()-.5)*.52);
                k.add(cup,x+rand()-.5,h*.68-1.53+ht*.39,z+rand()-.5,0,null,b%2?'#7969bc':'#4691bd',true);
            }
            if(j%2===0)for(let b=0;b<6;b++){
                const h=1.2+rand()*2.83,a=rand()*2*P,l=rand()*.48-.24;
                const color=new T.Color(['#0d7682','#0d4859','#11717b','#187576','#277d8e'][b%5]);
                const angle=rand()*P*2;
                function leaf(t,s){
                    const f=.081*(1.21-t)*s;
                    blades.push(x+Math.cos(a)*f+l*t*2+Math.sin(t*6+angle)*.18,-1.67+h*t,z+Math.sin(a)*f+.6*t);
                    uv.push(t,angle);colors.push(color.r*(.52+t),color.g*(.52+t),color.b*(.52+t));
                }
                for(let m=0;m<6;m++){
                    const t=m/6,v=(m+1)/6;
                    leaf(t,-1);leaf(t,1);leaf(v,1);leaf(v,1);leaf(v,-1);leaf(t,-1);
                }
            }
        }
        const ribbons=new T.BufferGeometry(),swirl={value:0};
        for(const [attr,data,n] of [['position',blades,3],['color',colors,3],['uv',uv,2]])ribbons.setAttribute(attr,new T.Float32BufferAttribute(data,n));
        const kelp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
        kelp.onBeforeCompile=s=>{
            s.uniforms.tide=swirl;
            s.vertexShader='uniform float tide;\n'+s.vertexShader.replace('#include <begin_vertex>',
                '#include <begin_vertex>\n transformed.z+=.27*uv.x*sin(tide+position.x+uv.y+uv.x*2.);');
        };
        mesh(ribbons,kelp,0,0,0);
        const flecks=new T.BufferGeometry(),seeds=[];
        for(let i=0;i<970;i++)seeds.push((i%2?1:-1)*(3.34+rand()*5.6),rand()*10,rand()*24-12);
        const bubble=paint(16,16,g=>{
            g.lineWidth=2;g.strokeStyle='#bbfcff99';g.beginPath();g.arc(8,8,6,0,2*P);g.stroke();R(g,4,3,5,3,'#ffffff');
        });
        flecks.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
        const motes=new T.Points(flecks,new T.PointsMaterial({map:bubble,size:.062,opacity:.63,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
        motes.frustumCulled=false;scene.add(motes);
        updates.push(time=>{
            swirl.value=time*.74;
            const p=flecks.attributes.position;
            for(let j=0;j<p.count;j++){
                p.setY(j,(seeds[3*j+1]+time*(.176+.082*(j%6)))%10-1.34);
                p.setZ(j,seeds[3*j+2]+.11*Math.sin(time+j));
            }
            p.needsUpdate=true;
        });
        updates.push(Marine.shoals(scene,rand));
        // Each dry-side wall uses one continuous set of tile coordinates.
        const slogan=rainbow('探索蓝色星球 ·','EXPLORE THE BLUE PLANET',390);
        for(const d of [-1,1]){
            const angle=d>0?0:P;
            // The gallery extends east to the exit. Its face is rotated by pi.
            const wall=d>0?portal(-5.8,5.8,0,4.8):portal(-11.8,6.4,0,4.8);
            k.add(new T.ShapeGeometry(wall),0,0,d*12.095,angle,mosaic,'#7da9d0',true);
            for(const s of [-1,1]){
                const x=s*3.775;
                const column=(y,w,h,depth,color,map)=>{
                    box(x,y,d*(12+depth/2),w,h,depth,color,map);
                };
                column(2.32,1.526,4.64,.545,'#9ec5eb',mosaic);
                column(.186,1.61,.372,.59,pool);
                column(3.86,1.618,.136,.62,trim);
                lightbox(x,2.05,12.58*d,1.477,.618,slogan,angle);
            }
            lightbox(0,4.053,12.177*d,4.48,.796,d===1?brand():slogan,angle);
        }
        // Lobby and exit gallery, with framed route maps and tiled service walls.
        function hall(x,z,w,l){
            box(x,4.755,z,w,.164,l,navy);
            for(let j=0;j<w-1;j++)box(x-w/2+.52+j,4.629,z,.091,.097,l,'#183661');
            for(const d of [-1,1]){
                const xx=x+w*.5*d;
                box(xx,2.337,z,.205,4.674,l,'#152957');
                box(xx-d*.102,.567,z,.094,1.136,l,'#5c82a7',mosaic);
                box(xx-d*.149,1.15,z,.127,.068,l,trim);
            }
            for(let i=0;i<2;i++)for(const d of [-1,1]){
                const xx=x+d*w*.305,zz=z+(i-.5)*l*.49;
                box(xx,4.572,zz,1.98,.14,.531,pool);
                box(xx,4.481,zz,1.74,.044,.409,xx>3.5?'#fff1c4':'#83e4ff');
                glow(xx,4.414,zz,2.14,.82,xx>3.5?'#ffe4ba':'#70cfff',.39);
            }
        }
        hall(0,15.5,11.6,7);hall(2.7,-17,18.2,10);
        box(0,2.32,19,11.6,4.64,.2,'#406697',mosaic);
        box(2.7,2.32,-22,18.2,4.64,.2,'#172752');
        const exitSign=panel('↗  安 全 出 口','EMERGENCY EXIT','#dcffce','#138143',288);
        function exitDoor(x,z,a){
            k.local(x,z,a,()=>{
                box(0,1.57,0,3.01,3.14,.22,navy);
                for(const d of [-1,1]){
                    box(.694*d,1.48,.121,1.335,2.92,.094,'#326575');
                    box(.694*d,1.966,.181,1.104,1.51,.041,'#122d46');
                    box(.694*d,1.24,.229,1.22,.103,.093,'#78a9a9');
                    box(.694*d,.219,.182,1.286,.34,.068,'#213852');
                }
                lightbox(0,3.38,.134,2.11,.54,exitSign);
            });
            glow(x+.36*Math.sin(a),3.27,z+.36*Math.cos(a),3.55,1.65,'#50ff9a',.6);
        }
        exitDoor(0,18.8,P);exitDoor(11.59,-15.53,-P/2);
        k.part('reefSign','海洋展签 · 鱼群',-2.44,1.9,()=>{
            for(const dz of [-.523,.523])box(-2.44,.553,1.9+dz,.09,1.106,.085,trim);
            lightbox(-2.44,1.209,1.9,1.61,.506,panel('沙丁鱼  /  蓝倒吊','01   •   THE SILVER SHOAL','#b0fff1','#154375',322),P/2);
            solid(-2.44,1.9,.24,1.66,1.478);
        });
        for(const d of [-1,1]){
            // Both signs point toward the tunnel at -Z, viewed from opposite walls.
            const title=d<0?'海底隧道   ➡\uFE0E':'⬅\uFE0E   海底隧道';
            const way=panel(title,'01   /   OCEAN TUNNEL','#adfff3','#183e70');
            lightbox(5.586*d,2.24,15.63,3.66,.97,way,-d*P/2);
            k.bench(5.08*d,15.56,-d*P/2);
        }
        lightbox(-.73,3.603,-21.77,5.57,.99,panel('海 月 水 母','AURELIA    •    MOON  JELLY','#efceff','#251759'));
        const gallery=panel('海 洋 纪 念 品','OCEAN GIFTS   •   AQUARIUM','#ffe4a4','#4e384e',360);
        lightbox(5.86,3.614,-21.73,5.29,1.172,gallery);
        // Screen-printed wall panels with a sight line to the tank from the seats.
        const wallPrint=paint(512,256,(g,w,h)=>{
            grad(g,w,h,['#071831','#194578','#23588c','#163862','#121e41']);
            for(let i=0;i<34;i++){
                const x=(i*251)%w,y=(i*73)%h;
                g.beginPath();g.arc(x,y,2+i%7,0,P*2);g.strokeStyle='#83fff72e';g.stroke();
                R(g,x-2,y-i%7,2,1,'#eaffff88');
            }
            for(let j=0;j<6;j++)
                line(g,Array.from({length:129},(_,i)=>[i*4,161+14*j+12*Math.cos(i*.064+j*.34)+7*Math.sin(i*.115)]),j%2?'#51c6e06a':'#9b85ee6b',false,3);
            for(let j=0;j<16;j++){
                const x=(j*123)%460,y=77+(j*29)%63;
                line(g,[[x,y],[x+13,y-4],[x+35,y],[x+13,y+4]],'#95e4f176',true);
                line(g,[[x+25,y],[x+38,y+6],[x+38,y-6]],'#95e4f176',true);
            }
            R(g,0,243,w,2,'#73e4e769');
        });
        pane(-6.2,2.885,-17,9.7,3.33,wallPrint,P/2);
        pane(11.6,2.885,-17,9.7,3.33,wallPrint,-P/2);
        for(const x of [-3.33,2.7,8.73])pane(x,2.42,-21.89,6.03,4.5,wallPrint);
        for(const x of [-6.07,-3.56,2.72,8.32,11.47]){
            box(x,2.32,-21.798,.178,4.64,.22,trim);
            box(x,2.31,-21.674,.081,3.83,.03,'#50739a');
        }
        const moonChart=paint(480,256,(g,w,h)=>{
            grad(g,w,h,['#291a5a','#47449f','#1c4167']);
            for(let i=0;i<2;i++){
                g.save();g.translate(i?181:107,i?132:74);g.scale(i?.49:1,i?.49:1);
                g.beginPath();g.ellipse(0,0,74,51,0,P,2*P);
                g.bezierCurveTo(65,8,-65,8,-74,0);g.fillStyle='#e4b9ffb8';g.fill();
                g.strokeStyle='#e5f3ff';g.lineWidth=3;g.stroke();
                for(let n=-5;n<=5;n++){
                    const pts=Array.from({length:24},(_,j)=>[n*11+5*Math.sin(n+j*.48)+j*.41,4+j*(3+((n+5)*7)%4)]);
                    line(g,pts,'#afe6ffbd',false,Math.abs(n)<2?5:2);
                }
                g.restore();
            }
            write(g,'海月水母',233,78,47,'#fff9dc');
            write(g,'A U R E L I A',238,110,24,'#9affff');
            R(g,232,129,210,2,'#93c9f3');
            write(g,'伞盖里藏着的四瓣花',232,164,20,'#dee8ff');
            write(g,'是它特别的记号。',232,193,20,'#dee8ff');
            write(g,'02    /    OCEAN WORLD      A1',229,232,14,'#95dbe9',true,'Consolas');
        });
        k.part('jellyChart','海月水母 · 科普灯箱',-6.05,-17.05,()=>{
            lightbox(-6.05,2.536,-17.05,3.71,1.97,moonChart,P/2);
        });
        k.bench(-5.59,-17.05,P/2);
        const [tx,tz]=exhibits[1].at;
        k.part('moonTank','水母圆缸 · 海月',tx,tz,()=>{
            const r=2.16;
            cyl(tx,.264,tz,r+.235,.528,navy,48);
            cyl(tx,.521,tz,r+.156,.145,'#466284',48);
            cyl(tx,.589,tz,r+.095,.063,'#d58cff',48);
            cyl(tx,.63,tz,r+.02,.05,'#764ec8',48);
            cyl(tx,4.453,tz,r+.232,.455,'#142146',48);
            cyl(tx,4.233,tz,r+.119,.093,'#4970b9',48);
            cyl(tx,4.158,tz,r+.055,.065,'#68a6ec',48);
            cyl(tx,4.131,tz,r-.017,.028,'#333698',48);
            cyl(tx,4.114,tz,1.91,.025,'#4857de',48);
            cyl(tx,4.093,tz,1.858,.03,'#232777',48);
            cyl(tx,.657,tz,r-.032,.022,'#311762',48);
            for(let i=0;i<8;i++){
                const a=P*i/4,x=tx+1.58*Math.sin(a),z=tz+1.58*Math.cos(a);
                cyl(x,4.064,z,.157,.044,'#0c1955',12);
                cyl(x,4.041,z,.111,.029,i%2?'#88d8ff':'#e1a4ff',12);
                glow(x,3.99,z,.86,.63,i%2?'#568dff':'#b253ff',.75);
                cyl(x,.677,z,.112,.031,'#7a4bd1',10);
            }
            const body=new T.Group();body.position.set(tx,0,tz);scene.add(body);
            const water=paint(64,192,(g,w,h)=>grad(g,w,h,['#5368ed','#23259f','#170964','#130947','#341469','#8844ce']));
            const glassWall=new T.CylinderGeometry(r,r,3.53,48,1,true);
            mesh(glassWall,new T.MeshBasicMaterial({map:water,side:T.BackSide}),0,2.39,0,body);
            mesh(glassWall,glass('#806dff',.062,null,true),0,2.39,0,body,4);
            const streak=paint(256,8,g=>{
                for(const x of [10,62,129,193,202]){
                    R(g,x,0,5,8,'#bbdfff22');R(g,x,0,1,8,'#d1ffffa8');
                }
            });
            mesh(glassWall,glass('#addbff',.37,streak,true),0,2.39,0,body,5);
            updates.push(Marine.moonJellies(body));
            const dots=new T.BufferGeometry(),pts=[];
            for(let i=0;i<172;i++){
                const a=rand()*P*2;pts.push(Math.sin(a)*2.03,.7+rand()*3.38,Math.cos(a)*2.03);
            }
            dots.setAttribute('position',new T.Float32BufferAttribute(pts,3));
            body.add(new T.Points(dots,new T.PointsMaterial({size:.023,color:'#98bfff',opacity:.62,transparent:true,depthWrite:false})));
            glow(tx,.69,tz+2.17,4.6,1.13,'#9d41ff',.58);
            lightbox(tx,.304,tz+2.39,1.896,.425,panel('海月水母','02   /   AURELIA','#ffebff','#3b266e',235));
            shadow(tx,tz,6.61,6.61,.81);
            for(let j=-5;j<=5;j++){
                const w=Math.sqrt(2.396**2-(Math.max(0,Math.abs(j)-.5)*.432)**2);
                solid(tx,tz+j*.432,w*2,.432,4.78);
            }
            // Keep the falloff fixed to the round base while the caustic UVs drift.
            const outer=4.16;
            const spill=new T.RingGeometry(r+.12,outer,80,16).rotateX(-P/2);
            const pos=spill.attributes.position,rgba=[];
            for(let i=0;i<pos.count;i++){
                const radius=Math.hypot(pos.getX(i),pos.getZ(i));
                const fade=1-T.MathUtils.smoothstep(radius,r+.35,outer);
                rgba.push(1,1,1,fade);
            }
            spill.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
            drift(spill,tx,.013,tz,2.02,2.02,.36,.015,.023,'#dc72ff');
        });
        // Backlit glass counter. Each row has a different kind of keepsake.
        const [sx,sz]=exhibits[2].at;
        k.part('souvenirs','玻璃柜 · 海洋纪念品',sx,sz,()=>{
            const rim='#a6a995';
            box(sx,.234,sz,4.92,.468,1.13,'#634436',S.upright);
            box(sx,.437,sz,4.96,.075,1.192,rim);
            box(sx,.487,sz,4.82,.063,1.11,'#243d5a');
            const lining=paint(128,96,(g,w,h)=>grad(g,w,h,['#ffe3ac','#a17e6e','#3a5279','#283b54']));
            pane(sx,.933,sz-.529,4.82,.91,lining);
            box(sx,1.416,sz,4.94,.064,1.177,rim);
            box(sx,1.385,sz+.421,4.8,.022,.047,'#ffedb6');
            for(const x of [sx-2.4,sx+2.4,sx+.171]){
                for(const d of [-1,1])box(x,.916,sz+d*.54,.041,1.01,.042,rim);
            }
            const reflections=paint(256,64,(g,w,h)=>{
                R(g,0,0,w,h,'#7dbfff46');
                for(const x of [34,46,136,220])
                    line(g,[[x,0],[x+12,0],[x-7,h],[x-19,h]],'#cdfaff59',true);
                R(g,0,0,w,2,'#ffffff99');
            });
            const showcase=glass('#aadbf5',.24,reflections);
            mesh(new T.BoxGeometry(4.84,.928,1.139),showcase,sx,.925,sz,scene,4);
            mesh(new T.BoxGeometry(4.82,.027,1.073),glass('#defefb',.31),sx,.872,sz,scene,3);
            box(sx,.873,sz+.545,4.85,.034,.026,'#91c0b6');
            for(let i=0;i<4;i++){
                const x=sx+.52+.498*i;
                box(x,1.073,sz+.103,.44,.293,.223,'#f9c026');
                box(x,1.045,sz+.22,.43,.143,.027,'#343640');
                box(x+.13,1.166,sz+.224,.092,.052,.031,'#e6f7e7');
                box(x-.118,1.174,sz+.222,.072,.045,.01,'#13202a');
                box(x-.142,1.237,sz+.091,.077,.034,.064,'#c44724');
                for(const [r,z,c] of [[.093,.25,'#141b29'],[.065,.286,'#b8aaa1'],[.053,.31,'#15293c']])
                    k.add(new T.CylinderGeometry(r,r,.045,12).rotateX(P/2),x,1.061,sz+z,0,null,c,true);
            }
            const glitter=[],bases=[];
            for(let j=0;j<6;j++){
                const x=sx-2.122+.398*j,z=sz+.165;
                box(x,.929,z,.328,.077,.29,'#36729a');
                mesh(new T.BoxGeometry(.299,.31,.264),glass(j%2?'#0096e9':'#2250ee',.55),x,1.119,z,scene,1);
                mesh(new T.BoxGeometry(.313,.359,.277),glass('#98eaff',.33,reflections),x,1.139,z,scene,3);
                box(x,1.275,z,.295,.011,.264,'#71deff');
                box(x-.131,1.14,z+.14,.008,.33,.006,'#beffff');
                const tail=(j%2?1:-1)*.065;
                k.add(new T.OctahedronGeometry(.063).scale(1.03,.53,.44),x,1.12,z+.062,0,null,'#bffff9',true);
                k.add(new T.ConeGeometry(.037,.057,3).rotateZ(P/2*Math.sign(tail)),x+tail,1.12,z+.057,0,null,'#f5e490',true);
                box(x,1.315,z,.301,.018,.267,'#83deff');
                for(let n=0;n<19;n++){
                    glitter.push(x+(rand()-.5)*.253,1+rand()*.237,z+(rand()-.5)*.246);
                    bases.push(glitter[glitter.length-2]);
                }
            }
            const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(glitter,3);geo.setAttribute('position',p);
            const dust=new T.Points(geo,new T.PointsMaterial({color:'#c6ffff',size:.021,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
            dust.renderOrder=2;scene.add(dust);
            updates.push(t=>{for(let i=0;i<p.count;i++)p.setY(i,bases[i]+.021*Math.sin(t*1.47+i));p.needsUpdate=true});
            for(let i=0;i<3;i++){
                const card=postcard(i);card.userData.finish=.62;
                for(let j=0;j<3;j++){
                    const x=sx-2.068+.514*(i+3*j);
                    box(x,.674,sz+.101,.484,.309,.087,'#ddcfaa');
                    pane(x,.68,sz+.15,.467,.285,card);
                }
                const x=sx-1.683+1.56*i;
                box(x,2.123,-21.78,1.451,.975,.11,'#bea87c');
                pane(x,2.12,-21.706,1.389,.904,card);
            }
            lightbox(sx+1.29,1.642,sz+.16,1.69,.373,panel('防水胶片相机','27 EXP    /    ¥ 35','#194262','#ffe286',302));
            solid(sx,sz,4.97,1.23,1.64);shadow(sx,sz,6.29,2.4,.74);
        });
        const [vx,vz]=vend;
        const tray=new T.Object3D(),base=new T.Object3D();
        tray.add(base);base.position.y=-.15;
        k.part('oceanCola','百事可乐 · 海浪贩卖机',vx,vz,()=>{
            const blue='#185bb5',z=vz+.618;
            box(vx,1.414,vz,1.952,2.828,1.22,blue);
            box(vx,.088,vz,1.993,.176,1.243,navy);
            box(vx,2.85,vz,1.986,.098,1.249,trim);
            const pepsi=paint(256,384,(g,w,h)=>{
                grad(g,w,h,['#318aff','#072d8b','#124ea9','#25b8ea']);
                for(let j=0;j<10;j++){
                    const wave=Array.from({length:66},(_,i)=>[i*4,302+j*7+23*Math.sin(i*.084+j*.113)]);
                    line(g,wave,j%3?'#449de2':'#a5ecff',false,j%3?6:3);
                }
                DrinkCans.roundel(g,37,36,29);DrinkCans.roundel(g,62,299,47);
                write(g,'百事可乐',78,45,38,'#f2fbff',true,'Microsoft YaHei');
                write(g,'P E P S I',13,365,16,'#eefcfe',true,'Arial');
            });
            pane(vx,1.47,z,1.906,2.654,pepsi);
            const flavors=['#1746a8','#0e80cc','#d73531','#18866b','#e68c1a'].map((base,i)=>
                paint(96,64,(g,w,h)=>{
                    R(g,0,0,w,h,base);
                    R(g,0,0,w,4,'#dce7ec');R(g,0,h-4,w,4,'#a3b9c9');
                    for(const x of [0,48,96]){
                        g.fillStyle='#f7f2de';g.beginPath();g.arc(x,26,13,0,P*2);g.fill();
                        g.fillStyle=i<2?'#d92e43':'#ffb42c';g.beginPath();g.arc(x,26,12,P,2*P);g.fill();
                        g.fillStyle=i<2?'#093689':'#31956c';g.beginPath();g.arc(x,28,11,0,P);g.fill();
                        R(g,x-11,44,22,4,'#f8faff');
                    }
                    const shine=g.createLinearGradient(0,0,48,0);
                    ['#05082651','#d7ffff53','#202c4518','#000c2b69'].forEach((c,i)=>shine.addColorStop(i/3,c));
                    R(g,0,0,48,h,shine);
                }));
            box(vx,1.666,z+.01,1.797,1.28,.051,'#0d2346');
            box(vx,1.699,z+.053,1.736,1.16,.037,'#87d2f6');
            for(let i=0;i<2;i++){
                const y=1.48+.562*i;
                for(let j=0;j<8;j++){
                    const x=vx-.721+.205*j;
                    k.add(new T.CylinderGeometry(.078,.078,.296,12),x,y,z+.12,0,flavors[(i*3+j)%5],'#ffffff',true);
                    box(x,y-.219,z+.194,.134,.064,.026,'#254374');
                    box(x,y-.219,z+.216,.096,.038,.026,j===7?'#fe7662':'#5dfddd');
                }
                box(vx,y-.209,z+.101,1.744,.137,.162,pool);
                box(vx,y-.143,z+.117,1.744,.015,.178,'#73bed5');
            }
            for(const d of [-1,1])box(vx+d*.886,1.68,z+.104,.052,1.268,.213,navy);
            box(vx+.586,.717,z+.092,.496,.541,.192,navy);
            box(vx+.58,.879,z+.211,.343,.086,.052,'#5affb1');
            pane(vx+.58,.875,z+.24,.31,.077,panel('¥  2.00','','#7bfeba','#0a3538',222));
            box(vx+.581,.688,z+.221,.194,.046,.031,'#ccd7d6');
            for(let j=0;j<6;j++)box(vx+.842,.23+j*.033,z+.013,.145,.016,.04,'#142947');
            box(vx+.206,.345,z+.07,.937,.289,.111,navy);
            box(vx+.206,.2,z+.138,.982,.06,.24,trim);
            scene.add(tray);
            glow(vx,1.874,z+.283,3,2.92,'#41b6ff',.35);
            solid(vx,vz+.087,1.986,1.562,2.925);
            shadow(vx,vz,3.27,2.48,.62);
        });
        const start=new V(),rotation=new T.Quaternion(),scale=new V();
        function fromTray(can,age){
            // The anchor is a child of the editable machine. Blend the one can
            // from its rolling pose into the current camera or character grip.
            if(age<.23){can.visible=false;return}
            if(age>=.81)return;
            const t=age-.23,roll=Math.exp(-6*t),reach=T.MathUtils.smoothstep(age,.49,.81);
            const bounce=.084*Math.abs(Math.sin(t*20+1.48))*Math.exp(-5*t);
            tray.position.set(vx+.16,.312+bounce+.22*reach,vz+.84+.26*reach);
            tray.rotation.set(-P*2*roll,0,P*.5*(1-reach));
            base.updateWorldMatrix(true,false);
            base.matrixWorld.decompose(start,rotation,scale);
            can.position.lerp(start,1-reach);
            can.scale.lerp(scale,1-reach);
            can.quaternion.slerp(rotation,1-reach);
        }
        function update(time){for(const fn of updates)fn(time)}
        update(0);
        return {update,projectLight,fromTray,dispense:()=>DrinkCans.make('cola')};
    }
    function postcard(i){
        return paint(192,120,(g,w,h)=>{
            grad(g,w,h,[['#80fdf3','#086eb2','#082659'],['#9983fd','#452275','#221254'],['#ffe09f','#e67d8b','#343989']][i]);
            for(let j=0;j<7;j++)line(g,[[j*34,0],[j*34+11,0],[j*34-59,120],[j*34-89,120]],'#e8ffff25',true);
            if(i===1){
                for(let j=0;j<3;j++){
                    const x=39+j*51,y=37+(j%2)*19;
                    g.fillStyle='#f9c7ffb9';g.beginPath();g.arc(x,y,19,P,2*P);g.fill();
                    for(let n=-2;n<=2;n++)line(g,[[x+n*5,y],[x+n*5+2,y+13],[x+n*5-3,y+25]],'#e6caff',false,2);
                }
            }else if(i===2){
                g.fillStyle='#ffebad';g.beginPath();g.arc(134,39,27,0,2*P);g.fill();
                R(g,0,56,w,35,'#584e94');
                for(let j=0;j<18;j++)R(g,(j*41)%176,59+j*1.7,6+j,1,j%2?'#faaf95':'#918ee9');
                line(g,[[93,65],[114,13],[114,65]],'#fff9dc',true);
                line(g,[[119,25],[119,62],[137,62]],'#ffeed6',true);
                line(g,[[89,68],[146,68],[135,75],[99,75]],'#183466',true);
                for(const [x,y] of [[26,53],[41,39],[58,47],[69,27]])
                    line(g,[[x-6,y-2],[x,y+1],[x+7,y-3]],'#5b3c6c',false,2);
            }else{
                g.fillStyle='#fff2bd';g.beginPath();g.arc(146,33,18,0,2*P);g.fill();
                for(let j=0;j<10;j++){
                    const x=22+(j*37)%146,y=21+(j*23)%56;
                    line(g,[[x-10,y-6],[x+2,y+4],[x+14,y],[x+2,y-4],[x-10,y+6]],j%3?'#cbfcee':'#fcdf7c',true);
                }
            }
            R(g,0,91,w,29,'#fff3da');g.textAlign='center';
            write(g,['蓝色星球','海月之夜','新世纪海底世界'][i],96,112,17,'#27345a');
        });
    }
    return {floor,exhibits,gate,vend,zone,build,entrance,streetExit,postcard};
})();
