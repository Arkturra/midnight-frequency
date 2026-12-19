// The winter garden is one continuous walk from the desktop, including both landings.
const Aero=(()=>{
    const T=THREE,H=Horizon,V=T.Vector3,A=Art,P=Math.PI,{clamp,smoothstep:smooth}=T.MathUtils;
    const floor={id:'XP',name:'视窗彼岸',detail:'月光草坡 · 双翼玻璃中庭',stairs:[0,32.3],
        spawn:{x:0,z:28,yaw:0,pitch:.095,angle:P},rooms:[[-44,44,-46,50]]};
    const memories=[
        ['window0',5,20,'夜风.wav','我把窗外的风录进电脑，留了一点空白。戴上耳机，就能听见那年夏天的虫鸣。'],
        ['terminal',3.35,-9.85,'温室里的雨','屏幕显示，今晚的降水概率是零。水柱还在冒泡，叶梢落下了第一滴雨。'],
        ['upper',0,-27.5,'视窗彼岸','原来那片草坡还有另一面。把桌面最小化，卧室里那盏灯还亮着。']
    ];
    const inner=H.radius,{rampX,upperFlight:lift,levels}=Conservatory;
    const inside=(x,z)=>H.garden.distance(x,z)<0;
    const lane=(x,flight)=>Math.abs(Math.abs(x)-flight.x);
    const lower={x:rampX,start:-10,end:-22.75};
    const onRamp=(x,z)=>lane(x,lower)<.88&&z<=lower.start&&z>=lower.end;
    // The same eased profile drives the tread mesh, handrails, feet and camera.
    function stepHeight(z,flight=lower){
        const high=flight===lift,base=high?levels[0].y:0;
        const run=Math.abs(flight.end-flight.start),u=clamp((z-flight.start)*(high?1:-1),0,run);
        const flat=high?.31:.58,ease=high?.55:.86;
        const d=Math.max(0,Math.min(u,run-u)-flat);
        const h=(d<ease?d*d/(2*ease):d-ease*.5)*(levels[+high].y-base)/(run-2*flat-ease);
        return u<run*.5?base+h:levels[+high].y-h;
    }
    function zone(s){
        if(!inside(s.x,s.z))return ['XP','STAR PRAIRIE','视窗彼岸'];
        if(s.upper==='terrace')return ['03','WIND TERRACE','听风平台'];
        if(s.deck)return ['02','SKY GARDEN','月光回廊'];
        return ['01','GLASSHOUSE','双翼玻璃中庭'];
    }
    function walk(x,z,s,open){
        if(s.deck){
            const gap=lane(x,lift);
            if(s.upper==='lift')return gap<.85&&x*s.x>0&&z>=lift.start-.23&&z<=lift.end+.23;
            if(s.upper==='terrace'){
                if(gap<.85&&s.z>=lift.end&&z<=lift.end+.04&&z>=lift.end-.23)return true;
                if(gap<1.26&&z<lift.end&&z>lift.opening-.26)return false;
                return Conservatory.onGallery(x,z,1);
            }
            if(gap<.85&&s.z<=lift.start&&z>=lift.start-.16)return true;
            // The last part of the upper flight is high enough to walk underneath.
            if(gap<1.17&&z>lift.start-.04&&z<lift.start+4.66)return false;
            if(lane(x,lower)<.88&&z<=-22.34&&z>=-24.57)return true;
            if(lane(x,lower)<1.22&&z>lower.end)return false;
            return Conservatory.onGallery(x,z);
        }
        if(onRamp(s.x,s.z)){
            if(onRamp(x,z))return Math.sign(s.x)===Math.sign(x);
            return z>=lower.start||z<=lower.end;
        }
        if(onRamp(x,z))return s.z>=lower.start-.08;
        if(lane(x,lower)<1.13&&z< -10.16&&z> -23.06)return false;
        if(Math.abs(z-Conservatory.wallZ)<.36&&Math.abs(x)<2.3&&Math.abs(x)+.24>open*2.12)return false;
        return true;
    }
    function ground(s,x=s.x,z=s.z){
        if(s.upper==='lift')return stepHeight(z,lift);
        if(s.deck)return levels[s.upper==='terrace'?1:0].y;
        return onRamp(s.x,s.z)?stepHeight(z):H.height(x,z);
    }
    // Check the camera boom against the actual inclined treads, not a tall
    // bounding box: both the underpass and the opening in 3F must stay clear.
    function blocked(x,y,z){
        for(const flight of [lower,lift]){
            const d=lane(x,flight);
            if(d>1.12||z<Math.min(flight.start,flight.end)-.13||z>Math.max(flight.start,flight.end)+.13)continue;
            const offset=y-stepHeight(z,flight);
            if(offset>-.62&&offset<(d>.76?1.03:.23))return true;
        }
        const dx=lane(x,lift);
        if(dx<1.12&&Math.abs(z-lift.opening)<.16&&y>7.74&&y<9.49)return true;
        if(dx<.89&&z>lift.opening+.12&&z<lift.end-.12)return false;
        for(const l of levels){
            if(y<l.y-.62||y>l.y+.14)continue;
            const r=inner(x,z);
            if((r>l.radius-.28&&r<Conservatory.outer+.17&&z+17<Math.abs(x)*Math.tan(l.extension))||
                Math.hypot(Math.abs(x)-l.x,z-l.z)<l.cap+.14)return true;
        }
        return false;
    }
    // The switchback overlaps a walkable patch on 2F. Change level only at a comb plate.
    function cross(s,prev){
        if(s.deck&&lane(s.x,lift)<.85){
            if(s.upper==='lift'){
                if(s.z>=lift.end)s.upper='terrace';
                else if(s.z<=lift.start)s.upper=null;
            }else if(s.upper==='terrace'?prev>=lift.end&&s.z<lift.end:prev<=lift.start&&s.z>lift.start){
                s.upper='lift';
            }
        }else if(!s.upper&&lane(s.x,lower)<.88){
            if(prev>=lower.end&&s.z<lower.end)s.deck=true;
            if(prev<lower.end&&s.z>=lower.end)s.deck=false;
        }
    }
    function carry(s,dt){
        const high=s.upper==='lift';
        if(!high&&(s.deck||!onRamp(s.x,s.z)))return;
        const prev=s.z;
        s.z+=(high?1:-1)*Math.sign(s.x)*dt*.98;
        cross(s,prev);
        return s.z!==prev;
    }
    // Bake sky fill, blue spill from the water columns and pools of warm-white light
    // into the architecture. Keep signs and luminaires independent of this lighting.
    function tint(x,y,z,n,c){
        const side=Math.abs(n.y)<.55;
        const rim=side?.27*Math.pow(Math.abs(n.x*.75+n.z*.66),12):0;
        const dist=Conservatory.waterDistance(x,z,y>=Conservatory.levels[0].y);
        const blue=Math.exp(-.055*dist*dist);
        const wall=Math.min(1,Math.abs(z+4)*.6);
        const top=.9+.1*Math.cos(x*.91+z*.38);
        const downlight=.48+.46*Math.max(0,n.y)+.13*n.z+.09*n.x;
        let diffuse=(downlight+rim)*top*(.68+smooth(y,.04,1.17)*.32)*(.73+.27*wall);
        if(c.b>.905&&c.r<.43)diffuse=.96;
        const glow=.22*blue+.09*Math.pow(Math.sin(.52*x+.47*z+1.8*y),8);
        const shelter=smooth(inner(x,z),7.2,12.3)*.119;
        return [diffuse*.89+glow*.13+shelter,diffuse*.957+glow*.39+shelter*.842,diffuse+glow*.62+shelter*.42];
    }
    // Use one planar reflection for the entire tiled floor. No nested mirror passes.
    function mirror(scene,pal,land){
        const target=new T.WebGLRenderTarget(480,360);
        const cam=new T.PerspectiveCamera(),dir=new V(),live={value:0};
        const mat=pal.shader(`
            uniform sampler2D image;uniform float live;uniform vec2 waterCenter;
            varying vec4 clip;
            void main(){
                vec2 p=wp.xz;
                vec2 f=abs(fract((p+vec2(0.,.5))/1.62)-.5);
                vec2 uv=.5+clip.xy/clip.w*.5;
                vec3 view=normalize(wp-cameraPosition);
                vec3 reflection=pow(max(texture2D(image,vec2(1.-uv.x,uv.y)).rgb,vec3(0.)),vec3(.4545));
                float shine=.33+.38*pow(1.-abs(view.y),2.);
                float r=length(p+vec2(0.,17.));
                vec3 base=mix(vec3(.31,.525,.605),vec3(.75,.78,.763),smoothstep(1.,11.,r));
                base+=.052*vec3(1.,.79,.47)*sin(p.x*3.2+sin(p.y*4.)*.16)*smoothstep(6.,10.,r);
                vec3 color=mix(base,reflection,shine*live);
                float seam=smoothstep(.49,.499,max(f.x,f.y));
                color*=1.-seam*.075;
                color+=vec3(.035,.039,.041)*pow(noise2(p*13.),6.);
                vec2 delta=vec2(abs(p.x),p.y)-waterCenter;
                float pool=exp(-.29*dot(delta,delta));
                color+=(vec3(.05,.225,.25)+lightNet(p*1.27)*.31)*pool;
                color+=lightNet(p*.86)*(.036+.05*abs(view.y));
                color+=vec3(.17,.285,.29)*max(0.,1.-abs(r-4.15)*22.);
                color+=vec3(.125,.17,.185)*max(0.,1.-abs(r-4.31)*16.);
                gl_FragColor=vec4(color,1.);
            }
        `,{vertexShader:`varying vec4 clip; varying vec3 wp; void main(){
            wp=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(wp,1.);gl_Position=clip;
        }`},{image:{value:target.texture},live,waterCenter:{value:new T.Vector2(Conservatory.columnX,Conservatory.columnZ)}});
        const floor=new T.Shape(),outline=H.garden.sections;
        floor.moveTo(outline[0].x,-outline[0].front);
        for(const p of outline)floor.lineTo(p.x,-p.front);
        for(const p of [...outline].reverse())floor.lineTo(p.x,-p.back);
        floor.closePath();
        const surface=new T.Mesh(new T.ShapeGeometry(floor).rotateX(-P/2),mat);
        scene.add(surface);
        const sky=scene.children.find(n=>n.name==='穹顶夜空');
        return (renderer,root,camera)=>{
            const p=camera.position;
            live.value=1-smooth(H.garden.distance(p.x,p.z),3,14);
            if(!live.value)return;
            const w=Math.min(640,renderer.domElement.width);
            target.setSize(w,Math.round(w/camera.aspect));
            cam.copy(camera,false);cam.position.y=-p.y;
            camera.getWorldDirection(dir);dir.y=-dir.y;
            cam.up.copy(camera.up).applyQuaternion(camera.quaternion);cam.up.y*=-1;
            cam.lookAt(dir.add(cam.position));
            surface.visible=false;for(const mesh of land)mesh.visible=false;
            if(sky)sky.position.copy(cam.position);
            const before=renderer.getRenderTarget();
            try{
                renderer.setRenderTarget(target);renderer.render(root,cam);
            }finally{
                renderer.setRenderTarget(before);
                if(sky)sky.position.copy(p);
                surface.visible=true;for(const mesh of land)mesh.visible=true;
            }
        };
    }
    // Frutiger Aero diptych. Print once at double size so the thin glass highlights
    // and grass tips survive the mip levels used on the far side of the atrium.
    function bannerArt(side,title){
        const world=side>0;
        return A.textured(576,1248,g=>{
            g.scale(2,2);
            const rnd=H.random(world?213:146),white='#ffffff';
            function stops(fill,colors){
                colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
            }
            const wash=(a,b,...colors)=>stops(g.createLinearGradient(0,a,0,b),colors);
            const radial=(x,y,r,...colors)=>stops(g.createRadialGradient(x,y,0,x,y,r),colors);
            function oval(x,y,rx,ry,ink,angle=0,width=0){
                g.beginPath();g.ellipse(x,y,rx,ry,angle,0,P*2);
                if(width){g.lineWidth=width;g.strokeStyle=ink;g.stroke()}
                else{g.fillStyle=ink;g.fill()}
            }
            function shape(path,fill,stroke,width=1){
                const p=new Path2D(path);
                if(fill){g.fillStyle=fill;g.fill(p)}
                if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
            }
            function gleam(x,y,r){
                oval(x,y,2*r,2*r,radial(x,y,2*r,white,'#ffffff00'));
                oval(x,y,r,.07*r,white);oval(x,y,.07*r,1.34*r,white);
            }
            function gloss(x,y,r){
                const tint=stops(g.createRadialGradient(x,y,.56*r,x,y,r),
                    ['#efffff00','#93e9ff09','#0771a75c','#ccfffee8']);
                oval(x,y,r,r,tint,0,1+r*.031);
                oval(x,y,r,r,tint);
                oval(x-.16*r,y-.57*r,.72*r,.31*r,wash(y-r,y-.25*r,'#ffffffed','#ffffff00'),-.23);
                oval(x-.43*r,y-.66*r,.185*r,.069*r,white,-.5);
                oval(x+.41*r,y+.67*r,.27*r,.056*r,'#eeffffde',-.56);
            }
            // Cobalt at the lettering, a sunlit cloud bank just above the horizon.
            A.rect(g,0,0,288,624,wash(0,486,'#013291','#0062be','#00b9f0','#70efff','#fcfff5'));
            const sx=world?44:243;
            for(let i=0;i<32;i++){
                const a=i*.196;
                A.path(g,[[sx,263],[sx+266*Math.cos(a),263+266*Math.sin(a)],
                    [sx+266*Math.cos(a+.083),263+266*Math.sin(a+.083)]],
                    radial(sx,263,266,'#faffff91','#deffff00'),true);
            }
            oval(sx,263,91,91,radial(sx,263,91,white,'#ffffd872','#ffe8ff00'));
            for(let j=0;j<9;j++){
                const x=rnd()*344-28,y=290+j*18;
                for(let i=0;i<18;i++){
                    const r=6+29*rnd(),t=rnd()*2-1;
                    oval(x+t*58,y-r*(1-t*t),r*1.4,r,wash(y-2*r,y,white,'#ffffff40','#d7f9ff00'));
                }
            }
            // Bright hills, with a little skyline on the connected-world print.
            if(world)for(let i=0;i<37;i++){
                const x=rnd()*288,y=385+rnd()*80,w=6+rnd()*14;
                A.rect(g,x,y,w,110,wash(y,480,'#fcffff','#4fd2ec'));
                A.rect(g,x,y,w*.27,102,'#3893ba77');
                for(let j=y+4;j<468;j+=6)A.rect(g,x+2,j,w-3,1,'#1c95b977');
            }
            shape('M-5 442 Q130 542 295 398 V635 H-5Z',wash(401,540,'#f7ff7d','#86d214','#10802c'));
            shape('M-5 427 Q124 443 296 581 V624 H-5Z',wash(425,591,'#d9fb49','#76c411','#007e48'));
            for(let i=0;i<1800;i++){
                const x=rnd()*288,y=433+135*rnd()+.19*x+.001*x*x;
                A.path(g,[[x,y],[x+2+rnd()*3,y-4-17*rnd()],[x+2,y]],i%2?'#ecff6766':'#27861861',true);
            }
            // The same glass lens encloses a sprout on the west and oceans on the east.
            const x=144,y=349,r=106;
            oval(x,474,80,11,'#14597540');
            oval(x,y,r,r,radial(113,314,155,...(world?
                ['#68faff','#00b9e7','#0068cd','#002887']:['#ffffff','#b9fafa','#00caf4','#026493'])));
            g.save();g.clip();
            if(world){
                g.translate(x,y);
                const land=radial(-30,-60,152,'#f8ff79','#b9f120','#43bd15','#0c952e');
                for(const path of [
                    'M-55 -32 L-42 -38 -19 -36 -8 -26 9 -24 15 -8 27 9 41 8 32 24 23 30 22 44 13 54 9 69 -5 86 -15 85 -20 67 -25 60 -24 44 -32 33 -28 23 -37 12 -56 14 -69 3 -71 -9Z',
                    'M-63 -40 L-56 -50 -43 -50 -48 -59 -33 -61 -28 -73 -20 -81 -12 -73 -22 -62 -5 -58 -5 -71 7 -82 28 -81 46 -91 76 -90 111 -68 115 7 101 15 92 9 87 30 76 13 72 0 57 7 51 21 43 12 39 -2 29 -12 37 2 23 4 9 -16 -3 -19 0 -28 11 -33 -4 -33 -8 -40 -19 -35 -27 -43 -31 -39 -25 -29 -38 -39 -43 -44 -50 -37Z',
                    'M-91 -85 L-66 -91 -59 -84 -78 -68 -87 -63Z M-58 -65 L-51 -67 -50 -57 -60 -57Z M26 47 L29 40 33 44 27 58 23 59Z'
                ])shape(path,land,'#e8ffb8',1);
            }else{
                function leaf(x,y,angle,s){
                    g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
                    shape('M0 0 Q-90 -53 0 -157 C-8 -124 104 -64 0 0Z',
                        stops(g.createLinearGradient(-42,0,38,0),['#007c30','#72d71c','#e6fd42','#69c80d']),'#deff87',2);
                    shape('M0 0 Q-7 -71 0 -150',null,'#edffbc',2);
                    for(let i=0;i<6;i++)for(const d of [-1,1]){
                        const h=-19-i*18;
                        g.beginPath();g.moveTo(-3,h);g.quadraticCurveTo(16*d,h-9,33*d*Math.sin((i+1)*.45),h-33);
                        g.lineWidth=1;g.strokeStyle='#efff94ce';g.stroke();
                    }
                    g.restore();
                }
                leaf(136,423,-.81,.72);leaf(127,428,.48,1.04);
                for(const [a,b,c] of [[180,354,11],[165,323,6],[98,384,7]])gloss(a,b,c);
            }
            g.restore();
            gloss(x,y,r);
            if(world){
                oval(x,y,158,39,'#dfffffa3',-.45,2);
                shape('M-7 411 Q45 475 301 284 Q118 455 -7 411Z','#e8ffffd9');
            }
            // A curled sheet of water and sunlit spray across the bottom of both prints.
            g.save();
            if(world){g.translate(288,0);g.scale(-1,1)}
            shape('M-3 534 C146 626 250 522 294 409 V630 H-3Z',wash(441,624,'#fcffff','#13e9fa','#0097de','#0147a7'),white,3);
            for(let j=0;j<14;j++){
                g.beginPath();g.moveTo(-5,527+6*j);g.bezierCurveTo(87,615+2*j,217,566+5*j,296,451+10*j);
                g.strokeStyle=j%4?'#d5ffff54':'#f1ffffd4';g.lineWidth=j%3?1.4:4;g.stroke();
            }
            shape('M-6 530 Q137 647 295 433 Q202 607 -6 530Z','#f2ffffb9');
            for(const [a,b,c] of [[44,448,19],[249,243,15],[222,482,12],[254,553,26],[29,505,9],[42,241,7]])gloss(a,b,c);
            for(let i=0;i<27;i++)oval(rnd()*288,479+rnd()*148,1.8,1.8,'#faffffa1');
            gleam(72,272,18);gleam(231,402,12);gleam(251,510,13);
            g.restore();
            const words=title.split(' '),size=world?61:75;
            g.font='italic 700 '+size+'px Arial';
            g.fillStyle=white;g.shadowColor='#003681';g.shadowBlur=10;g.shadowOffsetY=5;
            words.forEach((word,i)=>g.fillText(word,19,(world?82:108)+i*size*.93,248));
        });
    }
    function terraceToys(k,pal,glass,water,metal,halo){
        const y=levels[1].y,scene=k.scene,rnd=H.random(512);
        const tip=levels[1],standX=tip.x-tip.cap+1.2,standZ=tip.z+.45;
        const soap={id:'soap',x:standX,z:standZ,on:false,activate(){this.on=!this.on}};
        const bells={id:'bells',x:-standX,z:standZ,age:20,activate(){this.age=0}};
        const group=new T.Group(),wheel=new T.Group(),pendants=[];
        const ivory=new T.MeshPhongMaterial({color:'#c2e8f0',emissive:'#7292aa',specular:'#eaffff',shininess:38});
        const cyan=new T.MeshBasicMaterial({color:'#5ae5ff'});
        const enamel=pal.shader(`
            void main(){
                vec3 n=normalize(wn),toEye=normalize(cameraPosition-wp);
                vec3 tint=mix(vec3(.055,.32,.49),vec3(.8,1.,1.),smoothstep(-.76,.91,n.y));
                tint+=.34*pow(1.-abs(dot(n,toEye)),2.)+.63*pow(max(0.,dot(reflect(-toEye,n),sun)),18.);
                gl_FragColor=vec4(tint,1.);
            }
        `);
        let lamp,signal;
        const ball=new T.SphereGeometry(1,20,14);
        function mesh(parent,geo,mat,x,h,z){
            const m=new T.Mesh(geo,mat);
            m.position.set(x,h,z);parent.add(m);return m;
        }
        function line(parent,points,r,mat){
            return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),28,r,8),mat,0,0,0);
        }
        function pedestal(prop){
            const {x,z}=prop;
            const base=Conservatory.surfaces(scene,'珠光陶瓷与嵌灯');
            base.lathe(x,y,z,[[.56,.003,'#406876'],[.6,.047,'#97c7dd'],[.59,.081,'#f5ffff'],
                [.55,.098,'#5ef9ff'],[.52,.14,'#91bacc'],[.408,.17,'#d1e8ed'],[.29,.31,'#c8e8ef'],
                [.23,.54,'#98b8ce'],[.31,.7,'#e5f7f4'],[.52,.76,'#aecedb'],[.54,.8,'#ecffff'],
                [.51,.829,'#bffeff'],[0,.83,'#3baac2']]);
            base.finish();k.solid(x,z,1.05,1.05,y+2.04,y);
            halo(x,y+.12,z,1.82,.45,'#77f9ff',.32);
        }
        const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,18,12),glass.clone(),76);
        bubbles.material.vertexShader=bubbles.material.vertexShader.replace('modelMatrix*vec4(position','modelMatrix*instanceMatrix*vec4(position');
        bubbles.material.uniforms=glass.uniforms;
        bubbles.material.fragmentShader=bubbles.material.fragmentShader.replace('spectral*(.18+edge*.56)','spectral*(.42+edge*.83)');
        bubbles.frustumCulled=false;bubbles.renderOrder=2;
        k.part(soap.id,'听风平台 · 泡泡机',soap.x,soap.z,()=>{
            pedestal(soap);
            scene.add(group);group.position.set(soap.x,y,soap.z);group.add(bubbles);group.rotation.y=-.66;
            mesh(group,ball,enamel,0,1.12,0).scale.set(.51,.374,.446);
            mesh(group,ball,water,.098,1.27,0).scale.set(.402,.394,.423);
            line(group,[[.33,1.18,-.3],[.36,1.65,-.27],[.36,1.8,0],[.36,1.65,.27],[.33,1.18,.3]],.038,ivory);
            mesh(group,new T.CylinderGeometry(.345,.345,.085,32),enamel,.42,1.29,0).rotation.z=P/2;
            for(const r of [.17,.315])mesh(group,new T.TorusGeometry(r,.016,7,32),ivory,.468,1.29,0).rotation.y=P/2;
            mesh(group,new T.CylinderGeometry(.21,.21,.36,24),metal,-.405,1.432,0).rotation.z=1.05;
            wheel.position.set(-.598,1.56,0);group.add(wheel);
            for(let j=0;j<6;j++){
                const a=j*P/3;
                mesh(wheel,new T.TorusGeometry(.108,.021,8,22),cyan,0,.231*Math.cos(a),.231*Math.sin(a)).rotation.y=P/2;
                mesh(wheel,new T.CylinderGeometry(.014,.014,.15,6),ivory,0,.07*Math.cos(a),.07*Math.sin(a)).rotation.x=a;
            }
            mesh(wheel,ball,metal,0,0,0).scale.setScalar(.081);
            lamp=new T.MeshBasicMaterial({color:'#ffcc65'});
            mesh(group,ball,lamp,.506,1.29,0).scale.set(.055,.128,.128);
            signal=halo(soap.x+.54,y+1.29,soap.z,.55,.55,'#ffc258',.52);
            for(let j=0;j<4;j++)mesh(group,ball,cyan,.407,1.08,j*.076-.118).scale.set(.016,.035,.021);
        });
        k.part(bells.id,'听风平台 · 玻璃风铃',bells.x,bells.z,()=>{
            pedestal(bells);
            const stand=new T.Group();stand.position.set(bells.x,y,bells.z);stand.rotation.y=1.31;scene.add(stand);
            line(stand,[[-.28,.8,0],[-.36,1.7,0],[-.28,2.22,0],[.055,2.37,0],[.19,2.3,0]],.041,metal);
            mesh(stand,ball,water,.16,2.265,0).scale.set(.41,.125,.41);
            mesh(stand,new T.TorusGeometry(.385,.018,8,36),ivory,.16,2.24,0).rotation.x=P/2;
            for(let i=0;i<7;i++){
                const a=i*2*P/7,p=new T.Group(),l=.48+.044*i;
                p.position.set(.16+.33*Math.cos(a),2.234,.33*Math.sin(a));stand.add(p);
                const hue=new T.MeshBasicMaterial({color:new T.Color().setHSL(.46+.048*i,.83,.66)});
                mesh(p,new T.CylinderGeometry(.006,.006,.244,5),metal,0,-.122,0);
                mesh(p,new T.CylinderGeometry(.035,.05,l,10),hue,0,-.24-l*.5,0);
                mesh(p,new T.CylinderGeometry(.054,.066,l+.028,10),glass,0,-.24-l*.5,0);
                mesh(p,ball,ivory,0,-l-.267,0).scale.setScalar(.048);
                pendants.push(p);
            }
            mesh(stand,ball,water,.16,1.45,0).scale.setScalar(.158);
            mesh(stand,new T.CylinderGeometry(.011,.011,1.06,7),metal,.16,1.7,0);
            mesh(stand,new T.BoxGeometry(.029,.29,.114),cyan,.16,1.11,0);
            halo(bells.x+.19,y+1.56,bells.z,1.1,2.21,'#65fff7',.32);
        });
        const live=[],matrix=new T.Matrix4();
        let delay=0;
        function update(t,dt){
            bells.age+=dt;
            pendants.forEach((p,i)=>{
                const a=bells.age-[0,.16,.26,.53,.91,1.32,2.06][i];
                const swing=a<0?0:.38*Math.sin(a*(9+i*.64))*Math.exp(-1.6*a);
                p.rotation.x=.034*Math.sin(t*1.2+i)+swing;
                p.rotation.z=.04*Math.cos(t*1.3+i*2)+swing*.42;
            });
            lamp.color.set(soap.on?'#62ffcb':'#ffb947');signal.material.color.copy(lamp.color);
            if(soap.on){
                wheel.rotation.x+=dt*3;
                delay-=dt;
                while(delay<=0){
                    delay+=.088+rnd()*.122;
                    if(live.length<bubbles.instanceMatrix.count)
                        live.push({age:0,life:4+rnd()*4,r:.06+.28*rnd()**2,v:.89+.74*rnd(),phase:rnd()*P*2,dz:rnd()*.55-.23});
                }
            }
            let n=0;
            for(let j=live.length-1;j>=0;j--){
                const b=live[j],a=b.age+=dt;
                if(a>b.life){live.splice(j,1);continue}
                const r=b.r*(.21+.79*smooth(a,0,.78))*(1-smooth(a,b.life-.125,b.life));
                const x=-.61-a*b.v,h=1.56+1.54*(1-Math.exp(-.56*a))+.22*Math.sin(2*a+b.phase);
                matrix.makeScale(r,r*(1+.085*Math.sin(6*a)),r);
                matrix.setPosition(x,h,a*b.dz+(.035+a*.088)*Math.sin(a+b.phase));
                bubbles.setMatrixAt(n++,matrix);
            }
            bubbles.count=n;bubbles.visible=n>0;bubbles.instanceMatrix.needsUpdate=true;
        }
        return {toys:[soap,bells],update};
    }
    function build(k){
        const {scene,solid,part}=k,pal=H.palette(),rnd=H.random(6486),flare=H.haloMap();
        const sky=H.night(scene,pal);sky.name='穹顶夜空';
        const land=H.meadow(scene,pal),wind=H.windFarm(k,pal),float=H.wonders(k,pal,flare),reflect=mirror(scene,pal,land);
        const pearl='#d6f0ff',milk='#eefeff',azure='#75edff',trim='#7bafcf',cold='#4476a8';
        const lit=(geo,x,y,z,c,a=0,tex=null)=>k.add(geo,x,y,z,a,tex,c,true);
        function box(x,y,z,w,h,d,c,a=0){
            lit(new T.BoxGeometry(w,h,d),x,y,z,c,a);
        }
        function cyl(x,y,z,r,h,c,r2=r,n=24){
            lit(new T.CylinderGeometry(r,r2,h,n),x,y,z,c);
        }

        function halo(...args){return H.halo(scene,flare,...args)}
        function transparent(geo,x,y,z,color,opacity,angle=0){
            const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,opacity,depthWrite:false}));
            mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh);return mesh;
        }

        function pot(x,z,r,h){
            const garden=Conservatory.surfaces(scene,'花钵与棕榈');
            garden.lathe(x,0,z,[[.58*r,0,'#517479'],[.59*r,.063,'#a4ddd9'],[.64*r,.1,'#c1ecee'],
                [.76*r,h*.19,'#819aa4'],[.936*r,h*.49,'#d3e0dc'],[r,h*.84,'#f9fcf7'],
                [.99*r,h*.94,'#ffffff'],[.93*r,h,'#dae6e5'],[.84*r,h-.017,'#bbcaca'],
                [.825*r,h-.076,'#778785'],[.821*r,h-.082,'#153d32'],[0,h-.082,'#113a32']]);
            Conservatory.borderPlant(garden,rnd,x,h-.083,z,r*1.12,Math.abs(x)>4);
            garden.finish();
            halo(x,h+.16,z,2*r,r*1.92,'#91f9b6',.26);
            solid(x,z,r*1.63,r*1.63,h+.55);
            k.surfaceShadow(x,z,3.3*r,3.3*r,.6);
        }
        const metal=Conservatory.alloy();
        const slide=Conservatory.shell(k,pal,{box,halo,metal});
        const planter=Conservatory.planters({lit,box});

        const belts=[];
        part('arcades','月光回廊与扶梯',0,-17,()=>{
            const gallery=Conservatory.gallery(k),outer=Conservatory.outer;
            for(const [tier,level] of Conservatory.levels.entries()){
                const {y,radius,span,angle,extension:e,cap}=level;
                function curve(r,y,h,c,offset=0,length=span){
                    const n=Math.max(6,Math.ceil(3*r*length));
                    const geo=new T.CylinderGeometry(r,r,h,n,1,true,angle+offset,length);
                    const back=geo.clone();
                    lit(geo,0,y,-17,c);
                    const idx=back.index.array;
                    for(let i=0;i<idx.length;i+=3){const tmp=idx[i];idx[i]=idx[i+1];idx[i+1]=tmp}
                    back.computeVertexNormals();
                    lit(back,0,y,-17,c);
                }
                const near=rampX-1.04,far=rampX+1.04;
                const u0=Math.acos(far/levels[0].radius),u1=Math.acos(near/levels[0].radius);
                const gap=tier?[[0,span]]:[[0,u0+e],[u1+e,P-2*u1],[P-u0+e,u0+e]];
                // The inner edge is circular except where it meets each straight escalator.
                const deck=new T.Shape();
                const dy=H.garden.z-level.z;
                deck.absarc(0,0,outer,-e,P+e,false);
                deck.absarc(-level.x,dy,cap,P+e,2*P+e,false);
                if(tier)deck.absarc(0,0,radius,P+e,-e,true);
                else{
                    deck.absarc(0,0,radius,P+e,P-u0,true);
                    deck.lineTo(-far,5.75);deck.lineTo(-near,5.75);
                    deck.absarc(0,0,radius,P-u1,u1,true);
                    deck.lineTo(near,5.75);deck.lineTo(far,5.75);
                    deck.absarc(0,0,radius,u0,-e,true);
                }
                deck.absarc(level.x,dy,cap,P-e,2*P-e,false);
                deck.closePath();
                if(tier)for(const d of [-1,1]){
                    const x=d*lift.x,side=1.025,a=H.garden.z-lift.end,b=H.garden.z-lift.opening;
                    const slot=new T.Path();
                    slot.moveTo(x-side,a);slot.lineTo(x-side,b);slot.lineTo(x+side,b);
                    slot.lineTo(x+side,a);slot.closePath();deck.holes.push(slot);
                    const depth=lift.end-lift.opening,mid=(lift.opening+lift.end)*.5;
                    // Glass balustrades and a flush return along all three exposed slab edges.
                    for(const hand of [-1,1]){
                        const rx=x+hand*side;
                        box(rx,y-.235,mid,.067,.47,depth,pearl);
                        transparent(new T.BoxGeometry(.032,.91,depth),rx,y+.46,mid,'#82e8f9',.37);
                        box(rx,y+.93,mid,.058,.061,depth,cold);
                        box(rx,y+.865,mid,.04,.033,depth,azure);
                        for(const z of [lift.opening,mid,lift.end])cyl(rx,y+.455,z,.032,.95,trim);
                    }
                    box(x,y-.235,lift.opening,2*side,.47,.078,pearl);
                    transparent(new T.BoxGeometry(2*side,.91,.04),x,y+.46,lift.opening,'#82e8f9',.37);
                    box(x,y+.93,lift.opening,2*side,.064,.076,cold);
                    box(x,y-.43,lift.opening,1.96,.055,.12,'#acfff9');
                }
                for(const side of [1,-1]){
                    const arc=new T.ShapeGeometry(deck,36).rotateX(-P/2);
                    if(side===-1){
                        const ix=arc.index.array;for(let i=0;i<ix.length;i+=3){const tmp=ix[i];ix[i]=ix[i+1];ix[i+1]=tmp}
                    }
                    lit(arc,0,side>0?y:y-.47,-17,side>0?'#dfebea':'#fff3dc');
                }
                gallery.outerEdge(level);
                curve(outer,y+.945,.052,trim);
                transparent(new T.CylinderGeometry(outer,outer,.932,88,1,true,angle,span),0,y+.466,-17,'#ace9ee',.21);
                for(let j=0;j<=18;j++){
                    const a=angle+span*j/18;
                    cyl(outer*Math.sin(a),y+.47,-17+outer*Math.cos(a),.021,.94,trim);
                }
                for(const sign of [-1,1]){
                    const start=sign>0?angle-P:angle+span,x=sign*level.x,z=level.z;
                    gallery.roundEnd(x,y,z,cap,start);
                    if(!tier){
                        // A flush glass disk marks the water inlet directly below the landing.
                        cyl(x,y+.002,z,.526,.005,'#7c9ea6',.526,48);
                        cyl(x,y+.006,z,.487,.005,'#d3fcff',.487,48);
                        cyl(x,y+.01,z,.434,.005,'#73cdde',.434,48);
                        for(const r of [.234,.385,.584])
                            lit(new T.RingGeometry(r,r+.009,48).rotateX(-P/2),x,y+.014,z,'#deffff');
                    }
                    transparent(new T.CylinderGeometry(cap,cap,.932,40,1,true,start,P),
                        x,y+.466,z,'#ace9ee',.21);
                    for(let j=1;j<6;j++){
                        const a=start+P*j/6;
                        cyl(x+cap*Math.sin(a),y+.47,z+cap*Math.cos(a),.018,.945,trim);
                    }
                }
                for(const [from,len] of gap){
                    gallery.balcony(tier,y,radius,angle+from,len);
                    curve(radius,y+.95,.052,'#456b75',from,len);
                    transparent(new T.CylinderGeometry(radius,radius,.91,48,1,true,angle+from,len),0,y+.47,-17,'#93e2ff',.21);
                }
                // Ground each trough on the deck. Preserve a clear view at the central overlook.
                const beds=tier?[[.05,span*.5-.418],[span*.5+.368,span*.5-.418]]:[
                    [.037,e-.074],[e+u1+.092,P/2-u1-.314],
                    [e+P/2+.222,P/2-u1-.314],[e+P+.037,e-.074]
                ];
                for(const [a,len] of beds)planter(radius,y,angle+a,len,curve,a);
                if(!tier)for(const side of [-1,1])for(const x of [near,far]){
                    const z=-17-Math.sqrt(radius*radius-x*x),l=Math.abs(z+22.75);
                    box(side*x,y-.24,(z-22.75)*.5,.092,.48,l,pearl);
                    box(side*x,y+.95,(z-22.75)*.5,.088,.087,l,pearl);
                    box(side*x,y+.47,z,.066,.94,.066,trim);
                }
                for(let j=0;j<=38;j++){
                    const u=j*span/38,a=angle+u;
                    const at=r=>[r*Math.sin(a),-17+r*Math.cos(a)];
                    const [x,z]=at(radius);
                    if(gap.some(([from,len])=>u>=from&&u<=from+len)){
                        if(j%2===0)cyl(x,y+.463,z,.034,.945,milk);
                    }
                    if(j>0&&j<38&&j%2===0&&Math.abs(Math.abs((radius+1.35)*Math.sin(a))-(tier?lift.x:rampX))>1.09){
                        const [x,z]=at(radius+1.35);
                        cyl(x,y-.487,z,.107,.048,'#fffbe2',.105,12);
                        halo(x,y-.51,z,1.82,.89,'#ffe8b4',.58);
                    }
                }
            }
            gallery.finish();
            // Flush luminous studs follow the turn from the first comb plate to the next.
            for(const side of [-1,1]){
                for(let j=0;j<=10;j++){
                    const f=j/10;
                    const x=side*(rampX+(lift.x-rampX)*(.5-.5*Math.cos(Math.PI*f)));
                    const z=T.MathUtils.lerp(lower.end-1.06,lift.start-.5,f*f);
                    cyl(x,levels[0].y+.029,z,.048,.007,'#39b8c9',.048,12);
                    cyl(x,levels[0].y+.034,z,.026,.006,'#ecfffe',.026,12);
                }
            }
            // Moonlit observation floor. Keep the sightline to the ridge clear.
            const compass=A.textured(512,512,(g,w,h)=>{
                g.translate(w/2,h/2);
                const dial=g.createRadialGradient(0,0,0,0,0,251);
                for(const [p,c] of [[0,'#61e0e6'],[.39,'#51afc7'],[.79,'#a4e1e4'],[1,'#d3f5f7']])dial.addColorStop(p,c);
                g.fillStyle=dial;g.beginPath();g.arc(0,0,251,0,P*2);g.fill();
                for(const r of [71,74,177,182,213,242,249]){
                    g.strokeStyle=r===249?'#5993af':'#ffffffcb';g.lineWidth=r===249?4:2;
                    g.beginPath();g.arc(0,0,r,0,P*2);g.stroke();
                }
                for(let i=0;i<72;i++){
                    const big=i%9===0;
                    A.rect(g,-1,-232,2,big?29:12,big?'#4a9cb9':'#72bdc9');
                    if(big){
                        const reach=i%18?101:166;
                        A.path(g,[[0,0],[-19,-27],[0,-reach]],'#ffffffdd',true);
                        A.path(g,[[0,0],[19,-27],[0,-reach]],'#2a7eacbb',true);
                    }
                    g.rotate(P/36);
                }
            });
            const dial=new T.Mesh(new T.CircleGeometry(2.23,80).rotateX(-P/2),new T.MeshBasicMaterial({map:compass,transparent:true,opacity:.82,depthWrite:false}));
            dial.position.set(0,levels[1].y+.009,-26.01);scene.add(dial);
            for(const r of [levels[1].radius+1.12,outer-.51]){
                const geo=new T.RingGeometry(r,r+.043,96,1,.42,P-.84).rotateX(-P/2);
                lit(geo,0,levels[1].y+.007,-17,'#abdbdf');
            }
            for(const flight of [lower,lift])for(const d of [-1,1]){
                const x=d*flight.x,run=Math.abs(flight.end-flight.start),mid=(flight.start+flight.end)/2;
                const height=z=>stepHeight(z,flight),count=Math.ceil(run/.36);
                function profile(w,h){
                    const g=new T.BoxGeometry(w,h,run,1,1,48);
                    const p=g.attributes.position;
                    for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+height(p.getZ(j)+mid));
                    g.computeVertexNormals();
                    return g;
                }
                function rail(dx,y,w,h,color){
                    lit(profile(w,h),x+dx,y,mid,color);
                }
                rail(0,-.26,1.95,.412,cold);
                for(const s of [-1,1]){
                    rail(s*.94,.04,.13,.31,milk);rail(s*.94,.205,.104,.043,azure);
                    rail(s*.94,.941,.131,.088,'#2a4951');rail(s*.94,.86,.065,.042,'#c5fff6');
                    transparent(profile(.055,.91),x+s*.94,.42,mid,'#4eaff5',.42);
                    for(const z of [flight.start,flight.end])cyl(x+s*.94,height(z)+.44,z,.074,1.01,pearl);
                }
                const group=new T.Group();
                const belt=new T.InstancedMesh(new T.BoxGeometry(1.738,flight===lift?.24:.151,run/count+.002),new T.MeshBasicMaterial({color:'#405965'}),count);
                const lip=new T.InstancedMesh(new T.BoxGeometry(1.74,.026,.045),new T.MeshBasicMaterial({color:'#b2d6d8'}),count);
                belt.frustumCulled=lip.frustumCulled=false;
                scene.add(group);group.add(belt,lip);belts.push({belt,lip,d,x,flight,run});
                for(const z of [flight.start,flight.end]){
                    const y=height(z),dir=Math.sign(z-mid);
                    // Flush, level landing plates span the entire cut-out up to the gallery paving.
                    box(x,y-.067,z+dir*.54,2.08,.16,1.58,'#89b0c8');
                    box(x,y+.012,z-dir*.213,1.79,.015,.064,azure);
                    for(let i=0;i<9;i++)box(x,y+.014,z+dir*(.068+i*.103),1.88,.005,.022,'#56758f');
                    for(const side of [-1,1])box(x+side*.974,y+.013,z+dir*.486,.04,.013,1.31,azure);
                }
            }
        });
        // A thin luminous fabric suspended on two cables, with only a hem at the bottom.
        for(const d of [-1,1]){
            const {x:offset,z,angle}=Conservatory.banner,x=d*offset,yaw=-d*angle;
            const title=d<0?'Future Nature':'Connect Your World';
            part('skyBanner'+d,'透光条幅 · '+title,x,z,()=>{
                const w=1.27,h=w*624/288,top=7.696,base=top-h;
                const c=Math.cos(yaw),s=Math.sin(yaw);
                for(const u of [-.47,.47])cyl(x+u*c,7.856,z-u*s,.014,.32,trim);
                box(x,top,z,w+.125,.073,.088,pearl,yaw);
                box(x,base,z,w+.047,.038,.054,trim,yaw);
                const sheet=new T.PlaneGeometry(w,h,18,12);
                const {position,uv}=sheet.attributes;
                for(let i=0;i<position.count;i++){
                    const u=uv.getX(i),v=uv.getY(i);
                    position.setZ(i,Math.sin(v*P)*(.045+.013*Math.cos(5*P*u+.6*v)));
                }
                sheet.computeVertexNormals();
                const silk=pal.shader(`
                    uniform sampler2D printMap;
                    void main(){
                        vec2 uv=coords;
                        if(!gl_FrontFacing)uv.x=1.-uv.x;
                        vec3 ink=pow(texture2D(printMap,uv).rgb,vec3(.45455));
                        float edge=min(uv.x,1.-uv.x);
                        float fold=.5+.5*sin(15.708*uv.x+.6*uv.y);
                        float rim=.29*exp(-95.*edge)+.47*exp(-27.*(1.-uv.y));
                        float weave=.013*sin(uv.y*1390.)*(1.-smoothstep(.001,.005,fwidth(uv.y)));
                        vec3 light=ink*(.994+.095*fold)+vec3(.48,.92,1.)*(rim+weave+.035);
                        float alpha=.76+.16*smoothstep(.55,.72,uv.y)+.072*ink.r;
                        gl_FragColor=vec4(mist(light,distance(wp,cameraPosition)),alpha);
                    }
                `,{side:T.DoubleSide,transparent:true,depthWrite:false},{printMap:{value:bannerArt(d,title)}});
                const mesh=new T.Mesh(sheet,silk);
                mesh.name=title;mesh.position.set(x,top-h*.5,z);mesh.rotation.y=yaw;scene.add(mesh);
                halo(x+.08*s,top,z+.08*c,2.16,.54,'#b9faff',.36);
                for(const u of [-.48,-.16,.16,.48])solid(x+u*c,z-u*s,.33,.17,top,base);
            });
        }
        const water=H.glass(pal,'WATER'),glass=H.glass(pal,'BUBBLE');
        const terrace=terraceToys(k,pal,glass,water,metal,halo);
        const bubbles=[];
        const dropGeo=new T.LatheGeometry([[0,-.166],[.068,-.149],[.106,-.1],[.115,-.04],[.104,.024],
            [.08,.086],[.038,.17],[0,.294]].map(p=>new T.Vector2(...p)),14);
        function waterGarden(x,z){
            const garden=Conservatory.surfaces(scene,'环形灯座与水生花境');
            garden.lathe(x,0,z,[[.83,.008,'#4e757b'],[.858,.061,'#a4d5cd'],[.871,.085,'#e9ffff'],
                [.91,.105,'#a9b5ba'],[.958,.24,'#dfefef'],[.954,.31,'#f9fffc'],[.89,.34,'#ecfaf5'],
                [.832,.315,'#658d84'],[.819,.298,'#194938'],[.536,.298,'#154533'],[.52,.37,'#c4f3f6'],
                [.49,.393,'#e5ffff'],[0,.393,'#71e4ee']]);
            for(let i=0;i<15;i++){
                const a=2*P*i/15,r=.689+.037*Math.sin(i*3);
                Conservatory.borderPlant(garden,rnd,x+r*Math.cos(a),.286,z+r*Math.sin(a),.214+.172*rnd());
            }
            garden.finish();
            for(let j=0;j<12;j++){
                const a=j*P/6;
                solid(x+Math.sin(a)*.706,z+Math.cos(a)*.706,.479,.479,.63);
            }
        }
        function waterPlinth(x,y,z){
            const foot=Conservatory.surfaces(scene,'月光回廊 · 水柱灯座');
            foot.lathe(x,y,z,[[.65,.002,'#4b6d83'],[.68,.046,'#8aaebf'],[.68,.065,'#bdfaff'],
                [.662,.086,'#f4ffff'],[.65,.14,'#d5eaf1'],[.595,.182,'#ffffff'],[.51,.191,'#aedce2'],
                [.485,.205,'#56889a'],[.46,.219,'#c2ffff'],[0,.219,'#5df5ff']]);
            foot.finish();
            const spill=new T.Mesh(new T.PlaneGeometry(3.46,3.46).rotateX(-P/2),
                new T.MeshBasicMaterial({map:flare,transparent:true,depthWrite:false,
                    color:'#53ecff',blending:T.AdditiveBlending,opacity:.84}));
            spill.position.set(x,y+.008,z);scene.add(spill);
            for(let j=0;j<8;j++){
                const a=j*P/4;
                solid(x+Math.sin(a)*.47,z+Math.cos(a)*.47,.39,.39,y+.22,y);
            }
        }
        function tube(x,z,tier=0){
            const scale=tier?.914:1,y=tier?Conservatory.levels[0].y:0;
            const h=Conservatory.diffuser(scene,x,z,metal,halo,tier,scale);
            if(tier)waterPlinth(x,y,z);
            else waterGarden(x,z);
            const skin=pal.shader(`
                void main(){
                    float f=abs(dot(normalize(cameraPosition-wp),normalize(wn)));
                    float rim=pow(1.-f,1.4);
                    float streak=pow(max(0.,1.-abs(f-.57)),93.);
                    float a=atan(wn.x,wn.z);
                    float u=wp.y-tm*.36;
                    float spiral=pow(.5+.5*cos(a*2.+u*2.57+.54*sin(u*1.61)),33.);
                    float glints=pow(noise2(vec2(92.*a,59.*u)),11.);
                    float misting=fb(vec2(a*6.+.37*sin(u*3.),u*2.3));
                    vec3 c=vec3(.034,.468,.587)+vec3(.22,.412,.454)*(rim*1.65+.51*misting);
                    c+=vec3(.49,.73,.68)*(streak+glints+.34*spiral+.08*net(vec2(a,u)));
                    gl_FragColor=vec4(c,.42+.47*rim+streak*.55+.28*spiral);
                }
            `,{transparent:true,depthWrite:false});
            const bottom=y+(tier?.218:.392),span=h-bottom;
            const m=new T.Mesh(new T.CylinderGeometry(.49*scale,.49*scale,span,40,1,true),skin);
            m.name=tier?'月光回廊 · 气泡水柱':'玻璃中庭 · 气泡水柱';
            m.position.set(x,bottom+span*.5,z);scene.add(m);
            transparent(new T.CylinderGeometry(.31*scale,.31*scale,span,32,1,true),x,bottom+span*.5,z,'#56d5dd',.43);
            const points=new T.InstancedMesh(new T.SphereGeometry(1,9,7),glass,73);
            const data=Array.from({length:points.count},()=>[rnd()*P*2,(.145+rnd()*.286)*scale,rnd(),.009+rnd()**2*.046,(.216+rnd()*.333)/span]);
            points.frustumCulled=false;
            const mat=glass.clone();
            mat.vertexShader=mat.vertexShader.replace('modelMatrix*vec4(position','modelMatrix*instanceMatrix*vec4(position');
            mat.uniforms=glass.uniforms;
            mat.fragmentShader=mat.fragmentShader.replace('min(1.,alpha)','min(1.,.26+alpha)').replace('mist(tint,','mist(tint+vec3(.33,.65,.7),');
            points.material=mat;points.renderOrder=2;scene.add(points);bubbles.push({x,z,bottom,span,points,data});
            halo(x,bottom+span*.5,z,2.16*scale,span*1.4,'#6dd8ea',.31);
            halo(x,bottom,z,2.31*scale,1.04,'#84fff8',.51);
            solid(x,z,scale,scale,h,y);
        }
        for(const d of [-1,1]){
            const cx=d*Conservatory.columnX,cz=Conservatory.columnZ;
            part('bubbleColumn'+d,'回廊内嵌气泡水柱',cx,cz,()=>tube(cx,cz));
            const {x,z}=Conservatory.upperTank;
            part('skyColumn'+d,'二层 · 回廊气泡水柱',d*x,z,()=>tube(d*x,z,1));
            for(const [id,x,z,r,h] of [[3.3,3.3,-1.97,.9,.66],[8.28,10.65,-8.89,.9,.72],
                [2.78,2.78,-20,.76,.646],[10.68,10.6,-16.41,.87,.67],[6.5,5.93,-26.33,.9,.62]]){
                part('fern'+d+'-'+id,'翡翠花坛',d*x,z,()=>pot(d*x,z,r,h));
            }
        }
        function seat(x,z){
            k.surfaceShadow(x,z-.89,5.1,3.66,.63);
            for(const t of [.83,1.43,2.03,2.63])
                k.seat(x+1.42*Math.cos(t),.573,z-1.42*Math.sin(t),t-P/2,'sofa');
            const a=.46,l=2.51;
            Conservatory.lounge(scene,x,z);
            for(let i=0;i<10;i++){
                const t=a+l*(i+.5)/10;
                solid(x+1.61*Math.cos(t),z-1.61*Math.sin(t),.83,.87,1.13);
            }
            transparent(new T.CylinderGeometry(.835,.835,.071,34),x,.651,z,'#b1f5ff',.45);
            lit(new T.TorusGeometry(.825,.024,6,40).rotateX(P/2),x,.653,z,pearl);
            for(const d of [-1,1]){
                transparent(new T.CylinderGeometry(.11,.081,.286,16,1,true),x+d*.319,.826,z+.167,'#affbff',.51);
                transparent(new T.CylinderGeometry(.093,.077,.165,16),x+d*.319,.775,z+.167,'#3acaff',.62);
                lit(new T.TorusGeometry(.105,.009,5,16).rotateX(P/2),x+d*.319,.968,z+.167,milk);
            }
            const m=new T.Mesh(new T.SphereGeometry(.24,24,16),water);m.position.set(x,.924,z-.17);scene.add(m);
            solid(x,z,1.35,1.35,1.13);
        }
        part('seating','弧形沙发与玻璃茶几',-3.28,-8.2,()=>seat(-3.28,-8.2));
        part('lounge','休息区',.45,-23.4,()=>seat(.45,-23.4));
        part('eastLounge','东翼观星沙发',15.9,-10.33,()=>seat(15.9,-10.33));
        for(const [id,x,z,r] of [['palmEast',18.76,-12.91,1.16],['palmWest',-14.88,-25.08,1.21],
            ['palmBay',13.42,-7.16,.86],['palmEdge',-14.18,-14.25,.85]]){
            part(id,'翼廊棕榈',x,z,()=>pot(x,z,r,.7));
        }
        const tide=new T.Group();
        const poolX=-15.54,poolZ=-19.83;
        part('tide','西翼 · 悬滴水庭',poolX,poolZ,()=>{
            const x=poolX,z=poolZ;
            const pool=Conservatory.surfaces(scene,'水滴展台');
            pool.lathe(x,0,z,[[1.89,.014,'#365456'],[1.91,.126,'#5d95a0'],[1.99,.184,'#bffeff'],
                [2.06,.213,'#fafff8'],[2.2,.418,'#bbd0cc'],[2.19,.5,'#ebf6f1'],[2.09,.561,'#fcfffb'],
                [1.95,.551,'#dce5e5'],[1.91,.46,'#438b96'],[1.88,.391,'#278995'],[0,.382,'#236e93']],0,2*P,56);
            pool.finish();
            const surface=new T.Mesh(new T.CircleGeometry(1.93,64).rotateX(-P/2),water);
            surface.position.set(x,.478,z);scene.add(surface);
            const drop=new T.Mesh(dropGeo,water);
            drop.scale.set(9.56,8.45,9.56);tide.add(drop);
            for(const d of [-1,1]){
                const hoop=new T.Mesh(new T.TorusGeometry(1.72,.052,10,72),metal);
                hoop.rotation.set(.274*d,.74+d*.601,.47);tide.add(hoop);
                const rim=new T.Mesh(new T.TorusGeometry(1.642,.021,6,72),new T.MeshBasicMaterial({color:'#affeff'}));
                hoop.add(rim);
                for(let i=0;i<5;i++){
                    const pearl=new T.Mesh(new T.SphereGeometry(.055+.024*i,14,10),glass);
                    pearl.position.set(1.72*Math.sin(i*1.21),1.72*Math.cos(i*1.21),0);
                    hoop.add(pearl);
                }
            }
            tide.position.set(x,2.72,z);scene.add(tide);
            halo(x,.75,z,5,2.5,'#86e8ff',.48);halo(x,2.66,z,4,5,'#55cfff',.38);
            solid(x,z,2.78,2.78,.56);
            for(let n=0;n<12;n++){
                const a=n*P/6;
                solid(x+1.72*Math.cos(a),z+1.72*Math.sin(a),.91,.91,.56);
            }
        });
        const waveDisplay=pal.shader(`
            void main(){
                vec2 p=coords-.5;
                vec2 v=abs(p*vec2(1.88,1.))-vec2(.835,.4);
                float edge=length(max(v,0.))+min(max(v.x,v.y),0.)-.084;
                if(edge>0.)discard;
                float light=.65*smoothstep(-.022,-.004,edge);
                float t=p.x*18.+tm*.66;
                for(int j=0;j<2;j++){
                    float d=p.y-.14*sin(t+float(j)*.73)*sin(p.x*3.4-.4*tm);
                    light+=exp(-abs(d)*86.)*.85+.22*exp(-abs(d)*16.);
                }
                light+=.32*smoothstep(.33,.49,p.y);
                light+=.22*exp(-abs(p.x-.4*p.y+.19)*14.);
                gl_FragColor=vec4(vec3(.05,.48,.68)+vec3(.86,.58,.41)*light,min(.98,.29+light));
            }
        `,{side:T.DoubleSide,transparent:true,depthWrite:false});
        function terminal(id,name,x,y,z,angle){
            part(id,name,x,z,()=>{
                const casework=Conservatory.surfaces(scene,'流线型导览台');
                const map=(u,h,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),y+h,z+v*Math.cos(angle)-u*Math.sin(angle)];
                const oval=(a,k)=>Math.sign(a)*Math.abs(a)**k;
                casework.lathe(x,y,z,[[.553,.012,'#697e86'],[.556,.062,'#bdcbd1'],[.514,.101,'#f4fcfc'],
                    [.48,.121,'#ebfffe'],[.41,.136,'#9bffff'],[.37,.158,'#9cf4ee'],[0,.158,'#bfd4d8']]);
                casework.strip(32,[[.36,.14,'#b4c0bb'],[.35,.21,'#d2dfde'],[.284,.36,'#f2f6f1'],
                    [.237,.585,'#c7d4da'],[.216,.824,'#a8bdc4'],[.248,.997,'#cbd9df'],[.32,1.16,'#f4ffff'],
                    [.368,1.253,'#a5bdbf']],(t,r,h)=>map(r*oval(Math.cos(t*P*2),.64),h,
                        .49*r*oval(Math.sin(t*P*2),.64)-.195*Math.sin(h*2.13)),
                    t=>.81+.17*Math.cos(2*t*P-1.64));
                const tilt=-.555;
                casework.strip(64,[[0,-.15,'#708991'],[.46,-.148,'#9ab5bb'],[.67,-.12,'#edf6f6'],
                    [.724,-.059,'#fafbf9'],[.733,.03,'#bbd2da'],[.7,.105,'#e9ffff'],
                    [.637,.107,'#eefefd'],[.618,.096,'#80cecc'],[.556,.086,'#216578'],[0,.086,'#145c7e']],
                    (t,w,d)=>{
                        const v=oval(Math.sin(t*P*2),.28)*w*.65;
                        return map(oval(Math.cos(t*P*2),.28)*w,1.38+v*Math.cos(tilt)-d*Math.sin(tilt),
                            v*Math.sin(tilt)+d*Math.cos(tilt));
                    });
                casework.finish();
                const holo=new T.Mesh(new T.PlaneGeometry(1.49,.794),waveDisplay);
                holo.position.set(...map(0,2.32,-.28));holo.rotation.y=angle;scene.add(holo);
                halo(...map(0,2.21,-.32),2.21,1.53,'#66faff',.23);
                const panel=A.textured(192,120,(g,w,h)=>{
                    const color=g.createLinearGradient(0,0,w,h);color.addColorStop(0,'#00327d');color.addColorStop(1,'#00cbe4');A.rect(g,0,0,w,h,color);
                    A.text(g,y?'月光回廊':'中庭导览',13,26,19,'#e6ffff');A.rect(g,10,36,170,1,'#8af8ff');
                    for(let j=0;j<3;j++)A.text(g,['01　玻璃中庭','02　月光回廊','03　听风平台'][j],13,59+j*22,13,'#dfffff');
                    Desktop.drop(g,145,70,25);
                });
                lit(new T.PlaneGeometry(1.173,.728).rotateX(tilt),...map(0,1.38-.098*Math.sin(tilt),.098*Math.cos(tilt)),'white',angle,panel);
                solid(x,z,1.01,1.04,y+1.9,y);
            });
        }
        terminal('terminal','触控查询台',3.35,0,-9.85,-.46);
        terminal('upper','观景台终端',0,4.25,-27.5,P);
        const mat=new T.Matrix4();
        let open=0;
        function update(t,s,dt=0){
            pal.clock.value=t;wind(t);float(t);terrace.update(t,dt);
            tide.position.y=2.72+.147*Math.sin(t*.815);
            tide.rotation.y=.184*t;
            const enter=Math.abs(s.x)<3.13&&Math.abs(s.z-Conservatory.wallZ)<3.75;
            open=T.MathUtils.damp(open,enter?1:0,enter?5.4:3.4,dt);
            slide(open);

            for(const {belt,lip,d,x,flight,run} of belts){
                for(let j=0;j<belt.count;j++){
                    const f=T.MathUtils.euclideanModulo(j/belt.count+d*t*.98/run,1);
                    const z=flight.start+(flight.end-flight.start)*f,y=stepHeight(z,flight);
                    belt.setMatrixAt(j,mat.makeTranslation(x,y-(flight===lift?.119:.073),z));
                    lip.setMatrixAt(j,mat.makeTranslation(x,y-.006,z+(flight===lift?-.151:.151)));
                }
                belt.instanceMatrix.needsUpdate=lip.instanceMatrix.needsUpdate=true;
            }
            for(const {x,z,bottom,span,points,data} of bubbles){
                data.forEach(([a,r,phase,b,v],i)=>{
                    const u=(phase+t*v)%1,q=a+.13*Math.sin(11*u+a);
                    mat.makeScale(b,b*1.09,b);mat.setPosition(x+Math.cos(q)*r,bottom+.06+u*(span-.12),z+Math.sin(q)*r);
                    points.setMatrixAt(i,mat);
                });points.instanceMatrix.needsUpdate=true;
            }
        }
        return {sky,update,wind,reflect,walk:(x,z,s)=>walk(x,z,s,open),carry,cross,ground,blocked,toys:terrace.toys,get doorOpen(){return open}};
    }
    return {build,floor,zone,inside,ground,memories,tint};
})();
