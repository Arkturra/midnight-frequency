// Salt, old varnish and sun-bleached paint. Wear follows the seams, fasteners,
// tide line and direction of foot traffic instead of uniform surface noise.
const Wharf=(()=>{
    const T=THREE,A=Art,S=Surfaces,{rect:R,path:L}=A;
    function tile(size,seed,paint,repeat=true){
        const tex=A.textured(256,256,g=>paint(g,Horizon.random(seed)),repeat);
        if(size)tex.userData.scale=size;
        return tex;
    }
    function scuff(g,w,h,seed,erase=false){
        const rand=Horizon.random(seed);
        g.save();
        if(erase)g.globalCompositeOperation='destination-out';
        const edge=g.createLinearGradient(0,0,0,h);
        edge.addColorStop(0,'#19151546');edge.addColorStop(.22,'#fae6b510');
        edge.addColorStop(.66,'#cdba8b07');edge.addColorStop(1,'#382e2e4b');
        R(g,0,0,w,h,edge);
        for(let i=0;i<w*h/84;i++){
            const x=rand()*w,y=rand()*h;
            R(g,x,y,1+rand()*3,.55+rand(),i%3?'#412e2860':'#ecd4a65e');
        }
        for(let i=0;i<w*.13;i++){
            const x=rand()*w,y=rand()<.58?rand()*3:h-rand()*5;
            R(g,x,y,1+rand()*5,1.3,'#deb37dbd');
            R(g,x,y+1,1+rand()*5,1+rand()*3,'#533326b5');
            R(g,x,y,1,rand()*h*.18,'#864d3866');
        }
        g.restore();
    }
    const boards=tile(4.32,711,(g,r)=>{
        const colors=['#8d766b','#9c8070','#a99783','#85796a','#988479','#96775f','#a69781','#a38977'];
        R(g,0,0,256,256,'#3f362f');
        for(let j=0;j<16;j++){
            const y=j*16,cut=Math.floor(14+r()*220);
            R(g,0,y,256,15,colors[Math.floor(r()*colors.length)]);
            R(g,0,y,256,1,'#edc9a288');R(g,0,y+14,256,1,'#462f246e');
            for(let i=0;i<100;i++){
                const x=r()*256,b=y+r()*14;
                R(g,x,b,4+r()**2*43,r()<.8?1:2,i%4?'#422d251d':'#feeac22a');
            }
            for(let i=0;i<3;i++){
                const x=r()*256,h=y+3+r()*9;
                L(g,[[x,h],[x+14,h-.6],[x+19,h+.5],[x+48,h-.3]],'#4b382962',false,.79);
            }
            if(j%3!==1){
                g.save();g.translate(8+r()*240,y+4+r()*7);g.scale(2.8,1);
                for(let i=3;i>0;i--){
                    g.beginPath();g.ellipse(0,0,i*1.37,i*.82,0,0,Math.PI*2);
                    g.strokeStyle=i===1?'#432c2599':'#68452d75';g.stroke();
                }
                g.restore();
            }
            R(g,cut,y,1,15,'#403630');
            for(const d of [-1,1]){
                R(g,cut+d,y,1,15,d<0?'#492e235c':'#dac8a77f');
                for(const yy of [3,11]){
                    R(g,cut+d*4,y+yy,2,3,'#c3aa83');R(g,cut+d*4,y+yy,2,2,'#554639');
                    R(g,cut+d*4,y+yy+2,1,1+r()*2,'#64391f87');
                }
            }
            if(r()<.56)R(g,cut-23,y+5+r()*8,22,1,'#38261e87');
        }
    });
    const paving=tile(5.44,332,(g,r)=>{
        R(g,0,0,256,256,'#504d4c');
        for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
            const x=i*32+(j%2)*16,y=j*16;
            const c=['#7b7773','#76767a','#817d77','#756f69','#777474','#867f76'][Math.floor(r()*6)];
            R(g,x,y,31,15,c);R(g,x+1,y,29,1,'#d9cead75');R(g,x,y+1,1,13,'#bdc2b869');
            R(g,x+29,y+14,2,1,'#35373870');
            if(r()<.27){
                const a=x+r()*26;
                L(g,[[a,y],[a+4,y+4],[a+1,y+6],[a+3,y+11],[a+2,y+15]],'#483e3d7b',false,.73);
            }
            for(let k=0;k<19;k++)R(g,x+29*r(),y+r()*14,1+r()*2,1,k%2?'#312c282d':'#dbd4ba32');
            if(r()<.47)R(g,x,y+15,3+r()*13,1.14,'#465040ae');
        }
        for(let i=0;i<55;i++){
            const x=r()*256,y=r()*256,h=2+r()*24,l=g.createRadialGradient(x,y,1,x,y,h);
            l.addColorStop(0,i%3?'#362c222d':'#cbb69020');l.addColorStop(1,'#36433400');
            R(g,x-h,y-h,h*2,h*2,l);
        }
    });
    const post=tile(0,674,(g,r)=>{
        R(g,0,0,256,256,'#a28e75');
        for(let i=0;i<1046;i++)R(g,r()*256,r()*256,1+r()*5,6+r()*89,i%2?'#452d262e':'#ecd3a82a');
        for(let i=0;i<52;i++)R(g,r()*256,r()*66,1+r()*2,15+r()*107,'#58352b88');
        for(let i=0;i<256;i++){
            const a=100+7*Math.sin(i*.101)+12*r();
            R(g,i,a,1,167,'#272f2b99');R(g,i,a+4,1,3+r()*10,'#65704387');
            R(g,i,0,1,2+r()*6,'#62432e97');
        }
    });
    const iron=tile(0,567,(g,r)=>{
        R(g,0,0,256,256,'#b0bbb5');
        for(let i=0;i<870;i++){
            const x=r()*256,y=r()*256;
            R(g,x,y,r()*44,.94,i%2?'#f4e6cb22':'#2643441d');
        }
        for(let j=0;j<67;j++){
            const x=r()*256,y=j%3===0?r()*256:j%2?r()*8:253-r()*8;
            for(let i=0;i<19;i++){
                const a=x+(r()-.5)*19,b=y+(r()-.5)*12;
                R(g,a,b,1+r()*4,1+r()*6,i%3?'#7640238c':'#452b20ae');
                if(i%5===0)R(g,a,b,1+r()*2,r()**3*64,'#a0492a42');
            }
        }
    });
    const plaster=tile(3.8,243,(g,r)=>{
        R(g,0,0,256,256,'#c1b8a1');
        for(let i=0;i<122;i++){
            const x=r()*256,y=r()*256;
            R(g,x,y,r()*8,12+r()*97,i%3?'#624b3210':'#c9cbca29');
            if(i%5===0)for(let j=0;j<17;j++)R(g,x+(r()-.5)*11,y+(r()-.5)*17,2+r()*4,1+r()*4,'#6b625133');
        }
        for(let i=0;i<1536;i++)R(g,r()*256,r()*256,1.2,1.2,'#362c2424');
    });
    function fishingGear(k,x,z,angle){
        const {box,add,cylinder,solid,surfaceShadow}=k;
        const net=A.textured(128,128,g=>{
            // Faded hemp, knotted diagonally. The holes remain open to the wood.
            for(let i=-8;i<=16;i++){
                for(const s of [-1,1]){
                    L(g,[[i*16+1,0],[i*16+128*s+1,128]],'#312824ac',false,2.7);
                    L(g,[[i*16,0],[i*16+128*s,128]],'#96947a',false,1.54);
                }
                for(let y=0;y<128;y+=8)R(g,16*i+y%16-1,y-1,3,3,'#ada281');
            }
        },true);
        const white='#d5c395',ochre='#bf7842';
        k.local(x,z,angle,()=>{
            const side=1.55;
            for(let j=0;j<2;j++){
                const y=.73*j;
                for(const d of [-1,1]){
                    for(const f of [-1,1])box(.666*f,y+.374,.361*d,.094,.731,.101,post,'#a99b81');
                    for(let i=0;i<4;i++){
                        box(0,y+.113+.175*i,.411*d,side,.149,.067,boards,j?'#a2ac97':'#ae916e');
                        box(.731*d,y+.113+.175*i,0,.065,.149,.82,boards,j?'#adb49d':'#ad8056');
                    }
                }
                box(0,y+.035,0,1.44,.067,.782,boards,'#665744');
            }
            box(0,1.434,0,1.53,.063,.883,boards,'#99937a');
            // The net rests on the left of the lid. Folds only bulge outwards
            // beyond the front lip, keeping the slats visible through the mesh.
            const mesh=new T.PlaneGeometry(1,1,13,16),p=mesh.attributes.position;
            const netX=(u,v)=>-.752+.848*u+.068*v;
            for(let i=0;i<p.count;i++){
                const u=p.getX(i)+.5,v=.5-p.getY(i);
                const sag=.114*Math.cos(u*11)+.053*Math.sin(18*u);
                const drop=Math.max(0,v-.375);
                p.setXYZ(i,netX(u,v),1.484-drop*(1.55+sag)+.014*Math.cos(u*20),
                    Math.min(.48,-.345+v*2.2)+(.078+.42*sag)*Math.min(1,drop*6));
            }
            mesh.computeVertexNormals();mesh.attributes.uv.array.forEach((v,i,uv)=>uv[i]=v*(i%2?1.9:1.3));
            add(mesh,0,0,0,0,net,'#d9cbb5',false,true,true);
            for(let i=0;i<8;i++){
                const u=i/7;
                add(new T.SphereGeometry(.056,7,5).scale(.88,1.23,.88),netX(u,.4),1.475-.049*Math.sin(u*5)**2,.514,0,null,i%3?white:ochre);
            }
            for(let i=0;i<4;i++){
                add(new T.TorusGeometry(.248+i*.012,.0315,6,20).rotateX(Math.PI/2),.431,1.496+i*.06,.022,0,null,white);
            }
            // Oxidised bait pail and wire handle.
            cylinder(1.18,.273,.29,.285,.237,.531,'#86a69c','y',iron,12);
            cylinder(1.18,.537,.29,.296,.293,.036,'#afa186','y',iron,12);
            cylinder(1.18,.557,.29,.257,.257,.013,'#233239','y',null,12);
            add(new T.TorusGeometry(.28,.014,5,13,Math.PI).rotateX(.48),1.18,.466,.29,0,null,'#9a9988');
        });
        const c=Math.cos(angle),s=Math.sin(angle);
        k.panel(x-.775*c,z+.775*s,x+.775*c,z-.775*s,1.11,1.77);
        solid(x+1.18*c+.29*s,z+.29*c-1.18*s,.59,.59,.71);
        surfaceShadow(x,z,3.42,1.98,.67);
    }
    function apron(k){
        const {add,part,box,cylinder,solid,plane,surfaceShadow:shadow}=k;
        const r=Horizon.random(1999);
        for(const [x,z,a,id=x] of [[7.37,4.1,-.21],[4.04,-19.98,-.47],[-14.52,11.62,.26,-15.4]]){
            part('fishingGear'+id,'补网用具 · 木箱、渔网和渔桶',x,z,()=>fishingGear(k,x,z,a));
        }
        const flat=(x,z,w,h,tex,yaw=0,y=.013)=>add(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),x,y,z,yaw,tex,'#ffffff',false,true,true);
        const ink=A.textured(96,256,g=>{
            R(g,4,5,88,246,'#c6a868');R(g,8,9,80,238,'#b0945d');
            scuff(g,96,256,27,true);
            g.globalCompositeOperation='destination-out';
            for(let i=0;i<180;i++){
                const x=r()*96,y=r()*256;
                for(let j=0;j<7;j++)R(g,x+r()*15,y+r()*13,r()*8,1+r()*4,'#3d3236c5');
            }
        });
        for(let i=0;i<20;i++){
            for(const z of [4.52,12.15]){
                const x=-18.46+i*1.96;
                if(Math.abs(x)<2.5||z<6&&(Math.abs(x+11)<2||x>12&&x<18))continue;
                flat(x,z,.131,1.94,ink,Math.PI/2);
            }
        }
        const lettering=A.textured(294,84,g=>{
            g.textAlign='center';A.text(g,'06  ·  月  湾',147,62,51,'#ead5a3',true,'SimSun');
            scuff(g,294,84,22,true);
            g.globalCompositeOperation='destination-out';
            for(let j=0;j<500;j++)R(g,r()*294,r()*84,r()*11,r()*3,'#000000c4');
        });
        flat(0,4.85,3.67,1.04,lettering);
        const streak=A.textured(128,128,g=>{
            for(let i=0;i<192;i++){
                const x=r()*128,v=r()*128;
                R(g,x,v,1+r()*11,1+r()*3,i%3?'#39271758':'#c7b77e32');
            }
        });
        for(let j=0;j<19;j++){
            const x=-17+r()*34,z=4+r()*8;
            flat(x,z,1.35,1.15,streak,r()*6,.012);
        }
        const debris=A.textured(128,128,g=>{
            for(let i=0;i<12;i++){
                const x=r()*112,y=5+r()*114;
                L(g,[[x,y],[x+4,y-3],[x+14,y+2],[x+6,y+3]],i%3?'#a3774e':'#a29458',true);
                R(g,x+4,y,7,1,'#ddb469');
            }
        });
        for(const [x,z] of [[-14,3.71],[-5.86,3.57],[10.82,4.41],[-16.5,11.98],[2.73,12.17],[12.2,12.59],[4.65,-18.32]]){
            flat(x,z,1.34,.92,debris,.38,.021);
        }
        // Tyre fenders just above the high water mark and short mooring cleats.
        for(const [x,z,d] of [[-4.89,-21.53,-1],[3.88,-21.53,-1],[-5.12,14.04,1],[3.86,14.04,1],[8.6,14.04,1],[-11,14.04,1]]){
            add(new T.TorusGeometry(.353,.107,7,16),x,-.491,z+.066*d,0,null,'#1e2325');
            for(const a of [-.114,.114])cylinder(x+a,-.095,z+.061*d,.023,.024,.377,'#968568','y',S.kraft);
        }
        for(const [x,z] of [[-5.46,-20.51],[5.45,-20.51],[2.02,13.19],[-16.93,3.98]]){
            part('cleat'+x,'旧缆桩',x,z,()=>{
                box(x,.046,z,.63,.088,.48,iron,'#7b6956');
                cylinder(x,.21,z,.132,.17,.34,'#6d5a43','y',iron);
                cylinder(x,.393,z,.213,.199,.091,'#897658','y',iron);
                for(let j=0;j<3;j++)add(new T.TorusGeometry(.191,.034,5,14).rotateX(Math.PI/2),x,.137+j*.059,z,0,null,'#ad9060');
                shadow(x,z,1.43,1.23,.61);solid(x,z,.53,.42,.43);
            });
        }
        const tideChart=A.textured(168,190,g=>{
            R(g,0,0,168,190,'#dccba4');R(g,4,5,160,35,'#31565d');
            g.textAlign='center';A.text(g,'月 湾 渡 运',84,31,23,'#ffe8b8',true,'SimSun');
            A.text(g,'冬 季 航 班 表',84,60,14,'#8f4030');
            for(let i=0;i<5;i++){
                R(g,12,69+i*20,144,1,'#7f7357');
                A.text(g,['南塘里     月湾','19:30     20:15','21:00     21:45','22:30     23:15','00:17     返 航'][i],84,84+i*20,14,'#3e453f',true,'Consolas');
            }
            A.text(g,'请提前五分钟候船',84,183,12,'#944833');scuff(g,168,190,15);
        });
        const tx=2.14,tz=12.52;
        part('quayTime','冬季航班表',tx,tz,()=>{
            for(const d of [-1,1]){
                box(tx+d*.52,1.102,tz,.067,2.21,.077,iron,'#6b6759');
                plane(tx,1.509,tz+d*.058,1.18,1.354,tideChart,d>0?0:Math.PI);
            }
            box(tx,1.509,tz,1.29,1.49,.093,post,'#b38762');
            box(tx,2.29,tz,1.47,.083,.35,iron,'#7d786c');
            solid(tx,tz,1.29,.16,2.27);
        });
    }
    // A reclaimed ship's bell. A curved cast-iron davit is bolted to the
    // decking, with a pivot at the crown and a freely hanging clapper.
    function shipBell(k,x,z){
        const {scene,add,light,cylinder,solid}=k,P=Math.PI;
        const postX=x-.743,pivot=2.257;
        light(x+.24,2.92,z+.45,3.24,'#ffd69a',.71);
        const stand=(y,r,b,h,c,m=iron)=>cylinder(postX,y,z,r,b,h,c,'y',m,12);
        stand(.045,.307,.323,.09,'#344746');
        stand(.117,.162,.231,.064,'#4b645e');
        stand(.326,.128,.158,.37,'#527675');
        stand(.54,.147,.15,.079,'#b2905a');
        stand(1.287,.084,.114,1.44,'#48716e');
        for(const y of [.59,1.81,1.94])stand(y,.124,.124,.044,'#8d7957');
        for(let i=0;i<6;i++){
            const a=(i+.5)*P/3;
            cylinder(postX+.265*Math.sin(a),.105,z+.265*Math.cos(a),.034,.034,.042,'#a47f50','y',iron,6);
        }
        const arm=new T.CatmullRomCurve3([
            [-.743,1.95],[-.733,2.19],[-.637,2.397],[-.466,2.527],
            [-.245,2.552],[-.073,2.478],[0,2.34]
        ].map(([u,y])=>new T.Vector3(u,y,0)));
        add(new T.TubeGeometry(arm,22,.084,10,false),x,0,z,0,iron,'#547872');
        cylinder(x,2.344,z,.103,.105,.073,'#b4915a','y',iron,12);
        for(const side of [-1,1]){
            k.box(x,2.286,z+side*.074,.106,.142,.039,iron,'#467272');
            cylinder(x,pivot,z+side*.111,.052,.052,.047,'#b7884a','z',iron,8);
        }
        cylinder(x,pivot,z,.027,.027,.24,'#644f38','z',iron,10);
        k.surfaceShadow(postX,z,1.37,1.15,.54);
        solid(postX,z,.413,.427,2.52);
        solid(x,z,.73,.64,2.56,.81);
        const bell=new T.Group(),clapper=new T.Group();
        bell.name='月湾六号 · 退役船钟';bell.position.set(x,pivot,z);
        scene.add(bell);bell.add(clapper);clapper.position.y=-.21;
        const piece=(parent,geo,y,c,extra={})=>{
            const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,...extra}));
            mesh.position.y=y;parent.add(mesh);return mesh;
        };
        piece(bell,new T.TorusGeometry(.066,.027,7,14),-.041,'#9c7546');
        piece(bell,new T.CylinderGeometry(.065,.091,.059,12),-.112,'#b08f53');
        // Turned bronze, with an actual inner mouth, moulding rings and salt stains.
        const profile=[
            [.023,-.133,1],[.122,-.133,.74],[.173,-.159,1],[.208,-.21,.86],
            [.211,-.244,.74],[.224,-.249,1.29],[.224,-.268,.61],[.213,-.275,.84],
            [.217,-.3,.97],[.231,-.412,.93],[.252,-.495,1.01],[.286,-.561,1.04],
            [.312,-.586,.69],[.32,-.592,1.41],[.32,-.605,.74],[.341,-.622,.96],
            [.376,-.636,1.24],[.383,-.665,.78],[.37,-.682,.49],[.333,-.675,.23],
            [.276,-.602,.17],[.21,-.477,.105],[.172,-.27,.082],[.02,-.234,.054]
        ];
        const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32);
        const cols=[],bronze=new T.Color('#b78142'),gold=new T.Color('#ffdf95');
        for(let i=0;i<geo.attributes.position.count;i++){
            const a=Math.floor(i/profile.length)*P/16,j=i%profile.length;
            const v=.52+.27*Math.cos(a+.4)+.14*Math.sin(a*3+.46);
            const gloss=.67*Math.max(0,Math.cos(a+.64))**26+.45*Math.max(0,Math.cos(a-1.18))**42;
            const c=bronze.clone().multiplyScalar(v).add(gold.clone().multiplyScalar(gloss)).multiplyScalar(profile[j][2]);
            cols.push(c.r,c.g,c.b);
        }
        geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
        const spots=A.textured(128,96,g=>{
            const r=Horizon.random(352);
            R(g,0,0,128,96,'#fff8eb');
            for(let i=0;i<540;i++)R(g,128*r(),96*r(),1+r()*2,1,'#5e48312b');
            for(let j=0;j<24;j++){
                const x=124*r(),y=r()<.5?16:69;
                for(let i=0;i<13;i++)R(g,x+5*r(),y+13*r(),1+r(),1+3*r(),'#478e863e');
            }
        });
        piece(bell,geo,0,'#ffffff',{vertexColors:true,map:spots,side:T.DoubleSide});
        const emblem=A.textured(64,64,g=>{
            const ink='#493223';
            g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.arc(32,11,7,0,P*2);g.stroke();
            R(g,29,17,6,38,ink);R(g,14,22,36,5,ink);
            g.beginPath();g.moveTo(9,38);g.bezierCurveTo(10,60,54,60,55,38);g.stroke();
            for(const a of [9,55])L(g,[[a,31],[a-8,44],[a+8,44]],ink,true);
        });
        piece(bell,new T.CylinderGeometry(.225,.26,.19,14,1,true,-.418,.836),-.399,'#ffffff',{map:emblem,alphaTest:.4});
        piece(clapper,new T.CylinderGeometry(.018,.024,.481,8),-.246,'#563d29');
        piece(clapper,new T.SphereGeometry(.069,10,7),-.486,'#604128');
        // Braided pull with a sailor's stopper knot.
        for(let i=0;i<3;i++){
            const path=Array.from({length:37},(_,j)=>{
                const a=i*2*P/3+j*.98;
                return new T.Vector3(.012*Math.cos(a),-.53-.456*j/36,.012*Math.sin(a));
            });
            piece(clapper,new T.TubeGeometry(new T.CatmullRomCurve3(path),36,.014,4,false),0,['#ceb68b','#98795a','#e3d4aa'][i]);
        }
        for(let i=0;i<4;i++)piece(clapper,new T.TorusGeometry(i===0||i===3?.029:.041,.019,5,10).rotateX(P/2),-.98-i*.028,'#cbb785');
        return age=>{
            const hit=age<5?Math.exp(-age*.93):0;
            bell.rotation.z=hit?.165*Math.sin(age*6.9)*hit:0;
            clapper.rotation.z=hit?-.405*Math.sin(age*9.43)*hit:0;
        };
    }
    return {boards,paving,post,iron,plaster,scuff,apron,shipBell};
})();
