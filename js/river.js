// 南塘里 · A single walkable district from the back row of Class 2 to the river.
const River=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI;
    const floor={id:'07路',name:'南塘里',detail:'旧小学 · 梧桐巷 · 照相馆 · 沿河路',stairs:[1,12.2],
        spawn:{x:-2.25,z:9.35,yaw:.095,pitch:-.09,angle:.43},
        rooms:[[-30,30,-5,18],[-30,8,-13,-5],[-27,-10,-23,-13],[-7,8,-23,-13],[8,20,-15,-5],[16.21,19.79,18,20.08],Stairwell.room]};
    const mail=[-3.71,-22.63];
    const spots=[
        {title:'最后一排',where:'旧小学教室',at:[-24,-16.16],view:[-24,-15.9,-12,-19.2],
          note:'黑板角落的值日生名单，还留着我的名字。那天我忙着擦掉倒计时，忘了把它一起擦掉。'},
        {title:'车铃响了两声',where:'家属院车棚',at:[24,2.2],view:[21.35,3.56,25,-2.3],
          note:'放学时听见两声车铃，我就往校门口跑。后座上总垫着一小块洗得发白的蓝格子布。'},
        {title:'灯火落在水里',where:'西边河堤',at:[-17,16.1],view:[-17,16.5,-12.8,31],
          note:'骑过桥的时候，我会闭上眼睛数路灯。数到第七盏，就闻得到楼下炒栗子的香味。'}
    ];
    const {printer:studio,camera}=SpringStudio;
    function zone(x,z){
        if(Math.abs(x-18)<3.2&&z>15.6)return ['07','NANTANG  /  PIER','南塘里渡埠'];
        if(z>13)return ['07','RIVERSIDE','沿河路'];
        if(x< -8&&z< -13)return ['07','CLASS 2','六年二班'];
        if(x< -8&&z< -10)return ['07','OLD SCHOOL','教学楼外廊'];
        if(x< -8&&z<8)return ['07','SCHOOLYARD','放学后的操场'];
        if(x>8&&z< -5)return ['07','FILM LAB','春光照相馆'];
        if(x>8&&z<7.8)return ['07','COURTYARD','南塘家属院'];
        if(z< -5)return ['07','BACK LANE','梧桐巷'];
        return ['07','NANTANG','南塘里'];
    }
    function outside(x,z){
        return !(z< -10&&x< -8||z< -5&&x>8||x>20&&z<.4||Stairwell.inside(x,z));
    }
    // Looking north through the half-landings of No. 7. Everything here is
    // outside the playable rooms, so the scenery needs no collision proxies.
    function backCourt(k,bar,cable,lampPool){
        const {add,box,cylinder,local,glow,light}=k;
        const steel='#59636b',amber='#ffdaa2';
        // One continuous floor under the skyline, below the canal's waterline.
        // This also grounds the towers seen obliquely through the south windows.
        const base=new T.PlaneGeometry(222,222);
        base.rotateX(-P/2);
        add(base,0,-1.06,0,0,S.asphalt,'#778099',true);
        const posts=[[-22.34,1],[-4.18,1],[7.14,-1]],road=-35.56,edge=-37.52;
        for(const [x,dir] of posts)light(x+dir*.9,3.49,edge+.48,4.69,amber,2.16);
        light(1.64,2.31,-40.67,2.65,'#ffc786',1.18);
        // Reserve the fine light grid for the lamp pools. Distant surfaces
        // and the small fittings only need one quad per face.
        // Follow the lane west to the school. The path beneath the sills,
        // the trees and the block opposite are distinct layers from a desk.
        const floor=new T.PlaneGeometry(54,18,56,20);
        floor.rotateX(-P/2);
        add(floor,-8,0,-38,0,S.paving,'#b3b2ad');
        add(new T.PlaneGeometry(27,6,27,6).rotateX(-P/2),-21.5,0,-26,0,S.paving,'#a8a9ad');
        const lane=new T.PlaneGeometry(54,3.64,56,4);
        lane.rotateX(-P/2);
        add(lane,-8,.009,road,0,S.asphalt,'#cdcbd2');
        const slab=(x,y,z,w,h,d,tex,color,emit=false)=>
            add(new T.BoxGeometry(w,h,d),x,y,z,0,tex,color,emit);
        for(const side of [-1,1]){
            slab(-8,.042,road+side*1.86,54,.091,.134,S.plaster,'#b1aba1');
            for(const x of [-26.14,-18.17,-10.2,-2.36,5.26,13.18]){
                const z=road+side*1.59;
                slab(x,.017,z,.62,.012,.329,null,'#1c242a');
                for(let n=-2;n<=2;n++)slab(x+n*.11,.028,z,.051,.016,.295,null,steel);
            }
        }
        // Staggered walk-ups leave a view of the more distant towers.
        function block(x,z,stories,side){
            const w=13.7,h=stories*3.06;
            local(x,z,0,()=>{
                const stucco=side<0?'#bdada1':'#a6b0af';
                slab(0,h/2-.03,-2.32,w,h+.06,4.64,S.plaster,stucco);
                slab(0,.545,.033,w,1.12,.092,S.brick,'#baa8a0');
                slab(0,h+.07,-2.32,w+.47,.18,4.92,S.roof,'#c6cdd8');
                slab(0,h+.22,.024,w+.12,.29,.174,S.plaster,stucco);
                slab(side*3.72,h+.53,-2.08,2.72,1.12,2.73,S.plaster,stucco);
                slab(side*3.72,h+1.14,-2.08,2.98,.11,2.95,S.roof,'#acb4c0');
                const mast=-side*4.38;
                slab(mast,h+1.12,-1.06,.052,2.31,.052,null,steel);
                for(let i=0;i<4;i++)slab(mast,h+2.22-i*.226,-1.06,1.76-i*.29,.037,.041,null,'#75818c');
                for(const u of [-6.55,1.57,6.55])cylinder(u,h/2,.138,.068,.071,h,'#96918a','y',S.patina);
                for(let row=0;row<stories;row++){
                    const y=row*3.06;
                    slab(0,y+3.014,.067,w,.117,.18,S.plaster,'#7b8180');
                    for(let col=0;col<5;col++){
                        const u=(col-2)*2.68,idx=col+row*5+(side>0?3:0);
                        const glass=['#263548','#e4bd86','#253042','#889da7','#202d40','#cfa77b','#243345'][idx%7];
                        slab(u,y+1.78,.068,1.77,1.61,.145,null,'#554e4c');
                        slab(u,y+1.79,.153,1.61,1.41,.026,null,glass,true);
                        slab(u,y+1.79,.183,.053,1.43,.052,null,'#625646');
                        slab(u,y+2.106,.183,1.63,.052,.053,null,'#625646');
                        slab(u,y+.99,.186,1.88,.085,.41,S.plaster,'#a29a84');
                        if(idx%3===1)slab(u-.56,y+1.79,.172,.418,1.41,.009,S.linen,'#adb9c3');
                        if(row===0||col!==(side<0?3:row-1))continue;
                        slab(u,y+.115,.527,2.46,.181,1.06,S.plaster,stucco);
                        for(const height of [.32,1.05])slab(u,y+height,1.047,2.36,.063,.065,null,steel);
                        for(let j=-4;j<=4;j++)slab(u+j*.289,y+.62,1.047,.037,.88,.038,null,steel);
                        for(const d of [-1,1]){
                            slab(u+1.154*d,y+1.05,.544,.049,.062,1.05,null,steel);
                            slab(u+1.154*d,y+2.34,.476,.043,.046,.95,null,steel);
                        }
                        slab(u,y+2.34,.927,2.36,.048,.044,null,steel);
                        slab(u-.44,y+1.84,.93,1.13,1.03,.048,S.quilt,side>0?'#e7bfa6':'#abbad2');
                        slab(u+.54,y+1.98,.923,.45,.76,.049,S.linen,'#d0d9c8');
                    }
                }
            });
        }
        block(-25.22,-40.18,3,1);
        block(-9.96,-42.17,2,-1);
        block(10.31,-41.36,3,1);
        // A low brick bicycle shelter in the gap between the blocks.
        const shed=-41.72;
        box(.15,1.295,shed,6.6,2.59,.19,S.brick,'#ac9991');
        for(const x of [-2.92,.13,3.19])cylinder(x,1.17,shed+1.86,.054,.066,2.36,steel,'y',S.patina);
        const roof=new T.BoxGeometry(6.55,.127,2.44,8,1,4);
        roof.rotateX(.133);
        add(roof,.14,2.48,shed+1,0,S.roof,'#8eb4ac');
        slab(.14,2.319,shed+2.19,6.55,.123,.12,null,'#688282');
        slab(1.64,2.22,shed+1.75,1.11,.092,.111,null,'#ffd897',true);
        glow(1.64,2.18,shed+1.75,2.63,1.27,'#ffbd6e',.46);
        for(const [x,color] of [[-1.59,'#8a7561'],[1.61,'#779ca0']]){
            local(x,shed+.82,x<0?-.35:.18,()=>{
                for(const side of [-1,1]){
                    add(new T.TorusGeometry(.343,.038,4,13),side*.612,.371,0,0,null,'#1a1c20');
                    add(new T.TorusGeometry(.305,.014,3,13),side*.612,.371,0,0,null,'#aaac9e');
                }
                for(const [a,b] of [[[-.61,.37],[-.32,.92]],[[-.61,.37],[0,.33]],[[0,.33],[.39,.87]],
                    [[0,.33],[-.32,.92]],[[-.32,.82],[.39,.84]],[[.61,.37],[.32,1.12]]])
                    bar([...a,0],[...b,0],.03,color);
                slab(-.32,.92,0,.29,.082,.216,null,'#252327');
                slab(.32,1.12,0,.036,.068,.47,null,steel);
                slab(-.652,.775,0,.543,.036,.221,null,steel);
                bar([-.612,.371,.078],[-.8,.775,.078],.016,steel);
                if(x>0)slab(.63,.945,0,.339,.222,.337,S.vent,'#95877d');
            });
            k.surfaceShadow(x,shed+.82,2.63,.86,.67);
        }
        for(const [x,dir] of posts){
            const u=x+dir*.9;
            cylinder(x,2.655,edge,.077,.125,5.31,'#b7b5a6','y',S.plaster);
            slab(x,5.1,edge,.13,.112,.936,null,steel);
            bar([x,3.38,edge],[u,4.05,edge+.48],.049,steel);
            cylinder(u,4.02,edge+.48,.106,.32,.193,'#625c50','y',S.patina);
            slab(u,3.89,edge+.48,.388,.082,.26,null,'#fff0b5',true);
            glow(u,3.89,edge+.48,2.8,2.41,amber,.53);
            lampPool(u,edge+.48,5.4);
        }
        for(const offset of [-.332,.33]){
            const ends=posts.map(([x])=>[x,5.15,edge+offset]);
            cable(ends[0],ends[1],.94+offset*.21);
            cable(ends[1],ends[2],.57+offset*.19);
            cable(ends[2],[12.8,5.92,-41.28+offset*.18],.36);
        }
        for(const [x,z,h] of [[-25.65,-27.39,4.15],[-14.14,-28.16,4.77],[-6.34,-33.01,5.54],[5.23,-38.75,4.79],[9.46,-32.11,6.01]]){
            const tree=Trees.create(Math.round(x*1519),h);
            tree.position.set(x,0,z);
            k.scene.add(tree);
            k.surfaceShadow(x,z,4.84,4.87,.54);
        }
    }
    function gatePlant(k,x,z,i){
        // Keep the editor keys and mirror the fans about the centre of the doorway.
        k.part('gateFlowers'+i,'校门 · 红陶盆绿植',x,z,()=>{
            const clay='#b77b60',lip='#c88967';
            const ring=(y,top,bottom,h,color)=>k.cylinder(x,y,z,top,bottom,h,color,'y',null,10);
            ring(.028,.23,.218,.056,'#865744');
            ring(.294,.338,.226,.504,clay);
            ring(.362,.309,.303,.024,'#e1b581');
            ring(.543,.362,.352,.101,lip);
            ring(.596,.36,.362,.019,'#df9d72');
            ring(.607,.318,.318,.009,'#453229');
            k.surfaceShadow(x,z,1.23,1.15,.68);
            const greens=['#367563','#5f9c69','#48896a','#71a77c','#458571'];
            for(let j=0;j<15;j++){
                const tier=Math.floor(j/5),a=(i?1:-1)*(j*2.4+.3);
                const rise=[.38,.72,.96][tier]+Math.sin(4*j)*.105;
                const reach=[.49,.377,.19][tier]+.058*Math.cos(j*3);
                const leaf=new T.PlaneGeometry(1,1,2,6),p=leaf.attributes.position;
                for(let n=0;n<p.count;n++){
                    const t=p.getY(n)+.5,u=p.getX(n);
                    const w=(.25+.036*Math.sin(j))*Math.sin(Math.PI*Math.pow(t,.84))+.043*(1-t);
                    p.setXYZ(n,w*u,.583+rise*t+.081*Math.sin(P*t),
                        .036+reach*t*t+Math.abs(u)*w*.57);
                }
                leaf.computeVertexNormals();
                const back=leaf.clone(),ix=back.index.array;
                for(let n=0;n<ix.length;n+=3)[ix[n],ix[n+1]]=[ix[n+1],ix[n]];
                back.computeVertexNormals();
                k.add(leaf,x,0,z,a,null,greens[j%5]);
                k.add(back,x,0,z,a,null,greens[(j+2)%5]);
            }
            k.solid(x,z,.685,.685,1.31);
        });
    }
    let glaze;
    function lanePlanter(k,x,z,i){
        glaze??=A.textured(256,64,(g,w,h)=>{
            const ink='#3c7563',blue='#78a18c';
            A.rect(g,0,0,w,h,'#b6d0b3');
            for(const y of [3,7,11,16,51,55,61])A.rect(g,0,y,w,y===7||y===55?3:1,ink);
            for(let j=0;j<8;j++){
                const u=j*32+16;
                A.path(g,[[u-16,40],[u-8,44],[u,41],[u+9,35],[u+16,40]],blue,false,1.6);
                for(const d of [-1,1]){
                    A.path(g,[[u,36],[u+d*4,29],[u+d*12,26],[u+d*9,33]],ink,true);
                    A.path(g,[[u,41],[u+d*6,36],[u+d*13,37],[u+d*6,41]],blue,true);
                }
                A.path(g,[[u,36],[u-4,27],[u,20],[u+4,27]],ink,true);
                A.rect(g,u+14,21,3,3,blue);
                A.rect(g,u-2,45,4,2,ink);
            }
        });
        k.part('laneFlowers'+i,'巷口 · 青瓷花盆',x,z,()=>{
            const foot=.247,r=.39;
            const profile=[[foot,.023],[foot,.079],[foot-.022,.1],[foot+.045,.14],
                [r-.068,.215],[r-.031,.315],[r-.014,.409],[r,.493],[r,.522],[r+.023,.533],[r+.023,.582],[r-.034,.582],[r-.034,.49]];
            const pot=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),20);
            k.add(pot,x,0,z,0,glaze,'#fff9ed');
            k.cylinder(x,.017,z,foot-.006,foot-.006,.034,'#47596a','y',null,20);
            k.cylinder(x,.517,z,r-.016,r-.016,.035,'#392b21','y',null,20);
            for(let n=0;n<23;n++){
                const a=n*2.4,rad=.16+.175*(n%7)/7;
                const pebble=new T.IcosahedronGeometry(.022+.009*(n%3));
                pebble.scale(1.2,.61,.84);
                k.add(pebble,x+Math.sin(a)*rad,.536,z+Math.cos(a)*rad,a,null,n%4?'#5e5139':'#798247');
            }
            k.surfaceShadow(x,z,1.34,1.32,.72);
            // Curved strap leaves grow in fans. A folded centre vein picks up the lamp.
            for(let n=0;n<21;n++){
                const a=n*2.4+(i?P:0),t=n/20;
                const span=(.69-.51*t)*.92,rise=.58+.35*t+.071*Math.sin(n*4);
                const blade=new T.PlaneGeometry(1,1,2,7),p=blade.attributes.position;
                for(let j=0;j<p.count;j++){
                    const f=p.getY(j)+.5,q=p.getX(j),w=(.054+.108*Math.sin(P*f))*.79;
                    p.setXYZ(j,q*w,.524+rise*f-(.68-.61*t)*f*f*f+.034*Math.abs(q),
                        .032+span*f*(.45+.55*f));
                }
                blade.computeVertexNormals();
                const back=blade.clone(),ix=back.index.array;
                for(let j=0;j<ix.length;j+=3)[ix[j],ix[j+1]]=[ix[j+1],ix[j]];
                back.computeVertexNormals();
                k.add(blade,x,0,z,a,null,['#50885a','#427859','#88ae59','#659c61'][n%4]);
                k.add(back,x,0,z,a,null,'#548358');
            }
            for(let j=0;j<3;j++){
                const px=x+(j-1)*.138,pz=z+(j%2?.084:-.063),y=1.31+(j===1?.25:j*.056);
                k.cylinder(px,(y+.53)/2,pz,.011,.021,y-.53,'#749442','y',null,5);
                for(let m=0;m<6;m++){
                    const a=m*2.4+j,u=m===5?0:.091,dx=Math.sin(a)*u,dz=Math.cos(a)*u;
                    const bloom=new T.CylinderGeometry(.067,.017,.174,6,1,false);
                    bloom.rotateX(u?.79:0);
                    k.add(bloom,px+dx*.71,y+(u?.047:.094),pz+dz*.71,a,null,
                        ['#ed8a87','#ffe0b0','#ef7e68'][m%3]);
                    for(let petal=0;petal<5;petal++){
                        const v=petal*P*.4;
                        const pet=new T.OctahedronGeometry(.041);
                        pet.scale(.78,.52,1.24);pet.rotateY(v);
                        k.add(pet,px+dx*1.4+.05*Math.sin(v),y+(u?.118:.178),pz+dz*1.4+.05*Math.cos(v),a,
                            null,'#ffd9bf');
                    }
                    k.add(new T.IcosahedronGeometry(.024),px+dx*1.39,y+(u?.128:.19),pz+dz*1.39,a,null,'#ffcc63',true);
                }
            }
            k.solid(x,z,2*r,2*r,1.29);
        });
    }
    function foldedPlane(k,x,z){
        const paper=A.textured(96,112,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#fff7df');
            for(let y=4;y<h;y+=10)A.rect(g,0,y,w,1,'#799dcc80');
            A.rect(g,0,89,w,1,'#c153516d');A.rect(g,0,92,w,1,'#c153517a');
            A.path(g,[[72,69],[76,81],[66,74],[79,74],[68,81]],'#c84e37',true);
        });
        const pos=[],uv=[],colors=[];
        function face(a,b,c,tone){
            const color=new T.Color(tone);
            for(const v of [a,b,c]){
                pos.push(...v);uv.push(.5+v[0]*2,(v[2]+.24)/.59);
                colors.push(color.r,color.g,color.b);
            }
        }
        const tip=[0,.064,.344],tail=[0,0,-.218],keel=[0,0,.19];
        for(const d of [-1,1]){
            const fold=[d*.029,.077,-.228],corner=[d*.202,.115,-.196],edge=[d*.233,.142,-.211];
            face(tip,keel,fold,d>0?'#ac957e':'#826e61');
            face(keel,tail,fold,d>0?'#bbaa8c':'#8a7566');
            face(tip,fold,corner,d>0?'#fffafb':'#e1e3ef');
            face(tip,corner,edge,d>0?'#d9cfc7':'#fffefa');
            face(tip,edge,[d*.091,.061,-.119],'#c5b9ac');
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        const model=new T.Mesh(geo,new T.MeshBasicMaterial({map:paper,vertexColors:true,side:T.DoubleSide}));
        model.name='练习簿纸飞机';model.position.set(x,.916,z);model.rotation.order='YXZ';model.rotation.y=-2.19;
        k.scene.add(model);
        const shade=k.surfaceShadow(x,z,.66,.71,.44);
        shade.position.y=.915;
        return {model,shade};
    }
    // One reflection for the whole canal. The ripples move independently of
    // the low-resolution image of the quays, bridge openings and moving launch.
    function canal(scene){
        const y=Skiff.stops.river.water,random=Horizon.random(612);
        const pixels=new Uint8Array(128*128*4);
        for(let i=0;i<pixels.length;i++)pixels[i]=random()*256;
        const noise=new T.DataTexture(pixels,128,128);
        noise.wrapS=noise.wrapT=T.RepeatWrapping;
        noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
        const target=new T.WebGLRenderTarget(288,216);
        const t={value:0},live={value:0},rain={value:0};
        const water=new T.Mesh(new T.PlaneGeometry(104,16.9).rotateX(-P/2),new T.ShaderMaterial({
            uniforms:{t,live,rain,grain:{value:noise},mirror:{value:target.texture}},
            vertexShader:`
                varying vec3 world;
                varying vec4 clip;
                void main(){
                    world=(modelMatrix*vec4(position,1.)).xyz;
                    clip=projectionMatrix*viewMatrix*vec4(world,1.);
                    gl_Position=clip;
                }`,
            fragmentShader:`
                varying vec3 world;
                varying vec4 clip;
                uniform float t,live,rain;
                uniform sampler2D grain,mirror;
                void main(){
                    vec2 p=world.xz;
                    vec3 ray=world-cameraPosition;
                    float dist=length(ray);
                    float grazing=1.-smoothstep(.06,.84,abs(ray.y)/dist);
                    // Elongated wave fronts drift with the current. Suppress
                    // the short crests once they become smaller than a pixel.
                    float fine=1.-smoothstep(.05,.43,length(fwidth(p)));
                    vec2 roll=texture2D(grain,(p*vec2(.54,2.7)+vec2(.24,-.48)*t)/128.).rg-.5;
                    vec2 crosswave=texture2D(grain,(p*vec2(1.36,8.3)+roll+.49*t)/128.).ba-.5;
                    float breeze=texture2D(grain,(p*vec2(3.8,16.7)+vec2(.85,-.35)*t)/128.).r-.5;
                    float slope=.73*roll.x+.58*crosswave.x+fine*.38*breeze;
                    float ring=0.;
                    if(rain>0.){
                        vec2 cell=p*1.68;
                        vec3 seed=texture2D(grain,(floor(cell)+.5)/128.).rgb;
                        float age=fract(seed.z+t*.98);
                        float r=length(fract(cell)-.5-(seed.xy-.5)*.41);
                        ring=(1.-smoothstep(.008,.062,abs(r-.34*age)))*(1.-age)*rain*fine;
                        slope+=ring*.44;
                    }
                    vec2 uv=.5+.5*vec2(-clip.x,clip.y)/clip.w;
                    float scale=1.-.64*smoothstep(6.,28.,dist);
                    vec2 jitter=scale*vec2(.019*roll.y+.013*crosswave.y,.114*slope);
                    vec2 st=clamp(uv+jitter,.002,.998);
                    vec3 light=texture2D(mirror,st).rgb;
                    // A second, softer tap carries isolated warm windows down
                    // the ripples without repeating a fixed gold stripe.
                    vec3 streak=texture2D(mirror,clamp(uv+jitter*2.24,.002,.998)).rgb;
                    vec3 image=sqrt(light*.84+streak*.16);
                    float crest=smoothstep(.19,.49,slope)*(.53+.47*fine);
                    float bank=min(p.y-18.1,32.79-p.y);
                    vec3 deep=vec3(.037,.122,.157)+vec3(.046,.112,.127)*(.46+roll.y);
                    vec3 color=mix(deep,deep*.46+image*vec3(.71,.82,.93),(.36+.53*grazing)*live);
                    color+=live*vec3(.51,.42,.27)*light*(.29+1.5*crest);
                    color+=vec3(.108,.169,.196)*crest*(.40+.6*grazing)+vec3(.12,.16,.17)*ring;
                    color*=.67+.33*smoothstep(0.,1.14,bank);
                    color*=.71+.29*smoothstep(.57,2.5,abs(abs(p.x)-32.));
                    color=mix(color,vec3(.20,.26,.31),.65*smoothstep(20.,48.,dist));
                    gl_FragColor=vec4(color,1.);
                }`
        }));
        water.position.set(0,y,26.2);water.name='南塘里 · 河灯倒影';scene.add(water);
        const bounds=new T.Box3(new T.Vector3(-33,y,18.04),new T.Vector3(33,y,33.9));
        const view=new T.Frustum(),vp=new T.Matrix4(),previousView=new T.Matrix4();
        const eye=new T.PerspectiveCamera(),dir=new T.Vector3(),plane=new T.Plane();
        const clip=new T.Vector4(),corner=new T.Vector4();
        let last=-1;
        function reflect(renderer,root,camera){
            const p=camera.position;
            live.value=0;
            if(p.y<=y||p.z< -4)return;
            camera.updateMatrixWorld();
            view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
            if(!view.intersectsBox(bounds))return;
            live.value=T.MathUtils.smoothstep(p.z,-4,6);
            if(!Layout.editor&&vp.equals(previousView)&&t.value-last<.10)return;
            previousView.copy(vp);last=t.value;
            target.setSize(288,Math.round(288/camera.aspect));
            eye.copy(camera,false);eye.layers.set(0);eye.position.y=2*y-p.y;
            camera.getWorldDirection(dir);dir.y*=-1;
            eye.up.copy(camera.up).applyQuaternion(camera.quaternion);eye.up.y*=-1;
            eye.lookAt(dir.add(eye.position));eye.updateMatrixWorld();
            // Clip at the waterline so the undersides of the quay and hull
            // can never cover the reflected windows when looking down.
            plane.setComponents(0,1,0,-y).applyMatrix4(eye.matrixWorldInverse);
            clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
            corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(eye.projectionMatrixInverse);
            clip.multiplyScalar(2/clip.dot(corner));
            const m=eye.projectionMatrix.elements;
            m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
            eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
            const previous=renderer.getRenderTarget();
            water.visible=false;
            try{renderer.setRenderTarget(target);renderer.render(root,eye)}
            finally{water.visible=true;renderer.setRenderTarget(previous)}
        }
        return {reflect,update(time,weather){t.value=time;rain.value=weather==='rain'?1:0}};
    }
    function stoneBridge(k,x){
        const {add,box,glow}=k;
        // The three vaults run the full width of the deck. Leave enough
        // headroom through the middle arch for the launch roof on both trips.
        const vault=new T.Shape();
        vault.moveTo(-2.69,-1.07);vault.lineTo(-2.31,-1.07);
        vault.absarc(0,.12,2.31,P,0,true);
        vault.lineTo(2.31,-1.07);vault.lineTo(2.69,-1.07);
        vault.lineTo(2.69,2.85);vault.lineTo(-2.69,2.85);vault.closePath();
        for(const z of [20.64,26.02,31.4]){
            const span=new T.ExtrudeGeometry(vault,{depth:2.36,bevelEnabled:false,curveSegments:13});
            add(span.rotateY(-P/2),x+1.18,0,z,0,S.plaster,'#817e76');
            for(const d of [-1,1])for(let j=0;j<13;j++){
                const block=new T.RingGeometry(2.306,j===6?2.67:2.595,3,1,j*P/13+.004,P/13-.008);
                add(block.rotateY(d*P/2),x+d*1.191,.12,z,0,S.plaster,j===6?'#d6bea1':j%2?'#b0a796':'#c2b79f');
            }
        }
        for(const z of [17.95,23.33,28.71,34.09]){
            box(x,-.388,z,2.58,1.049,.783,S.plaster,'#948f83');
            box(x,.09,z,2.73,.134,.85,S.plaster,'#bcb2a0');
            box(x,-.61,z,2.64,.39,.826,S.plaster,'#626d60');
        }
        box(x,2.918,26.02,2.73,.236,17.04,S.paving);
        for(const d of [-1,1]){
            const a=x+d*1.156;
            box(a,3.054,26.02,.244,.15,16.87,S.plaster,'#c1bba8');
            for(let j=0;j<=12;j++)box(a,3.426,17.95+j*1.345,.157,.84,.164,S.plaster,'#bab59f');
            for(const y of [3.41,3.761])box(a,y,26.02,.18,.094,16.26,S.plaster,'#c9b99c');
        }
        for(const z of [17.1,34.9]){
            box(x,1.097,z,3.36,3.91,2.04,S.brick,'#aaa6a4');
            box(x,3.064,z,3.41,.128,2.13,S.plaster);
        }
        for(const z of [17.95,23.33,28.71,34.09]){
            const a=x-Math.sign(x)*1.156;
            box(a,3.487,z,.318,.875,.318,S.plaster);
            box(a,3.972,z,.39,.096,.39,S.patina);
            box(a,4.191,z,.27,.367,.27,null,'#ffdf99',0,true);
            box(a,4.392,z,.404,.058,.404,S.patina);
            add(new T.ConeGeometry(.305,.182,4).rotateY(P/4),a,4.51,z,0,S.patina,'#655e51');
            glow(a,4.17,z,2.19,2.13,'#ffbb6a',.49);
        }
    }
    function canalBanks(k){
        const {add,box,cylinder,glow}=k,rand=Horizon.random(311);
        // The two low porch lights reach the edge of the steps.
        for(const x of [-18.23,5.77])k.light(x,2.47,33.93,2.75,'#ffc68b',1.63);
        // The willows stand along a continuous strip of paving above a wet
        // masonry plinth. Recess the ends where the stone bridges meet it.
        for(const [x,w,edge] of [[0,60.66,32.78],[-42.7,18.6,32.78],[42.7,18.6,32.78],[-31.86,3.08,33.9],[31.86,3.08,33.9]]){
            const depth=35.34-edge,z=edge+depth/2;
            box(x,-.596,z,w,1.05,depth,S.brick,'#968e80');
            box(x,-.056,z,w,.108,depth,Wharf.paving,'#b7afa0');
            box(x,-.636,edge,w,.298,.147,S.plaster,'#465b50');
            box(x,-.064,edge,w,.165,.277,S.plaster,'#ada393');
        }
        for(const x of [-20,4,26.35]){
            // Short washing steps, their last tread just below the water.
            for(let j=0;j<=5;j++){
                const h=1.07-.153*j;
                box(x,h*.5-1.091,32.53-.295*j,2.43,h,.309,S.plaster,j>3?'#677665':'#aea293');
            }
            for(const d of [-1,1]){
                const u=x+d*1.328;
                box(u,-.568,31.987,.269,1.11,1.83,S.plaster,'#807e78');
                cylinder(u,-.292,31.16,.088,.115,1.49,'#9c8364','y',Wharf.post,7);
                cylinder(u,.377,31.16,.106,.108,.052,'#b39677','y',S.kraft,7);
            }
        }
        // Beyond the arches the towpath curves across the view. The distant
        // residential towers should never appear to stand in open water.
        for(const side of [-1,1]){
            const a=-side*.26;
            const line=z=>side*(42.24+(25-z)*Math.tan(.26));
            box(side*48.45,-.503,25,12,1.19,20.9,S.brick,'#878e89',a);
            box(side*39.54,-.513,16.56,13.28,1.18,3,S.brick,'#85887c');
            box(side*42.24,-.025,25,.253,.26,17.16,S.plaster,'#8a918c',a);
            for(let j=0;j<10;j++){
                const z=17.8+j*1.58,x=line(z);
                const crown=new T.IcosahedronGeometry(.92,0).scale(1,1.05+1.27*rand(),1.79);
                add(crown,x+1.42*side,1.13,z,.3,null,j%3?'#335141':'#395c54');
                if(j===1||j===5||j===8){
                    const u=x+side*.21;
                    cylinder(u,.686,z,.055,.075,1.31,'#676e65','y',Wharf.iron);
                    box(u,1.39,z,.18,.246,.18,null,'#ebba7e',0,true);
                    box(u,1.537,z,.281,.052,.289,Wharf.iron);
                    glow(u,1.4,z,1.97,2.04,'#fec087',.3);
                }
            }
        }
        // Rushes at a handful of sheltered edges. Keep the channel and the
        // moving boat's approach clear, including the turn into the landing.
        for(const [x,z] of [[-27,18.41],[-15.36,18.32],[3.23,18.29],[11.4,18.26],[26.83,18.34],
            [-25.9,32.45],[-10.6,32.46],[1.9,32.26],[12.1,32.52],[21,32.38],[28.6,32.1]]){
            const y=Skiff.stops.river.water;
            for(let i=0;i<27;i++){
                const h=.19+.64*rand(),blade=new T.ConeGeometry(.026+.024*rand(),h,3);
                blade.rotateZ((rand()-.5)*1.11);
                add(blade,x+rand()*1.74-.87,y+h*.39,z+rand()*.28-.14,rand()*P,null,
                    ['#91a765','#879159','#6a905f','#557451'][i%4]);
            }
            for(let j=0;j<9;j++){
                const r=.056+.126*rand();
                const pad=new T.CircleGeometry(r,8,0,P*1.88).rotateX(-P/2);
                add(pad,x+rand()*2.31-1.16,y+.009+j*.002,z+Math.sign(26-z)*(.24+rand()*.73),
                    rand()*P*2,null,j%3?'#5d9874':'#87a469');
            }
        }
    }
    // The four riverside lamps share one six-pane, milk-glass lantern.
    function embankmentLamps(k,positions,bar,lampPool){
        const {add,cylinder,glow}=k,iron='#566968',rim='#778178',brass='#ae895c';
        const panes=A.textured(32,64,(g,w,h)=>{
            const light=g.createRadialGradient(16,29,3,16,29,38);
            light.addColorStop(0,'#fffbd4');
            light.addColorStop(.52,'#ffe3a0');
            light.addColorStop(.86,'#f1b565');
            light.addColorStop(1,'#b97544');
            g.fillStyle=light;g.fillRect(0,0,w,h);
            for(let i=0;i<w;i+=3)A.rect(g,i,0,1,h,'#fff8dc33');
            for(const x of [0,w-2])A.rect(g,x,0,2,h,'#a5593126');
            // Fixed blemishes, independent of the random stream used for the opposite bank.
            for(let i=0;i<29;i++)A.rect(g,(i*13)%31,(i*i*7)%57,1,1+i%2,'#b9754427');
        },true);
        for(const [x,z] of positions)k.part('pier'+x,'河堤路灯',x,z,()=>{
            // A continuous turned profile keeps the shaft, skirt and shoe watertight.
            const shell=(profile,color,sides=10)=>{
                const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),sides,P/sides);
                add(geo,x,0,z,0,S.patina,color);
            };
            const band=(y,r,h,color,sides=10)=>{
                add(new T.CylinderGeometry(r,r,h,sides),x,y,z,P/sides,S.patina,color);
            };
            shell([[.208,0],[.208,.067],[.147,.084],[.144,.136],[.12,.179],[.111,.571],
                [.127,.603],[.124,.653],[.081,.731],[.074,.807],[.067,1.65],[.055,2.92],
                [.071,2.97],[.071,3.02],[.096,3.047],[.111,3.091]],iron);
            band(.133,.148,.022,rim);
            band(.61,.134,.021,brass);
            band(.779,.085,.036,rim);
            band(2.973,.08,.024,brass);
            for(let i=0;i<5;i++){
                const a=i*P*.4;
                cylinder(x+.171*Math.sin(a),.083,z+.171*Math.cos(a),.015,.021,.025,rim,'y',S.patina,6);
            }
            // Glass, posts and eaves share the exact same corners. No opaque outer
            // shade or embedded emissive cube can occlude the light from below.
            shell([[.101,3.076],[.136,3.109],[.252,3.164],[.246,3.211],[.222,3.216]],iron,6);
            band(3.177,.256,.016,brass,6);
            const glass=new T.CylinderGeometry(.332,.224,.49,6,1,true);
            const uv=glass.attributes.uv;
            for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*6);
            add(glass,x,3.45,z,P/6,panes,'#ffffff',true);
            for(let i=0;i<6;i++){
                const a=(i+.5)*P/3;
                const corner=(r,y)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)];
                bar(corner(.225,3.199),corner(.334,3.704),.018,iron,S.patina);
            }
            band(3.697,.356,.047,iron,6);
            // The low crown overhangs the glass, with a narrow rolled edge and a finial.
            shell([[.35,3.707],[.419,3.72],[.419,3.75],[.258,3.794],[.121,3.893],
                [.075,3.903],[.052,3.94],[0,3.94]],iron,6);
            band(3.733,.422,.013,rim,6);
            band(3.917,.085,.021,brass,6);
            add(new T.SphereGeometry(.056,8,5),x,3.969,z,0,S.patina,rim);
            glow(x,3.45,z,2.96,3.03,'#ffc275',.54);
            lampPool(x,z,4.5);
            k.surfaceShadow(x,z,.91,.82,.72);
            k.solid(x,z,.38,.38,4.03);
        });
    }
    function build(k){
        const {box,solid,cylinder,plane,add,light,glow,local,scene,surfaceShadow:shadow}=k;
        const {rand,rect,text,path}=A;
        const warm='#ffcf91',cool='#c2dbd9',green='#47665b';
        const poles=[[-27,7],[-7.28,7.48],[6,8.5],[18,9.7],[29,8.6],[-7.21,-.18],[6,-9],[-4,-20]];
        const postId=([x,z])=>'post'+x+'-'+z;
        const pool=A.textured(96,96,g=>{
            const grad=g.createRadialGradient(48,48,0,48,48,47);
            grad.addColorStop(0,'#f3c37b61');grad.addColorStop(.68,'#e594461d');grad.addColorStop(1,'#d3985300');
            g.fillStyle=grad;g.fillRect(0,0,96,96);
        });
        function lampPool(x,z,size){
            const floor=new T.PlaneGeometry(size,size);
            floor.rotateX(-P/2);
            add(floor,x,.012,z,0,pool,'#f4daa2',true,true,true);
        }
        // Bake the streetlight at the edited lamp head, including any rotation of its arm.
        for(const pole of poles){
            const spec=Layout.config.levels.river?.[postId(pole)];
            if(spec?.deleted)continue;
            const a=(spec?.angle??0)*P/180,arm=.84*(spec?.sx??1);
            light((spec?.x??pole[0])+Math.cos(a)*arm,(spec?.y??0)+3.8*(spec?.sy??1),
                (spec?.z??pole[1])-Math.sin(a)*arm,6.95,warm,2.35);
        }
        const pier=[[-26,14.92],[-11,15.1],[7,15.1],[25,15.15]];
        for(const [x,z] of pier){
            const spec=Layout.config.levels.river?.['pier'+x];
            if(!spec?.deleted)light(spec?.x??x,(spec?.y??0)+3.1*(spec?.sy??1),spec?.z??z,5.49,'#ffd197',2.86);
        }
        for(const x of [-23,-15]){
            light(x,3,-18,5.6,'#fbe5bd',2.16);
            light(x,2.84,-11.45,4.2,cool,1.89);
        }
        light(-11.7,2.1,-18.2,4.3,'#ddf0ce',1.13);
        light(-22,5,-6,8.3,'#dde8e8',1.36);
        light(11.28,3.37,-8.58,4.85,'#ffdfaf',1.68);
        light(16.72,3.37,-8.58,4.28,'#f9e7cc',1.29);
        light(11.54,2.79,-12.66,2.99,'#ffd6a1',1.7);
        light(17.22,2.78,-12.64,3.41,'#f96749',1.98);
        light(14,2.86,-11.47,2.43,'#ffe8cd',1.48);
        for(const x of [10.77,17.23])light(x,2.84,-3.94,3.65,'#f6c189',1.69);
        light(24,2.66,-.9,5.8,'#ffe5ac',2.11);
        light(.83,2.32,12,3.7,cool,1.86);
        light(-.42,2.55,-22.49,2.81,warm,1.32);
        light(-7.2,1.9,-6.5,4.5,warm,1.59);
        const label=(str,sub,w=224,base=green,ink='#f1dfb8')=>A.textured(w,64,(g,w,h)=>{
            rect(g,0,0,w,h,base);rect(g,2,2,w-4,h-4,ink);rect(g,4,4,w-8,h-8,base);
            g.textAlign='center';
            text(g,str,w/2,sub?37:45,Math.min(32,(w-14)/str.length),ink,true,'SimSun, serif');
            if(sub)text(g,sub,w/2,54,12,ink,true,'Consolas');
            A.grain(g,w,h,1250,.2);
        });
        function bar(a,b,r,col,mat=null,sides=6){
            const p=new T.Vector3(...a),q=new T.Vector3(...b);
            const v=q.clone().sub(p),m=p.lerp(q,.5);
            const g=new T.CylinderGeometry(r,r,v.length(),sides);
            g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
            add(g,m.x,m.y,m.z,0,mat,col);
        }
        function cable(a,b,dip=.6){
            const m=a.map((v,i)=>(v+b[i])/2);
            m[1]-=dip;
            const curve=new T.CatmullRomCurve3([a,m,b].map(v=>new T.Vector3(...v)));
            add(new T.TubeGeometry(curve,12,.018,4,false),0,0,0,0,null,'#181b23');
        }
        let swing;
        function tree(x,z,h=4.3,willow=false){
            const id='tree'+x+'-'+z,seat=id===LaneSwing.treeId;
            k.part(id,seat?'香樟树 · 秋千':willow?'垂柳':'香樟树',x,z,()=>{
                const group=Trees.create(Math.round(x*7343+z*4157),h,willow,null,undefined,seat?LaneSwing.branch:null);
                group.position.set(x,0,z);
                scene.add(group);
                if(seat){
                    shadow(x,z,2.74,2.65,.67);
                    shadow(x-1.26,z+.39,9.1,8.2,.43);
                    solid(x-.045,z,1.06,1.04);
                }else{
                    shadow(x,z,1.89,1.89,.66);
                    shadow(x,z,4.79,4.61,.42);
                    solid(x,z,.62,.62);
                }
                if(seat)swing=LaneSwing.build(k,group,x,z);
            });
        }
        function house(x,z,w,d,rows,color,angle=0,entry=0){
            k.part('house'+x+'-'+z,'居民楼',x,z,()=>{
                // The original facades sit outside the walkable streets. Keep their footprint when copied indoors.
                const sin=Math.sin(angle),cos=Math.cos(angle);
                const spans=entry?[[-(w+entry)/4,(w-entry)/2],[(w+entry)/4,(w-entry)/2]]:[[0,w]];
                for(const [u,len] of spans)
                    solid(x+u*cos-sin*d/2,z-u*sin-cos*d/2,Math.abs(len*cos)+Math.abs(d*sin),Math.abs(len*sin)+Math.abs(d*cos),rows*3.12);
                local(x,z,angle,()=>{
                    for(const [u,len] of spans){
                        box(u,rows*1.56,-d/2,len,rows*3.12,d,S.plaster,color);
                        box(u,.55,.036,len,1.11,.08,S.brick,'#ab9a84');
                    }
                    const cols=Math.max(1,Math.floor(w/2.82));
                    for(let row=0;row<rows;row++){
                        const y=row*3.12;
                        for(const [u,len] of spans)box(u,y+3.07,.06,len+.16,.13,.37,S.plaster,'#9b9588');
                        for(let i=0;i<cols;i++){
                            const u=(i+.5)*w/cols-w/2;
                            const lit=rand()>.59;
                            if(entry&&(Math.abs(u)<entry/2||!row&&Math.abs(u+3.2)<1))continue;
                            box(u,y+1.84,.074,1.84,1.64,.17,S.upright,'#756256');
                            box(u,y+1.84,.17,1.69,1.49,.013,null,lit?['#cca378','#e0bb83','#a2b6b4'][i%3]:'#263443',0,true);
                            for(const off of [-.37,.37])box(u+off,y+1.84,.19,.041,1.5,.05,null,'#3d4244');
                            box(u,y+2.19,.19,1.72,.039,.046,null,'#353c40');
                            box(u+.447,y+1.632,.2,.67,1.043,.017,null,lit?'#8d785b':'#253039',0,true);
                            box(u,y+.986,.186,2.06,.112,.38,S.plaster,'#aa9a87');
                            if(row>0 && (i+row)%3===0){
                                box(u,y+.29,.41,2.45,.15,1.03,S.plaster,'#b1a994');
                                box(u,y+1.23,.89,2.45,.056,.068,S.patina);
                                for(let l=-4;l<=4;l++)box(u+l*.29,y+.75,.89,.036,.91,.035,S.patina);
                                box(u+.5,y+1,.66,.74,.59,.43,S.vent,'#bdaf91');
                            }
                        }
                    }
                    for(const u of [w/2-.21,-w/2+.21])cylinder(u,rows*1.56,.17,.072,.072,rows*3.12,'#bfbaac','y',S.patina);
                });
            });
        }
        // Ground, shared hall and facades. The school and photo studio have open doorways.
        box(0,-.12,6.5,60,.24,23,S.paving,'#d4c7b2');
        box(-11,-.12,-9,38,.24,8,S.paving,'#d1bfac');
        box(.5,-.12,-18,15,.24,10,S.paving,'#abaaa0');
        box(0,-.119,10.91,60,.25,4.22,S.asphalt,'#bdb7ab');
        for(let i=-29;i<=29;i+=3)box(i,.015,10.94,1.47,.014,.075,null,'#a69979');
        for(const z of [8.8,13.04])box(0,.03,z,60,.06,.18,A.concrete,'#c9c1ad');
        house(0,Stairwell.front,15.9,6.7,4,'#ae9988',0,Stairwell.width);
        const stairwell=Stairwell.build(k);
        house(-7.05,-18.1,10.2,2.87,3,'#b4b09d',P/2);
        house(8.06,-19.03,8.06,6,4,'#bba593',-P/2);
        house(25,-5.06,10.12,17,5,'#aeaf9e');
        house(-28.6,-13.05,3.2,11,2,'#998e77');
        house(-30.38,-.34,26,6,3,'#a99883',P/2);
        house(30.37,4,19,6,4,'#bcae96',-P/2);
        for(const [x,z] of poles){
            k.part(postId([x,z]),'电线杆',x,z,()=>{
                cylinder(x,3,z,.073,.155,6,'#b5aa92','y',S.plaster);
                box(x,5.65,z,.13,.107,1.54,S.patina);
                for(const offset of [-.63,-.36,.5])cylinder(x,5.767,z+offset,.048,.068,.135,'#cbd1bd','y',S.ivory,7);
                bar([x,4,z],[x+.89,4.58,z],.043,'#85796b');
                cylinder(x+.84,4.49,z,.125,.369,.237,'#536057','y',S.patina,12);
                cylinder(x+.84,4.34,z,.175,.09,.135,'#f9ce85','y',null);
                box(x+.84,4.35,z,.293,.134,.293,null,'#ffe2a9',0,true);
                glow(x+.84,4.34,z,3.38,3.04,warm,.62);
                lampPool(x+.83,z,6.4);
                solid(x,z,.27,.27);
            });
        }
        const wires=[],wireMat=new T.MeshBasicMaterial({color:'#151b25'});
        for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[1,5],[5,7],[6,7],[6,2]])for(const off of [-.63,-.36,.5]){
            const line=new T.Mesh(new T.BufferGeometry(),wireMat);
            scene.add(line);
            wires.push({i,j,off,line,dip:.39+off*.26+rand()*.48});
        }
        function linkPoles(entries,changed){
            function socket(i,offset){
                const pole=poles[i],node=entries.get(postId(pole))?.node;
                if(!node)return new T.Vector3(pole[0],5.83,pole[1]+offset);
                if(!node.visible)return null;
                return new T.Vector3(0,5.83,offset).applyMatrix4(node.matrix);
            }
            for(const {i,j,off,line,dip} of wires){
                if(changed&&postId(poles[i])!==changed&&postId(poles[j])!==changed)continue;
                const a=socket(i,off),b=socket(j,off);
                line.visible=!!(a&&b&&a.distanceToSquared(b)>.01);
                if(!line.visible)continue;
                const mid=a.clone().lerp(b,.5);mid.y-=dip;
                line.geometry.dispose();
                line.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([a,mid,b]),14,.017,4,false);
            }
        }
        for(const [x,z] of [[-8,4.5],[-26,-7],[-28,4],[-5,-14],[5,-19],[5.4,-4],[9,3.8],[28,5.7],[-20,14.25],[-4.3,14.52],[23,14.6]]){
            tree(x,z,3.86+rand()*1.5,z>13);
        }
        for(const x of [-30,30]){
            box(x,.55,12,.19,1.1,12,S.brick,'#9b927b');
            box(x,1.14,12,.3,.15,12,S.plaster);
        }
        // The covered school gallery, an empty classroom and the ball court.
        box(-18.5,-.132,-18,17,.264,10,S.planks,'#c4bcae');
        k.part('schoolRoof','教学楼顶',-18.5,-16.42,()=>{
            box(-18.5,4.21,-16.42,17.46,.32,13.59,S.plaster,'#b3a183');
            box(-18.5,4.32,-9.67,17.58,.24,.19,S.oxide);
        });
        // Use the very same opening dimensions for the masonry and the joinery.
        // Both sills sit below the player's 1.32 m eye line.
        const rearWindows={centres:[-25,-21.75,-18.5,-15.25,-12],z:-23,w:2.4,sill:1.02,head:3.43};
        const hallWindows={centres:[-21.85,-15.23],z:-13,w:2.28,sill:1.12,head:3.21};
        function schoolWall(x,z,w,d,openings){
            function pier(cx,width,base){
                const top=openings?.head??4.06;
                box(cx,(base+top)/2,z,width,top-base,d,S.plaster,'#d7d1bc');
                box(cx,(base+1.44)/2,z,width+.031,1.44-base,d+.031,S.plaster,'#678e80');
                box(cx,1.455,z,width+.044,.063,d+.044,null,'#456459');
            }
            if(openings){
                const {centres,w:span,sill,head}=openings;
                box(x,sill/2,z,w,sill,d+.031,S.plaster,'#678e80');
                box(x,(head+4.06)/2,z,w,4.06-head,d,S.plaster,'#d7d1bc');
                let start=x-w/2;
                for(const cx of centres){
                    const end=cx-span/2;
                    pier((start+end)/2,end-start,sill);
                    start=cx+span/2;
                }
                pier((start+x+w/2)/2,x+w/2-start,sill);
            }else pier(x,w,0);
            box(x,.09,z,w+.054,.18,d+.054,S.oak,'#66574c');
            // The intact glazing still stops both the player and the third-person camera.
            solid(x,z,w,d);
        }
        k.part('school','教学楼墙体',-18.5,-18,()=>{
            for(const x of [-27,-10])schoolWall(x,-18,.18,10);
            schoolWall(-18.5,rearWindows.z,17,.18,rearWindows);
            schoolWall(-18.5,hallWindows.z,9.74,.163,hallWindows);
            for(const x of [-26.19,-10.81])schoolWall(x,-13,1.63,.163);
            for(const x of [-24.5,-12.5]){
                box(x,3.56,-13,2.44,1.04,.21,S.plaster);
                for(const d of [-1,1])box(x+d*1.066,1.53,-13,.13,3.06,.31,S.upright,'#946341');
                box(x,3.06,-13,2.22,.16,.34,S.oak,'#8a5839');
                plane(x,3.57,-12.881,1.74,.523,label('六 年 二 班','CLASS   6 · 2',194));
            }
            for(const x of [-26.69,-21.3,-15.63,-10.33]){
                schoolWall(x,-10,.34,.34);
                box(x,3.85,-11.45,.19,.23,2.96,S.oak);
            }
        });
        const bulletin=(headings,background)=>A.textured(238,116,(g,w,h)=>{
            rect(g,0,0,w,h,background);
            for(let i=0;i<4;i++){
                const u=6+i*58;
                rect(g,u,4,51,103,'#d7cba0');
                text(g,headings[i],u+4,21,11,'#935036');
                for(let j=0;j<11;j++)rect(g,u+5,29+j*6,24+rand()*18,2,'#7a766b');
                rect(g,u+33,89,11,10,'#aa4738');
            }
        });
        const diary=bulletin(['课 程 表','光 荣 榜','通 知','寒 假'],'#425d53');
        const residents=bulletin(['停水通知','寻物启事','便民电话','新年联欢'],'#554434');
        function wipedSlate(g,w,h){
            g.save();g.scale(w/448,h/164);
            const slate=g.createRadialGradient(174,22,18,203,84,252);
            slate.addColorStop(0,'#36594f');slate.addColorStop(.65,'#284941');slate.addColorStop(1,'#203c36');
            rect(g,0,0,448,164,slate);
            // Felt leaves curved, overlapping swipes, strongest where the hand changes direction.
            g.lineCap='round';
            for(const [x,y,len,bend] of [[-12,59,170,-31],[97,30,138,18],[195,59,131,-32],
                [5,94,105,22],[54,126,176,-16],[199,108,133,35],[258,146,67,-25],[354,119,107,-25]]){
                const veil=g.createLinearGradient(x,0,x+len,0);
                veil.addColorStop(0,'#e5e6ce00');veil.addColorStop(.34,'#e5e6ce0c');veil.addColorStop(1,'#e5e6ce00');
                for(const [d,thickness] of [[0,24],[-7,2],[1,5],[9,1]]){
                    g.beginPath();g.moveTo(x,y+d);
                    g.quadraticCurveTo(x+len*.54,y+d+bend,x+len,y+d+5);
                    g.strokeStyle=veil;g.lineWidth=thickness;g.stroke();
                }
            }
            const dust=g.createLinearGradient(0,143,0,164);
            dust.addColorStop(0,'#f4e6bc00');dust.addColorStop(.9,'#f4e6bc13');dust.addColorStop(1,'#e5ddbb45');
            rect(g,0,143,448,21,dust);
            g.strokeStyle='#0c211f66';g.lineWidth=5;g.strokeRect(0,0,448,164);
            g.restore();
        }
        const mural=A.textured(256,120,(g,w,h)=>{
            wipedSlate(g,w,h);
            for(let i=0;i<4;i++)rect(g,6,6+106*(i%2),244,2,'#dec788');
            text(g,'迎 接 新 世 纪',60,35,20,'#ffce88',true,'KaiTi,serif');
            for(let j=0;j<3;j++){
                const x=15+j*81;
                text(g,['我 的 梦','科 学 角','心 愿 簿'][j],x,59,12,'#e6abba');
                for(let i=0;i<7;i++)rect(g,x,66+i*6,42+rand()*18,2,'#bacbbb');
            }
            for(const x of [31,222])for(let i=0;i<10;i++)path(g,[[x,24],[x+17*Math.cos(i*.628),24+15*Math.sin(i*.628)]],'#e79564');
        });
        k.part('windows','教室窗户与墙报',-18.5,-18,()=>{
            for(const [x,z,ang] of [[-18.45,-12.838,0],[-26.81,-18.3,P/2]]){
                plane(x,2.36,z,3.06,1.43,ang?mural:diary,ang,true);
            }
            const glass=A.textured(128,128,(g,w,h)=>{
                const wash=g.createLinearGradient(0,0,0,h);
                wash.addColorStop(0,'#b9d7e732');wash.addColorStop(.44,'#88b5c615');
                wash.addColorStop(.87,'#91b9cc0d');wash.addColorStop(1,'#bdd7ce28');
                rect(g,0,0,w,h,wash);
                path(g,[[79,0],[92,0],[9,86],[2,86]],'#d0e7ee0e',true);
                path(g,[[99,0],[102,0],[31,75],[29,75]],'#e2faff0f',true);
                for(const x of [9,78]){
                    rect(g,x,26,31,1,'#fff4bf38');rect(g,x,27,31,2,'#ffefc917');
                }
            });
            for(const row of [rearWindows,hallWindows]){
                const {z,w,sill,head}=row,mid=(head+sill)/2,h=head-sill;
                const rear=row===rearWindows,inside=rear?1:-1;
                for(const x of row.centres){
                    // One face per side, no depth-writing surface across the view.
                    for(const angle of [0,P])plane(x,mid,z,w,h,glass,angle,false,true);
                    for(const d of [-1,1]){
                        box(x+d*w/2,mid,z,.112,h,.253,S.upright,'#a3734c');
                        box(x,mid+d*h/2,z,w+.134,.108,.25,S.oak,'#a17754');
                    }
                    box(x,sill-.079,z+.052*inside,w+.265,.08,.435,S.plaster,'#cbc3ad');
                    const transom=head-.555;
                    box(x,transom,z,w,.079,.129,S.oak,'#946947');
                    for(const dx of rear?[-.4,.4]:[0])
                        box(x+dx,mid,z,.067,h-.106,.118,S.upright,'#986c49');
                    // Old brass lever, pivot and a pair of recessed screws.
                    const u=x+(rear?.4:0),latchZ=z+.114*inside;
                    box(u,1.64,z+.067*inside,.053,.141,.02,S.patina,'#ad9371');
                    for(const y of [1.589,1.691])cylinder(u,y,z+.078*inside,.007,.007,.005,'#48372a','z',null,5);
                    cylinder(u,1.64,z+.096*inside,.024,.024,.043,'#997346','z',null);
                    bar([u,1.64,latchZ],[u-.115,1.61,latchZ],.012,'#c09b5d');
                    cylinder(u-.115,1.61,latchZ,.018,.018,.036,'#d8ae6d','z',null);
                }
            }
            box(-18.48,4.186,-9.61,17.32,.675,.164,S.plaster);
            plane(-18.48,4.154,-9.511,7.22,.606,label('好 好 学 习     天 天 向 上','',384,'#883932'));
            for(const x of [-24.4,-18.44,-12.65]){
                box(x,3.85,-11.6,1.75,.185,.25,A.metal);
                box(x,3.725,-11.6,1.58,.084,.139,null,'#efebcb',0,true);
                glow(x,3.68,-11.6,2.47,.82,cool,.38);
            }
            for(const [j,x] of rearWindows.centres.entries()){
                const rod=3.586,z=rearWindows.z+.292;
                cylinder(x,rod,z,.023,.023,2.92,'#907b5b','x',S.patina);
                for(const side of [-1,1])box(x+side*1.354,rod,z-.077,.05,.056,.22,S.patina);
                const width=.66+.093*Math.cos(j*2.2),drop=2.624-.093*Math.sin(j*3.9);
                for(let i=0;i<5;i++){
                    const ring=new T.TorusGeometry(.043,.009,3,8).rotateY(P/2);
                    add(ring,x-1.303+width*(.04+i*.23),rod-.012,z,0,null,'#c2ac7d');
                }
                const cloth=new T.PlaneGeometry(1,1,24,8),p=cloth.attributes.position;
                for(let n=0;n<p.count;n++){
                    const u=p.getX(n)+.5,v=.5-p.getY(n),fold=Math.cos(u*8*P);
                    const gather=.2*Math.exp(-((v-.62)**2)*19);
                    p.setXYZ(n,u*width*(1+.1*v-gather)-.025*Math.sin(v*6),
                        -.045-(drop-.045)*v+fold*.022*v,(v?.048:.012)*fold+.046*v*v);
                }
                cloth.computeVertexNormals();
                add(cloth,x-1.303,rod,z,0,S.linen,j%2?'#9db9a9':'#a5bdad');
            }
        });
        k.part('blackboard','黑板',-10.3,-18,()=>{
            const board=A.textured(448,164,(g,w,h)=>{
                wipedSlate(g,w,h);
                text(g,'学期末    联欢会',14,26,15,'#d2cbae',false,'KaiTi,serif');
                text(g,'新 年 快 乐',63,99,44,'#eee4c4',false,'KaiTi,serif');
                path(g,[[338,7],[337,151]],'#b2bfa4');
                text(g,'值 日 生',355,39,19,'#e2ddc3');
                text(g,'小  鱼',359,83,22,'#dfd5bb',false,'KaiTi,serif');
                for(const [x,y] of [[33,49],[82,37],[169,44],[264,39],[306,50],[51,132],[132,122],[228,137],[294,125]]){
                    path(g,[[x-5,y-5],[x+6,y],[x-6,y+4],[x,y-7],[x+1,y+6],[x-5,y-5]],'#ceaa6b');
                }
            });
            box(-10.21,2.26,-18, .219,2.36,6.22,S.oak,'#9b744a');
            plane(-10.337,2.26,-18,5.97,2.15,board,-P/2,true);
            box(-10.36,1.098,-18,.26,.068,6.34,S.oak);
            box(-10.412,1.15,-16.8,.124,.036,.29,S.linen,'#455451');
            box(-10.412,1.19,-16.8,.124,.049,.29,S.oak,'#c79e6c');
            for(const [z,len,col] of [[-19.86,.152,'#ece9d3'],[-19.69,.11,'#efbe83'],[-17.06,.085,'#ece9d3']])
                cylinder(-10.411,1.146,z,.015,.012,len,col,'z',null,6);
            const clock=A.textured(64,64,g=>{
                g.fillStyle='#f1e5c6';g.beginPath();g.arc(32,32,30,0,P*2);g.fill();
                for(let j=0;j<12;j++)rect(g,31+24*Math.sin(j*P/6),30+24*Math.cos(j*P/6),2,4,'#432e28');
                path(g,[[31,16],[32,32],[51,36]],'#422c27',false,3);
            });
            cylinder(-10.21,3.721,-18,.32,.32,.23,'#614433','x',S.oak,18);
            plane(-10.34,3.721,-18,.615,.615,clock,-P/2,false,true);
            for(const d of [-1,1]){
                const gx=d<0?'静':'思';
                box(-10.24,2.38,-18+3.916*d,.141,1.2,1.12,S.upright);
                plane(-10.33,2.38,-18+3.916*d,1.02,1.12,label(gx,'',64,'#e3c9a0','#853627'),-P/2,true);
            }
        });
        // Old varnish wears off first along the pupil's edge and the corners.
        const desktops=[0,1,2,3,4].map(n=>A.textured(192,116,(g,w,h)=>{
            const lectern=n===4;
            let seed=1243+n;
            const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
            g.drawImage(S.oak.image,0,n*9,128,85,0,0,w,h);
            rect(g,0,0,w,h,lectern?'#72433258':'#af8a6350');
            for(const y of [39,80]){
                rect(g,0,y,w,1,'#472b1f80');rect(g,0,y+1,w,1,'#f8ddab54');
            }
            for(let j=0;j<150;j++){
                const x=pick()*w,y=pick()*h;
                const edge=Math.min(x,w-x,y,h-y);
                if(edge<8)rect(g,x,y,1+pick()*13,1+pick()*2,'#f1c78b75');
                else if(j%3===0)path(g,[[x,y],[x+pick()*16,y+pick()*7-3]],j%2?'#ffdc976e':'#663b2469',false,.8);
            }
            for(const x of [9,w-9])for(const y of [9,h-9]){
                rect(g,x-1,y-1,3,3,'#764831');rect(g,x,y,2,1,'#ceb481');
            }
            if(lectern){
                g.strokeStyle='#5634225c';g.lineWidth=2;g.beginPath();g.arc(34,76,12,.4,5.9);g.stroke();
                for(let j=0;j<37;j++)rect(g,111+pick()*60,8+pick()*19,1+pick()*3,1,'#f6ecd688');
            }else{
                const x=17+n*35;
                path(g,[[x,29],[x+6,12],[x+13,29],[x-3,19],[x+17,19],[x,29]],'#483a418c');
                for(let j=0;j<9;j++)rect(g,x+j*3,33,1,j%4?2:4,'#483a415a');
            }
        }));
        function schoolTop(x,y,z,w,h,d,index){
            box(x,y,z,d,h,w,S.seatWood[index%3],index===4?'#c39a72':'#dfc090',P/2);
            const top=new T.PlaneGeometry(d,w).rotateX(-P/2);
            add(top,x,y+h*.5+.002,z,P/2,desktops[index],'#ead1ad',false,false,true);
        }
        k.part('podium','讲台',-11.78,-18,()=>{
            const panel=A.textured(192,96,(g,w,h)=>{
                g.drawImage(S.upright.image,0,0,w,h);
                rect(g,0,0,w,h,'#9d815f30');
                for(const x of [3,64,128,188]){
                    rect(g,x,0,1,h,'#3f251d51');rect(g,x+1,0,1,h,'#f3c89441');
                    for(const y of [16,79]){
                        rect(g,x+4,y,2,2,'#422b21ac');rect(g,x+4,y,1,1,'#b48d64');
                    }
                }
                // Scuffs from shoes around the plinth, worn lacquer on the two corners.
                for(let j=0;j<47;j++){
                    const x=(j*71)%w,y=h-2-j*13%21;
                    path(g,[[x,y],[x+j%17+1,y+j%5-2]],j%4?'#edc79160':'#41281b77',false,1);
                    if(j%3)rect(g,j%2?0:w-2,7*j%h,1+j%2,1+j%7,'#e7bb8099');
                }
                rect(g,0,0,w,4,'#311b183d');rect(g,0,h-3,w,3,'#311a1b60');
            });
            box(-11.78,.61,-18,.97,1.22,2.42,panel,'#a58364');
            for(const d of [-1,1])box(-12.276,.605,-18+d*1.145,.043,1.19,.089,S.upright,'#bc9a71');
            for(const y of [.112,1.088])box(-12.283,y,-18,2.345,.113,.056,S.seatWood[2],'#ae805b',P/2);
            schoolTop(-11.78,1.25,-18,1.12,.11,2.63,4);
            solid(-11.78,-18,1.08,2.62,1.31);
            for(let i=0;i<3;i++)box(-11.74,1.336+i*.058,-17.64,.38,.055,.5,S.paper,i===2?'#729895':'#bcae8b',i*.07);
            solid(-11.74,-17.64,.38,.5,1.48);
        });
        const writing=A.textured(64,80,(g,w,h)=>{
            rect(g,0,0,w,h,'#e5d6af');rect(g,0,7,w,2,'#c77b67');
            for(let i=0;i<10;i++){
                rect(g,0,13+i*6,w,1,'#819dae');
                for(let j=0;j<7;j++)rect(g,5+j*7,10+i*6,rand()*5,2,'#435269aa');
            }
        });
        // Six flat lacquered faces, a cedar taper and a short graphite point.
        function pencil(x,z,index){
            const green=index%3===0;
            local(x,z,.266*Math.cos(index*2.13),()=>{
                // Cylinders along X have their narrower end on the left.
                const section=(a,b,r1,r2,colour)=>cylinder((a+b)/2,.926,0,r1,r2,b-a,colour,'x',null,6);
                section(-.183,-.164,.001,.0056,'#302b2b');
                section(-.164,-.12,.0056,.017,'#f2cc93');
                section(-.12,.112,.017,.017,green?'#237466':'#e49929');
                box(-.004,.941,0,.227,.0015,.006,null,green?'#ecc07d':'#a63522');
                section(.112,.15,.0174,.0174,'#c2b397');
                for(const u of [.118,.14])section(u,u+.004,.018,.018,'#75684f');
                section(.15,.179,.017,.016,'#d86555');
                box(0,.912,.004,.343,.001,.033,null,'#5f4735');
            });
        }
        let glider;
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
            const x=-14.44-i*2.42,z=[-14.91,-17.3,-18.91,-21.34][j];
            k.part('desk'+i+'-'+j,'课桌椅',x,z,()=>{
                schoolTop(x,.855,z,.92,.108,1.44,(i*3+j)%4);
                box(x,.665,z,1.32,.264,.76,S.seatWood[(i+j)%3],'#b18f6b',P/2);
                box(x-.382,.663,z,.018,.155,1.17,null,'#4c382d');
                for(const d of [-1,1]){
                    box(x,.284,z+d*.57,.61,.568,.064,S.upright,'#a68665');
                    box(x-.82,.26,z+d*.465,.37,.52,.063,S.upright,'#a28262');
                    box(x-1.04,.765,z+d*.43,.054,.59,.063,S.upright);
                }
                box(x-.85,.5,z,1.064,.071,.49,S.seatWood[(i+j)%3],'#ebdeca',P/2);
                k.seat(x-.85,.536,z,P/2,'desk');
                box(x-1.04,1.016,z,1.04,.22,.066,S.seatWood[(i+j+1)%3],'#ecddc6',P/2);
                solid(x,z,.92,1.44,.91);
                solid(x-.85,z,.49,1.064,.536);
                solid(x-1.04,z,.066,1.04,1.126);
                if(i===0&&j===0){
                    glider=foldedPlane(k,x-.035,z-.135);
                }else if((i+j)%2){
                    const geo=new T.PlaneGeometry(.391,.487);geo.rotateX(-P/2);
                    add(geo,x,.914,z,.82+i*.15,writing,'#eee4cc');
                    pencil(x+.045,z+.41,i*4+j);
                }else if(i!==0){
                    for(let n=0;n<3;n++)box(x,.938+n*.049,z-.17,.46,.049,.57,n===2?S.linen:S.paper,n===2?'#749084':'#ebe1c7',n*.065);
                    solid(x,z-.17,.46,.57,1.061);
                }
            });
        }
        for(const x of [-23,-17,-12])for(const z of [-15.61,-20.51]){
            for(const d of [-.59,.59])cylinder(x,3.86,z+d,.014,.014,.51,'#7b7362');
            box(x,3.61,z,.32,.136,1.85,S.patina);
            box(x,3.525,z,.16,.066,1.62,null,'#f5ebc2',0,true);
        }
        const fans=[];
        for(const x of [-15.8,-21.8]){
            k.part('fan'+x,'吊扇',x,-18,()=>{
                cylinder(x,3.68,-18,.047,.047,.78,'#665d54');
                cylinder(x,3.32,-18,.207,.21,.196,'#6b715d');
                const fan=new T.Group();fan.position.set(x,3.29,-18);scene.add(fan);
                for(let j=0;j<3;j++){
                    const blade=new T.BoxGeometry(.24,.035,1.27);blade.translate(0,0,.73);blade.rotateY(j*2*P/3);
                    fan.add(new T.Mesh(blade,new T.MeshBasicMaterial({color:'#58564b'})));
                }
                fans.push(fan);
            });
        }
        // Granular EPDM surfacing with painted keys, semicircles and a faded school crest.
        light(-17.5,5.8,2,8.3,'#afc8d4',1.22);
        const paint=A.textured(512,512,(g,w,h)=>{
            const line='#f3deb2',red='#bb5f43',green='#398276';
            rect(g,0,0,w,h,'#a04d39');rect(g,28,32,456,448,green);
            rect(g,28,248,456,16,'#38786a');
            const arc=(x,y,r,a=0,b=P*2)=>{
                g.beginPath();g.arc(x,y,r,a,b);g.stroke();
            };
            g.lineWidth=3;g.strokeStyle=line;
            for(let i=0;i<2;i++){
                g.save();
                if(i){g.translate(w,h);g.rotate(P)}
                rect(g,183,32,146,111,red);
                g.strokeRect(183,32,146,111);
                arc(256,143,48,0,P);
                g.setLineDash([8,7]);arc(256,143,48,P,2*P);g.setLineDash([]);
                arc(256,58,165,0,P);
                for(const x of [91,421])rect(g,x-1.5,32,3,26,line);
                for(const x of [178,329])for(const z of [61,85,109,133])rect(g,x,z,6,3,line);
                arc(256,58,36,0,P);
                g.textAlign='center';
                text(g,'南   塘   小   学     /     篮 球 场',256,23,15,'#e5b582',true,'SimSun');
                g.restore();
            }
            g.strokeRect(28,32,456,448);
            rect(g,28,254.5,456,3,line);
            g.fillStyle='#b55a3d';arc(256,256,45);g.fill();arc(256,256,45);
            g.lineWidth=2;arc(256,256,36);
            for(let i=0;i<3;i++)A.path(g,[[229,247+i*9],[244,243+i*9],[264,250+i*9],[283,244+i*9]],line,false,3);
            // A private seed keeps changes to the aggregate independent of the rest of the neighbourhood.
            let seed=2039;
            const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
            for(let i=0;i<68000;i++){
                const x=noise()*w,y=noise()*h;
                rect(g,x|0,y|0,1,1,i%3?'#20322b40':'#f6cf885c');
            }
            for(let i=0;i<330;i++){
                const x=noise()*w,y=noise()*h;
                rect(g,x,y,noise()*6,1,'#cdd2a44c');
            }
        });
        const ground=new T.PlaneGeometry(15,15.8,32,32);ground.rotateX(-P/2);
        add(ground,-17.7,.016,-.55,0,paint,'#fff4e8');
        const nets=new Map();
        // Scuffed paint on the backboard, with faint curved ball marks around the target.
        const backboard=A.textured(192,120,(g,w,h)=>{
            const panel=g.createLinearGradient(0,0,0,h);
            for(const [y,tone] of [[0,'#aba991'],[.09,'#cdcab2'],[.7,'#d2ceb6'],[1,'#bcb89f']])
                panel.addColorStop(y,tone);
            rect(g,0,0,w,h,panel);
            g.lineWidth=1.6;g.strokeStyle='#7e5a4038';
            for(const [x,y,angle] of [[77,47,3.6],[134,59,.23],[97,69,4.3],[105,57,2.2],[44,74,1.6],[113,78,4.9]]){
                g.beginPath();g.arc(x,y,10,angle,angle+1.19);g.stroke();
            }
            for(const x of [47,145])for(const y of [27,94]){
                const trace=g.createLinearGradient(0,y,0,y+14);
                trace.addColorStop(0,'#94502b65');trace.addColorStop(1,'#88553300');
                rect(g,x-1,y,2,15,trace);rect(g,x+2,y,1,5,trace);
            }
        });
        const rimPaint=A.textured(160,12,(g,w,h)=>{
            rect(g,0,0,w,h,'#c45d37');
            rect(g,0,1,w,3,'#da7448');rect(g,0,7,w,4,'#9c482e');
            for(const [x,y,b] of [[4,6,2],[16,4,4],[28,2,2],[51,6,5],[90,4,3],[111,2,4],[126,7,3],[153,3,2]]){
                rect(g,x,y,b,2,'#724235');rect(g,x+1,y,b-1,1,'#bbab8c');
            }
        });
        function net(x,z,dir){
            const ringCount=6,strands=10;
            const cords=new T.InstancedMesh(new T.CylinderGeometry(.009,.009,1,4),
                new T.MeshBasicMaterial(),strands*(ringCount*2+1)+2);
            cords.position.set(x,3.04,z);cords.frustumCulled=false;scene.add(cords);
            const obj=new T.Object3D(),axis=new T.Vector3(0,1,0),delta=new T.Vector3();
            const twine=[0xbc805f,0xd2c6a6,0xccc4a8,0xc6bfa2,0xc7bfa5,0x83a3a0,0x759390].map(c=>new T.Color(c));
            const tint=new T.Color(),end=new T.Vector3();
            const knots=Array.from({length:ringCount+1},()=>Array.from({length:strands},()=>new T.Vector3()));
            function weave(amount,sway,init=false){
                for(let i=0;i<=ringCount;i++){
                    const t=i/ringCount,r=.35-.143*Math.sin(t*P*.54)+amount*t*.098;
                    for(let j=0;j<strands;j++){
                        const a=(j+(i%2)*.5)*P*2/strands;
                        // Uneven stretch in the old cotton cords, with the rim anchors fixed.
                        const loose=t*(.022*Math.sin(2*a+dir)+.014*Math.sin(5*a+dir));
                        const radius=r+.008*t*Math.cos(3*a-dir);
                        knots[i][j].set(radius*Math.cos(a)+.018*dir*t,-t*(.529+.141*amount)+loose,
                            radius*Math.sin(a)+dir*sway*t);
                    }
                }
                let n=0;
                function tie(a,b,i,width=1){
                    delta.subVectors(b,a);
                    obj.position.lerpVectors(a,b,.5);
                    obj.scale.set(width,delta.length(),width);
                    obj.quaternion.setFromUnitVectors(axis,delta.normalize());
                    obj.updateMatrix();cords.setMatrixAt(n,obj.matrix);
                    if(init)cords.setColorAt(n,tint.copy(twine[i]).multiplyScalar(.93+.12*Math.sin(n*4.2+dir)));
                    n++;
                }
                for(let i=0;i<=ringCount;i++)for(let j=0;j<strands;j++){
                    const a=knots[i][j];
                    if(i===ringCount){tie(a,knots[i][(j+1)%strands],i);continue}
                    tie(a,knots[i+1][j],i);tie(a,knots[i+1][(j+strands+(i%2?1:-1))%strands],i);
                }
                // Two short thread ends follow their knots even when the ball passes through.
                for(const j of [2,7]){
                    const knot=knots[ringCount][j];
                    end.copy(knot);end.y-=j===2?.045:.034;end.x+=dir*.014;end.z+=sway*.04;
                    tie(knot,end,ringCount,.69);
                }
                cords.instanceMatrix.needsUpdate=true;
            }
            weave(0,0,true);
            let age=2;
            nets.set(dir,{hit(){age=0},tick(dt){
                if(age>1.2)return;
                age+=dt;
                weave(age>1.2?0:Math.min(age*12,1)*Math.exp(-age*4),
                    age>1.2?0:Math.sin(age*17)*.206*Math.exp(-age*3.5));
            }});
        }
        for(const d of [-1,1]){
            const x=-17.7,z=-.55+d*7.62,b=z-.99*d,rz=z-1.39*d;
            box(x,.104,z,.68,.208,.61,S.patina,'#44635b');
            box(x,1.999,z,.234,3.71,.23,S.patina,'#5d8273');
            box(x,1.022,z,.317,1.676,.315,S.linen,'#467269');
            for(const h of [.32,1.74])box(x,h,z,.33,.082,.328,S.patina,'#9baba0');
            // Triangulated steel yoke ends at the rear of the board. The rim bolts to its own face plate.
            for(const s of [-1,1]){
                box(x+s*.67,3.6,b+.115*d,.098,1.32,.095,S.patina,'#507961');
                for(const h of [3.15,4.054]){
                    bar([x,h-.32,z],[x+s*.67,h,b+.112*d],.062,'#59816d',S.patina);
                    box(x+s*.67,h,b-.066*d,.075,.075,.025,S.satin);
                }
                bar([x,2.35,z],[x+s*.67,3.16,b+.116*d],.051,'#52715e',S.patina);
            }
            box(x,3.61,b,2.62,1.62,.113,backboard,'#e5e5d4');
            for(const s of [-1,1]){
                box(x+s*1.29,3.61,b,.045,1.64,.128,S.patina,'#3e615b');
                box(x,3.61+s*.79,b,2.61,.048,.125,S.patina,'#3e615b');
                box(x+s*.54,3.419,b-.065*d,.051,.77,.017,null,'#ab3f25');
                box(x,3.419+s*.355,b-.065*d,1.08,.052,.016,null,'#ab3f25');
            }
            box(x,2.997,b-.08*d,.343,.265,.065,S.patina,'#a24224');
            box(x,3.046,b-.154*d,.215,.057,.149,null,'#d85a2f');
            for(const s of [-1,1]){
                bar([x+s*.071,2.924,b-.116*d],[x+s*.175,3.05,rz+d*.292],.023,'#c7592c');
                for(const h of [2.928,3.084])box(x+s*.123,h,b-.122*d,.035,.035,.022,S.steel);
            }
            const rim=new T.TorusGeometry(.35,.027,7,24);rim.rotateX(P/2);
            add(rim,x,3.053,rz,0,rimPaint,'#ffffff',true);
            net(x,rz,d);
            solid(x,z,.53,.53);
        }
        // One masonry and rail specification wraps the corner. Bake light on each side.
        const brickTint='#d9baa7',coping='#cbc2af',iron='#a4aba6';
        function fenceBay(x,z,len,angle){
            local(x,z,angle,()=>{
                box(0,.405,0,len,.81,.31,S.brick,brickTint);
                box(0,.858,0,len+.012,.098,.376,S.plaster,coping);
                const n=Math.round(len/.333);
                for(let i=0;i<n;i++)box(((i+.5)/n-.5)*len,1.408,0,.04,1.083,.04,S.patina,iron);
                for(const y of [1.017,1.91])box(0,y,0,len,.069,.072,S.patina,iron);
            });
        }
        k.part('schoolFence','南塘小学 · 临街围墙',-19.03,8.04,()=>{
            const z=8.04;
            for(let j=0;j<=5;j++){
                const x=-8.01-j*4.41;
                box(x,1.039,z,.427,2.078,.432,S.brick,brickTint);
                box(x,2.099,z,.534,.111,.531,S.plaster,coping);
                box(x,.182,z,.458,.364,.472,S.plaster,'#878982');
                if(j===5)break;
                fenceBay(x-2.205,z,4.055,0);
            }
            solid(-19.035,z,22.4,.428,2.13);
        });
        const gate=[-6.8,-1.45];
        for(const [start,end] of [[-13,gate[0]-.35],[gate[1]+.35,7.84]]){
            const z=(start+end)/2,len=end-start;
            fenceBay(-8,z,len,P/2);
            solid(-8,z,.34,len,1.95);
        }
        for(const z of gate){
            box(-8,1.46,z,.74,2.92,.74,S.brick,brickTint);
            box(-8,2.94,z,.94,.16,.94,S.plaster,coping);solid(-8,z,.76,.76);
        }
        plane(-7.614,1.74,-6.8,.56,2.08,A.textured(48,168,g=>{
            rect(g,0,0,48,168,'#e3d49d');
            [...'南塘小学'].forEach((s,i)=>text(g,s,8,36+i*38,31,'#342b20',true,'SimSun,serif'));
        }),P/2,true);
        const photoShop=SpringStudio.build(k,bar,cable);
        // Bicycles of different sizes under the lean-to.
        k.part('shed','车棚',25,-2.44,()=>{
            box(25,2.925,-2.44,9.89,.15,5.39,S.patina,'#66857e');
            for(let i=0;i<24;i++)box(20.35+i*.405,3.031,-2.44,.079,.087,5.39,S.patina);
            for(const x of [20.43,29.62]){
                cylinder(x,1.46,.039,.093,.104,2.92,'#52625b','y',S.patina);solid(x,.039,.24,.24);
            }
            box(24.91,2.751,-2.41,2.628,.123,.27,null,'#fce5b0',0,true);
            glow(24.91,2.74,-2.41,4.1,1.46,warm,.35);
            plane(25,2.41,-4.78,2.38,.68,label('车 辆 存 放 处','南塘新村 · 3 栋'));
        });
        function bicycle(x,z,yaw,col){
            k.part('bike'+x,'自行车',x,z,()=>{
                local(x,z,yaw,()=>{
                    for(const d of [-1,1]){
                        for(const [r,t,c] of [[.407,.045,'#242628'],[.36,.016,'#c2bba9']])
                            add(new T.TorusGeometry(r,t,5,18),.693*d,.46,0,0,null,c);
                        for(let i=0;i<7;i++){
                            const dx=.35*Math.cos(i*P/7),dy=.35*Math.sin(i*P/7);
                            bar([.693*d-dx,.46-dy,0],[.693*d+dx,.46+dy,0],.008,'#acb4b4',null,3);
                        }
                    }
                    for(const [a,b] of [[[-.693,.46],[-.29,1.14]],[[-.693,.46],[-.05,.43]],[[-.05,.43],[-.29,1.14]],[[-.05,.43],[.411,.985]],[[-.246,.93],[.43,.93]],[[.693,.46],[.304,1.29]]])
                        bar([...a,0],[...b,0],.035,col);
                    box(-.282,1.144,0,.39,.092,.235,S.upholstery,'#4a352d');
                    box(-.708,.947,0,.517,.059,.298,S.quilt,'#87aabb');
                    box(.328,1.308,0,.078,.064,.644,S.satin);
                    box(.664,.999,0,.416,.028,.45,S.patina);
                    for(const dir of [-1,1]){
                        for(let j=0;j<=4;j++){
                            box(.463+.099*j,1.13,dir*.22,.016,.27,.013,S.patina);
                            box(.664+dir*.2,1.13,-.216+j*.108,.014,.27,.016,S.patina);
                        }
                        for(const y of [1.077,1.251]){
                            box(.664,y,dir*.225,.439,.018,.018,S.patina);
                            box(.664+.211*dir,y,0,.018,.018,.451,S.patina);
                        }
                    }
                    const bell=new T.SphereGeometry(.056,8,4);
                    add(bell,.33,1.362,-.179,0,S.satin,'#e6d3a5');
                    add(new T.TorusGeometry(.145,.019,5,10),-.05,.43,.057,0,S.patina,'#aaa08c');
                });
                solid(x,z,Math.abs(Math.cos(yaw))*1.84+.386,Math.abs(Math.sin(yaw))*1.87+.33,1.36);
                shadow(x,z,1.93,1.47,.68);
            });
        }
        for(const [x,z,a,c] of [[21.41,-2.2,-1,'#4d8378'],[22.7,-2.6,-1.22,'#884638'],[24.58,-1.79,-.58,'#b9b5a1'],[26.8,-2.34,-1.12,'#827960'],[28.34,-2.19,-1.34,'#608483'],[-5.81,-17,.97,'#8d513f']])bicycle(x,z,a,c);
        k.part('mail','信箱',...mail,()=>{
            const [mx,mz]=mail;
            box(mx,1.289,mz-.217,2.82,1.84,.315,S.upright,'#795b45');
            box(mx,2.255,mz-.168,2.97,.09,.447,S.patina,'#779489');
            solid(mx,mz-.17,2.84,.42,2.3);
            plane(mx,1.983,mz-.046,1.85,.342,label('南 塘 新 村','沿 河 路   七 弄'));
            for(let j=0;j<16;j++){
                const x=mx-1.026+j%4*.684,y=.576+Math.floor(j/4)*.341;
                box(x,y,mz-.042,.668,.323,.117,S.patina,j%3?'#547968':'#829681');
                box(x,y+.06,mz+.022,.39,.041,.018,null,'#192725');
                cylinder(x+.214,y-.058,mz+.03,.023,.023,.021,'#b19c78','z',null);
                if(j%3===1)box(x,y+.007,mz+.045,.264,.115,.014,S.paper,'#fff7cb',.1);
            }
        });
        k.part('notice','公告栏',26.32,4.88,()=>{
            const notice=label('公 告 栏','南塘新村   ·   居委会',176,'#62694d');
            box(26.32,1.729,4.88,.18,2.135,3.106,S.upright,'#876446');
            solid(26.32,4.88,.21,3.11,2.789);
            for(const z of [3.59,6.18])box(26.32,.54,z,.123,1.08,.161,S.patina);
            for(const side of [-1,1]){
                plane(26.32+side*.103,2.436,4.88,2.884,.534,notice,side*P/2);
                plane(26.32+side*.106,1.425,4.88,2.866,1.325,residents,side*P/2,true);
            }
        });
        k.bench(-5.33,-8.55,P/2);
        k.bench(4.75,-8.55,-P/2);
        gate.forEach((z,i)=>gatePlant(k,-6.97,z+(i?.47:-.47),i));
        [-11,-7].forEach((z,i)=>lanePlanter(k,4.75,z,i));
        // The river is below pavement level. Reflected windows break into short, drifting strokes.
        embankmentLamps(k,pier,bar,lampPool);
        for(const x of [-28,-14,12,26]){
            const z=14.55;
            k.part('bench'+x,'河边长椅',x,z,()=>{
                k.seat(x,.554,z,0,'river');
                for(const d of [-1,1]){
                    box(x+d*.81,.273,z,.079,.541,.526,S.patina);
                    bar([x+d*.81,.339,z-.24],[x+d*.81,1.16,z-.437],.038,'#574b3c',S.patina);
                    for(const j of [-1,0,1]){
                        if(d<0)box(x,.517,z+.181*j,2.21,.074,.153,S.seatWood[1+j],'#b99069');
                        if(d<0)box(x,.917+.168*j,z-.305-.035*j,2.21,.14,.073,S.seatWood[1-j],'#bc926f');
                        box(x+d*.81,.904+.168*j,z-.259-.035*j,.033,.033,.026,S.patina);
                    }
                }
                solid(x,z,2.2,.67,1.11);
                shadow(x,z,3.34,1.613,.68);
            });
        }
        for(let i=0;i<=30;i++){
            const x=i*2-30;
            if(x===18)continue;
            box(x,.524,17.95,.237,1.055,.237,S.plaster,'#afa697');
            box(x,1.064,17.95,.343,.094,.343,S.plaster,'#b4af9a');
        }
        for(const y of [.22,.71,.923]){
            box(-7,y,17.95,46,.063,.075,S.patina);
            box(25,y,17.95,10,.063,.075,S.patina);
        }
        Skiff.slip(k,'river');
        const launch=Skiff.build(k,'river');
        const water=canal(scene);
        // The embankment is visible from water level on the night launch.
        box(0,-.572,17.78,62,1.09,.584,S.brick,'#735946');
        box(0,-.112,17.81,62,.204,.672,S.plaster,'#8c8273');
        box(0,-.712,17.855,62,.192,.452,Wharf.post,'#475244');
        for(let i=-29;i<30;i+=4){
            box(i,-.41,18.08,.278,.8,.234,Wharf.post,'#776550');
            if(i%3===0)k.add(new T.TorusGeometry(.25,.077,6,12),i,-.37,18.216,0,null,'#242221');
        }
        canalBanks(k);
        for(let j=0;j<16;j++){
            const x=-44+j*6,h=3.26+rand()*3;
            box(x,h*.5,37,6.04,h,4,S.plaster,j%2?'#b39a80':'#96a29c');
            const roof=new T.ConeGeometry(4.75,1.45,4);roof.rotateY(P/4);roof.scale(1.078,1,.835);
            add(roof,x,h+.65,37,0,S.roof,'#383c42');
            box(x,h-.17,34.94,6.07,.21,.593,S.roof,'#534741');
            box(x,.64,34.93,6.02,1.27,.126,S.brick,'#847869');
            box(x+2.73,h*.5,34.74,.092,h,.092,S.patina);
            if(j%3===2){
                box(x,h+.64,37,.082,3.49,.07,null,'#21262b');
                for(let i=0;i<4;i++)box(x,h+2.21-i*.24,37,1.21+.26*i,.038,.038,null,'#232728');
            }
            if(h>4.93){
                // Narrow loft lights under the eaves of the taller houses.
                for(const off of [-1.67,1.67]){
                    box(x+off,h-1.085,34.944,1.57,.909,.14,null,'#423d39');
                    box(x+off,h-1.085,34.862,1.407,.76,.047,null,
                        off>0&&j%3===1?'#b68857':'#293441',0,true);
                    for(const dx of [-.23,.23])box(x+off+dx,h-1.085,34.821,.044,.807,.057,null,'#4a4234');
                    box(x+off,h-1.555,34.829,1.74,.102,.32,S.plaster,'#b2aca0');
                }
            }
            for(let r=0;r<3;r++){
                const u=x+1.77*(r-1);
                if(r===(j%2?0:2)&&j%3!==0){
                    const panel=j%3===1?'#466b69':'#825440';
                    box(u,1.365,34.919,1.375,2.73,.189,S.upright,panel);
                    box(u,1.31,34.805,1.172,2.527,.068,S.upright,panel);
                    box(u,2.279,34.744,.979,.402,.052,null,j%2?'#e0ad77':'#64858b',0,true);
                    box(u,2.278,34.71,.053,.431,.043,S.patina);
                    box(u,1.014,34.746,.052,2.042,.052,S.upright,'#453937');
                    box(u,.072,34.686,1.565,.145,.467,S.plaster);
                    const awning=new T.BoxGeometry(1.835,.1,1.03).rotateX(-.189);
                    add(awning,u,2.811,34.478,0,S.roof,'#767e72');
                    if(j===4||j===8){
                        cylinder(u,2.675,34.23,.123,.09,.15,'#b5aba4','y',Wharf.iron);
                        box(u,2.532,34.23,.177,.151,.17,null,'#ffe797',0,true);
                        glow(u,2.536,34.23,2.29,2.17,'#ffc073',.49);
                    }
                    continue;
                }
                box(u,1.96,34.94,1.23,1.68,.164,null,'#2e363a');
                box(u,1.97,34.82,1.02,1.48,.061,null,['#edb579','#9cbab7','#343744','#e1aa65'][(j+r)%4],0,true);
                box(u,1.96,34.77,.052,1.54,.07,null,'#473f32');
                box(u,2.312,34.77,1.082,.061,.07,null,'#473f32');
                box(u,1.195,34.72,1.376,.092,.44,S.plaster);
                if((j*3+r)%5===1){
                    box(u,2.197,34.715,1.087,.942,.034,S.linen,'#a99672');
                    for(let i=0;i<5;i++)box(u,2.504-.164*i,34.68,1.092,.023,.065,S.kraft);
                }
                if((j+r)%4===0)glow(u,1.94,34.692,3.54,3.26,warm,.34);
            }
            if(j%2)tree(x,33.8,4.64,true);
        }
        for(const x of [-32,32])stoneBridge(k,x);
        // Stop and route sign, deliberately visible from the next block.
        k.part('riverStop','公交站 · 南塘里站牌与时刻表',1,12.34,()=>{
            for(const x of [-1,3]){cylinder(x,1.44,12.34,.058,.078,2.88,'#8b9f92');solid(x,12.34,.184,.184)}
            box(1,2.643,12.34,4.42,.73,.22,S.patina);
            for(const d of [-1,1])plane(1,2.639,12.34+.13*d,4.24,.649,label('07 路    南 塘 里','末班车   ·   返回千禧街口',300),d<0?P:0);
            box(1,1.385,12.35,1.36,1.65,.17,S.patina);
            solid(1,12.35,1.39,.18);
            const route=A.textured(112,132,g=>{
                rect(g,0,0,112,132,'#c3baa1');rect(g,3,4,106,25,'#723d30');
                text(g,'夜  班  车',17,23,16,'#fff3c6');rect(g,18,45,2,72,'#436151');
                ['南塘里','沿河路','千禧街口'].forEach((s,i)=>{
                    rect(g,15,43+34*i,8,8,'#6d3525');text(g,s,32,54+i*34,14,'#333526');
                });
            });
            for(const d of [-1,1])plane(1,1.386,12.35+.091*d,1.31,1.56,route,d<0?P:0);
            box(.31,3.62,12.34,.085,1.29,.072,S.patina);
            box(.31,3.51,12.34,3.41,.58,.109,S.patina);
            plane(.31,3.51,12.269,3.301,.48,label('← 照相馆    南塘小学 →','',278),P);
            plane(.31,3.51,12.406,3.301,.48,label('← 南塘小学    照相馆 →','',278));
        });
        const markers=[...spots.map(m=>m.at),studio].map(([x,z],id)=>{
            const icon=A.textured(32,32,g=>{
                path(g,[[16,2],[30,16],[16,30],[2,16]],'#352b24',true);
                path(g,[[16,3],[29,16],[16,29],[3,16],[16,3]],'#ffd284',false,2);
                rect(g,10,12,12,8,'#ffe0a6');rect(g,14,14,4,4,'#534034');
            });
            const obj=new T.Sprite(new T.SpriteMaterial({map:icon,transparent:true,depthWrite:false}));
            obj.position.set(x,1.74,z);obj.scale.setScalar(.41);scene.add(obj);
            return obj;
        });
        function update(time,state){
            photoShop.update(time,state);
            photoShop.prints.forEach((print,i)=>{
                const source=state.printed?state.photos[i]:null;
                if(source===print.source)return;
                print.source=source;
                if(print.paper.material.map!==print.stock)print.paper.material.map.dispose();
                print.paper.material.map=print.stock;
                if(!source)return;
                const img=new Image();
                img.onload=()=>{if(print.source===source)print.paper.material.map=A.tex(img)};
                img.src=source;
            });
            for(const fan of fans)fan.rotation.y=-time*1.23;
            launch.idle(time);
            water.update(time,state.weather);
            markers.forEach((marker,i)=>{
                marker.visible=i<3?!state.photos[i]:!state.printed;
                marker.position.y=(i===3?2.343:1.73)+Math.sin(time*2)*.065;
            });
        }
        backCourt(k,bar,cable,lampPool);
        return {markers,update,reflect:water.reflect,linkPoles,nets,glider,launch,stairwell,swing,printPhoto:photoShop.printPhoto};
    }
    return {floor,build,spots,studio,camera,mail,outside,zone};
})();
