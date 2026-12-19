// A block seen from the seventh floor. Heights here share the bottom of the rooftop slab.
const RoofTown=(()=>{
    function build(k){
        const {box,plane,local,add}=k,A=Art,T=THREE,P=Math.PI,{rect:r}=A;
        const base=-18.66;
        // Detached from the playable layout. Single quads and boxes keep the distant town cheap.
        const block=(x,y,z,w,h,d,c,m=null)=>box(x,y,z,w,h,d,m,c,0,true);
        const fronts=Array.from({length:4},(_,s)=>A.textured(320,288,(g,w,h)=>{
            const wall=['#34384c','#474453','#3a4555','#444b57'][s];
            r(g,0,0,w,h,wall);
            for(let y=0;y<h;y+=48){
                r(g,0,y,w,3,'#181d2c70');r(g,0,y+45,w,2,'#72758366');
                for(let i=0;i<8;i++){
                    const x=40*i+6,lit=A.rand()>.61;
                    r(g,x-2,y+9,30,29,'#202533');r(g,x,y+11,26,25,lit?['#f4c182','#cd946a','#d6bb96','#93accd'][(i+y/48)%4]:'#162136');
                    r(g,x+2,y+12,6,23,lit?'#95433965':'#2a354a');
                    r(g,x+12,y+10,2,26,'#26283a');r(g,x,y+17,26,2,'#242837');
                    r(g,x-3,y+37,33,3,'#696477');r(g,x-3,y+40,33,3,'#1a1c2b77');
                    if(A.rand()>.5)for(let j=0;j<5;j++)r(g,x+1,y+21+j*3,24,1,'#26283a66');
                    if(i%3===1){
                        r(g,x+18,y+32,16,10,'#828179');
                        for(let j=0;j<4;j++)r(g,x+20,y+33+j*2,9,1,'#42444b');
                    }
                }
            }
            A.grain(g,w,h,7200,.18);
        }));
        const pools=A.textured(128,128,g=>{
            const glow=g.createRadialGradient(64,64,1,64,64,62);
            glow.addColorStop(0,'#ffcf79dc');glow.addColorStop(.38,'#ffb46086');
            glow.addColorStop(.78,'#ffab4c18');glow.addColorStop(1,'#ffae5100');
            r(g,0,0,128,128,glow);
        });
        const shade=A.textured(64,64,g=>{
            const pen=g.createRadialGradient(32,32,1,32,32,32);
            pen.addColorStop(0,'#0f1323f7');pen.addColorStop(.5,'#0e1428a1');pen.addColorStop(1,'#0e142800');
            r(g,0,0,64,64,pen);
        });
        const cast=(x,y,z,w,d,map=shade,color='#fff')=>
            add(new T.PlaneGeometry(w,d).rotateX(-P/2),x,y,z,0,map,color,true,true,true);
        const canopy=A.textured(96,48,(g,w,h)=>{
            r(g,0,0,w,h,'#dfd9bc');
            for(let x=0;x<w;x+=12)r(g,x,0,5,h,'#a04d3b');
            for(let y=0;y<h;y+=8)r(g,0,y,w,1,'#4e46542c');
            A.grain(g,w,h,280);
        });
        const service=['早点铺','理 发','小 卖 部','副 食'].map((name,i)=>A.textured(144,32,(g,w,h)=>{
            r(g,0,0,w,h,['#92514a','#327272','#90442d','#426073'][i]);
            r(g,1,1,w-2,1,'#f2d7ac');r(g,1,h-2,w-2,1,'#f2d7ac');
            g.textAlign='center';A.text(g,name,72,24,23,'#ffd6a0',true,'SimSun, serif');
        }));
        const tile=A.textured(192,64,(g,w,h)=>{
            for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=4){
                r(g,x,y,4,6,A.rand()>.46?'#764849':'#5d4246');
                r(g,x,y+1,1,4,'#886060');r(g,x,y+5,4,1,'#422d39');
            }
        });
        function gable(x,y,z,w){
            for(const d of [-1,1]){
                const slope=new T.PlaneGeometry(w+.74,4.27).rotateX(-P/2+.385*d);
                add(slope,x,y+.739,z+1.925*d,0,tile,d===1?'#dfb9ac':'#a0a1c4',true);
                block(x,y+.026,z+3.81*d,w+.74,.168,.23,'#4e3641');
                const end=new T.Shape();
                end.moveTo(-3.64,0);end.lineTo(3.64,0);end.lineTo(0,1.46);
                add(new T.ShapeGeometry(end),x+w*.5*d,y,z,d*P/2,null,'#454151',true);
            }
            block(x,y+1.55,z,w+.9,.22,.34,'#754848');
            for(const d of [-1,1]){
                block(x+d*w*.36,y+1.05,z-.91,.49,2.1,.64,'#503e44');
                block(x+d*w*.36,y+2.1,z-.91,.63,.18,.82,'#898180');
            }
        }
        function shop(x,z,w,i){
            block(x,base+1.374,z+.121,w,2.746,.224,'#222537');
            block(x,base+1.081,z+.26,w-.53,1.956,.062,i===1?'#bd8b64':'#475061');
            if(i!==1)for(let n=0;n<9;n++)block(x,base+.32+n*.19,z+.315,w-.58,.056,.044,'#32364a');
            else for(let n=-1;n<=1;n++)block(x+n*.95,base+1.12,z+.32,.099,1.836,.047,'#3a3639');
            plane(x,base+2.425,z+.284,w-.1,.642,service[i]);
            add(new T.BoxGeometry(w+.2,.105,1.27).rotateX(.24),x,base+1.977,z+.88,0,canopy,i%2?'#9ea9c6':'#ffdebf',true);
            block(x,base+1.796,z+1.48,w+.21,.17,.073,'#6e3940');
            block(x,base+1.788,z+1.34,1.95,.1,.09,'#ffd597');
            cast(x,base+.103,z+1.29,4.43,4.65,pools,i%2?'#ffc281':'#e19f67');
        }
        const lamp=(x,z)=>{
            block(x,base+2.34,z,.095,4.68,.095,'#525660');
            block(x,base+4.67,z-.41,.14,.1,.91,'#858487');
            block(x,base+4.67,z-.94,.34,.18,.68,'#fff2c5');
            add(new T.PlaneGeometry(9.3,8.4).rotateX(-P/2),x,base+.11,z-.96,0,pools,'#ffc280',true,true,true);
        };
        const asphalt=A.textured(348,54,(g,w,h)=>{
            r(g,0,0,w,h,'#222937');
            for(let i=0;i<2600;i++)r(g,A.rand()*w,A.rand()*h,A.rand()*3,1,i%3?'#0c142331':'#6b688c29');
        },true);
        asphalt.userData.scale=22;
        const leaves=A.textured(64,64,(g,w,h)=>{
            r(g,0,0,w,h,'#26433e');
            for(let j=0;j<310;j++)r(g,64*A.rand(),64*A.rand(),4,3,['#1c3234','#355042','#4a654b','#294639'][j%4]);
        });
        const terrace=A.textured(192,90,(g,w,h)=>{
            r(g,0,0,w,h,'#434959');
            for(let i=0;i<13;i++)r(g,0,i*7,w,1,'#22273364');
            for(let i=0;i<9;i++)r(g,i*24,0,1,h,'#2c354c');
            A.grain(g,w,h,1640,.22);
        });
        // Intersecting alleys meet four short commercial blocks. Their side elevations
        // cover the empty corners that are especially noticeable on diagonal views.
        for(const sx of [-1,1])for(const sz of [-1,1]){
            const x=8+sx*31,z=-.5+sz*29,h=9.72+(sx===sz?2.54:0)+sz;
            // Short mews and lower annexes fill the view between two perpendicular streets.
            const rowH=h+3.85,rx=x+sx*2.3,rz=z+sz*10.9;
            block(rx,base+rowH/2,rz,15.58,rowH,6.46,'#343747');
            plane(rx,base+rowH/2,rz-sz*3.255,15.58,rowH,fronts[1-sz],sz===1?P:0);
            plane(rx-sx*7.812,base+rowH/2,rz,6.46,rowH,fronts[2+sx],-sx*P/2);
            block(rx,base+rowH+.088,rz,15.9,.2,6.93,'#727385',terrace);
            block(x+sx*10.5,base+h*.367,z,7,h*.734,11.24,'#343441');
            plane(x+sx*10.5,base+h*.367,z-sz*5.64,7,h*.734,fronts[1+sz],sz===1?P:0);
            plane(x+sx*6.97,base+h*.367,z,11.24,h*.734,fronts[2+sx],-sx*P/2);
            block(x+sx*10.5,base+h*.734,z,7.3,.23,11.45,'#696b78',terrace);
            cast(x+sx*6.2,base+.006,z+sz*6.1,5.3,5.3,pools,'#c3836c');
            block(x,base+.01,z,14.51,.11,14.56,'#373c4c');
            block(x,base+h/2,z,11.03,h,10.22,'#4c5161');
            plane(x,base+h/2,z-sz*5.132,11.03,h,fronts[1+sx],sz===1?P:0);
            plane(x-sx*5.53,base+h/2,z,10.22,h,fronts[2+sz],-sx*P/2);
            block(x,base+h+.103,z,11.38,.214,10.52,'#9293a4',terrace);
            if(sz===sx)gable(x,base+h+.2,z,11.16);
            else {
                block(x+.66,base+h+.558,z+2.33,4.94,.811,2.535,'#4d5465');
                block(x+.66,base+h+.987,z+2.33,5.132,.11,2.628,'#65687b');
                block(x-1.36,base+h+1.73,z-1.59,.08,3.26,.08,'#4b5163');
                for(const d of [-1,0,1])block(x-1.36,base+h+3.346,z-1.59+.52*d,2.07-d*.52,.071,.08,'#4c5062');
                block(x-1.36,base+h+3.332,z-1.59,.08,.074,1.4,'#4c5062');
            }
            for(let i=-2;i<=2;i++){
                const mat=i%2?'#45585f':'#ae8567';
                block(x+i*2.168,base+2.62,z-sz*5.69,2.08,.25,1.18,mat,i%2?null:canopy);
                block(x-sx*6.12,base+2.62,z+i*1.973,1.18,.25,1.88,mat);
                if(i===1||i===-2)cast(x-sx*6.48,base+.1,z+i*1.973,3.4,4.4,pools,'#d3996b');
                block(x+i*2.168,base+1.17,z-sz*5.22,1.82,2.29,.2,i%3===0?'#bd945a':'#273746');
                block(x-sx*5.58,base+1.17,z+i*1.973,.2,2.29,1.73,i===1?'#b67c48':'#26354a');
            }
        }
        // A continuous foundation in the distance and four junctions, with lit verandas
        // and staggered roofs occupying the space between the parapet and high rises.
        block(8,base-.23,-.5,166,.4,166,'#1d2737');
        block(8,base-.07,-.5,33,.23,29,'#50505c',Surfaces.paving);
        for(let i=0;i<4;i++)local(8,-.5,i*P/2,()=>{
            const z=i%2?-20:-18,turn=i%2?18:20;
            block(0,base+.005+i*.002,z,140,.05,6.85,'#d0d4e1',asphalt);
            for(let j=-14;j<=14;j++)if(Math.abs(Math.abs(j*4)-turn)>4)
                block(j*4,base+.044,z,2.1,.012,.082,'#a79168');
            for(const d of [-1,1]){
                block(0,base+.048,z+d*3.28,2*turn-7.1,.023,.08,'#9a977e');
                for(const side of [-1,1])block(side*(turn+18),base+.048,z+d*3.28,28.88,.02,.064,'#746648');
                for(let n=-4;n<=4;n++)block(d*(turn-4.66),base+.052,z+n*.66,1.91,.013,.32,'#969893');
                block(d*(turn+11),base-.013,z+10,14,.182,13,'#3d4454');
            }
            block(0,base,z-10,2*turn-7,.16,13,'#494752');
            block(0,base+.053,z-3.52,2*turn-7,.15,.16,'#878389');
            for(let c=-turn+3.55;c<turn-3.52;c+=1.37)block(c,base+.082,z-4.85,.021,.006,2.8,'#2c3040');
            // Windows inset directly below the viewer. No disconnected bands of masonry.
            const face=i%2?-13.035:-9.535;
            plane(0,-9.64,face,i%2?18.83:25.89,17.6,fronts[i],P);
            for(const x of [-11,1,12,-28,28])lamp(x,z+(x===1?-3.78:3.8));
            for(let j=0;j<2;j++){
                const x=(turn-3.95)*(j-.5),w=turn-4.57,front=z-6.36;
                const h=[14.15,17.42,10.1,15.72,18.36,12.7,13.1,10.72][2*i+j];
                const top=base+h,id=2*i+j;
                const storefront=j===i%2?x+(j?1:-1)*w*.29:null;
                block(x,base+h/2,front-3.59,w,h,7.18,'#353b4a');
                plane(x,base+h/2,front+.021,w,h,fronts[(i+2*j)%4]);
                if(storefront!==null)shop(storefront,front,3.91,i);
                const entry=x+(id%3===0?-1:1)*.38;
                block(entry,base+1.25,front+.083,1.48,2.5,.126,'#131c29');
                block(entry,base+2.53,front+.218,1.78,.16,.642,'#73717c');
                block(entry,base+2.425,front+.36,.56,.102,.08,'#ffe2a1');
                block(entry,base+.166,front+.39,1.75,.197,.74,'#646370');
                cast(entry,base+.104,front+.66,3.05,3.73,pools,'#d89977');
                block(x,top+.04,front-3.59,w+.23,.13,7.42,'#a6abc2',terrace);
                for(const d of [-1,1]){
                    block(x,top+.26,front-3.59+d*3.53,w,.46,.14,'#656571');
                    block(x+d*w/2,top+.26,front-3.59,.16,.46,7.16,'#464b59');
                    const xx=x+w*(id%3?.25:.31)*d;
                    for(let f=1;f<6;f++){
                        if((id+f)%4===0||f<2&&h<17)continue;
                        const yy=base+f*h/6;
                        block(xx,yy,front+.43,3.44,.183,1,'#70737e');
                        block(xx,yy+.81,front+.9,3.4,.062,.071,'#91919a');
                        for(const edge of [-1,1]){
                            block(xx+edge*1.667,yy+.814,front+.45,.06,.062,.929,'#878895');
                            block(xx+edge*1.667,yy+.409,front+.9,.062,.794,.061,'#42445a');
                        }
                        if(id%2)block(xx,yy+.37,front+.9,3.44,.57,.074,'#565975');
                        for(let l=-3;l<=3;l++)block(xx+l*.49,yy+.448,front+.9,.04,.707,.045,'#37384b');
                        if((f+id+d*2)%3===0){
                            block(xx,yy+1.51,front+.726,3.15,.034,.041,'#8a858a');
                            for(const edge of [-1,1])block(xx+1.56*edge,yy+1.51,front+.36,.04,.052,.75,'#55586b');
                            for(let l=-1;l<=1;l++){
                                const hh=.75+.16*Math.cos(f+l);
                                block(xx+l*.82,yy+1.5-hh/2,front+.71,.53,hh,.058,
                                    ['#9a6373','#ccc2aa','#53848b','#58578a'][(l+id+f)%4]);
                            }
                        }
                    }
                }
                if(id===2||id===7||id===0)gable(x,top+.21,front-3.59,w);
                else {
                    cast(x+.79,top+.119,front-3.47,8.73,6.89);
                    block(x+1.24,top+.82,front-3.82,3.82,1.59,3.66,'#454d5b');
                    block(x+1.24,top+1.7,front-3.82,4.21,.19,4.03,'#d7d7c9',terrace);
                    block(x+1.21,top+.78,front-1.97,1.132,1.48,.092,'#292f3f');
                    block(x+1.21,top+1.21,front-1.913,.88,.39,.051,'#b1a28a');
                    block(x+3.93,top+.36,front-4.64,.412,.53,.426,'#808093');
                    block(x+3.93,top+.677,front-4.64,.589,.12,.523,'#46495d');
                    block(x-2.38,top+1.98,front-2.2,.079,3.94,.077,'#212736');
                    for(let l=-1;l<=1;l++)block(x-2.38,top+3.69,front-2.2+l*.42,2-l*.36,.066,.067,'#192331');
                    block(x-2.38,top+3.68,front-2.2,.075,.056,1.26,'#1e2232');
                }
                for(let n=-1;n<=1;n++){
                    const tx=x+n*4.75+Math.sin(id+n)*.89,tz=z-4.32-.32*A.rand();
                    if(Math.abs(tx-entry)<1.5||storefront!==null&&Math.abs(tx-storefront)<2.86)continue;
                    const size=.78+.47*A.rand();
                    cast(tx,base+.095,tz,7*size,6*size);
                    block(tx,base+.165,tz,1.23,.172,1.2,'#83818a');
                    block(tx,base+.255,tz,1.03,.027,1.04,'#282835');
                    block(tx,base+1.76*size,tz,.26,3.52*size,.28,'#302836');
                    block(tx,base+.64,tz,.27,.84,.29,'#acaca3');
                    for(let a=0;a<4;a++){
                        const mesh=new T.IcosahedronGeometry(size*(1.08+.46*A.rand()),1);
                        mesh.scale(1,.717+.27*A.rand(),.91);
                        add(mesh,tx+Math.sin(a*2)*.86,base+size*(3.21+(a===0?1.12:0)),tz+Math.cos(a*2)*.63,
                            a,leaves,['#edffea','#d2cd9c','#9ea9d6','#9897a7'][a],true);
                    }
                }
                const far=base+9+(i+j)%3*6;
                block(x,(base+far)/2,-39,w,far-base,8,'#313949');
                plane(x,(base+far)/2,-34.99,w,far-base,fronts[(i+j+1)%4]);
            }
        });
        // Parked cars are part of the static street batch. The moving cars use one
        // coloured mesh per body and follow opposite lanes through all four junctions.
        function body(col,kind){
            const van=kind==='van',lit=!!kind;
            const parts=[[0,.443,0,4.02,.586,1.694,col],[0,.207,0,3.93,.11,1.72,'#212634'],
                [van?-.27:-.132,van?1.05:.929,0,van?3.28:2.55,van?.73:.54,1.52,'#1f2a41'],
                [van?-.297:-.135,van?1.45:1.206,0,van?3.31:2.09,.117,1.55,van?'#a5aaa1':col],
                [-.23,van?1.044:.928,0,.146,van?.75:.55,1.56,col],
                [0,.69,0,4.022,.062,1.712,van?'#c3b16a':'#969795']];
            if(van)parts.push([-1.203,1.021,0,.174,.724,1.56,col],[.726,1.042,0,.14,.715,1.56,col]);
            if(kind==='cab')parts.push([-.11,1.358,0,.426,.196,.69,'#fff4b4']);
            for(const u of [-1,1]){
                for(const v of [-1,1])parts.push([1.28*u,.246,.795*v,.58,.43,.189,'#121525']);
                parts.push([2.01,.55,.56*u,.109,.195,.412,lit?'#fffcd4':'#97949a'],
                    [-2.01,.55,.61*u,.085,.178,.346,lit?'#ff683b':'#813444']);
            }
            return parts;
        }
        for(const [x,z] of [[-1.6,11.5],[3.304,11.54],[23.56,2.09],[23.55,7.62],[-7.44,-6.45]]){
            local(x,z,x>20||x<-4?P/2:0,()=>{
                cast(0,base+.095,0,6.4,3.83);
                for(const [u,v,w,b,h,d,col] of body(z>9?'#505770':x<0?'#643f42':'#a7a191'))
                    block(u,base+.041+v,w,b,h,d,col);
            });
        }
        const carPaint=new T.MeshBasicMaterial({vertexColors:true});
        function traffic(kind,col,r,speed,offset){
            const verts=[],colors=[];
            for(const [x,y,z,w,h,d,tint] of body(col,kind)){
                const part=new T.BoxGeometry(w,h,d).translate(x,y,z),c=new T.Color(tint);
                const {position:p,normal:n}=part.attributes;
                for(const i of part.index.array){
                    const v=.817+.183*n.getY(i)+.079*n.getZ(i);
                    verts.push(p.getX(i),p.getY(i),p.getZ(i));
                    colors.push(c.r*v,c.g*v,c.b*v);
                }
                part.dispose();
            }
            const geo=new T.BufferGeometry();
            geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
            geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
            const car=new T.Mesh(geo,carPaint);
            k.scene.add(car);
            for(const [map,w,h,opacity,dx] of [[shade,6,3.38,.92,0],[pools,8.7,4.29,.8,4.5]]){
                const beam=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}));
                beam.rotation.x=-P/2;beam.position.set(dx,.093,0);car.add(beam);
            }
            const road=new T.Path(),a=15.44,b=13.44;
            road.moveTo(-a,-b-r);road.lineTo(a,-b-r);road.absarc(a,-b,r,-P/2,0);
            road.lineTo(a+r,b);road.absarc(a,b,r,0,P/2);
            road.lineTo(-a,b+r);road.absarc(-a,b,r,P/2,P);
            road.lineTo(-a-r,-b);road.absarc(-a,-b,r,P,1.5*P);
            const length=road.getLength();
            return time=>{
                const t=T.MathUtils.euclideanModulo((time*speed+offset)/length,1);
                const p=road.getPoint(t),q=road.getPoint((t+.00025)%1);
                car.position.set(8+p.x,base+.036,p.y-.5);
                car.rotation.y=(speed<0?P:0)-Math.atan2(q.y-p.y,q.x-p.x);
            };
        }
        const cab=traffic('cab','#a17d46',3.03,4.03,9.2);
        const van=traffic('van','#647a7f',6.06,-3.58,96.5);
        return time=>{cab(time);van(time)};
    }
    return {build};
})();
