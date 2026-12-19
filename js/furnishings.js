// Handmade surfaces and small meshes shared by the night district.
const Furnishings=(()=>{
    const T=THREE,A=Art,S=Surfaces,PI=Math.PI;

    // Broad bands of reflected sky, street signs and fluorescent tubes.
    // Geometry is baked in world space, so the highlights move with the viewer.
    function polish(material,finish){
        material.customProgramCacheKey=()=> 'brushed-'+finish;
        material.onBeforeCompile=shader=>{
            shader.uniforms.polish={value:finish};
            const vary='varying vec3 surfacePosition, surfaceNormal;\n';
            shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                surfacePosition = (modelMatrix * vec4(position,1.)).xyz;
                surfaceNormal = normalize(mat3(modelMatrix)*normal);`);
            shader.fragmentShader=vary+'uniform float polish;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
                #include <color_fragment>
                vec3 eye = normalize(surfacePosition-cameraPosition);
                vec3 n = normalize(surfaceNormal);
                vec3 r = reflect(eye,n);
                float u=dot(r,vec3(.94,.12,.68));
                float bright=pow(max(0.,cos(7.4*u+.7)),6.);
                float strip=pow(max(0.,cos(16.2*u+.9)),24.);
                float neon=pow(max(0.,cos(9.1*r.y+.4)),18.);
                float edge=pow(1.-abs(dot(n,eye)),3.);
                vec3 light=vec3(.48,.65,.86)*(.076+bright*.42+strip*.21+edge*.26);
                light+=vec3(.42,.53,.56)*neon*.25;
                light+=vec3(.72,.31,.40)*pow(max(0.,sin(u*6.2)),8.)*.14;
                diffuseColor.rgb *= 1.-.28*polish;
                diffuseColor.rgb += light*(.38+sqrt(max(diffuseColor.rgb,vec3(0.))))*polish;`);
        };
    }
    let skyMap;
    function firmament(scene){
        // The horizon, cloud banks, stars and moon share one angular coordinate system.
        if(!skyMap)skyMap=A.textured(1024,512,(g,w,h)=>{
            let seed=733;
            const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
            const grad=g.createLinearGradient(0,0,0,h);
            for(const [p,c] of [[0,'#080e21'],[.24,'#111b35'],[.354,'#283e50'],[.43,'#485664'],
                [.497,'#bf8466'],[.54,'#694962'],[.65,'#23283e'],[1,'#101625']])grad.addColorStop(p,c);
            g.fillStyle=grad;g.fillRect(0,0,w,h);
            for(let i=0;i<930;i++){
                const x=rand()*w,y=rand()*223;
                // Compensate for the latitude of each star in the sky texture.
                const latitude=Math.sin(Math.PI*y/h);
                g.globalAlpha=(.22+.66*rand())*THREE.MathUtils.smoothstep(y,12,58);
                A.rect(g,x,y,1/Math.max(.26,latitude),1,i%4?'#d3e7fb':'#ffeac0');
                if(i%53===0){A.rect(g,x-1,y,3,1,'#bad4ec');A.rect(g,x,y-1,1,3,'#e0e9fc')}
            }
            g.globalAlpha=1;
            for(let i=0;i<62;i++){
                const x=rand()*w,y=153+rand()*104,len=34+rand()*96;
                for(let j=0;j<17;j++){
                    const width=Math.round(len*(.07+rand()*.61)),offset=rand()*len;
                    const yy=y+rand()*8-Math.sin(offset/len*PI)*7;
                    for(const origin of [0,-w])A.rect(g,x+offset+origin,yy,width,1+rand()*2,
                        y>207?(j%4?'#3a335223':'#f993b323'):'#8b85b215');
                }
            }
            const u=.788*w,v=.365*h;
            const halo=g.createRadialGradient(u,v,5,u,v,55);
            halo.addColorStop(0,'#ffebdc82');halo.addColorStop(.23,'#ccd5ff34');halo.addColorStop(1,'#9dbeff00');
            g.fillStyle=halo;g.fillRect(u-55,v-55,110,110);
            for(let y=-10;y<=10;y++){
                const x=Math.round(Math.sqrt(110-y*y)/Math.sin(PI*v/h));
                A.rect(g,u-x,v+y,x*2,1,y>6?'#ffe8d4':'#fff6e3');
            }
            for(const [dx,dy,r] of [[-5,-4,3],[0,-6,2],[4,3,3],[0,4,1],[-4,6,2]])
                A.rect(g,u+dx,v+dy,r,r,'#edd7c461');
        });
        const sky=new T.Mesh(new T.SphereGeometry(73,72,44),
            new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,depthWrite:false}));
        sky.renderOrder=-10;
        sky.frustumCulled=false;
        scene.add(sky);
        return sky;
    }
    function stairs(k,x,z,angle,floor,sign){
        const {local,box,plane,solid,cylinder,add}=k;
        const down=floor==='7F',dir=down?-1:1;
        k.light(x+.7*Math.sin(angle),2.45,z+.7*Math.cos(angle),3.38,'#f6d195',1.49);
        local(x,z,angle,()=>{
            if(down){
                box(0,-10.98,-1.82,3.36,18.12,3.78,S.brick,'#716456',0,true);
                box(0,-2.08,-1.8,3.34,1.86,3.57,S.brick);
            }
            for(const side of [-1,1]){
                box(side*1.45,.57,-1.71,.33,5.57,3.78,down?S.brick:S.plaster,'#bdb5a6');
                box(side*1.287,.71,-1.67,.073,4.12,3.66,S.plaster,'#848f7f');
                box(side*1.219,1.39,-1.63,.071,2.69,3.59,S.plaster,'#dfd7bf');
                box(side*1.435,1.41,.166,.377,2.82,.16,S.plaster,'#cec6af');
                box(side*1.436,.53,.257,.373,1.06,.043,S.plaster,'#61897d');
                box(side*1.436,1.083,.26,.395,.046,.044,null,'#435e55');
                for(let j=0;j<11;j+=2){
                    const h=dir*j*.172;
                    cylinder(side*1.07,.47+h,-.17-.283*j,.024,.026,.96,'#b8a994','y',S.patina);
                }
                const rail=new T.BoxGeometry(.089,.092,3.49);
                rail.rotateX(dir*Math.atan2(.172,.283));
                add(rail,side*1.069,.96+dir*.86,-1.582,0,S.oak,'#926749');
            }
            for(let j=0;j<11;j++){
                const h=dir*(j+.5)*.172;
                box(0,h-.12,-.169-j*.283,2.416,.258,.299,A.concrete,'#c2bcb0');
                box(0,h+.014,-.04-j*.283,2.408,.033,.067,null,j%4?'#968d79':'#dcad6a');
            }
            box(0,dir*1.82-.118,-3.34,2.62,.226,.63,A.tiles,'#9ea18e');
            box(0,.59,-3.56,3.19,5.62,.23,S.plaster,'#4a554d');
            box(0,3.12,-1.63,3.35,.27,4.14,S.plaster,'#a4a392');
            box(0,3.279,-1.72,3.56,.127,4.26,S.roof,'#998d71');
            box(0,2.987,.19,3.24,.685,.341,S.plaster,'#857e72');
            const title=down?'下 楼':'楼 梯 口';
            const enamel=A.textured(264,52,(g,w,h)=>{
                A.rect(g,0,0,w,h,'#24433f');A.rect(g,3,3,63,46,'#dfcc98');
                A.text(g,floor,12,37,32,'#374f45',true,'Consolas');
                A.text(g,title,80,37,30,'#f7ead0');
                A.path(g,[[192,36],[202,36],[202,29],[212,29],[212,22],[222,22],[222,15],[232,15]],'#e4d7b1',false,3);
                const arrow=down?[[248,11],[248,39],[239,30],[248,39],[257,30]]:[[248,40],[248,12],[239,21],[248,12],[257,21]];
                A.path(g,arrow,'#e4d7b1',false,3);
                A.grain(g,w,h,1200,.21);
            });
            plane(0,2.968,.462,2.82,.555,enamel);
            box(0,2.737,-.88,1.29,.074,.18,null,'#ffe5af',0,true);
            plane(0,down?.48:2.39,-3.424,1.41,.49,sign(down?'↶ 6F':'↶ 转角','STAIRS','#ccbb8a','#344d46',185));
            if(down){
                box(0,1.87,-3.396,.84,.094,.08,null,'#f8dd9e',0,true);
                for(let i=0;i<3;i++)box(0,1.447-i*.117,-3.409,2.58,.045,.032,S.plaster,'#a6a077');
            }
        });
        solid(x,z,Math.abs(Math.cos(angle))*2.64+.55,Math.abs(Math.sin(angle))*2.64+.55);
    }
    const spines=new Map();
    function jacket(index){
        if(!spines.has(index))spines.set(index,A.textured(20,80,(g,w,h)=>{
            const ink=['#475980','#c3a666','#b75964','#729aa1','#f0e4c7','#545475','#bb7f5c','#31695e'];
            const c=ink[index%8],print=[1,4].includes(index%8)?'#382840':'#fff6db';
            A.rect(g,0,0,w,h,c);
            A.rect(g,0,0,2,h,'#ffffff2b');A.rect(g,17,0,3,h,'#13122936');
            A.rect(g,2,5,16,1,print);
            if(index%3===0)A.rect(g,2,52,16,26,'#1318295e');
            const title=['星图','夏至','唱片','旅行','飞鸟','电波','摄影','回声','手记','风物','午夜','花火'][index%12];
            for(let i=0;i<2;i++)A.text(g,title[i],3,24+17*i,14,print);
            A.text(g,String(index+1).padStart(2,'0'),4,67,10,print,true,'Consolas');
            A.rect(g,3,71,14,2,print);
        }));
        return spines.get(index);
    }
    function bookcase(k){
        const {box,plane,cylinder,local,solid,light}=k;
        const x=-.99,z=3.5;
        local(x,z,PI,()=>{
            box(0,1.16,-.28,3.28,2.32,.073,S.upright,'#614337');
            for(const side of [-1,1]){
                box(1.63*side,1.16,0,.092,2.32,.68,S.upright,'#f2caaa');
                box(1.63*side,1.16,.344,.087,2.31,.021,S.upright,'#ffe4ba');
            }
            box(0,1.17,0,.089,2.26,.646,S.upright,'#dfb298');
            for(let j=0;j<=4;j++){
                const y=.086+.56*j;
                box(0,y,0,3.36,.078,.692,S.oak,'#e7bd98');
                box(0,y+.01,.356,3.39,.054,.027,S.oak,'#ffe1aa');
                if(j===4)continue;
                for(const dir of [-1,1]){
                    const start=dir<0?-1.57:.062;
                    const base=y+.04;
                    if((j===0&&dir===1)||(j===2&&dir===-1)){
                        for(let pile=0;pile<2;pile++){
                            const xx=start+pile*.69+.37;
                            for(let i=0;i<3+pile;i++){
                                const w=.59-.025*i,zOff=.044*i,h=base+.047+i*.096;
                                for(const d of [-1,1])box(xx,h+.043*d,zOff,w,.012,.42,null,['#736790','#c88669','#e1b16b','#749595'][i],.03*i);
                                box(xx,h,zOff,w-.035,.08,.41,S.paper,'#eedfc2',.03*i);
                            }
                        }
                    }else if(j===3&&dir===1){
                        const xx=start+.63;
                        box(xx,base+.187,.06,1.08,.374,.38,S.ivory,'#e7e5db');
                        for(const dx of [-.367,.367]){
                            cylinder(xx+dx,base+.19,.26,.137,.137,.028,'#3e4352','z',S.vent,12);
                            cylinder(xx+dx,base+.19,.28,.054,.054,.02,'#858792','z',A.metal,10);
                        }
                        box(xx,base+.196,.252,.388,.206,.025,null,'#223138');
                        box(xx,base+.223,.27,.299,.034,.015,null,'#b3e9d0',0,true);
                        for(let i=0;i<5;i++)box(xx-.133+i*.067,base+.136,.27,.052,.048,.015,S.satin);
                        continue;
                    }else{
                        let offset=.012;
                        for(let i=0;i<14;i++){
                            const id=(j*7+i*5+(dir>0?3:0))%16;
                            const w=.083+(id*11%7)*.014,h=.307+(id%5)*.036;
                            if(offset+w>1.52)break;
                            const xx=start+offset+w*.5,depth=.052+.01*(id%8);
                            box(xx,base+h/2,depth,w,h,.364,S.paper,'#b7b0a3');
                            plane(xx,base+h/2,depth+.184,w*.993,h,jacket(id),0,true);
                            offset+=w+.007;
                        }
                    }
                }
            }
            // A framed snapshot and a ceramic planter above the shelf.
            box(-1.12,2.686,0,.56,.838,.074,S.oak,'#e1b273');
            plane(-1.12,2.687,.04,.477,.746,Prints.get('study'),0,true);
            cylinder(.995,2.486,0,.171,.128,.276,'#91c6b2','y',S.ivory,10);
            for(let j=0;j<7;j++){
                const leaf=new T.SphereGeometry(.12,7,5);
                leaf.scale(.42,1.36,.61);leaf.rotateZ(.3+j%4*.24);
                k.add(leaf,.995+Math.sin(j)*.106,2.68+.044*(j%3),.06*Math.cos(j),j,null,'#8fad69');
            }
        });
        solid(x,z,3.39,.84,2.37);
    }
    function tank(k,x){
        const {local,box,cylinder,plane,add,solid,surfaceShadow}=k;
        const z=6.54;
        local(x,z,PI-.62,()=>{
            const shell=(y,top,bottom,h,color,mat=S.patina)=>cylinder(0,y,0,top,bottom,h,color,'y',mat,24);
            shell(2.59,1.145,1.145,2.78,'#f0ebe0',S.oxide);
            shell(1.13,1.15,.95,.16,'#adb9c5');
            shell(4.11,.75,1.154,.276,'#d8e5ed');
            shell(4.271,.748,.75,.062,'#8eacbc');
            shell(4.377,.388,.46,.16,'#bccbd3');
            shell(4.468,.445,.445,.045,'#d0d9db');
            for(let i=0;i<8;i++){
                const y=1.233+.39*i;
                const ring=new T.TorusGeometry(1.148,.043,6,24);
                ring.rotateX(PI/2);
                add(ring,0,y,0,0,S.patina,i%3?'#92624e':'#735749');
            }
            const label=A.textured(112,40,g=>{
                A.rect(g,0,0,112,40,'#cdded6');A.rect(g,2,2,108,36,'#3e5853');
                A.text(g,'生活用水',8,20,15,'#f4e6bc');
                A.text(g,'NO. 01  /  7F',11,33,10,'#b9dfef',true,'Consolas');
                A.path(g,[[90,6],[82,22],[84,29],[90,32],[96,29],[98,22]],'#c7dacc',true);
            });
            box(0,2.598,1.139,.817,.297,.05,A.metal,'#32425a');
            plane(0,2.598,1.167,.789,.272,label,0,true);
            for(const dx of [-.73,.73])for(const dz of [-.73,.73]){
                box(dx,.562,dz,.106,1.11,.106,S.satin,'#526274');
                box(dx,.067,dz,.24,.134,.24,A.concrete,'#9e9b92');
            }
            for(const dir of [-1,1]){
                box(0,1.038,.73*dir,1.67,.107,.167,S.patina,'#8593a0');
                box(.73*dir,1.038,0,.17,.107,1.65,S.patina,'#8593a0');
                const cross=new T.BoxGeometry(1.69,.051,.045);
                cross.rotateZ(dir*.52);
                add(cross,0,.57,.722*dir,0,S.patina,'#657788');
            }
            for(const dx of [-.79,-.38]){
                cylinder(dx,2.33,1.144,.024,.024,3.78,'#9eb7c1','y',S.patina);
                for(const y of [.83,1.85,3.81])cylinder(dx,y,.946,.021,.021,.427,'#9aaeba','z',S.patina);
            }
            for(let i=0;i<11;i++)cylinder(-.585,.59+i*.338,1.144,.025,.025,.434,'#acbfce','x',S.patina);
            const pipe=new T.CatmullRomCurve3([[0,1.07,0],[0,.58,0],[.28,.39,.01],[.95,.39,.45],[1.239,.39,.567],[1.25,.035,.57]].map(p=>new T.Vector3(...p)));
            add(new T.TubeGeometry(pipe,22,.063,8,false),0,0,0,0,S.patina,'#9dbebc');
            add(new T.TorusGeometry(.127,.021,5,9),.948,.515,.53,0,null,'#e77567');
            cylinder(.945,.493,.47,.032,.032,.165,'#9e544d','z',S.patina);
        });
        solid(x,z,2.45,2.64);
        surfaceShadow(x,z,3.86,3.73,.68);
    }
    function laundry(k){
        const {box,cylinder,scene,solid}=k;
        for(const x of [8.56,17.06]){
            cylinder(x,1.396,3.9,.032,.042,2.79,'#a8b6cd','y',S.satin);
            box(x,.092,3.9,.38,.184,.47,A.concrete,'#94a3ac');
            cylinder(x,2.81,3.9,.06,.06,.09,'#7c93a6','y',S.satin);
            solid(x,3.9,.25,.36);
        }
        const sag=x=>2.713-.192*Math.sin(PI*(x-8.56)/8.5);
        const rope=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>{
            const x=8.56+i*.53125;
            return new T.Vector3(x,sag(x),3.9);
        }));
        k.add(new T.TubeGeometry(rope,24,.018,5,false),0,0,0,0,null,'#b8bca7');
        const cloth=[];
        const pieces=[
            ['tee',9.43,.99,1.19,'#f7e5cc','#af505f'],
            ['towel',10.72,.8,1.38,'#7e9ac5','#e0e9d8'],
            ['tee',12.03,1.06,1.25,'#bb6e7e','#ffe2bc'],
            ['jeans',13.42,.84,1.63,'#4d6f93','#d4b28d'],
            ['tee',14.84,1,1.13,'#b1d9cb','#416788'],
            ['towel',16.21,.82,.99,'#dbb19d','#9e576d']
        ];
        pieces.forEach(([type,x,width,height,base,accent],index)=>{
            const tee=type==='tee',pants=type==='jeans';
            const map=A.textured(96,112,(g,w,h)=>{
                A.rect(g,0,0,w,h,base);
                if(tee){
                    if(index===4)for(let i=18;i<100;i+=11)A.rect(g,0,i,w,4,accent);
                    A.rect(g,0,0,96,3,accent);
                    A.rect(g,0,30,22,4,accent);A.rect(g,74,30,22,4,accent);
                    A.rect(g,0,108,96,2,'#463b543d');
                    if(!index){
                        A.text(g,'99',29,59,30,accent,true,'Arial');
                        A.text(g,'NIGHT RUN',27,68,8,accent,true,'Consolas');
                    }else if(index===2){
                        A.path(g,[[46,31],[63,50],[44,43],[32,54],[36,36]],accent,true);
                        A.text(g,'SKY',37,64,11,accent,true,'Consolas');
                    }
                }else if(pants){
                    A.rect(g,0,0,w,7,'#233d60');
                    A.rect(g,0,8,w,1,accent);
                    for(const off of [6,51]){
                        A.path(g,[[off,12],[off+28,12],[off+27,29],[off+14,34],[off,29],[off,12]],accent);
                        A.rect(g,off,38,1,74,accent);
                        A.rect(g,off+8,2,6,9,'#7294a8');
                    }
                    A.rect(g,0,105,w,5,'#789ab3');
                }else{
                    for(const y of [3,11,87,99,105])A.rect(g,0,y,w,y===87?9:3,accent);
                    for(let j=0;j<6;j++)A.rect(g,j*18,0,2,h,'#ffecca4a');
                }
                for(let i=0;i<96;i++)A.rect(g,i,0,1,h,i%2?'#49355c10':'#fff7eb12');
            });
            const material=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,transparent:true});
            material.forceSinglePass=true;
            const top=sag(x)-.021;
            for(const side of [-1,1]){
                const dx=side*(tee?.271:width*.357);
                box(x+dx,sag(x+dx)-.032,3.885,.044,.144,.061,S.upright,'#ffdda4',side*.1);
                box(x+dx,sag(x+dx)-.024,3.847,.048,.026,.013,S.satin);
            }
            // Separate front/back cloth with a shaped neck, tapered shoulders, cuffs
            // and independent pant legs. Store each fold in the resting mesh.
            for(const face of [-1,1])for(const leg of (pants?[-1,1]:[0])){
                const n=pants?7:16,m=13;
                const geo=new T.PlaneGeometry(1,1,n,m);
                const attr=geo.attributes.position,uv=geo.attributes.uv,shades=[];
                for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
                    const id=j*(n+1)+i,u=i/n,v=j/m;
                    let xx=u-.5,down=v*height;
                    if(tee){
                        const half=[.262,.455,.554,.626,.555,.373,.369,.37,.37,.374,.38,.391,.39,.388][j];
                        xx*=2*half;
                        const neck=Math.max(0,1-xx*xx*38)*(face===1?.063:.11);
                        down+=(neck+.218*Math.abs(xx))*Math.max(0,1-v*4);
                        if(j===4)down-=.062*Math.abs(xx);
                    }
                    if(pants){
                        const split=Math.max(0,v-.28);
                        xx=(.49-.23*split)*(u-.5)+leg*(.245+.026*split);
                    }
                    const fold=xx*18+index*1.91+v*.92+leg*.8;
                    const wave=(.028*Math.sin(fold)+.017*Math.cos(fold*1.55))*(1+v);
                    const spread=Math.min(1,6*Math.min(u,1-u));
                    const zz=wave+face*(.002+(.007+(tee?.048:.017)*Math.sin(PI*v))*spread);
                    attr.setXYZ(id,xx*width,-down-.024*Math.cos(18*xx)*v*v,zz);
                    const sample=pants?.25+.5*u+leg*.25:xx/1.26+.5;
                    uv.setXY(id,tee&&face<0?1-sample:sample,1-v);
                    const shade=.47+.16*Math.sin(fold+.75)+.09*Math.cos(fold*1.6)-.105*v;
                    shades.push(shade*(index>=4?1.26:.95),shade*.91,shade*1.23);
                }
                geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
                attr.setUsage(T.DynamicDrawUsage);
                const mesh=new T.Mesh(geo,material);
                mesh.position.set(x,top,3.9);
                mesh.renderOrder=3;
                scene.add(mesh);
                cloth.push({mesh,attr,rest:attr.array.slice(),phase:index*1.46+leg*.22,
                    length:height,width,tilt:0,side:0});
            }
            k.surfaceShadow(x,3.9,width*1.14,.81,.29);
        });
        // The posts are solid. The hems sweep up on contact, then drop behind the player.
        const local=new T.Vector3(),eye=new T.Vector3();
        let previous=0;
        return (time,state,view)=>{
            const dt=T.MathUtils.clamp(time-previous,0,.09);previous=time;
            const group=cloth[0].mesh.parent;
            // The editor also animates this rack, without spawning an actor.
            const occupied=Number.isFinite(state?.x)&&Number.isFinite(state?.z);
            if(occupied)group.worldToLocal(local.set(state.x,1.17,state.z));
            else local.set(0,0,0);
            if(occupied&&view?.position)group.worldToLocal(eye.copy(view.position));
            else eye.copy(local);
            const dz=local.z-3.9;
            const gap=eye.z-local.z;
            const part=Math.abs(gap)>.001?T.MathUtils.clamp(-dz/gap,0,1):1;
            const sightX=local.x+part*(eye.x-local.x),sightY=local.y+part*(eye.y-local.y);
            const smooth=T.MathUtils.smoothstep;
            const behind=occupied&&view?(1-smooth(Math.abs(dz+part*gap),.02,.45))*smooth(Math.abs(dz),.02,.41):0;
            for(const piece of cloth){
                const {attr,rest,phase,length,mesh,width}=piece;
                // Only soften fabric crossing the line from the follow camera to Xiaoyu.
                const edge=Math.abs(sightX-mesh.position.x)-width*.49;
                const across=behind*(1-smooth(edge,.06,.38))*(1-smooth(sightY,mesh.position.y-.05,mesh.position.y+.33));
                const close=(1-smooth(Math.abs(eye.z-3.9),.26,.71))*
                    (1-smooth(Math.abs(eye.x-mesh.position.x)-width*.5,.05,.31));
                mesh.material.opacity=1-.955*Math.max(across,close);
                mesh.material.depthWrite=mesh.material.opacity>.995;
                const dx=Math.abs(local.x-mesh.position.x);
                const near=occupied?(1-smooth(dx,.32*width,.58*width+.33))*
                    (1-smooth(Math.abs(dz),.25,1.07)):0;
                if(near>.02&&!piece.side)piece.side=dz>0?-1:1;
                else if(!near)piece.side=0;
                piece.tilt=T.MathUtils.damp(piece.tilt,piece.side*near*1.24,near>.1?19:7,dt);
                const push=Math.sin(piece.tilt),lift=1-Math.cos(piece.tilt);
                const gust=.119*Math.sin(time*1.51+phase)+.052*Math.cos(.81*time+phase);
                for(let i=0;i<rest.length;i+=3){
                    const f=Math.max(0,-rest[i+1]/length),x=rest[i];
                    const bend=f*f*(gust+.038*Math.sin(3.1*time+phase+6*x+f*2));
                    attr.array[i]=x+.033*f*Math.sin(time*1.72+phase+f);
                    attr.array[i+1]=rest[i+1]*(1-lift)+bend*bend*.63;
                    attr.array[i+2]=rest[i+2]+bend-rest[i+1]*push;
                }
                attr.needsUpdate=true;
            }
        };
    }
    // Keep the plaid continuous across the rounded corners and down the hanging hem.
    function quilt(k,top,toy){
        const cloth=A.textured(260,320,(g,w,h)=>{
            for(let x=0;x<w;x+=132)for(let y=0;y<h;y+=132)
                g.drawImage(S.quilt.image,x,y,132,132);
            A.rect(g,0,0,w,40,'#f8ede2');
            for(const y of [4,26,33])A.rect(g,0,y,w,y===26?4:1,'#708ab0');
            A.rect(g,0,39,w,3,'#3e456895');
            for(let x=0;x<w;x+=4)A.rect(g,x,36,2,1,'#bda391');
            for(const edge of [0,w-4])A.rect(g,edge,0,4,h,'#57688b');
            A.rect(g,0,h-4,w,4,'#57688b');
            for(let j=0;j<320;j+=5){
                A.rect(g,5,j,1,3,'#fff1d4');
                A.rect(g,w-6,j,1,3,'#fff1d4');
                A.rect(g,j,h-6,3,1,'#fff1d4');
            }
            // Bake the toy's contact shadow into the fold rather than hovering over it.
            const cx=w/2+toy.x*100,cy=(1-toy.z)*100;
            const shade=g.createRadialGradient(cx,cy,8,cx,cy,48);
            shade.addColorStop(0,'#14152bb0');
            shade.addColorStop(.6,'#14152b52');
            shade.addColorStop(1,'#14152b00');
            g.fillStyle=shade;g.fillRect(0,0,w,h);
        });
        const nx=32,nz=40,positions=[],uv=[],indices=[];
        for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
            const u=2.6*i/nx-1.3,v=3.2*j/nz-2.2;
            const x=T.MathUtils.clamp(u,-.9,.9),z=Math.max(v,-1.84);
            const d=Math.hypot(u-x,v-z),angle=Math.min(d/.15,PI/2);
            const sag=Math.sin(9*v+3*u)+.5*Math.sin(16*v-2*u)+.7*Math.cos(13*u);
            const radius=.15+.013*sag,scale=d?radius*Math.sin(angle)/d:0;
            const drop=.15*(1-Math.cos(angle))+Math.max(0,d-.15*PI/2)*.8;
            const tuck=j>=35?[.037,.061,.057,.05,.018,-.137][j-35]:0;
            const y=top+.008*sag-drop+tuck+.01*Math.sin(15*u+v)*Math.cos(6*v);
            positions.push(x+scale*(u-x),y,z+scale*(v-z)+.023*Math.sin(4*u+v));
            uv.push(i/nx,j/nz);
            if(i<nx&&j<nz){
                const p=j*(nx+1)+i,q=p+nx+1;
                indices.push(p,q,p+1,p+1,q,q+1);
            }
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        geo.setIndex(indices);geo.computeVertexNormals();
        k.add(geo,0,0,0,0,cloth,'#f2f6ff');
    }
    function pillow(k){
        const pow=(n,e)=>Math.sign(n)*Math.pow(Math.abs(n),e);
        const geo=new T.SphereGeometry(1,28,16),p=geo.attributes.position;
        for(let i=0;i<p.count;i++){
            const u=pow(p.getX(i),.46),v=pow(p.getZ(i),.46);
            const puff=.145-.018*Math.cos(5*u+4*v)+.009*Math.sin(17*u-3*v);
            p.setXYZ(i,u*.722,pow(p.getY(i),.72)*puff+.032*v,v*.401);
        }
        geo.computeVertexNormals();
        k.local(-.11,1.445,.065,()=>{
            k.add(geo,0,.591,0,0,S.linen,'#fff4e9',false,false,true);
            const seam=[];
            for(let i=0;i<40;i++){
                const a=i*PI/20,v=pow(Math.sin(a),.46);
                seam.push(new T.Vector3(.726*pow(Math.cos(a),.46),.591+.032*v,.405*v));
            }
            k.add(new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),48,.012,5,true),0,0,0,0,null,'#879bbb');
        });
    }
    function orca(k,x,y,z){
        const ink='#20344d',milk='#fff5db';
        // The face is sewn onto the sphere UVs so the smile stays on the muzzle in profile.
        const plush=A.textured(256,128,(g,w,h)=>{
            const oval=(a,b,rx,ry,fill,tilt=0)=>{
                g.fillStyle=fill;g.beginPath();g.ellipse(a,b,rx,ry,tilt,0,2*PI);g.fill();
            };
            const nap=g.createLinearGradient(0,0,0,104);
            nap.addColorStop(0,'#405879');nap.addColorStop(.54,ink);nap.addColorStop(1,'#131d34');
            g.fillStyle=nap;g.fillRect(0,0,w,h);
            g.fillStyle=milk;
            g.fill(new Path2D('M0 88Q17 89 42 78Q53 77 66 85C80 90 94 69 128 69C162 69 176 90 190 85Q203 77 214 78Q239 89 256 88V128H0Z'));
            g.lineWidth=1.15;g.strokeStyle='#d1ad94';
            g.setLineDash([2,2]);g.stroke(new Path2D('M58 82Q61 78 60 0M198 82Q195 78 196 0'));
            g.setLineDash([]);
            for(const s of [-1,1]){
                const eye=128+s*22;
                oval(128+s*45,48,15.5,7.7,milk,-s*.37);
                oval(eye,61,5.8,6.5,'#63748a');
                oval(eye,61,5,6,'#081326');
                oval(eye-1.3,58.6,2.2,2.1,'#ffffff');
                oval(eye+2,63.4,1,1,'#a8d3ec');
                oval(128+s*29,69,6,2.8,'#f99792',s*.08);
            }
            g.lineWidth=2;g.lineCap='round';g.strokeStyle=ink;
            g.stroke(new Path2D('M120 74Q128 82 136 74'));
            for(let yy=1;yy<h;yy+=2)for(let xx=yy%4;xx<w;xx+=4)
                A.rect(g,xx,yy,1,1,'#efd6af0e');
        });
        k.local(x,z,2.29,()=>{
            const soft=(a,b,c,rx,ry,rz,tilt=0,yaw=0,color=ink)=>{
                const geo=new T.SphereGeometry(1,12,8);
                geo.scale(rx,ry,rz);geo.rotateX(tilt);
                k.add(geo,a,y+b,c,yaw,null,color);
            };
            const body=new T.SphereGeometry(1,32,20,-PI/2);
            body.scale(.346,.29,.402);
            k.add(body,0,y+.26,0,0,plush,'#ffffff');
            // Rounded dorsal fin and the raised, two-lobed tail of a stuffed calf.
            soft(0,.53,-.104,.056,.158,.083,-.52);
            soft(0,.265,-.395,.155,.145,.257,.36);
            for(const s of [-1,1]){
                soft(s*.117,.351,-.589,.159,.052,.092,.31,-s*.48);
                soft(s*.336,.125,.023,.092,.084,.185,-.42,s*.81);
            }
        });
    }
    function bed(k,x,z){
        // A 4.56 m/s take-off peaks at .666 m. Leave a landing window on either side of the apex.
        const top=.58,wood='#c6bcac',edge='#b79989',toy={x:.29,z:.732};
        k.part('bed','单人床',x,z,()=>{
            k.surfaceShadow(x,z,3.48,5.65,.69);
            k.surfaceShadow(x-.11,z+1.445,2.25,1.21,.66).position.y=.481;
            k.local(x,z,0,()=>{
                const {box,cylinder}=k;
                for(const side of [-1,1]){
                    for(const end of [-1,1]){
                        const h=end>0?1.09:.298,post=end>0?1.929:-1.86;
                        box(side*.94,h/2,post,.129,h,.133,S.upright,wood);
                        box(side*.94,.036,post,.138,.045,.142,S.oak,edge);
                    }
                    box(side*.93,.217,0,.084,.175,3.77,S.oak,wood);
                    box(side*.94,1.095,1.929,.153,.055,.16,S.oak,edge);
                    cylinder(side*.94,1.134,1.929,.045,.063,.034,'#d8b77e','y',null);
                    cylinder(side*1.005,.24,1.92,.022,.022,.008,'#aa815e','x',null);
                }
                box(0,.228,-1.88,1.8,.168,.09,S.oak,wood);
                box(0,.28,0,1.86,.061,3.8,S.oak,edge);
                box(0,.451,1.931,1.81,.275,.088,S.oak,wood);
                for(let j=-5;j<=5;j++)box(j*.157,.8,1.929,.088,.54,.069,S.upright,wood);
                // Continuous bowed top rail, with a darker routed lip.
                for(const [height,h,d,tint] of [[1.002,.119,.118,wood],[1.07,.031,.148,edge]]){
                    const rail=new T.BoxGeometry(1.81,h,d,18,1,1);
                    const p=rail.attributes.position;
                    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.113*Math.cos(1.78*p.getX(i)));
                    rail.computeVertexNormals();
                    k.add(rail,0,height,1.927,0,S.oak,tint);
                }
                box(0,.389,-.005,1.936,.176,3.734,S.linen,'#f8e8da');
                for(const side of [-1,1])box(.969*side,.414,-.005,.012,.017,3.7,S.linen,'#ad887b');
                quilt(k,top,toy);
                pillow(k);
                orca(k,toy.x,top+.022,toy.z);
                Shopfront.souvenir(k,x,z);
            });
            k.solid(x,z-.057,1.89,3.68,top,0,'carpet');
            k.solid(x,z+1.93,2,.14,1.19);
            k.solid(x-.11,z+1.46,1.36,.718,.716,0,'carpet');
            k.solid(x+toy.x,z+toy.z,.665,.615,1.29);
        });
    }
    return {polish,firmament,stairs,bookcase,tank,laundry,bed};
})();
