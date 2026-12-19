// Star Prairie. Positions are shared by the terrain, player, grass and projected water light.
const Horizon=(()=>{
    const T=THREE,A=Art,P=Math.PI,V=T.Vector3;
    const smooth=T.MathUtils.smoothstep;
    // Sections run west to east. Front and rear offsets are measured from the gallery centre.
    // Each station gives x, front, back, front eave, back eave, high point, and front overhang.
    const garden=(()=>{
        const z=-17,door=2.30;
        // The west crest rises over the water garden. The second, lower crest
        // returns toward the fern bay. Both taper to the same low rim at the tips.
        const stations=[
            [-18.82,-4.02,-4.02,4.94,4.94,4.94,0],
            [-17.71,1.46,-9.04,9.09,7.73,10.1,1.13],
            [-15.12,6.11,-11.51,12.53,10.53,14.28,1.77],
            [-12.09,8.92,-12.74,13.67,11.62,15.81,2.07],
            [-8.67,11.02,-13.53,12.46,11.83,16.12,2],
            [-5.52,12.48,-13.76,9.88,11.91,15.47,1.74],
            [-door,13,-13.73,7.77,12.06,14.08,1.66],
            [door,13,-13.54,6.17,12.3,13.15,1.51],
            [6.58,13.31,-12.43,6.95,12.32,13.49,1.43],
            [9.75,13.34,-10.57,8.58,12.17,13.9,1.63],
            [12.62,12.42,-7.72,9.75,11.67,13.56,1.74],
            [15.39,10.51,-4.14,9.28,10.43,12.24,1.62],
            [18.65,8.46,-.34,7.43,8.55,9.67,1.3],
            [20.47,6.33,1.89,5.37,6.52,7,.73],
            [21.36,4.27,4.27,4.41,4.41,4.41,0]
        ];
        const end=stations.length-1;
        // A quarter ellipse at the east crown keeps a single curvature through
        // the shoulder. The two sides of the footprint share a tangent at the tip.
        function eastWing(q,row){
            const mix=smooth(q,8.28,10.14),b=end-q,arc=b*Math.PI/(2*3.86);
            const lip=1.73*(1-Math.exp(-.48*b*b));
            const target=[
                12.89+8.47*Math.cos(arc),
                4.27+2.21*b-.012*b*b*b,
                4.27-2.21*b-.052*b*b*b,
                4.41+5.27*Math.sin(arc),
                4.41+2.23*b-.024*b*b*b,
                4.41+2.71*b-.026*b*b*b,
                lip
            ];
            for(let j=0;j<row.length;j++)row[j]+=(target[j]-row[j])*mix;
        }
        // A Hermite spline with zero tangent at an extremum keeps the threshold flat.
        function section(q){
            const i=Math.min(end-1,Math.floor(q)),t=q-i;
            const b=stations[i],c=stations[i+1],a=stations[i-1]||b,d=stations[i+2]||c;
            const slope=(u,v)=>u*v>0?2*u*v/(u+v):0;
            const row=b.map((v,j)=>v+(c[j]-v)*t*t*(3-2*t)+t*(1-t)*(
                (1-t)*slope(v-a[j],c[j]-v)-t*slope(c[j]-v,d[j]-c[j])));
            if(q>8.28)eastWing(q,row);
            return {x:row[0],front:z+row[1],back:z+row[2],low:row[3],high:row[4],peak:row[5],lip:row[6]};
        }
        const steps=end*6,sections=Array.from({length:steps+1},(_,i)=>section(i/6));
        // Measure against entire segments rather than extrapolating a tangent at
        // the wing tips. This keeps the outlying hills continuous across seams.
        const edges=[];
        for(let i=0;i<steps;i++)for(const key of ['front','back']){
            const p=sections[i],q=sections[i+1],dx=q.x-p.x,dz=q[key]-p[key];
            edges.push({x:p.x,z:p[key],dx,dz,inv:1/(dx*dx+dz*dz)});
        }
        function distance(x,w){
            let within=false,dist2=Infinity;
            for(const e of edges){
                const u=x-e.x,v=w-e.z;
                if(u>=0&&u<e.dx&&e.dx*v>e.dz*u)within=!within;
                if(u<0&&u*u>dist2||u>e.dx&&(u-e.dx)**2>dist2)continue;
                const t=Math.max(0,Math.min(1,(u*e.dx+v*e.dz)*e.inv));
                dist2=Math.min(dist2,(u-t*e.dx)**2+(v-t*e.dz)**2);
            }
            return (within?-1:1)*Math.sqrt(dist2);
        }
        return {z,door,end,section,sections,distance};
    })();
    function radius(x,z){return Math.hypot(x,z-garden.z)}
    function height(x,z){
        const entry=1-smooth(Math.abs(x),4.1,6.4);
        const out=smooth(garden.distance(x,z),1+entry*2.64,12);
        const remote=smooth(Math.hypot(x,z),41,74);
        return out*(1.5+.92*Math.sin(x*.22+z*.16)+.7*Math.cos(z*.29-x*.065)
            +.52*Math.sin(x*.37-z*.11)+.31*Math.cos(.54*x+.23*z)
            +smooth(Math.abs(x),4,13)*1.17+remote*(4.6+2.55*Math.sin(.095*x+z*.064)+1.72*Math.sin(.18*z-.133*x)));
    }
    function random(seed){
        return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    }
    function noiseMap(){
        const rnd=random(107),data=new Uint8Array(256*256*4);
        for(let i=0;i<data.length;i++)data[i]=256*rnd();
        const t=new T.DataTexture(data,256,256);
        t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
        return t;
    }
    const common=`
        uniform float tm;
        uniform sampler2D field;
        varying vec3 wp;
        varying vec3 wn;
        varying vec2 coords;
        float noise2(vec2 p){return texture2D(field,(p+.5)/256.).x;}
        float fb(vec2 p){return .54*noise2(p)+.26*noise2(2.14*p)+.13*noise2(p*4.5)+.07*noise2(p*9.1);}
        vec3 sun=normalize(vec3(-.117,.557,-1.));
        vec3 air(vec3 v){
            float h=max(.0,v.y);
            vec3 col=mix(vec3(.11,.43,.81),vec3(.027,.13,.44),smoothstep(-.04,.32,h));
            col=mix(col,vec3(.007,.017,.115),smoothstep(.24,.83,h));
            float r=length(v-sun);
            col+=vec3(.26,.63,.97)*(.52*exp(-5.*r)+.82*exp(-16.*r));
            col+=vec3(.14,.37,.6)*exp(-68.*abs(r-.107))*.24;
            float phase=v.x*3.2+v.z*.84+sin(v.z*3.+tm*.052);
            float edge=.34+.088*sin(phase+tm*.071)+.05*sin(phase*2.3-tm*.096);
            float q=h-edge;
            float filaments=.48+.24*sin(phase*4.+tm*.14)+.46*noise2(vec2(phase*21.-tm*.27,h*2.));
            float wave=smoothstep(-.026,.012,q)*exp(-9.*max(0.,q))+.15*exp(-33.*abs(q+.021));
            float aur=wave*filaments+.41*smoothstep(-.022,.012,q-.12)*exp(-12.*max(0.,q-.12));
            col+=mix(vec3(.015,.77,.54),vec3(.16,.42,.96),smoothstep(0.,.18,q))*aur;
            col=mix(col,vec3(.97,1.,1.)-vec3(.31,.16,.061)*fb(v.xy*165.),1.-smoothstep(.057,.060,r));
            return col;
        }
        vec3 skyTone(vec3 v){
            vec3 col=air(v);
            float h=max(.018,v.y+.024);
            vec2 p=v.xz/h*1.65+vec2(tm*.014,0.);
            float f=fb(p)+.09*fb(p*6.)-.29*h;
            float cloud=smoothstep(.59,.66,f)*smoothstep(.025,.09,h);
            vec3 shadow=mix(vec3(.23,.45,.74),vec3(.04,.135,.38),smoothstep(.10,.37,h));
            vec3 rim=vec3(.51,.89,1.)*clamp(1.3-length(v-sun),.26,1.);
            col=mix(col,shadow+rim*(1.-smoothstep(.605,.69,f)),cloud*.85);
            return col;
        }
        vec3 mist(vec3 c,float d){
            float f=.018*max(0.,d-14.);
            return mix(c,vec3(.116,.458,.707),1.-exp(-f*f));
        }
        float net(vec2 p){
            p+=.22*sin(p.yx*2.1+tm*.7)+.09*sin(p*2.7-tm*.68);
            vec2 a=sin(p*3.+vec2(tm*.48,-tm*.57));
            return pow(max(.0,1.-abs(a.x+a.y+.6*sin(p.x*2.-p.y*2.7+tm*.48))),5.);
        }
        vec3 lightNet(vec2 p){
            float a=net(p),b=net(p+vec2(.042,.005));
            return vec3(b*.27,a*.67+b*.15,a)*(.56+.44*noise2(p+tm*.18));
        }
    `;
    const vertex=`
        varying vec3 wp;varying vec3 wn;varying vec2 coords;
        void main(){
            coords=uv;wn=normalize(mat3(modelMatrix)*normal);
            wp=(modelMatrix*vec4(position,1.)).xyz;
            gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }
    `;
    function palette(){
        const clock={value:0},field={value:noiseMap()};
        function shader(code,opts={},extra={}){
            return new T.ShaderMaterial({uniforms:{tm:clock,field,...extra},vertexShader:vertex,
                fragmentShader:common+code,...opts});
        }
        return {shader,clock};
    }
    function night(scene,pal){
        const sky=new T.Group(),rnd=random(811);
        const stars=[],sizes=[];
        for(let i=0;i<2500;i++){
            const a=P*2*rnd(),y=.07+rnd()*.93,r=Math.sqrt(1-y*y);
            stars.push(75*r*Math.cos(a),75*y,75*r*Math.sin(a));sizes.push(.55+2.35*Math.pow(rnd(),6));
        }
        const points=new T.BufferGeometry();
        points.setAttribute('position',new T.Float32BufferAttribute(stars,3));
        points.setAttribute('size',new T.Float32BufferAttribute(sizes,1));
        const sparks=new T.Points(points,new T.ShaderMaterial({
            uniforms:{tm:pal.clock},
            vertexShader:`uniform float tm;attribute float size;varying float a;
            void main(){
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
                gl_PointSize=size;
                a=(.4+size*.16+.16*sin(tm*1.3+position.z*12.))*smoothstep(.08,.28,position.y/75.);
            }`,fragmentShader:`varying float a;void main(){
                gl_FragColor=vec4(.82,.95,1.,a*(1.-smoothstep(.24,.63,length(gl_PointCoord-.5))));
            }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
        const dome=new T.Mesh(new T.SphereGeometry(80,48,24),pal.shader(`
            void main(){
                vec3 dir=normalize(wp-cameraPosition);
                vec3 c=skyTone(dir);
                float h=dir.y;
                c+=vec3(.054,.136,.104)*exp(-18.*abs(h-.07));
                // The distant silhouettes fade toward the same blue as the terrain.
                for(int i=0;i<3;i++){
                    float j=float(i);
                    vec2 q=dir.xz*(4.7+j*1.3)+j*9.5+cameraPosition.xz*(.019+.016*j);
                    float ridge=.066-j*.023+.145*fb(q)+.013*noise2(q*8.);
                    vec3 hill=mix(vec3(.22,.53,.745),vec3(.068,.337,.524),j*.5);
                    hill+=vec3(.025,.11,.13)*smoothstep(.0,.115,ridge-h);
                    float blur=.012-.003*j;
                    c=mix(c,hill,(1.-smoothstep(ridge-blur,ridge+blur,h))*(.56+.164*j));
                }
                gl_FragColor=vec4(c,1.);
            }
        `,{side:T.BackSide,depthWrite:false}));
        dome.renderOrder=-10;sparks.renderOrder=-9;sky.add(dome,sparks);scene.add(sky);
        return sky;
    }
    function meadow(scene,pal){
        const ground=new T.PlaneGeometry(236,236,214,214).rotateX(-P/2);
        const v=ground.attributes.position;
        for(let i=0;i<v.count;i++)v.setY(i,height(v.getX(i),v.getZ(i))-.024);
        ground.computeVertexNormals();
        // The broad sheen and the blades lean together as wind crosses the slope.
        const breeze=`
            float gust(vec2 p){
                float swell=dot(p,vec2(.69,.36))-tm*.94+.68*sin(p.y*.57-tm*.31);
                return .66*sin(swell)+.34*sin(dot(p,vec2(1.21,-.52))-tm*1.42);
            }
        `;
        const lawn=new T.Mesh(ground,pal.shader(`
            ${breeze}
            void main(){
                vec2 p=wp.xz;
                float d=distance(wp,cameraPosition);
                float a=fb(p*.38),wind=gust(p);
                float light=clamp(.15+dot(normalize(wn),sun)*.59+a*.37,0.,1.);
                vec3 color=mix(vec3(.015,.102,.158),vec3(.071,.538,.256),light);
                color*=.89+.15*noise2(p*.58)+.045*sin(p.x*1.23+p.y*.51+a*3.);
                // Fade the fine grain by its screen footprint to keep distant ridges quiet at 320x240.
                vec2 grain=mat2(.93,.36,-.36,.93)*p;
                grain.y+=.12*sin(grain.x*2.6+wind*.45)+.18*a;
                float detail=1.-smoothstep(.018,.105,length(fwidth(grain)));
                float strand=noise2(grain*vec2(6.,22.));
                float fleck=noise2(grain*vec2(18.,6.));
                color+=vec3(.6,1.,.78)*(.069*strand+.032*fleck-.05)*detail;
                color+=vec3(.021,.048,.041)*smoothstep(-.15,1.,wind)*(.37+.63*a)*(1.-smoothstep(13.,40.,d));
                float trail=abs(p.x-1.45*sin((p.y+4.)*.234)*smoothstep(-4.,5.,p.y));
                color+=vec3(.06,.109,.049)*exp(-trail*trail*.88)*smoothstep(-5.,-2.,p.y);
                float pool=exp(-.086*dot(p-vec2(-5.,19.),p-vec2(-5.,19.)))+
                    exp(-.11*dot(p-vec2(5.,12.),p-vec2(5.,12.)))+exp(-.12*dot(p-vec2(-3.,2.),p-vec2(-3.,2.)));
                vec2 beam=mat2(.78,.63,-.63,.78)*(p-vec2(5.,20.));
                vec2 other=mat2(.84,-.54,.54,.84)*(p-vec2(-6.,7.3));
                float pane=exp(-dot(beam*vec2(.51,.86),beam*vec2(.51,.86)))+
                    exp(-dot(other*vec2(.46,.76),other*vec2(.46,.76)));
                color+=(vec3(.024,.16,.19)+lightNet(p*1.4)*.65)*(pool+.67*pane);
                float back=pow(1.-clamp(dot(normalize(wn),normalize(cameraPosition-wp)),0.,1.),3.);
                color+=vec3(.066,.151,.164)*back*(.36+.64*a);
                gl_FragColor=vec4(mist(color,d),1.);
            }
        `));
        scene.add(lawn);
        // Root each tuft on the exact triangle the terrain renderer uses.
        const rnd=random(2056),roots=[];
        const pitch=ground.parameters.width/ground.parameters.widthSegments;
        const stride=ground.parameters.widthSegments+1;
        function turf(x,z){
            const px=(x+118)/pitch,pz=(z+118)/pitch,i=Math.floor(px),j=Math.floor(pz);
            const u=px-i,w=pz-j,k=i+stride*j;
            return u+w<=1?v.getY(k+1)*u+v.getY(k+stride)*w+v.getY(k)*(1-u-w):
                v.getY(k+1)*(1-w)+v.getY(k+stride)*(1-u)+v.getY(k+stride+1)*(u+w-1);
        }
        for(let j=0;j<22000;j++){
            const near=j<9650,x=(rnd()-.5)*(near?36:100),z=near?rnd()*51-6:rnd()*108-52;
            const patch=.5+.31*Math.sin(x*.97+z*.56)+.19*Math.sin(x*1.96-z*1.17);
            const path=Math.abs(x-1.45*Math.sin((z+4)*.234)*smooth(z,-4,5));
            const verge=1-.9*smooth(z,-5,-2)*(1-smooth(path,.45,1.46));
            const edge=near?1-smooth(Math.hypot(x/18,(z-19.5)/25.5),.63,1.05):1;
            if(rnd()>(.3+.79*patch)*verge*edge||garden.distance(x,z)<.28)continue;
            roots.push(x,turf(x,z),z,(.105+.157*rnd()**1.5)*(.78+.42*patch));
        }
        // Two curved ribbons and a shorter blade share a root, with a different
        // azimuth and aspect ratio for each clump. A single draw covers the meadow.
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute([
            -.09,-.07,0, .09,-.07,0, -.039,.57,.064, .1,.57,.064, .142,1,.24,
            0,-.07,-.09, 0,-.07,.075, -.13,.42,-.134, -.113,.42,-.008, -.385,.76,-.13,
            .046,-.07,-.074, .133,-.07,.03, .36,.61,-.29
        ],3));
        geo.setIndex([0,1,2,2,1,3,2,3,4,5,6,7,7,6,8,7,8,9,10,11,12]);
        const material=new T.ShaderMaterial({uniforms:{tm:pal.clock},side:T.DoubleSide,
            transparent:true,depthWrite:false,forceSinglePass:true,
            vertexShader:`uniform float tm;varying vec4 tint;
            ${breeze}
            void main(){
                vec3 root=instanceMatrix[3].xyz;
                float d=distance(root,cameraPosition);
                if(d>18.){tint=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);return;}
                float wave=gust(root.xz),tip=max(0.,position.y);
                vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
                p.xz+=vec2(.31,.11)*instanceMatrix[1].y*tip*tip*(.48+wave);
                float silver=.5+.5*sin(3.6*root.x+root.z*1.7+5.*position.x);
                vec3 blade=mix(vec3(.03,.27,.17),vec3(.16,.66,.36),tip);
                blade+=mix(vec3(.14,.11,.04),vec3(.09,.21,.33),silver)*tip*tip*(.64+.36*wave);
                tint=vec4(blade,(.28+.62*tip)*(1.-smoothstep(3.8,18.,d)));
                gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
            }`,fragmentShader:`varying vec4 tint;void main(){gl_FragColor=tint;}`});
        const grass=new T.InstancedMesh(geo,material,roots.length/4),matrix=new T.Matrix4(),scale=new V();
        for(let i=0;i<roots.length;i+=4){
            const h=roots[i+3];
            scale.set(.14+.105*rnd(),h,.119+.104*rnd());
            matrix.makeRotationY(2*P*rnd()).scale(scale).setPosition(roots[i],roots[i+1],roots[i+2]);
            grass.setMatrixAt(i/4,matrix);
        }
        grass.renderOrder=-6;
        grass.name='月光草叶';scene.add(grass);
        return [lawn,grass];
    }
    function glass(pal,kind){
        return pal.shader(`
            void main(){
                vec3 I=normalize(wp-cameraPosition),n=normalize(wn);
                vec3 v=reflect(I,n);
                float facing=abs(dot(n,I)),edge=pow(1.-facing,1.7);
                float phase=11.*facing+1.86*sin(3.*v.y+tm*.33)+v.z*2.;
                vec3 spectral=.5+.5*cos(phase+vec3(.0,2.094,4.188));
                vec3 env=air(v);
                float hill=smoothstep(-.05,.01,v.y+.098+.046*sin(9.*v.x));
                env=mix(vec3(.015,.34,.21)*(.48+.52*sin(v.y*7.)),env,hill);
                float hot=pow(max(0.,dot(v,sun)),91.)+pow(max(0.,dot(v,normalize(vec3(.56,.83,.68)))),260.);
                float band=exp(-52.*abs(v.y-.51))*smoothstep(.08,.49,abs(v.x));
                float stars=smoothstep(.92,.985,noise2(v.xz*94.))*hill;
                vec3 tint=env*.76+spectral*(.18+edge*.56)+vec3(.09,.45,.63)*edge+hot*1.8+stars+band*.72;
                float alpha=.16+.28*(1.-facing)+edge*.63+hot+band+stars;
                #ifdef WATER
                    tint=mix(vec3(.018,.28,.72),vec3(.04,.93,1.),.2+.6*edge+.22*sin(wn.y*8.+tm+wp.x));
                    tint+=env*.61+lightNet(wp.xz*.58+wp.y*.24)*.35+hot+band*.49;
                    alpha=.54+.45*edge+hot;
                #endif
                #ifdef DISC
                    vec2 q=coords-.5;
                    float radius=length(q);
                    float ray=atan(q.y,q.x);
                    vec3 foil=.5+.5*cos(9.7*sin(ray*2.+tm*.12)+radius*6.+vec3(0.,2.1,4.2));
                    tint=mix(vec3(.68,.77,.86)+env*.27,foil*.9+.23,.13+.8*pow(abs(cos(ray*2.+tm*.12)),3.));
                    tint+=.09*sin(radius*488.)+hot;
                    if(radius<.153)tint=mix(tint,vec3(.65,.85,.98),.76);
                    if(abs(radius-.145)<.006||abs(radius-.084)<.005||radius>.491)tint=vec3(.98,1.,1.);
                    alpha=radius<.081?.36:.96;
                #endif
                gl_FragColor=vec4(mist(tint,distance(wp,cameraPosition)),min(1.,alpha));
            }
        `,{defines:{[kind]:1},transparent:true,depthWrite:false,side:kind==='DISC'?T.DoubleSide:T.FrontSide});
    }
    function haloMap(){
        return A.textured(64,64,g=>{
            const fill=g.createRadialGradient(32,32,0,32,32,32);
            for(const [n,c] of [[0,'#fff'],[.12,'#ffffffbd'],[.38,'#ffffff45'],[1,'#ffffff00']])fill.addColorStop(n,c);
            A.rect(g,0,0,64,64,fill);
        });
    }
    function halo(scene,map,x,y,z,w,h,color,opacity){
        const glow=new T.Sprite(new T.SpriteMaterial({map,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
        glow.position.set(x,y,z);glow.scale.set(w,h,1);glow.renderOrder=4;scene.add(glow);return glow;
    }
    function pane(index){
        const {rect,text,path}=A;
        return A.textured(320,202,(g,w,h)=>{
            g.beginPath();g.roundRect(2,2,w-4,h-4,12);g.clip();
            const grad=g.createLinearGradient(0,0,82,h);
            ['#e2ffffdf','#76dbff77','#3f84dd30','#abefff77'].forEach((c,i)=>grad.addColorStop(i/3,c));
            rect(g,0,0,w,h,grad);g.lineWidth=4;g.strokeStyle='#b8fbff';g.stroke();
            rect(g,0,26,w,1,'#e2ffff');rect(g,7,32,306,160,'#1c55a833');
            path(g,[[0,0],[155,0],[55,202],[0,202]],'#ffffff27',true);
            path(g,[[169,0],[181,0],[81,202],[69,202]],'#ffffff1e',true);
            Desktop.drop(g,17,14,8);text(g,['夜风.wav','视窗彼岸','返回桌面'][index],32,19,14,'#114088');
            for(let k=0;k<3;k++){
                const x=227+k*28;
                rect(g,x,2,27,19,k===2?'#d25b67':'#3189ce');rect(g,x,3,27,7,'#ffffff55');
                text(g,['_','□','×'][k],x+7,16,16,'white');
            }
            if(index===0){
                for(let i=0;i<66;i++){
                    const y=4+Math.abs(Math.sin(i*.19)*Math.sin(i*.52))*66;
                    rect(g,31+i*4,96-y*.5,2,y,i<31?'#bffff8':'#e8ffffbc');
                }
                text(g,'00:17   /   04:32',111,161,14,'#dcffff');
                for(let i=-1;i<2;i++){
                    const x=160+35*i;
                    g.beginPath();g.arc(x,133,i?12:17,0,7);g.fillStyle='#126db783';g.fill();g.strokeStyle='#afffff';g.lineWidth=1;g.stroke();
                    path(g,[[x-4,127],[x+6,133],[x-4,139]],'#f7ffff',true);
                }
            }else{
                Desktop.drop(g,160,100,39);
                text(g,index===1?'视 窗 彼 岸':'回 到 卧 室',111,171,18,'#efffff');
            }
        });
    }
    function windFarm(k,pal){
        const scene=k.scene;
        const coat=pal.shader(`
            void main(){
                vec3 n=normalize(wn);
                float l=.52+.36*dot(n,normalize(vec3(-.53,.52,.71)))+.12*n.y;
                vec3 col=mix(vec3(.21,.42,.63),vec3(.91,.99,1.),l);
                gl_FragColor=vec4(mist(col,.68*distance(wp,cameraPosition)),1.);
            }
        `,{side:T.DoubleSide});
        // A swept, twisted blade, shared by every three-bladed rotor.
        const blade=new T.PlaneGeometry(1,1,2,6),v=blade.attributes.position;
        const chords=[[.027,.018,0],[.116,.024,0],[.19,.055,.009],[.41,.048,.031],[.7,.028,.044],[.93,.014,.062],[1,.002,.082]];
        chords.forEach(([r,w,s],i)=>{
            for(let j=0;j<3;j++)v.setXYZ(i*3+j,s+(j-1)*w,r,(j-1)*w*(1-r)*.55+(j===1?.26*w:0));
        });
        blade.computeVertexNormals();
        const beacon=new T.MeshBasicMaterial({color:0xffad8a,fog:false});
        const ridge=[[-36,-58,12,5.9],[-7.5,-62,11.4,5.25],[5,-55,10.5,5.12],
            [26,-65,14.1,6.9],[49,-29,12,6.2],[-55,-8,13,6.5],[56,13,10,4.8]];
        ridge.forEach(([x,z,h,r],i)=>k.part('turbine'+i,'远丘 · 风力发电机',x,z,()=>{
            const base=new T.Group(),rotor=new T.Group();
            base.position.set(x,height(x,z),z);base.rotation.y=Math.atan2(-x,-z-14)+.18*Math.cos(i*2);
            k.scene.add(base);
            function mesh(parent,geo,y,z=0,mat=coat){
                const m=new T.Mesh(geo,mat);m.position.set(0,y,z);parent.add(m);return m;
            }
            mesh(base,new T.CylinderGeometry(.134,.362,h+1.4,12),h/2-.7);
            mesh(base,new T.BoxGeometry(.63,.59,1.38),h,-.11);
            mesh(base,new T.SphereGeometry(.067,7,5),h+.325,-.62,beacon);
            base.add(rotor);rotor.position.set(0,h,.738);rotor.name='风轮';
            for(let j=0;j<3;j++){
                const wing=mesh(rotor,blade,0);wing.scale.setScalar(r);wing.rotation.z=j*P*2/3;
            }
            mesh(rotor,new T.SphereGeometry(.33,12,8),0).scale.z=1.42;
            // Three.js copies userData along with the blade meshes in the layout editor.
            rotor.userData.wind={phase:i*2.72,speed:.51+1.9/r};
        }));
        // Resolve the actual instances after the layout, including copies, has been installed.
        let rotors;
        function wind(t){
            if(!rotors){
                rotors=[];
                for(const root of scene.children)root.traverse(rotor=>{
                    if(!rotor.userData.wind)return;
                    const id=root.userData.pick;
                    let {phase,speed}=rotor.userData.wind;
                    if(id?.startsWith('add-')){
                        const seed=Array.from(id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0);
                        const rnd=random(seed);
                        phase+=rnd()*P*2;speed*=.94+.12*rnd();
                    }
                    rotors.push({rotor,layout:id?root:null,phase,speed});
                });
            }
            for(const item of rotors){
                const {rotor,layout,phase,speed}=item;
                if(layout){
                    const {x,z}=layout.position,sy=layout.scale.y;
                    if(x!==item.x||z!==item.z||sy!==item.sy){
                        // The editor's Y value remains an offset above the local hillside.
                        rotor.parent.position.y=height(x,z)/sy;
                        item.x=x;item.z=z;item.sy=sy;
                    }
                }
                rotor.rotation.z=phase-speed*t-.047*Math.sin(.61*t+phase);
            }
        }
        wind.refresh=()=>{rotors=null};
        return wind;
    }
    function wonders(k,pal,flare){
        const scene=k.scene,groups=[],rnd=random(331),liquid=glass(pal,'WATER'),soap=glass(pal,'BUBBLE'),disc=glass(pal,'DISC');
        function item(geo,material,x,y,z,tilt,rate){
            const m=new T.Mesh(geo,material);
            m.position.set(x,y,z);m.rotation.y=tilt;scene.add(m);
            groups.push({m,y,tilt,rate,phase:rnd()*6});
            return m;
        }
        for(const [i,[x,z,y,w,a]] of [[5,20,2.21,3.62,-.68],[-6,7.3,3.12,4.12,.57],[0,32.3,1.85,3.23,P]].entries()){
            k.part('window'+i,['悬浮播放器','水滴视窗','桌面出口'][i],x,z,()=>{
                const mat=new T.MeshBasicMaterial({map:pane(i),transparent:true,depthWrite:false,side:T.DoubleSide});
                const m=item(new T.PlaneGeometry(w,w*.631),mat,x,height(x,z)+y,z,a,.35);
                m.renderOrder=3;
            });
        }
        const ball=new T.SphereGeometry(1,40,24);
        for(const [i,[x,z,h,r]] of [[-5,19,4.14,1.64],[5,12,4.39,1.46],[-3,2,3.46,.97],[11,29,6.72,2.42],[-14,30,4.8,2.1]].entries()){
            k.part('orb'+i,'悬浮水球',x,z,()=>{
                const y=height(x,z)+h;
                item(ball,liquid,x,y,z,0,.42).scale.setScalar(r);
                halo(scene,flare,x,y,z,r*4,r*4,'#37ceff',.38);
            });
        }
        const small=new T.SphereGeometry(1,16,11);
        for(let i=0;i<70;i++){
            const x=(rnd()>.5?1:-1)*(2.6+rnd()*27),z=-3+rnd()*46;
            const h=height(x,z)+1.15+rnd()*11;
            const rate=.4+rnd()*.6,r=.14+1.7*rnd()**3;
            const m=item(r>.77?ball:small,soap,x,h,z,0,rate);
            m.scale.setScalar(r);
        }
        for(const [x,z,y,r] of [[3.2,22,3.86,.74],[-3.4,12.4,2.3,.85],[7.86,3.1,5.3,1.38],[-9.6,23,5.97,1.46],[-4,32,3.61,.77]]){
            item(new T.RingGeometry(.113*r,r,64),disc,x,height(x,z)+y,z,.2,.69).rotation.x=-.4;
        }
        for(const [i,[x,z,R,h]] of [[-7.6,14,4.16,6.8],[10,7.5,5.4,6.65],[-12,36,6.7,7.4],[32,-16,6.9,8.25],[-29,-19,5.3,9.6]].entries()){
            k.part('spiral'+i,'螺旋水带',x,z,()=>{
                const arc=[];
                for(let j=0;j<=80;j++){
                    const t=j/80,a=t*P*3.18+.51*i;
                    const r=R*(1.18-.58*t+.11*Math.cos(a*1.33));
                    arc.push(new V(x+Math.sin(a)*r,h+t*6+.55*Math.sin(2*a),z+Math.cos(a)*r));
                }
                const path=new T.CatmullRomCurve3(arc);
                const band=new T.TubeGeometry(path,128,.37,9,false);
                const pos=band.attributes.position;
                for(let j=0;j<=128;j++){
                    const p=path.getPointAt(j/128),w=.06+Math.sin(P*j/128)**.57;
                    for(let n=0;n<10;n++){
                        const id=j*10+n;
                        pos.setXYZ(id,p.x+(pos.getX(id)-p.x)*w,p.y+(pos.getY(id)-p.y)*w*.41,p.z+(pos.getZ(id)-p.z)*w);
                    }
                }
                band.computeVertexNormals();
                const m=new T.Mesh(band,liquid);
                scene.add(m);groups.push({m,y:0,tilt:0,rate:.37,phase:i});
                const stream=new T.TubeGeometry(path,108,.024,4);
                stream.translate(0,-.12,0);
                m.add(new T.Mesh(stream,new T.MeshBasicMaterial({color:'#b3fbff',transparent:true,opacity:.61})));
                for(let b=0;b<17;b++){
                    const p=path.getPointAt(rnd());
                    const bead=new T.Mesh(small,liquid);bead.position.copy(p);bead.position.y-=.32+rnd()*.65;
                    bead.scale.setScalar(.038+.126*rnd());m.add(bead);
                }
            });
        }
        // Glass seeds and a sparse trail of moonlit flowers.
        const stars=[],colors=[];
        for(let i=0;i<2300;i++){
            const x=(rnd()-.5)*56,z=rnd()*54-6;
            if(garden.distance(x,z)<.18)continue;
            const h=height(x,z)+.115+rnd()*.11+(i%4?0:3*rnd());
            stars.push(x,h,z);colors.push(.78,.91,rnd()>.25?1:.36);
        }
        for(let i=0;i<105;i++)for(const side of [-1,1]){
            const z=i*.303-3.45,x=1.45*Math.sin((z+4)*.234)*smooth(z,-4,5)+side*(1.18+.27*rnd());
            stars.push(x,height(x,z)+.144,z);colors.push(.39,1,.95);
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(stars,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        scene.add(new T.Points(geo,new T.PointsMaterial({size:.115,map:flare,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending})));
        return t=>{
            for(const {m,y,tilt,rate,phase} of groups){
                m.position.y=y+Math.sin(t*rate+phase)*.157;
                if(m.material===disc){m.rotation.y=tilt+Math.sin(t*.37+phase)*.98;m.rotation.z=t*.3+phase}
                else if(m.material!==liquid)m.rotation.y=tilt+.078*Math.sin(t*.42+phase);
            }
        };
    }
    return {garden,radius,height,random,palette,night,meadow,glass,windFarm,wonders,halo,haloMap};
})();
