// 梧桐巷 7 号 · 301 室. All rooms share one continuous floor and the balcony
// looks onto the inner courtyard. The hallway door connects to the third landing.
const Apartment=(()=>{
    const A=Art,S=Surfaces,T=THREE,P=Math.PI;
    const floor={id:'3F',name:'梧桐巷 · 301',detail:'客厅 · 厨房 · 卧室 · 晾衣阳台',stairs:[1.18,4.72],
        spawn:{x:1.18,z:3.3,yaw:-.12,pitch:-.1,angle:3.25},
        rooms:[[-6.4,6.4,-4.8,4.8],[-2.42,3.1,-6.72,-4.8]]};
    const rooms={
        living:[510,[-2.04,3.97,2.57],[2.74,3.81,2.44],[-2.03,-4.29,2.53],[2.63,-4.34,2.66],
            [2.74,.24,2.66],[-2.04,.25,2.62],[.48,-4.47,2.58],[.01,4.34,2.6]],
        bedroom:[521,[-5.98,1.69,2.57],[-2.84,-4.32,2.61],[-5.99,-4.15,2.65],[-2.88,1.67,2.54],[-6.05,-1.15,2.57]],
        kitchen:[529,[3.48,-4.39,2.58],[5.97,-4.39,2.6],[5.94,1.22,2.44],[3.47,1.27,2.58],[3.47,-1.66,2.54]],
        dining:[536,[2.82,4.39,2.58],[5.94,4.32,2.65],[5.97,2.11,2.54],[2.11,2.11,2.5]],
        wash:[542,[-5.96,4.36,2.61],[-5.95,2.62,2.58],[-2.75,4.38,2.58],[-2.76,2.59,2.61]],
        balcony:[550,[-2.05,-6.33,2.45],[2.77,-6.34,2.48],[2.65,-5.15,2.61],[-1.87,-5.18,2.56],[.18,-3.28,2.56]]
    };
    function sector(x,z){
        if(z< -4.8)return 'balcony';
        if(x< -2.42)return z>2.22?'wash':'bedroom';
        if(x>3.1)return z>1.76?'dining':'kitchen';
        return 'living';
    }
    const cameraBank=(x,z)=>rooms[sector(x,z)];
    function zone(x,z){return ({living:'客厅',bedroom:'卧室',wash:'洗手间',dining:'饭厅',kitchen:'厨房',balcony:'晾衣阳台'})[sector(x,z)]}
    function footing(x,z){
        if(typeof x==='object')({x,z}=x);
        const room=sector(x,z);
        return room==='bedroom'?'wood':'tile';
    }
    const notes={
        flatTV:{title:'晚饭时间',note:'七点一到，电视里就亮起「新闻联播」四个金色大字。厨房里还响着锅铲声，桌上的筷子已经摆好了。'},
        flatMusic:{title:'B 面的晚自习',note:'磁带正面是课文，反面却录下了晚自习的铃声。翻过盒里的歌词纸，有人用铅笔写着「放学等我，一起走」。'},
        flatPhone:{title:'一通未接来电',note:'「饭在锅里，钥匙在门口的小蓝碗里。要是回来晚了，客厅给你留着灯。」留言到这里就断了，听筒里只剩一声长长的嘟声。'}
    };
    const R=A.rect,L=A.path;
    function ink(g,str,x,y,h,c,font='SimSun,serif'){
        g.save();g.textAlign='center';A.text(g,str,x,y,h,c,true,font);g.restore();
    }
    function oval(g,x,y,w,h,c){
        g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,P*2);g.fill();
    }
    function cloth(scale,base,draw,size=128){
        const tex=A.textured(size,size,(g,w,h)=>{R(g,0,0,w,h,base);draw(g,w,h);A.grain(g,w,h,w*3,.072)},true);
        tex.userData.scale=scale;return tex;
    }
    function familySampler(){
        // Counted cross stitch. The pattern is drawn one cell per stitch, then
        // enlarged to show two strands crossing and the linen in the corners.
        const chart=A.canvas(152,52,(g,w,h)=>{
            R(g,0,0,w,h,'#f2e2bb');
            for(const edge of [3,h-4]){
                R(g,3,edge,w-6,1,'#ac713d');
                for(let x=7;x<w-6;x+=6)R(g,x,edge+(edge===3?2:-2),3,1,'#c49553');
            }
            for(const edge of [3,w-4])R(g,edge,3,1,h-6,'#ac713d');
            function plum(x,y,r,petal){
                for(let i=0;i<5;i++){
                    const t=i*P*.4+.37,a=x+r*.64*Math.cos(t),b=y+r*.64*Math.sin(t);
                    oval(g,a,b,r*.54,r*.56,petal);
                    R(g,a,b,1,1,'#ffae8a');
                }
                oval(g,x,y,r*.42,r*.42,'#a53529');
                R(g,x-1,y-1,2,2,'#ffcc54');
            }
            for(let side=0;side<2;side++){
                g.save();
                if(side){g.translate(w,h);g.rotate(P)}
                L(g,[[4,44],[11,35],[12,25],[18,13],[24,7]],'#654238',false,2);
                L(g,[[12,26],[8,20],[7,12]],'#764438');
                L(g,[[9,38],[18,37],[23,32]],'#764438',false,1.5);
                L(g,[[16,15],[29,13],[37,8]],'#80503a');
                for(const [x,y,dx,dy] of [[12,34,-5,-4],[9,18,3,-8],[16,15,-4,-7],[25,13,7,2],
                    [31,12,1,-5],[17,37,4,6],[11,39,6,4]]){
                    L(g,[[x,y],[x+dx*.4+2,y+dy*.4],[x+dx,y+dy],[x+dx*.4-2,y+dy*.4]],'#427363',true);
                    L(g,[[x,y],[x+dx*.77,y+dy*.77]],'#839450');
                }
                plum(13,26,5.7,'#ba3543');plum(21,12,4.7,'#cb433d');
                plum(20,36,4.1,'#de6661');plum(8,17,3,'#e57572');
                for(const [x,y] of [[37,8],[10,40],[20,21],[25,32]])oval(g,x,y,1.5,1.8,'#bd2430');
                g.restore();
            }
            const words='家和万事兴';
            for(let i=0;i<words.length;i++){
                const x=w/2+21*(i-2);
                ink(g,words[i],x+1,34,21,'#d39444','KaiTi,STKaiti,serif');
                ink(g,words[i],x,33,21,'#992d22','KaiTi,STKaiti,serif');
                ink(g,words[i],x,33,21,'#6a1121','KaiTi,STKaiti,serif');
            }
            for(const d of [-1,1]){
                R(g,76+d*7-(d<0?19:0),41,19,1,'#cb9652');
                R(g,76+d*5,40,1,3,'#bc6431');
            }
            L(g,[[76,38],[80,41],[76,44],[72,41]],'#a82f32',true);
            R(g,75,40,2,2,'#fec65b');
        });
        const silk=A.canvas(8,8,g=>{
            for(const x of [0,4])for(const y of [0,4]){
                for(let i=0;i<4;i++){
                    R(g,x+3-i,y+i,1,1,'#35160f62');
                    R(g,x+i,y+i,1,1,'#fff2c734');
                }
                R(g,x,y+1,1,2,'#92613380');
                R(g,x+1,y+3,2,1,'#ffe9aa74');
                if(x===y)R(g,x,y,4,4,'#641b140f');
            }
            R(g,0,0,2,2,'#783c275c');R(g,2,2,2,2,'#fff0c23d');
        });
        return A.textured(chart.width*4,chart.height*4,(g,w,h)=>{
            g.drawImage(chart,0,0,w,h);
            R(g,0,0,w,h,g.createPattern(silk,'repeat'));
            R(g,0,0,w,6,'#54322d48');R(g,0,0,6,h,'#44212038');
        });
    }
    function finishes(){
        // Local seed keeps the view beyond the window and the old TV landscape
        // independent of the amount of wear on the timber and limewash.
        let seed=301;
        const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
        function bloom(g,x,y,w,h,col){
            g.save();g.translate(x,y);g.scale(w,h);
            const fade=g.createRadialGradient(0,0,0,0,0,1);
            fade.addColorStop(0,col);fade.addColorStop(1,col.slice(0,7)+'00');
            g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
        }
        function timber(cross){
            const tex=A.textured(192,192,(g,w,h)=>{
                if(cross){g.translate(w,0);g.rotate(P/2)}
                g.drawImage(S.oak.image,0,0,w,h);
                R(g,0,0,w,h,'#8264443f');
                for(let i=0;i<30;i++)bloom(g,rand()*w,rand()*h,17+rand()*45,2+rand()*16,
                    i%3?'#58342626':'#edbd8329');
                for(let i=0;i<130;i++){
                    const x=rand()*w,y=rand()*h,l=1+rand()**3*22;
                    L(g,[[x,y],[x+l,y+rand()*1.8-.9]],i%4?'#4e32282d':'#f9ce944a',false,.64);
                }
                for(let i=0;i<8;i++){
                    const x=rand()*w,y=rand()*h;
                    L(g,[[x,y],[x+2,y-.4],[x+6,y+.8]],'#ffd8996b',false,.68);
                }
            },true);
            tex.userData.scale=1.57;
            return tex;
        }
        const oak=timber(false),wood=timber(true);
        // Only the exposed front lip and the area around the handle get light
        // rub-through. The rest of each panel retains the grain of the veneer.
        const lip=A.textured(192,10,(g,w,h)=>{
            R(g,0,0,w,h,'#d2a576');
            R(g,0,1,w,7,'#925832');R(g,0,8,w,2,'#653d2d');
            for(let j=0;j<118;j++)R(g,rand()*w,rand()*8,rand()*9+.4,.8,j%3?'#d0976747':'#431f1652');
            for(const x of [0,2,7,37,78,92,131,173,185,190]){
                R(g,x,0,rand()*5,1+rand()*1.6,'#dfb387');
                R(g,x+rand()*4,3,1+rand()*2,1,'#cf9862');
            }
        });
        const rub=A.textured(80,34,g=>{
            bloom(g,40,17,39,17,'#4227129b');
            bloom(g,39,23,21,11,'#f8ac5494');
            for(let i=0;i<8;i++)R(g,26+rand()*25,20+rand()*5,rand()*4,.8,'#ffd49353');
        });
        const wallShade=A.textured(128,128,(g,w,h)=>{
            const wash=g.createLinearGradient(0,0,0,h);
            for(const [p,c] of [[0,'#502e2170'],[.064,'#76492027'],[.21,'#c1863f0f'],[.48,'#99774000'],[.78,'#84593510'],[.96,'#633b293a'],[1,'#43241f7a']])
                wash.addColorStop(p,c);
            g.fillStyle=wash;g.fillRect(0,0,w,h);
            for(const d of [0,128]){
                bloom(g,d,62,9,113,'#47301d2e');
                bloom(g,d,0,20,42,'#78573835');
            }
        });
        const skirt=A.textured(128,32,(g,w,h)=>{
            const fade=g.createLinearGradient(0,0,0,h);
            fade.addColorStop(0,'#160e0a94');fade.addColorStop(.33,'#291d142d');fade.addColorStop(1,'#291d1400');
            g.fillStyle=fade;g.fillRect(0,0,w,h);
        });
        const tile=cloth(1.96,'#887b69',g=>{
            for(let i=0;i<128;i+=32)for(let j=0;j<128;j+=32){
                R(g,i,j,31,31,'#ddd1b8');R(g,i+1,j+1,29,29,(i+j)%64?'#d4c6ac':'#cfc4ac');
                for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
                    const x=i+(a<0?31:0),y=j+(b<0?31:0);
                    L(g,[[x,y],[x,y+b*5],[x+a*5,y]],'#627772',true);
                }
                L(g,[[i+16,j+1],[i+30,j+16],[i+16,j+30],[i+2,j+16],[i+16,j+1]],'#9268464a',false,.8);
                for(let n=0;n<5;n++)R(g,i+rand()*29,j+rand()*29,1+rand()*3,1,'#82654218');
                bloom(g,i+14,j+12,14,13,rand()>.48?'#fff2c824':'#92764520');
            }
        });
        const tileBlue=cloth(1.33,'#849394',g=>{
            for(let x=0;x<128;x+=16)for(let y=0;y<128;y+=16){
                R(g,x,y,15,15,(y+x)%64?'#b9d2d1':'#97bdbc');
                R(g,x,y,15,1,'#edffff');R(g,x,y+14,15,1,'#849ca0');
                R(g,x,y,15,15,rand()>.46?'#bf94521c':'#6c776a1c');
                if(rand()<.45)R(g,x+12,y+13,3,2,'#7268443d');
            }
            for(let i=0;i<86;i++)R(g,rand()*128,rand()*128,2,1,'#4a593c1b');
        });
        const wall=cloth(3.86,'#dfd5bc',(g,w,h)=>{
            // Slightly different overlapping roller passes on old distemper.
            for(let i=0;i<23;i++)bloom(g,rand()*w,rand()*h,18+rand()*46,18+rand()*51,i%2?'#eadfb65c':'#8b744922');
            for(let i=0;i<191;i++){
                const x=rand()*w,y=rand()*h;
                R(g,x,y,2+rand()*11,2+rand()*8,i%3?'#9f784710':'#faf0d81e');
                if(i%12===0)R(g,x,y,1,3+rand()*8,'#ab95672c');
            }
            for(let i=0;i<42;i++)R(g,rand()*w,rand()*h,1,1,'#6e562d47');
        },192);
        const floral=cloth(1.49,'#d8c9a9',g=>{
            for(let x=0;x<128;x+=32)for(let y=0;y<128;y+=32){
                L(g,[[x+16,y],[x+25,y+8],[x+25,y+21],[x+16,y+32],[x+7,y+21],[x+7,y+8],[x+16,y]],'#b09c79');
                for(let i=0;i<5;i++)oval(g,x+16+4*Math.cos(i*1.257),y+16+4*Math.sin(i*1.257),2,3,'#948f6e');
                oval(g,x+16,y+16,2,2,'#b67459');
            }
            R(g,63,0,1,128,'#73613e4f');R(g,64,0,1,128,'#fff3c096');
            bloom(g,50,86,52,31,'#ffe6ac40');bloom(g,108,19,14,47,'#98704626');
        });
        const lace=cloth(.41,'#d6caaa',g=>{
            for(let x=0;x<128;x+=32)for(let y=0;y<128;y+=32){
                for(let i=0;i<8;i++)oval(g,x+16+8*Math.cos(i*P/4),y+16+8*Math.sin(i*P/4),4,4,'#fff9e4');
                oval(g,x+16,y+16,5,5,'#eadfc5');R(g,x,y,3,3,'#998866');
            }
        });
        const rose=cloth(1.19,'#943d43',g=>{
            for(let x=0;x<128;x+=64)for(let y=0;y<128;y+=64){
                for(const [u,v] of [[13,-12],[-17,8],[15,14]])L(g,[[x+32,y+32],[x+32+u,y+32+v-7],[x+32+u*1.43,y+32+v*1.41],[x+32+u,y+32+v+3]],'#849062',true);
                for(let i=0;i<7;i++)oval(g,x+32+10*Math.sin(i*.898),y+32+10*Math.cos(i*.898),7,6,'#eeb09a');
                for(let i=0;i<5;i++)oval(g,x+32+5*Math.sin(i*1.257),y+32+5*Math.cos(i*1.257),4,5,'#c95c53');
                oval(g,x+32,y+32,3,3,'#ffc67d');
            }
        });
        const gingham=cloth(.81,'#e7d9b9',g=>{
            for(let i=0;i<128;i+=32){
                R(g,i,0,13,128,'#a3342f83');R(g,0,i,128,13,'#a3342f83');
                R(g,i+21,0,2,128,'#7f593e8c');R(g,0,i+21,128,2,'#7f593e8c');
            }
        });
        return {tile,tileBlue,wall,floral,lace,rose,gingham,oak,wood,lip,rub,wallShade,skirt};
    }
    // An off-axis frustum through the four glass edges keeps the reflection
    // aligned when viewed from the side. Never render a second room's mirror.
    function silveredGlass(scene){
        const glass=[],eye=new T.PerspectiveCamera(),view=new T.Frustum(),vp=new T.Matrix4();
        const center=new T.Vector3(),normal=new T.Vector3(),across=new T.Vector3(),offset=new T.Vector3(),target=new T.Vector3();
        function install(room,x,y,z,width,height,yaw,pitch=0){
            if(Layout.editor)return;
            const h=room==='wash'?192:224,w=Math.round(h*width/height);
            const buffer=new T.WebGLRenderTarget(w,h,{magFilter:T.NearestFilter,minFilter:T.LinearFilter});
            const geometry=new T.PlaneGeometry(width,height),uv=geometry.attributes.uv;
            for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
            const pane=new T.Mesh(geometry,new T.MeshBasicMaterial({map:buffer.texture,color:'#c3d2d6'}));
            pane.position.set(x,y,z);pane.rotation.set(pitch,yaw,0,'YXZ');scene.add(pane);
            glass.push({pane,buffer,room,width,height});
        }
        function reflect(renderer,root,camera,actor,geometry,state){
            const room=sector(camera.position.x,camera.position.z);
            // Expose the backing glass outside the room. A stale reflection
            // must not remain visible when passing the doorway.
            for(const m of glass)m.pane.visible=m.room===room;
            const mirror=glass.find(m=>m.pane.visible);
            if(!mirror)return;
            const {pane,buffer,width,height}=mirror;
            for(let p=pane;p;p=p.parent)if(!p.visible)return;
            camera.updateMatrixWorld();pane.updateWorldMatrix(true,false);
            view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
            if(!view.intersectsObject(pane))return;
            const matrix=pane.matrixWorld;
            center.setFromMatrixPosition(matrix);
            normal.setFromMatrixColumn(matrix,2).normalize();
            offset.subVectors(camera.position,center);
            const depth=normal.dot(offset);
            if(depth<.055)return;
            across.setFromMatrixColumn(matrix,0);
            const w=width*across.length()*.5,h=height*eye.up.setFromMatrixColumn(matrix,1).length()*.5;
            const u=across.normalize().dot(offset),v=eye.up.normalize().dot(offset);
            eye.position.copy(camera.position).addScaledVector(normal,-2*depth);
            eye.lookAt(target.copy(eye.position).add(normal));
            eye.near=depth+.004;eye.far=camera.far;
            eye.projectionMatrix.makePerspective(u-w,u+w,h-v,-h-v,eye.near,eye.far);
            eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
            const previous=renderer.getRenderTarget(),visible=actor.visible,body=actor.geometry;
            const angle=actor.rotation.y,opacity=actor.material.opacity;
            try{
                actor.visible=true;actor.geometry=geometry;actor.material.opacity=1;
                if(state.first&&body===geometry)actor.rotation.y=P-state.yaw;
                pane.visible=false;
                renderer.setRenderTarget(buffer);
                renderer.render(root,eye);
            }finally{
                renderer.setRenderTarget(previous);
                pane.visible=true;
                actor.geometry=body;actor.visible=visible;actor.material.opacity=opacity;actor.rotation.y=angle;
            }
        }
        return {install,reflect};
    }
    function build(k,sky){
        const {box,add,plane,cylinder,light,glow,solid,part,local,surfaceShadow:shadow,scene}=k;
        const tex=finishes(),mirrors=silveredGlass(scene);
        const {oak,wood}=tex,ivory=S.ivory,walnut='#ad8067',mahogany='#906b5a',cream='#ffefd5',gold='#c9a574',dark='#362f31';
        const moods=new Map(),objects=[],ticks=[];
        let model;
        const on=id=>!!moods.get(id);
        function interact(id,x,z,radius,labels,draw,room){
            const it={id,x,z,radius,labels,room:room||sector(x,z),...notes[id]};
            Object.defineProperty(it,'label',{get:()=>it.labels[+on(id)],enumerable:true});
            objects.push(it);part(id,labels[0],x,z,draw);
        }
        function near(s){
            let best=null,limit=Infinity;
            for(const item of objects){
                const [x,z]=model.point(item.id,item.x,item.z),d=Math.hypot(s.x-x,s.z-z);
                if(d>item.radius||d>limit||sector(s.x,s.z)!==sector(x,z))continue;
                best=item;limit=d;
            }
            return best;
        }
        const use=id=>{
            const obj=objects.find(i=>i.id===id);
            if(!obj)return null;
            const now=id==='flatChime'||!on(id);moods.set(id,now);
            if(id==='flatFridge'&&now)for(const can of cans)can.visible=true;
            if(id==='flatChime')chimeTime=0;
            if(id==='flatKettle')heatTime=0;
            if(id==='flatExit')door.open();
            return {id,on:now,...notes[id]};
        };
        function rod(a,b,r,color,texture=null,sides=7){
            const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p);
            const geo=new T.CylinderGeometry(r,r,dir.length(),sides);
            geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
            p.lerp(q,.5);add(geo,p.x,p.y,p.z,0,texture,color);
        }
        function curve(path,r,col){
            const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v))),Math.max(10,path.length*2),r,5,false);
            add(geo,0,0,0,0,null,col);
        }
        const ball=(x,y,z,rx,ry,rz,col,texture=null)=>add(new T.SphereGeometry(1,12,8).scale(rx,ry,rz),x,y,z,0,texture,col);
        const ring=(x,y,z,r,t,col,flat=false)=>add(new T.TorusGeometry(r,t,5,24).rotateX(flat?P/2:0),x,y,z,0,null,col);
        function dynamic(parent,geometry,x,y,z,color,map){
            const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,map:map||null}));
            mesh.position.set(x,y,z);parent.add(mesh);return mesh;
        }
        function label(x,y,z,w,h,text,c,bg,yaw=0){
            const size=Math.max(64,Math.ceil(w/h*44));
            plane(x,y,z,w,h,A.textured(size,44,g=>{
                R(g,0,0,size,44,bg);ink(g,text,size/2,32,Math.min(29,(size-3)/text.length),c);
            }),yaw,true);
        }
        function plant(x,y,z,h,flowers=false){
            const r=h*.205;
            cylinder(x,y+h*.157,z,r,r*.71,h*.314,flowers?'#b96638':'#487a70','y',ivory,10);
            cylinder(x,y+h*.296,z,r*1.11,r*1.11,h*.057,flowers?'#d08251':'#739689','y',ivory,10);
            cylinder(x,y+h*.325,z,r*.983,r*.983,.009,'#4c392e','y',null,12);
            for(let j=0;j<13;j++){
                const a=j*2.4,l=(.21+.15*Math.sin(j*1.27)**2)*h,dy=h*(.14+.51*j/12);
                const ax=x+.055*h*Math.sin(a),az=z+.055*h*Math.cos(a),ay=y+.33*h;
                const geo=new T.PlaneGeometry(h*.14,1,2,5);
                const pos=geo.attributes.position;
                for(let n=0;n<pos.count;n++){
                    const u=pos.getY(n)+.5,v=pos.getX(n)*Math.pow(Math.sin(P*u),.6),t=u*u;
                    pos.setXYZ(n,v,dy*u+.058*h*Math.sin(P*u)-Math.abs(v)*.35,-l*t);
                }
                geo.computeVertexNormals();add(geo,ax,ay,az,a,null,['#719448','#547d43','#9eb252'][j%3]);
                if(!flowers||j%3)continue;
                const fx=x+l*.6*Math.cos(a),fy=ay+dy*1.18,fz=z+l*.6*Math.sin(a);
                rod([x,ay,z],[fx,fy,fz],h*.008,'#769443');
                for(let i=0;i<5;i++)ball(fx+.048*h*Math.cos(i*1.257),fy+.048*h*Math.sin(i*1.257),fz,.039*h,.039*h,.027*h,j%2?'#ff9784':'#f7d58c');
                ball(fx,fy,fz+.023*h,.029*h,.029*h,.026*h,'#f6bf40');
            }
        }
        function cabinet(x,z,w,h,d,cols=2,rows=2,tint=walnut){
            box(x,h*.5,z,w,h-.086,d,oak,tint);
            box(x,h-.023,z,w+.048,.058,d+.06,oak,'#ceaa86');
            plane(x,h-.018,z+d*.5+.032,w+.049,.047,tex.lip,0,true);
            box(x,.048,z,w-.19,.096,d-.08,wood,mahogany);
            box(x,.097,z+d*.5-.017,w-.103,.036,.018,null,'#55382d');
            for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
                const a=w/cols,b=(h-.149)/rows,u=x+a*(i+.5)-w/2,v=.085+b*(j+.5);
                const pull=v+.15*b,front=z+d*.5;
                box(u,v,front,a-.026,b-.025,.044,wood,'#e0bea0');
                box(u,v,front+.023,a-.115,b-.104,.013,oak,tint);
                box(u,v+b*.5-.051,front+.024,a-.105,.013,.01,null,'#663f2c');
                // Long closet doors have their own vertical hardware.
                if(b>1.25)continue;
                plane(u,pull,front+.031,Math.min(.39,a-.082),Math.min(.135,b-.028),tex.rub,0,true,true);
                for(const side of [-1,1]){
                    box(u+side*.067,pull,front+.037,.034,.05,.011,null,'#7c5b3a');
                    box(u+side*.067,pull,front+.058,.019,.019,.041,null,'#96744d');
                }
                box(u,pull,front+.078,.155,.021,.026,null,gold);
            }
        }
        function stool(x,z,yaw){
            k.seat(x,.536,z,yaw,'chess');
            box(x,.49,z,.586,.092,.516,oak,'#e2be8e');
            for(const a of [-1,1]){
                box(x+.216*a,.242,z,.04,.061,.481,oak,walnut);
                for(const b of [-1,1])box(x+.216*a,.228,z+b*.199,.053,.455,.053,wood,walnut);
            }
            solid(x,z,.59,.52,.536);shadow(x,z,1.15,1.01,.52);
        }
        function enamel(x,y,z,c='#b74035'){
            cylinder(x,y+.111,z,.104,.097,.219,'#f3ecd5','y',ivory,12);
            cylinder(x,y+.219,z,.109,.109,.015,c,'y',null,12);
            cylinder(x,y+.227,z,.094,.094,.006,'#7b5137','y',null,12);
            ring(x+.107,y+.121,z,.071,.014,'#ded3b5');ball(x,y+.126,z+.099,.033,.037,.004,c);
        }
        function lamp(x,z,power,blue=false){
            const c=blue?'#e2f3ff':'#ffe5ac';
            cylinder(x,2.881,z,.234,.234,.08,'#645343');
            cylinder(x,2.824,z,.298,.37,.064,'#b39b79','y',ivory,16);
            add(new T.SphereGeometry(1,18,7,0,2*P,P/2,P/2).scale(.343,.143,.343),x,2.803,z,0,null,c,true);
            glow(x,2.68,z,1.8,.96,c,.31);light(x,2.51,z,3.53,c,power);
        }
        function curtain(x,z,w,h,color){
            const geo=new T.PlaneGeometry(w,h,24,3),pos=geo.attributes.position;
            for(let i=0;i<pos.count;i++){
                const y=pos.getY(i),x=pos.getX(i);
                pos.setXYZ(i,x*(.949+y*.082),y+.026*Math.cos(x*38),.047*Math.cos(x*41)+.026*Math.sin(y*4));
            }
            geo.computeVertexNormals();add(geo,x,2.742-h/2,z,0,S.linen,color);
        }
        function wallWindow(x,z,w,h=1.64,sill=.94){
            const h0=sill+h/2;
            for(const d of [-1,1]){
                box(x+d*w*.5,h0,z,.064,h,.095,S.satin,'#cccbc3');
                box(x,h0+d*h*.5,z,w+.09,.069,.138,S.satin,'#c6cac4');
            }
            box(x,sill-.063,z+.065,w+.216,.069,.253,S.plaster,'#cfc8ab');
            box(x,h0+.32,z,w,.04,.076,S.satin,'#bcbcb5');
            for(let i=-1;i<=1;i++)box(x+i*w/4,h0,z,.038,h,.074,S.satin,'#c2caca');
            for(let i=-4;i<5;i++)box(x+i*w/9,h0,z-.104,.016,h,.024,S.patina,'#606b71');
            for(const y of [sill+.268,sill+.645])box(x,y,z-.104,w,.021,.024,S.patina,'#697981');
        }
        // Warm tungsten bulbs along the hall, blue daylight spilling through the grilles.
        lamp(.02,-1.72,1.13);lamp(.014,2.27,.77);lamp(4.49,-1.83,.84,true);
        lamp(-4.56,-1.29,.78);lamp(-4.51,3.47,.58,true);lamp(4.68,3.25,.68);
        for(const x of [-4.66,.17,4.81])light(x,1.68,-4.54,2.96,'#749edb',1.06);
        light(2.39,1.417,-2.22,1.92,'#87bbff',.71);
        light(-3.29,1.31,-3.32,1.86,'#ffac60',1.54);
        light(-1.6,1.57,1.96,1.82,'#ffad65',1.04);
        light(4.72,1.82,-3.88,1.55,'#c5f2e8',.65);
        light(1.5,1.84,-5.46,2.54,'#98bbeb',.79);
        function flooring(x0,x1,z0,z1,map,color){
            box((x0+x1)*.5,-.074,(z0+z1)*.5,x1-x0,.148,z1-z0,map,color);
        }
        flooring(-6.4,-2.42,-4.8,2.22,S.planks,'#dbb090');
        flooring(-6.4,-2.42,2.22,4.8,tex.tileBlue,'#c2c9cd');
        flooring(-2.42,3.1,-4.8,4.8,tex.tile,'#fff3e3');
        flooring(3.1,6.4,-4.8,1.76,tex.tileBlue,'#c8d6cf');
        flooring(3.1,6.4,1.76,4.8,tex.tile,'#fff3e3');
        flooring(-2.42,3.1,-6.72,-4.8,tex.tileBlue,'#9dafc5');
        if(!Layout.editor){
            box(0,3.012,0,13.056,.174,9.72,tex.wall,'#fff5e8');
            box(.34,3.012,-5.76,5.662,.174,1.92,tex.wall,'#c5d1dd');
        }
        solid(0,0,12.94,9.76,3.12,2.918);
        // The plastered part of a wall faces both sides, each room has its own trim.
        function partition(x,z,len,ry,face=tex.wall,back=face){
            const swap=ry===P/2;
            solid(x,z,swap?.17:len,swap?len:.17,2.96);
            local(x,z,ry,()=>{
                box(0,1.46,0,len,2.92,.142,tex.wall);
                for(const d of [-1,1]){
                    const map=d===1?face:back;
                    box(0,1.46,d*.076,len,2.92,.012,map);
                    const side=d>0?0:P;
                    // Shallow occlusion under the picture rail and next to the skirting.
                    const base=map===tex.wall?.98:.148;
                    plane(0,(2.784+base)/2,d*.084,len,2.784-base,tex.wallShade,side,true,true);
                    add(new T.PlaneGeometry(len,.34).rotateX(-P/2),0,.005,d*.258,side,tex.skirt,'#ffffff',true,true,true);
                    box(0,.079,d*.092,len,.158,.031,map===tex.tileBlue?S.satin:oak,map===tex.tileBlue?'#57878b':'#935e45');
                    box(0,2.844,d*.101,len,.099,.05,S.plaster,'#ebe0c4');
                    box(0,2.779,d*.096,len,.025,.04,oak,'#be917a');
                    if(map!==tex.wall)continue;
                    box(0,.542,d*.09,len,.782,.021,wood,'#b38e78');
                    box(0,.958,d*.102,len,.064,.047,oak,'#be936f');
                    plane(0,.956,d*.127,len,.039,tex.lip,side,true);
                    for(let i=-len/2+.3;i<len/2;i+=.3)box(i,.542,d*.101,.013,.783,.011,wood,'#73483c');
                }
            });
        }
        function frame(x,z,len,ry){
            local(x,z,ry,()=>{
                box(0,2.644,0,len+.053,.563,.169,tex.wall);
                for(const side of [-1,1]){
                    box(side*(len*.5-.01),1.193,0,.124,2.386,.22,wood,'#b78767');
                    box(side*(len*.5-.061),1.157,0,.02,2.319,.241,oak,'#e4b786');
                    // Polish on the lower inner edge where shoes catch on the way through.
                    for(const a of [-1,1])for(const [y,w] of [[.129,.011],[.186,.019],[.634,.008]]){
                        box(side*(len*.5-.06),y+.016*side*a,.121*a,w,.026+.02*Math.sin(y*24),.003,null,'#c69d76');
                    }
                }
                box(0,2.354,0,len+.165,.111,.242,oak,'#bf8e71');
                box(0,.012,0,len,.022,.207,oak,'#c69770');
            });
            solid(x,z,ry?.15:len,ry?len:.15,3,2.31);
        }
        partition(-6.4,-1.29,7.02,P/2,tex.floral);
        partition(-6.4,3.51,2.58,P/2,tex.tileBlue);
        partition(6.4,-1.52,6.56,P/2,tex.wall,tex.tileBlue);
        partition(6.4,3.28,3.04,P/2);
        partition(-4.41,4.8,3.98,0,tex.wall,tex.tileBlue);
        partition(1.99,4.8,8.82,0);
        partition(-4.41,2.22,3.98,0,tex.tileBlue,tex.floral);
        partition(-2.42,-2.49,4.62,P/2,tex.wall,tex.floral);
        partition(-2.42,2.045,1.19,P/2,tex.wall,tex.floral);
        partition(-2.42,4.478,.644,P/2,tex.wall,tex.tileBlue);
        frame(-2.42,.635,1.63,P/2);frame(-2.42,3.398,1.516,P/2);
        partition(3.1,-2.49,4.62,P/2,tex.tileBlue,tex.wall);
        partition(3.1,1.59,.34,P/2,tex.tileBlue,tex.wall);
        frame(3.1,.62,1.6,P/2);
        partition(4.75,1.76,3.3,0,tex.wall,tex.tileBlue);
        const fingerMarks=A.textured(64,80,(g,w,h)=>{
            const wear=g.createRadialGradient(32,42,8,32,42,31);
            wear.addColorStop(0,'#89603775');wear.addColorStop(.52,'#98704040');wear.addColorStop(1,'#91745400');
            R(g,0,0,w,h,wear);
            for(let i=0;i<36;i++){
                const u=33+Math.sin(i*1.5)*19,v=42+Math.cos(i*1.134)*21;
                R(g,u,v,1+i%3,1+i%6,'#94795b20');
            }
        });
        for(const [x,z,angle] of [[2.104,4.713,P],[-2.511,-.48,-P/2],[3.009,-.494,-P/2],[-2.33,4.463,P/2]]){
            local(x,z,angle,()=>{
                plane(0,1.36,.007,.42,.51,fingerMarks,0,true,true);
                box(0,1.361,.019,.164,.171,.028,ivory,'#978870');
                box(0,1.365,.034,.154,.15,.017,ivory,'#eee3c3');
                box(0,1.365,.047,.061,.095,.012,null,'#877c6e');
                add(new T.BoxGeometry(.053,.086,.015).rotateX(-.126),0,1.365,.054,0,ivory,'#ead9b6');
                for(const u of [-.056,.056])cylinder(u,1.365,.045,.006,.006,.005,'#827560','z',null,7);
            });
        }
        // The two pinholes and tape ends are all that remains of the old wall chart.
        const tape=A.textured(142,104,(g,w,h)=>{
            R(g,7,11,w-14,h-19,'#ffeec838');
            for(const a of [12,130]){
                R(g,a-1,12,3,3,'#8d735289');R(g,a,12,1,1,'#3c3422');
                g.save();g.translate(a,11);g.rotate(a===12?-.34:.48);
                R(g,-4,-6,8,15,'#b08c4939');R(g,-4,-5,8,2,'#f6e7b369');g.restore();
            }
            for(let i=0;i<28;i++)R(g,i%2?7:134,(i*19)%82+11,1,2,'#a7834a31');
        });
        plane(3.692,1.851,1.847,1.08,.794,tape,0,true,true);
        for(const [x,w,mat] of [[-4.41,3.98,tex.floral],[4.75,3.3,tex.tileBlue]]){
            const aperture=w-1.16;
            box(x,.455,-4.8,w,.91,.171,mat);
            box(x,2.768,-4.8,w,.333,.174,tex.wall);
            for(const s of [-1,1])box(x+s*(aperture*.5+.29),1.754,-4.8,.58,1.699,.176,mat);
            wallWindow(x,-4.8,aperture,1.69,.91);
            if(x<0){
                rod([x-w/2+.153,2.72,-4.56],[x+w/2-.153,2.72,-4.56],.026,gold);
                for(const d of [-1,1])curtain(x+1.36*d,-4.536,.712,2.195,'#b4c8b7');
            }
        }
        for(const d of [-1,1]){
            const x=d<0?-2.42:3.1;
            partition(x,-5.76,1.92,P/2,tex.tileBlue);
            const center=.34+d*1.89;
            box(center,.373,-4.8,1.74,.746,.154,tex.wall);
            box(center,.759,-4.8,1.83,.086,.254,oak,walnut);
            for(const a of [-.85,.26,.85])box(center+d*a,1.585,-4.8,.056,1.66,.078,wood,'#e0b283');
            box(center,2.125,-4.801,1.74,.038,.067,oak,'#ddb687');
            curtain(.34+d*2.335,-4.535,.685,2.72,'#a7b7bf');
            solid(center,-4.8,1.76,.22,2.42);
        }
        rod([-2.29,2.73,-4.51],[2.98,2.73,-4.51],.022,gold);
        box(.34,2.688,-4.8,5.52,.471,.177,tex.wall);
        box(.34,2.403,-4.8,5.53,.107,.2,oak,'#cc976e');
        solid(.34,-4.8,5.52,.19,2.94,2.351);
        box(.34,.012,-4.8,2.1,.026,.181,oak,'#dcb788');
        box(.34,.373,-6.72,5.519,.747,.175,tex.tileBlue);
        box(.34,.771,-6.72,5.58,.082,.228,S.plaster);
        for(let i=0;i<=19;i++)box(-2.351+i*.283,1.014,-6.729,.031,.495,.031,S.patina,'#62858b');
        box(.34,1.276,-6.72,5.473,.057,.057,S.patina,'#abc5c9');
        solid(.34,-6.72,5.5,.16,1.29);
        // A 4:3 tube playing a home recording. The train moves across the
        // foreground rice fields and a tiny tape counter advances at 10 Hz.
        function landscape(g,w,h,film=false){
            const c=g.createLinearGradient(0,0,0,h);
            c.addColorStop(0,film?'#407fa9':'#d69f74');c.addColorStop(.6,film?'#c8e8da':'#ffe2a9');c.addColorStop(1,'#7096aa');
            g.fillStyle=c;g.fillRect(0,0,w,h);
            oval(g,w*.26,h*.37,h*.14,h*.14,film?'#fffed8':'#cc5134');
            for(let k=0;k<3;k++){
                const path=[[0,h]];
                for(let i=0;i<=w;i+=2){
                    const v=.4+k*.115+.148*Math.sin(.028*i+k*2.1)+.068*Math.sin(.067*i)+.031*Math.sin(i*.143+k);
                    path.push([i,h*v]);
                }
                L(g,[...path,[w,h]],['#728d91','#456d73','#29555d'][k],true);
            }
            if(film){
                R(g,0,76,w,45,'#9cab49');
                for(let i=-50;i<200;i+=26)L(g,[[i,75],[i-44,121]],'#f2c358',false,6);
                for(let x=0;x<w;x+=17)R(g,x,69,8,9,'#305a43');
                L(g,[[0,65],[w,65]],'#636158');
            }else{
                R(g,0,h*.709,w,h*.29,'#8ca698');
                for(let i=0;i<209;i++)R(g,A.rand()*w,h*(.71+.28*A.rand()),2+13*A.rand(),1,'#ffe9b17b');
                for(const x of [13,36,49,276,283,303]){
                    L(g,[[x-7,h*.85],[x+3,h*.42]],'#42241b',false,3);
                    for(let i=0;i<23;i++)oval(g,x+A.rand()*17-6,h*(.38+.36*A.rand()),7,4,i%2?'#21443e':'#355645');
                }
                L(g,[[126,101],[157,101],[151,105],[131,105]],'#6e4632',true);
                L(g,[[140,101],[140,76],[129,96],[139,96]],'#f3e6c7',true);
                for(let i=0;i<4;i++)ink(g,'江山如画'[i],w-41,18+i*15,14,'#483726','KaiTi,serif');
                R(g,w-35,55,7,8,'#a53624');
            }
        }
        const print=A.textured(320,122,(g,w,h)=>{landscape(g,w,h);A.grain(g,w,h,1850,.16)});
        part('flatSofa','木扶手长沙发和针织罩布',-1.82,-2.11,()=>{
            const x=-1.82,z=-2.11;
            local(x,z,P/2,()=>{
                box(0,.252,0,3.05,.265,.959,oak,mahogany);
                // Round the upholstery and let the centre seat settle a little more.
                function pad(i,back){
                    const geo=new T.BoxGeometry(2,2,2,8,back?6:3,back?3:6),p=geo.attributes.position;
                    for(let n=0;n<p.count;n++){
                        const u=p.getX(n),v=p.getY(n),w=p.getZ(n);
                        const a=u**6,b=v**6,c=w**6;
                        const crease=.006*Math.cos(9*u+3*w+i)*a;
                        const h=back?v*(.465-.027*(a+c)):v*(.132-.024*(a+c)+crease)-(i?.012:.023)*(1-u*u)*(1-w*w);
                        const d=back?w*(.124-.023*(a+b))-.015*v:w*(.368-.024*(a+b));
                        p.setXYZ(n,u*(.451-.019*(b+c)),h,d);
                    }
                    geo.computeVertexNormals();
                    add(geo,i*.915,back?.861:.469,back?-.283:.097,0,S.upholstery,
                        back?'#849c7e':i?'#7d9076':'#88977c',false,false,true);
                }
                for(const i of [-1,0,1]){
                    k.seat(x+.104,.582,z-i*.916,P/2,'sofa');
                    pad(i,false);pad(i,true);
                    curve([-.43,-.32,0,.32,.43].map(u=>[i*.915+u,.513,.467-.024*(u/.45)**6]),.008,'#86967a');
                    const wrap=[[-.394,1.32],[-.352,1.335],[-.233,1.336],[-.179,1.319],[-.158,1.283],[-.149,1.156],[-.14,.985],[-.137,.956]];
                    const cover=new T.PlaneGeometry(1,1,28,wrap.length-1),p=cover.attributes.position;
                    for(let n=0;n<p.count;n++){
                        const j=Math.floor(n/29),[d,h]=wrap[j],u=p.getX(n),fall=Math.max(0,(j-3)/4);
                        const hem=j===wrap.length-1?.027*Math.abs(Math.cos(7*P*u)):0;
                        p.setXYZ(n,u*.72+i*.009*fall,h-hem+fall*(i*.019*u-.009),
                            d+.008*fall*Math.sin(27*u+i));
                        cover.attributes.uv.setXY(n,(u+.5)*1.76,(h-d)*2.44);
                    }
                    cover.computeVertexNormals();add(cover,i*.915,0,0,0,tex.lace,cream,false,false,true);
                }
                // A small calico cushion tucked against the arm by the balcony.
                const cushion=new T.BoxGeometry(2,2,2,8,8,1),p=cushion.attributes.position;
                for(let n=0;n<p.count;n++){
                    const u=p.getX(n),v=p.getY(n);
                    p.setXYZ(n,u*(.184+.021*v*v),v*(.186+.015*u*u),p.getZ(n)*(.012+.088*(1-u*u)*(1-v*v)));
                }
                cushion.computeVertexNormals();cushion.rotateX(-.22).rotateZ(.11);
                add(cushion,1.254,.776,.032,-1.09,tex.rose,'#f9dac1',false,false,true);
                for(const a of [-1,1]){
                    for(const b of [-1,1])box(1.438*a,.401,.387*b,.089,.803,.099,wood,mahogany);
                    box(1.435*a,.808,0,.161,.091,.972,oak,'#d69769');
                    box(1.435*a,.864,.031+.041*a,.169,.031,.504,tex.lace,cream,.017*a);
                    box(1.421*a,.844,.487,.071+.03*a,.01,.004,null,'#ca9f70');
                    box(1.406*a,.854,.449,.047,.003,.008,null,'#ba8a61',.12*a);
                }
                box(0,2.082,-.433,2.45,.993,.065,oak,walnut);
                box(0,2.082,-.395,2.351,.89,.017,S.paper,cream);
                plane(0,2.082,-.38,2.156,.786,print,0,true);
            });
            solid(x,z,1.083,3.079,1.345);shadow(x,z,2.12,4.1,.75);
        });
        part('flatTea','玻璃茶几 · 砂糖橘和遥控器',.132,-2.05,()=>{
            const x=.132,z=-2.05;
            box(x,.214,z,.738,.07,1.57,oak,walnut);
            for(let i=0;i<3;i++)box(x,.259+.022*i,z-.298,.418,.02,.443,S.paper,i===2?'#8faeb0':'#fffbe7',i*.23);
            for(const a of [-1,1])for(const b of [-1,1])box(x+a*.368,.285,z+b*.804,.072,.57,.072,wood,walnut);
            box(x,.566,z,.864,.062,1.75,oak,walnut);
            box(x,.602,z,.801,.023,1.673,S.satin,'#648580');
            cylinder(x,.649,z,.259,.201,.089,'#d6bf83','y',ivory,12);
            for(let i=0;i<6;i++){
                const r=i===5?.021:.133,u=x+r*Math.sin(i*1.257),v=z+r*Math.cos(i*1.257),h=i===5?.82:.747;
                ball(u,h,v,.081,.069,.08,i%3?'#f5a52d':'#dc6727');
                cylinder(u,h+.069,v,.009,.017,.009,'#758343','y',null,6);
            }
            add(new T.CircleGeometry(1,6).scale(.05,.019,1).rotateX(-1.24),x-.056,.897,z+.015,.36,null,'#81964b');
            add(new T.TorusGeometry(.091,.003,3,18,4.52).rotateX(P/2),x-.071,.615,z+.486,-.93,null,'#698477');
            enamel(x+.057,.614,z+.538);
            // The programme page opens towards the sofa. One broadcast is circled in red.
            const guide=A.textured(240,176,(g,w,h)=>{
                R(g,0,0,w,h,'#e1d5b7');R(g,119,0,3,h,'#ab946f66');R(g,123,0,1,h,'#fff9e1');
                ink(g,'南塘晚报',59,29,23,'#983c2d');ink(g,'本周节目',182,28,19,'#3b4744');
                R(g,7,36,226,2,'#964838');
                g.save();g.translate(9,44);g.scale(.42,.38);landscape(g,240,120,true);g.restore();
                for(const [x,y,count] of [[10,96,14],[128,45,9],[128,111,11]])
                    for(let j=0;j<count;j++)for(let k=0;k<2;k++)R(g,x+k*53,y+5*j,48-(j*13+k*3)%11,2,'#595147a6');
                ink(g,'00:16  午夜频段',179,103,13,'#433837');
                g.beginPath();g.ellipse(179,98,54,12,-.06,0,6.46);g.strokeStyle='#ad4432';g.lineWidth=2;g.stroke();
                A.grain(g,w,h,850,.12);
            });
            box(x+.069,.619,z-.542,.517,.009,.366,S.paper,'#f8edd0',-1.56);
            const page=new T.PlaneGeometry(.52,.37,8,2).rotateX(-P/2),p=page.attributes.position;
            for(let i=0;i<p.count;i++){
                const u=Math.abs(p.getX(i))/.26;
                p.setY(i,.016*Math.sin(u*P)+.012*u**6*(p.getZ(i)+.19));
            }
            page.computeVertexNormals();add(page,x+.07,.626,z-.54,-1.49,guide,'#fffdf8');
            local(x-.233,z-.522,-.16,()=>{
                box(0,.637,0,.15,.048,.376,null,'#312d38');
                for(let i=-1;i<=1;i++)for(let j=0;j<6;j++)
                    box(i*.043,.665,-.137+.049*j,.027,.008,.021,null,!j&&i===1?'#bd482a':j===3?'#72747c':'#b2b0ad');
            });
            solid(x,z,.9,1.77,.701);shadow(x,z,1.89,2.9,.67);
        });
        interact('flatTV',2.474,-2.22,1.86,['打开电视','关掉电视'],()=>{
            const x=2.474,z=-2.22;
            local(x,z,-P/2,()=>{
                cabinet(0,-.068,3.344,.598,.717,4,1);
                box(0,.619,-.067,1.924,.031,.729,tex.lace);
                box(0,.696,.006,1.408,.125,.544,S.ivory,'#444148');
                box(-.079,.7,.285,.796,.079,.017,S.vent,'#3c434d');
                box(.481,.705,.292,.127,.046,.029,null,'#badab6',0,true);
                label(-.576,.701,.293,.165,.067,'VCD','#d1cdc9','#39363c');
                box(0,1.349,-.031,1.677,1.182,.735,S.ivory,'#4b474a');
                box(0,1.357,.321,1.647,1.131,.108,S.satin,'#484955');
                box(-.055,1.363,.389,1.413,1.059,.057,null,'#1c1c2c');
                for(let i=-2;i<=2;i++)box(.718,1.263+i*.046,.385,.126,.021,.023,S.ivory,'#262730');
                for(const y of [1.498,1.727]){
                    cylinder(.722,y,.399,.078,.071,.056,'#9e927e','z',S.satin,12);
                    const mark=new T.BoxGeometry(.012,.051,.006).translate(0,.04,0).rotateZ(y>1.6?.67:-.23);
                    add(mark,.722,y,.428,0,null,cream);
                }
                box(.718,.892,.397,.046,.026,.022,null,'#fa5930',0,true);
                for(const a of [-1,1]){
                    box(a*1.272,1.131,.01,.531,1.068,.571,wood,'#97644f');
                    box(a*1.272,1.131,.303,.492,1.028,.031,S.vent,'#67564f');
                    for(const [h,r] of [[.932,.189],[1.382,.119]]){
                        cylinder(a*1.272,h,.328,r,r,.026,'#514b47','z',null,14);
                        cylinder(a*1.272,h,.349,.37*r,.41*r,.033,'#1c1f29','z',null,10);
                        ring(a*1.272,h,.347,r,.008,'#a4917a');
                    }
                }
                plant(-1.272,1.677,0,.683);
                for(let i=0;i<3;i++)box(1.272,1.705+.072*i,.047,.43,.063,.31,S.paper,['#ecd694','#97759f','#9a4530'][i],i*.1);
                local(1.247,.065,-.084,()=>{
                    box(0,1.918,0,.446,.073,.267,ivory,'#35343a');
                    label(0,1.918,.136,.347,.055,'暑 假 ，勿 抹','#364657','#e1d6ae');
                });
                for(const a of [-1,1])rod([0,1.967,.027],[a*.511,2.513,.01],.01,'#b3bab9');
                box(0,1.966,.039,.36,.09,.211,null,'#352f33');
            });
            const channel=EveningNews.channel();
            const glass=new T.PlaneGeometry(1.343,1.002,12,9),p=glass.attributes.position;
            for(let i=0;i<p.count;i++){
                const u=p.getX(i)/.672,v=p.getY(i)/.501;
                p.setXYZ(i,p.getX(i)*(1-.063*v*v),p.getY(i)*(1-.064*u*u),.044*(1-u*u)*(1-v*v));
            }
            const screen=dynamic(scene,glass,x-.422,1.363,z-.055,'#ffffff',channel.map);
            screen.rotation.y=-P/2;
            const halo=glow(x-.498,1.414,z,2.75,2.023,'#87cfff',.128);
            ticks.push(t=>{
                const onAir=on('flatTV');
                halo.material.opacity=onAir?.27:.047;
                channel.update(t,onAir);
            });
            solid(x-.008,z,.985,3.383,2.02);shadow(x,z,2,4.26,.67);
        });
        interact('flatPhone',-1.953,2.046,1.698,['听电话留言','放回听筒'],()=>{
            const x=-1.953,z=2.046;
            local(x,z,P/2,()=>{
                cabinet(0,0,1.034,.9,.579,1,3);
                box(0,.928,0,1.012,.02,.566,tex.lace);
                box(0,1.027,0,.547,.174,.436,S.ivory,'#bc3926');
                const face=new T.BoxGeometry(.534,.091,.427);face.rotateX(.21);add(face,0,1.096,0,0,ivory,'#9c2e2d');
                const digits=A.textured(120,134,g=>{
                    R(g,0,0,120,134,'#642c24');
                    for(let j=0;j<12;j++){
                        const u=j%3*40+2,v=Math.floor(j/3)*33+2;
                        R(g,u,v,36,30,'#ad9273');R(g,u,v,35,26,'#fff2cd');R(g,u,v,35,2,'#fffef1');
                        ink(g,'123456789*0#'[j],u+17,v+21,20,'#392d2d','Arial');
                    }
                });
                add(new T.PlaneGeometry(.212,.233).rotateX(-P/2+.21),0,1.128,.093,0,digits,'#ffffee');
                box(.192,1.145,.132,.051,.025,.066,null,'#cfad67');
                for(const d of [-1,1])box(d*.235,1.154,-.112,.092,.093,.133,null,'#891e18');
                label(0,1.018,.222,.224,.063,'南  塘  电  信','#7e3430','#f5d6a9');
                box(0,1.835,-.31,.561,.752,.026,S.kraft);
                const leaf=A.textured(102,134,g=>{
                    R(g,0,0,102,134,'#ebdfbb');R(g,0,0,102,28,'#9f3224');
                    ink(g,'南塘日历',51,21,18,'#fff5d6');ink(g,'宜',51,54,18,'#9f3224');
                    ink(g,'回 家',51,89,31,'#353334');R(g,6,98,90,1,'#855541');
                    ink(g,'风 和 日 丽',51,118,12,'#9f3224');
                });
                const calendar=new T.PlaneGeometry(.538,.708,5,9),p=calendar.attributes.position;
                for(let i=0;i<p.count;i++)p.setZ(i,.042*(.5-p.getY(i)/.708)**6*(.71+p.getX(i)));
                calendar.computeVertexNormals();add(calendar,0,1.836,-.294,0,leaf,'#ffffff');
                cylinder(0,2.171,-.286,.015,.015,.018,'#6c5947','z',null);
            });
            const receiver=new T.Group();
            scene.add(receiver);receiver.rotation.y=P/2;
            const profile=new T.Shape([[-.32,-.038],[-.32,.046],[-.29,.079],[-.16,.097],[.16,.097],[.29,.079],
                [.32,.046],[.32,-.038],[.203,-.038],[.178,.004],[.12,.024],[-.12,.024],[-.178,.004],[-.203,-.038]]
                .map(v=>new T.Vector2(...v)));
            const handle=new T.ExtrudeGeometry(profile,{depth:.116,bevelThickness:.01,bevelSize:.009,bevelSegments:1});
            const facets=[],normals=handle.attributes.normal;
            for(let i=0;i<normals.count;i++){
                const light=normals.getY(i)*.33+normals.getX(i)*.068;
                facets.push(1+light,.85+light*1.9,.86+light*1.51);
            }
            handle.setAttribute('color',new T.Float32BufferAttribute(facets,3));
            dynamic(receiver,handle,0,0,-.058,'#b83121').material.vertexColors=true;
            dynamic(receiver,new T.BoxGeometry(.318,.004,.069),0,.106,0,'#e45735');
            for(const d of [-1,1]){
                dynamic(receiver,new T.CylinderGeometry(.074,.086,.052,12),d*.26,-.042,0,'#9b211b');
                dynamic(receiver,new T.CylinderGeometry(.089,.085,.017,12),d*.26,-.069,0,'#761b19');
            }
            receiver.position.set(x-.106,1.227,z);
            // Stretch the upper coils with the handset. The other end remains plugged in.
            const path=new T.CatmullRomCurve3([[-.313,1.207,-.106],[-.413,1.063,.255],[-.456,.83,.357],
                [-.375,.72,.361],[-.324,.939,.353],[-.303,.997,.235],[-.234,1.016,.053]].map(q=>new T.Vector3(...q)));
            const coils=path.getPoints(96).map((q,i)=>{
                const r=.016*Math.min(1,i/8,(96-i)/8);
                q.x+=r*Math.cos(i*P/3);q.z+=r*Math.sin(i*P/3);return q;
            });
            const cable=new T.TubeGeometry(new T.CatmullRomCurve3(coils),96,.008,4);
            const lead=dynamic(scene,cable,x,0,z,'#912f24');
            lead.rotation.y=P/2;lead.frustumCulled=false;
            const wire=cable.attributes.position,rest=wire.array.slice();
            const blink=glow(x+.102,1.136,z-.201,.146,.146,'#ffd374',.74);
            let a=0;
            ticks.push((t,dt)=>{
                const target=+on('flatPhone');
                blink.material.opacity=a>.5?.81:.57*Math.sin(t*3.5)**8;
                if(a===target)return;
                a=T.MathUtils.damp(a,target,9,dt);
                if(Math.abs(target-a)<.0005)a=target;
                receiver.position.set(x-.106+.256*a,1.227+.204*a,z+.223*a);receiver.rotation.z=.306*a;
                const dx=.313*(1-Math.cos(.306*a))+.02*Math.sin(.306*a)-.223*a;
                const dy=.204*a-.313*Math.sin(.306*a)+.02*(1-Math.cos(.306*a));
                for(let i=0;i<wire.count;i++){
                    const f=1-T.MathUtils.smoothstep(Math.floor(i/5),0,48);
                    wire.setXYZ(i,rest[3*i]+dx*f,rest[3*i+1]+dy*f,rest[3*i+2]+.256*a*f);
                }
                wire.needsUpdate=true;
            });
            solid(x,z,.654,1.09,1.317);shadow(x,z,1.51,2.01,.71);
        });
        const fanX=-1.307,fanZ=-4.136;
        interact('flatFan',fanX,fanZ,1.634,['打开落地扇','关掉落地扇'],()=>{
            const x=fanX,z=fanZ;
            cylinder(x,.064,z,.297,.33,.126,'#71867b','y',ivory,16);
            cylinder(x,.13,z,.151,.163,.029,'#b0b299','y',ivory,12);
            cylinder(x,.613,z,.051,.073,1.105,'#99a699','y',S.satin);
            cylinder(x,1.25,z,.043,.043,.306,'#b3c0b2','y',S.satin);
            cylinder(x,1.131,z,.069,.065,.073,'#4f695e','y',ivory,12);
            cylinder(x,1.362,z,.072,.057,.086,'#607a70','y',ivory,12);
            box(-1.027,.337,-4.694,.145,.153,.049,ivory,'#ebdabe');
            cylinder(-1.027,.337,-4.641,.04,.043,.066,'#49403a','z',null);
            curve([[x+.299,.055,z],[x+.371,.016,z+.022],[x+.408,.014,z-.078],[-.941,.02,-4.4],[-1.024,.123,-4.562],[-1.027,.337,-4.613]],.009,'#514740');
            box(x,.907,z,.171,.287,.098,ivory,'#81a69c');
            for(let i=0;i<3;i++)box(x,.977-.061*i,z+.058,.079,.046,.027,null,i?'#cfc9a2':'#ae5633');
            // Pivot through the motor, with both guards and the entire blade sweep ahead of the post.
            const neck=new T.Group();scene.add(neck);
            neck.position.set(x,1.507,z);neck.rotation.y=.54;
            Bedroom.fanAssembly(neck,'落地扇 · 机头与网罩',put=>{
                const axial=(r1,r2,len,d,col)=>put(new T.CylinderGeometry(r1,r2,len,16).rotateX(P/2),0,0,d,col);
                axial(.133,.11,.258,-.031,'#789487');
                axial(.112,.094,.041,-.178,'#4d665f');
                axial(.026,.026,.075,.126,'#676454');
                put(new T.CylinderGeometry(.022,.019,.061,8),0,.135,-.098,'#dfd7b4');
                for(const [r,d,t,c] of [[.371,.126,.009,'#9b9e90'],[.371,.219,.011,'#e3deca'],
                    [.289,.241,.006,'#bec2af'],[.193,.265,.006,'#bec2af'],[.095,.29,.009,'#72887f']])
                    put(new T.TorusGeometry(r,t,4,32),0,0,d,c);
                for(let i=0;i<24;i++){
                    const a=i*P/12;
                    const rib=(r,d,rr,dd)=>{
                        const wire=new T.CylinderGeometry(.0045,.0045,Math.hypot(rr-r,dd-d),4);
                        wire.rotateX(Math.atan2(dd-d,rr-r)).translate(0,(r+rr)/2,(d+dd)/2).rotateZ(a);
                        put(wire,0,0,0,'#cbc8b6');
                    };
                    rib(.095,.29,.371,.219);
                    if(i%2===0)rib(.125,.09,.371,.126);
                    if(i%3===0)rib(.371,.126,.371,.219);
                }
                axial(.094,.092,.033,.284,'#f1ddaf');
                axial(.078,.078,.004,.302,'#3a786e');
                for(let i=0;i<5;i++){
                    const a=2*P*i/5;
                    put(new T.SphereGeometry(.026,7,4).scale(.52,1,.1).rotateZ(a+.4),
                        -.035*Math.sin(a),.035*Math.cos(a),.305,'#eee1b5');
                }
            });
            const rotor=Bedroom.fanAssembly(neck,'落地扇 · 四叶转子',put=>{
                for(let i=0;i<4;i++){
                    const vane=new T.PlaneGeometry(1,1,3,7),p=vane.attributes.position;
                    for(let j=0;j<p.count;j++){
                        const u=p.getX(j)*2,v=p.getY(j)+.5;
                        const w=.014+.082*Math.sin(P*v**1.48);
                        p.setXYZ(j,u*w-.056*v*v,.042+.294*v,.173+.021*u);
                    }
                    vane.computeVertexNormals();
                    put(vane.rotateZ(i*P/2),0,0,0,'#66b2a7');
                }
                put(new T.CylinderGeometry(.066,.073,.086,12).rotateX(P/2),0,0,.18,'#528b82');
            });
            let speed=0;
            ticks.push((time,dt)=>{
                speed=T.MathUtils.damp(speed,on('flatFan')?1:0,2.6,dt);
                rotor.rotation.z+=speed*dt*15;
                neck.rotation.y=.54+.30*Math.sin(time*.87)*speed;
            });
            solid(x,z,.665,.665,1.13);
            solid(x+.049,z+.094,.826,.69,1.891,1.124);
            shadow(x,z,1.37,1.17,.57);
        });
        part('flatHall','鞋柜 · 备用钥匙和塑料拖鞋',-.712,4.398,()=>{
            local(-.712,4.398,P,()=>{
                cabinet(0,0,1.803,.907,.568);
                plant(.592,.923,.013,.626,true);
                // The spare key from the answering machine message spans the blue bowl.
                const bowl=[[0,0],[.084,0],[.135,.054],[.177,.124],[.164,.124],[.122,.061],[.078,.024],[0,.024]];
                add(new T.LatheGeometry(bowl.map(v=>new T.Vector2(...v)),14),-.26,.914,.041,0,ivory,'#5d8bb1');
                ring(-.26,1.038,.041,.173,.008,cream,true);
                ring(-.366,1.055,.041,.068,.011,gold,true);
                box(-.182,1.055,.041,.232,.015,.031,null,gold);
                for(const a of [-.113,-.071])box(a,1.055,.067,.023,.015,.038,null,gold);
                for(const d of [-1,1]){
                    local(.071+d*.125,.563+d*.066,d*.162-.087,()=>{
                        ball(0,.036,0,.094,.035,.184,'#476477');
                        ball(0,.079,-.073,.096,.068,.09,'#638aa9');
                        curve([[-.091,.075,-.041],[-.062,.121,-.041],[0,.141,-.041],[.062,.121,-.041],[.091,.075,-.041]],.008,'#ccc9ae');
                    });
                }
                box(.062,1.932,-.301,1.16,.096,.065,oak,'#cfad7e');
                for(let i=-2;i<=2;i++){
                    cylinder(.226*i,1.932,-.255,.018,.02,.079,'#866136','z',S.patina);
                    ball(.226*i,1.932,-.21,.033,.033,.033,gold);
                }
                curve([[0,1.919,-.236],[-.057,1.606,-.206],[0,1.404,-.201],[.047,1.601,-.201],[0,1.919,-.236]],.012,'#b42521');
                box(0,1.411,-.196,.091,.183,.046,S.ivory,'#73849c');
                label(0,1.427,-.169,.076,.078,'07','#3e736e','#eeddb0');
                // A folded umbrella hung out to dry.
                curve([[-.523,1.902,-.231],[-.511,1.968,-.226],[-.447,1.973,-.23],[-.425,1.916,-.223],[-.425,1.712,-.197]],.017,'#764734');
                cylinder(-.425,1.474,-.197,.094,.036,.499,'#637f78','y',S.linen,9);
                cylinder(-.425,1.556,-.197,.079,.076,.039,'#364b50','y',null,9);
                cylinder(-.425,1.188,-.197,.032,.014,.085,'#7e6b53','y',null);
            });
            solid(-.712,4.398,1.86,.624,1.53);shadow(-.712,4.403,2.8,1.18,.65);
            box(1.18,.019,4.051,1.53,.037,.75,tex.gingham,'#b28d7f');
        });
        part('flatDining','格布饭桌和圆头木凳',4.63,3.24,()=>{
            const x=4.63,z=3.24;
            for(const a of [-1,1])for(const b of [-1,1])box(x+a*.623,.398,z+b*.442,.086,.795,.079,wood,walnut);
            box(x,.792,z,1.573,.111,1.092,oak,walnut);
            // Keep the tabletop flat. The extra check rows drop over the edge and bunch at the corners.
            const cover=new T.PlaneGeometry(1,1,18,14),p=cover.attributes.position;
            for(let n=0;n<p.count;n++){
                const u=n%19-9,v=Math.floor(n/19)-7,a=Math.max(0,Math.abs(u)-7)/2,b=Math.max(0,Math.abs(v)-5)/2;
                const dx=Math.min(7,Math.abs(u))*.1135+a*(.032+.022*Math.sin(v*1.49));
                const dz=Math.min(5,Math.abs(v))*.111+b*(.033+.023*Math.cos(u*1.26));
                p.setXYZ(n,Math.sign(u)*dx,-Math.hypot(a,b)*(.166+.019*Math.sin(u+2*v)),Math.sign(v)*dz);
                cover.attributes.uv.setXY(n,u*.138,-v*.138);
            }
            cover.computeVertexNormals();add(cover,x,.87,z,0,tex.gingham,'#fff8ed',false,false,true);
            for(const d of [-1,1]){
                stool(x+d*1.064,z,d<0?P/2:-P/2);
                cylinder(x+d*.483,.941,z,.143,.078,.138,'#f2f2de','y',ivory,12);
                cylinder(x+d*.483,1.016,z,.141,.141,.019,'#477b96','y',null,12);
                cylinder(x+d*.483,1.027,z,.13,.13,.009,'#e4d7bc','y',null,12);
                cylinder(x+d*.483,.934,z,.112,.108,.01,'#507f90','y',null,12);
                for(const i of [0,1])box(x+d*.471+.019*i,.883,z+d*(.219+.034*i),.39,.022,.019,oak,'#d7beac',d*.09+.019*i);
            }
            cylinder(x,.89,z,.226,.196,.04,'#d9e8dc','y',ivory,14);
            for(let i=0;i<5;i++){
                const bun=new T.SphereGeometry(1,16,7),p=bun.attributes.position;
                for(let n=0;n<p.count;n++){
                    const u=p.getX(n),v=p.getY(n),w=p.getZ(n);
                    const pleat=1+.17*Math.max(v,0)*Math.cos(8*Math.atan2(w,u));
                    p.setXYZ(n,.073*u*pleat,.062*Math.max(v,-.68)+.009*v**6,.07*w*pleat);
                }
                bun.computeVertexNormals();
                add(bun,x+.127*Math.cos(i*1.257),.952,z+.127*Math.sin(i*1.257),i,null,'#efdaaa');
            }
            enamel(x-.198,.874,z-.347,'#3869a1');
            solid(x,z,1.615,1.17,.906);shadow(x,z,2.86,2.07,.65);
            local(4.847,4.453,P,()=>{
                cabinet(0,0,2.14,.862,.446,3,2);
                cylinder(.630,1.218,0,.142,.14,.718,'#ad3030','y',ivory,13);
                cylinder(.630,1.621,0,.083,.144,.092,'#bf8a5d','y',S.satin,13);
                cylinder(.630,1.72,0,.096,.1,.143,'#d1a45a','y',S.satin,12);
                for(const y of [.924,1.516])cylinder(.63,y,0,.145,.145,.019,'#e9bf73','y',null,13);
                for(let i=0;i<5;i++)
                    add(new T.CircleGeometry(.033,7),.63+.036*Math.cos(i*1.257),1.257+.04*Math.sin(i*1.257),.143,0,null,'#ffe3ae');
                cylinder(.63,1.257,.143,.022,.022,.008,'#df8a43','z',null);
                ring(.758,1.364,0,.115,.023,cream);
                for(let i=0;i<3;i++)enamel(-.773+i*.286,.873,0,i?'#446488':'#a64e3f');
                // A narrow gilt slip inside the stepped mahogany frame.
                box(-.121,1.977,-.211,1.516,.581,.066,oak,mahogany);
                box(-.121,1.977,-.178,1.461,.535,.018,oak,'#a0714b');
                box(-.121,1.977,-.169,1.429,.502,.012,null,'#dbad63');
                plane(-.121,1.977,-.161,1.411,.484,familySampler(),0,true);
            });
            solid(4.847,4.453,2.182,.487,1.763);
        });
        part('flatApron','锅铲、蓝花围裙和调味架',3.324,-1.802,()=>{
            local(3.23,-1.802,P/2,()=>{
                const blue=cloth(.325,'#42688c',g=>{
                    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
                        const x=i*32+(j%2?7:20),y=15+j*32;
                        for(let a=0;a<5;a++)oval(g,x+4*Math.sin(a*1.257),y+4*Math.cos(a*1.257),2.1,2.1,'#dae2ca');
                        oval(g,x,y,2,2,'#efbc70');
                    }
                });
                box(0,2.014,0,2.92,.089,.054,oak,'#bfa67b');
                for(let i=0;i<6;i++)rod([-1.23+.492*i,2.009,.02],[-1.23+.492*i,2.063,.139],.016,'#878678');
                curve([[-.887,1.711,.101],[-.736,2.044,.112],[-.594,1.706,.097]],.017,'#e9d6b5');
                const apron=new T.PlaneGeometry(.708,1.094,15,12),p=apron.attributes.position;
                for(let i=0;i<p.count;i++){
                    const u=p.getX(i),v=p.getY(i),f=T.MathUtils.smoothstep(v,.028,.34);
                    p.setXYZ(i,u*(1.08-.503*f),v+.016*Math.cos(19*u),.018*Math.sin(u*28+v*.715));
                }
                apron.computeVertexNormals();add(apron,-.736,1.182,.101,0,blue,cream);
                box(-.736,1.284,.127,.686,.042,.012,S.linen,cream);
                box(-.753,.963,.134,.364,.239,.012,S.linen,'#afc2c5');
                box(-.753,1.079,.15,.367,.024,.016,S.linen,cream);
                for(let i=0;i<2;i++){
                    const a=-.246+.492*i;
                    curve([[a,2.025,.104],[a,2.064,.116],[a,1.516,.125]],.017,'#a4a79a');
                    if(i)box(a,1.469,.119,.119,.165,.024,S.satin,'#b2b1a2');
                    else ball(a,1.474,.114,.079,.096,.044,'#bebeb4');
                }
                box(.918,1.24,.104,.926,.053,.271,oak,'#c59a78');
                for(const [j,name] of ['盐','糖','味精'].entries()){
                    const x=.627+j*.29;
                    cylinder(x,1.393,.106,.114,.106,.252,'#e8e4cf','y',ivory,12);
                    cylinder(x,1.528,.106,.12,.12,.042,'#9b402e','y',ivory,12);
                    label(x,1.391,.218,.125,.093,name,'#9e2415','#fff2d4');
                }
                for(const x of [.542,1.284])rod([x,1.064,0],[x,1.224,.196],.017,'#656d6b');
            });
            solid(3.31,-1.802,.191,2.897,2.09,.586);
        });
        part('flatCounter','搪瓷水槽和老式碗柜',5.926,-1.974,()=>{
            local(5.927,-1.976,-P/2,()=>{
                cabinet(0,0,3.895,.872,.744,5,2,'#99a59d');
                box(0,.887,0,3.952,.098,.739,S.plaster,'#bac3b9');
                for(const dx of [-.789,.792]){
                    box(dx,2.392,-.109,1.545,.821,.442,wood,walnut);
                    for(const d of [-1,1]){
                        const px=dx+.376*d;
                        box(px,2.392,.139,.741,.779,.054,oak,'#ddb58d');
                        box(px,2.392,.163,.624,.66,.021,ivory,'#a8b9ab');
                        box(px-.25*d,2.184,.195,.026,.13,.054,null,gold);
                    }
                }
                // Rolled lip, sloping basin and drain. The lip sits just above the old worktop.
                const lip=[[.51,.288,.936],[.51,.288,.975],[.46,.245,.981],[.39,.19,.939]];
                const sink=new T.PlaneGeometry(1,1,8,lip.length-1),p=sink.attributes.position;
                for(let n=0;n<p.count;n++){
                    const [w,d,h]=lip[Math.floor(n/9)];
                    const [u,v]=[[-w+.04,-d],[w-.04,-d],[w,-d+.04],[w,d-.04],[w-.04,d],[-w+.04,d],[-w,d-.04],[-w,-d+.04],[-w+.04,-d]][n%9];
                    p.setXYZ(n,u,h,v);
                }
                sink.computeVertexNormals();add(sink,-.488,0,0,0,S.satin,'#dce5d9');
                box(-.488,.938,0,.881,.442e-2,.46,S.satin,'#839e9d');
                cylinder(-.49,.945,-.066,.054,.055,.009,'#414b47','y',null,10);
                cylinder(-.49,.951,-.066,.033,.034,.007,'#b3bab5','y',S.satin,9);
                curve([[-.51,.94,-.242],[-.51,1.331,-.231],[-.51,1.424,-.152],[-.51,1.386,-.035],[-.51,1.317,.002]],.023,'#abc4c5');
                cylinder(-.51,1.309,.002,.032,.031,.048,'#a8bab9','y',S.satin,10);
                for(const d of [-1,1]){
                    cylinder(-.51+.163*d,.99,-.238,.032,.039,.12,cream);
                    box(-.51+.163*d,1.044,-.238,.083,.028,.058,null,d<0?'#4783a0':'#c7593d');
                }
                for(let i=0;i<6;i++)cylinder(.492,.962+.051*i,0,.147,.088,.092,i===5?'#54849b':'#ede6cb','y',ivory,12);
                cylinder(.918,1.079,0,.117,.099,.28,'#cea879','y',ivory,13);
                for(let j=0;j<9;j++)rod([.916,1.085,0],[.883+.086*Math.cos(j*2.4),1.442+j*.01,.101*Math.sin(j*2.4)],.009,'#885537',oak);
                box(1.617,.959,.056,.456,.045,.488,oak,'#ebca98');
                for(let i=0;i<7;i++)box(1.526+i*.031,.982,.101,.003,.002,.086+.058*Math.cos(i),null,'#986c51',i*.19-.5);
                for(const [u,v,c] of [[1.49,.048,'#c64e30'],[1.66,-.039,'#a33521']]){
                    ball(u,1.058,v,.088,.079,.086,c);
                    for(let j=0;j<3;j++)box(u,1.136,v,.073,.007,.014,null,'#557243',j*1.047);
                }
                for(const a of [0,.034]){
                    rod([1.453,.994,.239+a],[1.586,.994,.207+a],.012,'#ebdfad');
                    rod([1.586,.994,.207+a],[1.796,1.009,.105+1.4*a],.013,'#639054');
                }
                box(0,1.935,-.04,2.734,.029,.057,null,'#ffedbf',0,true);
                local(-1.162,.121,-.18,()=>{
                    box(0,.957,0,.187,.042,.11,null,'#dfbf66');
                    box(0,.984,0,.185,.013,.109,S.linen,'#5e886c');
                });
                const towel=new T.PlaneGeometry(.464,.526,12,7),q=towel.attributes.position;
                for(let i=0;i<q.count;i++){
                    const u=q.getX(i),v=q.getY(i),f=.5-v/.526;
                    q.setXYZ(i,u*(1+.086*f),v+f*(.039*u+.011*Math.cos(u*26)),.023*f*Math.sin(u*36+f)+.028*Math.sin(P*f));
                }
                towel.computeVertexNormals();add(towel,-1.421,1.36,-.238,0,tex.gingham,'#f8ebe0',false,false,true);
                rod([-1.724,1.624,-.253],[-1.125,1.624,-.253],.014,'#a7b2ae');
                for(const u of [-1.714,-1.135])rod([u,1.624,-.253],[u,1.624,-.396],.012,'#9ea4a0');
            });
            solid(5.927,-1.976,.788,3.958,.99);shadow(5.766,-1.976,1.7,5.8,.53);
            solid(6.062,-1.976,.529,3.184,2.854,1.926);
            shadow(5.814,-1.974,1.84,5.32,.61);
        });
        const cans=[];
        let coolerRig;
        const shelf=new T.Vector3();
        function frameFridge(camera){
            if(!coolerRig)return;
            // Follow an edited fridge's position, scale and orientation.
            coolerRig.updateWorldMatrix(true,false);
            const distance=.86/Math.tan(camera.fov*P/360);
            camera.position.set(-.045,1.27,.22+distance).applyMatrix4(coolerRig.matrixWorld);
            camera.lookAt(shelf.set(0,1,.205).applyMatrix4(coolerRig.matrixWorld));
        }
        const hasCan=index=>on('flatFridge')&&!!cans[index]?.visible;
        function takeCan(index){
            if(!hasCan(index))return null;
            cans[index].visible=false;
            return DrinkCans.make(index);
        }
        interact('flatFridge',5.826,.823,1.77,['打开冰箱','关上冰箱'],()=>{
            const x=5.826,z=.823;
            local(x,z,-P/2,()=>{
                // The freezer stays shut above the illuminated fresh food compartment.
                box(0,.072,-.029,1.072,.109,.794,ivory,'#686e63');
                box(0,.149,-.039,1.108,.083,.796,ivory,'#c1cbb4');
                box(0,.752,-.396,1.108,1.124,.081,ivory,'#a6b6aa');
                for(const d of [-1,1]){
                    box(.518*d,.752,-.039,.072,1.124,.796,ivory,'#bac6ac');
                    box(.473*d,.752,-.006,.019,1.122,.726,null,'#b8d4cf',0,true);
                }
                box(0,1.651,-.039,1.108,.674,.796,ivory,'#bac6ac');
                box(0,1.353,.422,1.105,.045,.099,null,'#475655');
                box(0,1.666,.428,1.108,.62,.138,ivory,'#dee1c5');
                box(-.413,1.624,.529,.059,.285,.066,null,'#848e86');
                box(-.413,1.624,.567,.046,.25,.046,ivory,'#edd1a4');
                box(.239,1.823,.505,.382,.12,.018,S.satin,'#c2d1c2');
                label(.239,1.823,.516,.359,.105,'双 鹿','#31585b','#d2ccad');
                for(const [a,b,c] of [[-.135,1.574,'#409282'],[.261,1.451,'#e4b559']])
                    cylinder(a,b,.511,.054,.054,.025,c,'z',ivory,9);
                box(0,2.094,0,.956,.2,.644,S.kraft,'#ca9664');
                box(0,2.094,.325,.085,.2,.008,S.paper,'#c9b48c');
                // Moulded liner, slotted shelf guides and a ribbed lamp cover.
                plane(0,.752,-.354,.946,1.125,A.textured(160,200,(g,w,h)=>{
                    const wash=g.createRadialGradient(80,24,2,80,29,174);
                    wash.addColorStop(0,'#fffacd');wash.addColorStop(.46,'#c9e4df');wash.addColorStop(1,'#638e91');
                    R(g,0,0,w,h,wash);
                    for(let j=8;j<w;j+=12){R(g,j,6,3,185,'#35747825');R(g,j+3,6,2,185,'#fffde84c')}
                    for(let j=0;j<5;j++)R(g,48,11+j*4,64,2,'#578183');
                }));
                box(0,1.295,.065,.412,.036,.225,null,'#8ca6a0',0,true);
                box(0,1.278,.072,.361,.027,.196,null,'#fffbd1',0,true);
                for(let i=-5;i<=5;i++)box(i*.031,1.276,.172,.009,.024,.005,null,'#e5d8ae',0,true);
                for(const h of [.563,.916]){
                    box(0,h+.017,-.009,.928,.034,.639,null,'#c1d9cf',0,true);
                    box(0,h+.009,.31,.925,.052,.035,null,'#7fa9ad',0,true);
                    box(0,h+.028,.329,.924,.012,.009,null,'#e3f5e9',0,true);
                    for(const d of [-1,1])box(.44*d,h-.019,-.009,.048,.041,.644,null,'#86afb2',0,true);
                }
                // Foil-capped milk bottles and the last wedge of a watermelon.
                for(const u of [-.321,-.126]){
                    cylinder(u,.699,.13,.077,.078,.204,'#fbf8df','y',null,16);
                    cylinder(u,.828,.13,.042,.077,.055,'#fbf8df','y',null,16);
                    cylinder(u,.877,.13,.042,.042,.045,'#f6f5df','y',null,16);
                    cylinder(u,.903,.13,.049,.049,.018,'#a9bdc5','y',S.satin,16);
                    cylinder(u,.703,.13,.08,.08,.074,'#447bad','y',null,16);
                    label(u,.703,.211,.111,.06,'鲜奶','#fffce3','#325c95');
                }
                for(const [r,d,c] of [[.204,.218,'#38764c'],[.187,.221,'#e1edb7'],[.171,.225,'#e55548']])
                    add(new T.CylinderGeometry(r,r,d,22,1,false,P/2,P).rotateX(P/2),.214,.598,.112,0,null,c,true);
                for(let i=0;i<7;i++)ball(.214+.117*Math.cos(.3+i*.42),.598+.123*Math.sin(.3+i*.42),.226,.006,.011,.003,'#512e27');
                box(0,.346,-.02,.892,.31,.585,null,'#668f92',0,true);
                box(0,.349,.284,.91,.317,.038,null,'#a1c4be',0,true);
                box(0,.49,.319,.91,.049,.067,null,'#d3e7d9',0,true);
                box(0,.45,.308,.38,.028,.045,null,'#537779',0,true);
                label(0,.325,.306,.189,.061,'果 蔬','#446567','#d4e4d7');
            });
            const rig=new T.Group();rig.position.set(x,0,z);rig.rotation.y=-P/2;scene.add(rig);
            coolerRig=rig;
            for(const i of [0,1]){
                const can=DrinkCans.make(i);
                can.position.set(i?.145:-.145,.95,.215);
                can.rotation.y=i?-.115:.115;
                const shade=dynamic(can,new T.CircleGeometry(.089,22).rotateX(-P/2),0,.0006,0,'#758e87');
                shade.scale.z=.92;
                rig.add(can);cans.push(can);
            }
            // A pair of equal leaves counter-rotate so the handle stays in
            // front of the cabinet and the door folds flat against the right jamb.
            const hinge=new T.Group(),leaf=new T.Group();
            rig.add(hinge);hinge.position.set(.552,0,.361);
            hinge.add(leaf);leaf.position.x=-.552;
            for(const side of [hinge,leaf]){
                dynamic(side,new T.BoxGeometry(.552,1.226,.022),-.276,.716,.011,'#65706a');
                const panel=new T.BoxGeometry(.546,1.24,.114,1,2,1),colors=[];
                const {position:p,normal:n}=panel.attributes;
                for(let i=0;i<p.count;i++){
                    const u=(side===hinge?.276:-.276)+p.getX(i);
                    colors.push(...k.illumination(x-.44-p.getZ(i),.716+p.getY(i),z+u,
                        new T.Vector3(-n.getZ(i),n.getY(i),n.getX(i))));
                }
                panel.setAttribute('color',new T.Float32BufferAttribute(colors,3));
                dynamic(side,panel,-.276,.716,.079,'#dee1c5',ivory).material.vertexColors=true;
            }
            for(const h of [.598,1.078])
                dynamic(leaf,new T.BoxGeometry(.071,.077,.072),-.413,h,.168,'#697773');
            dynamic(leaf,new T.BoxGeometry(.055,.554,.044),-.413,.838,.202,'#c0a983',ivory);
            dynamic(leaf,new T.BoxGeometry(.012,.505,.007),-.423,.839,.225,'#ddc6a4');
            const list=A.textured(128,154,(g,w,h)=>{
                R(g,0,0,w,h,'#f6e6be');R(g,9,6,1,140,'#bc6860');
                for(let i=0;i<5;i++)R(g,4,43+i*23,118,1,'#7f97a3');
                ink(g,'星期六买菜',66,40,19,'#a24732','KaiTi,serif');
                ['鸡蛋  一斤','番茄  两斤','小葱  一把','西瓜  半个'].forEach((s,i)=>ink(g,s,65,64+i*23,17,'#325169','KaiTi,serif'));
            });
            dynamic(hinge,new T.PlaneGeometry(.367,.442).rotateZ(-.062),-.307,.934,.138,'#d8d3c3',list);
            dynamic(hinge,new T.CylinderGeometry(.051,.055,.029,12).rotateX(P/2),-.293,1.127,.153,'#ae432f');
            const bulb=glow(0,1.258,.196,.83,.342,'#fff3b1',0,rig);
            let fraction=0;
            ticks.push((_,dt)=>{
                fraction=T.MathUtils.clamp(fraction+(on('flatFridge')?1:-1)*dt*2.2,0,1);
                hinge.rotation.y=P*.5*fraction*fraction*(3-2*fraction);
                leaf.rotation.y=-2*hinge.rotation.y;
                bulb.material.opacity=.52*T.MathUtils.smoothstep(fraction,.11,.53);
            });
            // Keep the short folding arc clear without extending the cabinet into the aisle.
            solid(x-.707,z+.124,.473,1.116,1.336,.096);
            solid(x-.05,z,1.052,1.153,2.225);shadow(x,z,1.77,1.755,.76);
        });
        let heatTime=0;
        interact('flatKettle',4.412,-4.127,1.684,['烧一壶水','关掉煤气灶'],()=>{
            const x=4.412,z=-4.127,a=x-.377,b=x+.491;
            cabinet(.047+x,z,1.996,.809,.754,3,2);
            box(x+.061,.868,z,2.01,.089,.762,S.satin,'#ddd4c7');
            box(x+.059,.976,z,1.788,.133,.627,S.satin,'#83898d');
            const iron='#393437',bakelite='#482824',rim='#244d4d';
            let knob;
            for(const c of [a,b]){
                cylinder(c,1.049,z,.262,.287,.017,'#505559','y',S.satin,20);
                cylinder(c,1.065,z,.183,.194,.029,iron,'y',null,20);
                cylinder(c,1.081,z,.126,.143,.023,'#a48656','y',null,16);
                cylinder(c,1.095,z,.122,.122,.011,iron,'y',null,16);
                cylinder(c,.976,z+.332,.061,.061,.044,'#d4cdc0','z',S.satin,14);
                cylinder(c,.976,z+.362,.053,.056,.051,'#262528','z',null,14);
                const bar=dynamic(scene,new T.BoxGeometry(.022,.078,.02),c,.976,z+.394,'#afa996');
                if(c===a)knob=bar;
                // Four cast-iron rests meet the flat base without coming through the pot.
                for(let i=0;i<4;i++){
                    const ang=i*P/2+P/4;
                    box(c+.193*Math.cos(ang),1.1,z+.193*Math.sin(ang),.099,.086,.022,null,iron,-ang);
                }
            }
            // Tin-glazed body. The front of the UV unwrap faces the player at the counter.
            const enamel=A.textured(192,56,(g,w,h)=>{
                const sun=g.createLinearGradient(0,0,0,h);
                ['#e9debd','#fff4d9','#faedd3','#ebdfc2','#afa98d'].forEach((c,i)=>sun.addColorStop(i/4,c));
                R(g,0,0,w,h,sun);
                for(const y of [9,43,46])R(g,0,y,w,y===46?2:1,y===43?'#c47c40':'#327873');
                for(const cx of [0,96,192]){
                    L(g,[[cx-22,36],[cx-8,31],[cx+9,29],[cx+21,19]],'#4f7046',false,1.5);
                    for(const [dx,y,ang] of [[-18,34,-1.9],[-12,33,.3],[-12,31,-2.7],[5,29,1.08],[8,28,-.67],[15,24,.26],[17,23,-1.92]]){
                        g.save();g.translate(cx+dx,y);g.rotate(ang);
                        L(g,[[0,0],[5,-3],[12,-1],[7,2],[2,2]],'#277064',true);
                        L(g,[[0,0],[10,-1],[6,2]],'#75a65a',true);g.restore();
                    }
                    for(const [dx,y,r] of [[-5,23,8],[6,31,5],[15,17,3.7]]){
                        for(let i=0;i<6;i++){
                            g.beginPath();g.arc(cx+dx+r*.54*Math.cos(i*P/3),y+r*.54*Math.sin(i*P/3),.48*r,0,2*P);
                            g.fillStyle=i<3?'#ba3932':'#e95735';g.fill();
                        }
                        R(g,cx+dx-3,y-2,6,5,'#9f3223');R(g,cx+dx-1,y-2,3,3,'#ffce61');
                    }
                }
                for(const u of [60,64,118,126,151])R(g,u,0,u===118?8:3,h,'#fffede47');
                for(let i=0;i<76;i++)R(g,(i*53)%w,(i*13%9)+(i%3?46:1),i%3+1,1,'#6d523639');
            });
            function spun(cx,shape,col,mat=null){
                const geo=new T.LatheGeometry(shape.map(q=>new T.Vector2(...q)),24,-P);
                const uv=geo.attributes.uv,pos=geo.attributes.position;
                if(mat===enamel)for(let i=0;i<uv.count;i++)uv.setY(i,(pos.getY(i)-1.143)/.366);
                add(geo,cx,0,z,0,mat,col);
            }
            spun(a,[[0,1.143],[.195,1.143],[.227,1.156],[.245,1.19],[.247,1.233],[.232,1.382],
                [.223,1.413],[.192,1.449],[.136,1.478],[.135,1.509]],'#fffaf2',enamel);
            ring(a,1.16,z,.225,.009,'#706a5b',true);
            ring(a,1.496,z,.14,.01,rim,true);
            spun(a,[[.151,1.502],[.15,1.519],[.108,1.54],[.059,1.55],[0,1.55]],'#eadab8',ivory);
            ring(a,1.515,z,.147,.006,rim,true);
            cylinder(a,1.557,z,.031,.045,.026,bakelite,'y',null,10);
            cylinder(a,1.58,z,.048,.043,.027,bakelite,'y',null,12);
            ring(a,1.592,z,.035,.003,'#815440',true);
            for(const d of [-1,1]){
                box(a+d*.208,1.429,z,.033,.068,.081,null,rim);
                cylinder(a+d*.212,1.449,z,.019,.019,.095,'#ceb17c','z',null,10);
                curve([[a+d*.211,1.45,z],[a+d*.222,1.574,z],[a+d*.169,1.708,z],[a+d*.108,1.74,z]],.015,'#a49577');
                cylinder(a+d*.129,1.735,z,.034,.034,.019,'#b48d50','x',null,12);
            }
            curve([[a-.14,1.731,z],[a-.091,1.749,z],[a+.091,1.749,z],[a+.14,1.731,z]],.031,bakelite);
            // Flared throat, rolled metal collar and a hinged whistle cap with a vent.
            const along=new T.Vector3(.61,.79,.07).normalize();
            const point=new T.Vector3(a+.306,1.417,z+.03);
            function nozzle(t,r1,r2,h,c){
                const p=point.clone().addScaledVector(along,t);
                const geo=new T.CylinderGeometry(r1,r2,h,14);
                geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),along));
                add(geo,p.x,p.y,p.z,0,null,c);
            }
            nozzle(-.093,.047,.084,.21,'#ede1bf');
            nozzle(.031,.051,.046,.063,'#f8f0d9');
            nozzle(.061,.055,.055,.018,rim);
            nozzle(.079,.05,.057,.025,'#c5bca7');
            nozzle(.096,.035,.05,.016,'#bd4d37');
            nozzle(.104,.017,.017,.006,iron);
            box(a+.319,1.515,z+.032,.033,.031,.098,null,iron);
            rod([a+.314,1.517,z+.023],[a+.263,1.555,z+.023],.014,bakelite);
            const vent=point.addScaledVector(along,.108);
            // The second burner holds a squat aluminium casserole with side grips.
            spun(b,[[0,1.143],[.213,1.143],[.243,1.159],[.253,1.19],[.256,1.39],[.264,1.409],
                [.266,1.42],[.246,1.423]],'#b6bdba',S.satin);
            for(const v of [1.197,1.22,1.403])ring(b,v,z,.256,.006,'#c8c6b9',true);
            ring(b,1.42,z,.252,.008,'#575455',true);
            spun(b,[[.255,1.421],[.247,1.44],[.199,1.475],[.093,1.487],[0,1.489]],'#cdd2c9',S.satin);
            ring(b,1.48,z,.145,.005,'#989995',true);
            for(const d of [-1,1]){
                box(b+d*.254,1.368,z,.037,.057,.115,S.satin,'#9d9c93');
                box(b+d*.309,1.387,z,.104,.037,.138,null,iron);
                box(b+d*.312,1.407,z,.046,.004,.106,null,'#65554a');
                box(b+d*.064,1.5,z,.016,.04,.04,null,iron);
            }
            box(b,1.522,z,.169,.029,.055,null,iron);
            // A low blue crown of gas is visible through the gap below the base.
            const flame=new T.Group();scene.add(flame);flame.position.set(a,1.083,z);
            const tips=[];
            for(let i=0;i<28;i++){
                const u=2*P*i/28,dx=Math.sin(u),dz=Math.cos(u);
                tips.push(.139*dx-.014*dz,0,.139*dz+.014*dx,.139*dx+.014*dz,0,.139*dz-.014*dx,
                    .166*dx,.044+.008*Math.sin(14*i),.166*dz);
            }
            const crown=new T.BufferGeometry();
            crown.setAttribute('position',new T.Float32BufferAttribute(tips,3));
            dynamic(flame,crown,0,0,0,'#4aabff').material.side=T.DoubleSide;
            dynamic(flame,new T.TorusGeometry(.143,.009,4,28).rotateX(P/2),0,.009,0,'#2467fd');
            glow(0,.033,.171,.641,.174,'#347eff',.86,flame);
            const mist=Array.from({length:9},()=>glow(vent.x,vent.y,vent.z,.1,.17,'#e0eff8',0));
            let steam=0;
            ticks.push((t,dt)=>{
                const lit=on('flatKettle');
                heatTime=lit?heatTime+Math.max(0,dt):0;
                flame.visible=lit;
                knob.rotation.z=lit?-1.25:0;
                if(lit)flame.scale.y=.96+.066*Math.sin(t*21)+.035*Math.cos(t*31);
                const hot=T.MathUtils.smoothstep(heatTime,1.25,5.65);
                steam=lit?hot:Math.max(0,steam-dt*1.33);
                const pressure=T.MathUtils.smoothstep(heatTime,4.45,5.9)*(1-T.MathUtils.smoothstep(heatTime,7.22,8.91));
                for(const [i,m] of mist.entries()){
                    m.visible=steam>0;
                    if(!m.visible)continue;
                    const f=(t*.74+i/mist.length)%1;
                    const w=f*(.22+.089*pressure)+.052;
                    m.position.set(vent.x+.098*(1-Math.exp(-f*6))+.119*f*Math.sin(7*f-2*t),
                        vent.y+f*(.53+.223*pressure),vent.z+.048*f*Math.cos(t*2+6*f));
                    m.material.opacity=steam*(.55+.31*pressure)*(1-f)**1.5;
                    m.scale.set(w,1.79*w,1);
                }
            });
            solid(x+.056,z,2.029,.737,1.518);shadow(x+.045,z,3.23,1.521,.53);
        });
        // Bedroom
        // A pencil line for each summer, just on the living-room side of the jamb.
        const measure=A.textured(54,342,g=>{
            for(const [i,y] of [304,263,192,115,64,19].entries()){
                const u=i%2?9:3;
                L(g,[[u,y],[33,y-2+i%3]],'#331f17b0',false,2);
                L(g,[[u+2,y+1],[27,y+2]],'#f1bf7c94',false,1);
                ink(g,['入学','一','二','三','四','五'][i],43,y+4,13,'#392623da','KaiTi,serif');
                if(i===4||i===1)R(g,14,y-7,2,6,'#4a2c1fbc');
            }
        });
        plane(-2.306,1.296,-.17,.116,.757,measure,P/2,true,true);
        part('flatSchoolbag','卧室 · 奖状与帆布书包',-2.64,-1.695,()=>{
            const diploma=sport=>A.textured(256,176,(g,w,h)=>{
                R(g,0,0,w,h,'#d6b678');R(g,3,3,w-6,h-6,'#bd482b');
                R(g,10,10,w-20,h-20,'#eac27f');R(g,13,13,w-26,h-26,'#f9e7b7');
                for(let i=0;i<4;i++){
                    g.save();g.translate(i%2?231:25,i<2?24:152);g.scale(i%2?-1:1,i<2?1:-1);
                    for(let j=0;j<6;j++)oval(g,j*6,5-j*1.65,5,3,'#be613a');
                    oval(g,1,0,8,7,'#bc482c');oval(g,1,0,4,4,'#edc762');g.restore();
                }
                ink(g,'奖   状',128,56,36,'#aa3323','KaiTi,serif');
                ink(g,sport?'在校运动会接力比赛中荣获':'在校美术作品展中荣获',128,83,13,'#564535');
                ink(g,sport?'第一名':'小画家奖',128,110,22,'#aa4122','KaiTi,serif');
                ink(g,'特发此状，以资鼓励。',119,128,12,'#54422e');
                ink(g,'南塘小学',181,150,13,'#624e36');
                g.strokeStyle='#b530219e';g.lineWidth=2;g.beginPath();g.arc(197,136,20,0,2*P);g.stroke();
                ink(g,'★',197,143,19,'#b333257c');A.grain(g,w,h,760,.13);
            });
            local(-2.519,-1.695,-P/2,()=>{
                for(const [a,y,tilt] of [[-.485,1.952,.021],[.414,1.933,-.036]]){
                    const chart=new T.PlaneGeometry(.758,.519).rotateZ(tilt);
                    add(chart,a,y,.008,0,diploma(a>0),a>0?'#fff2d3':'#f0ddc6',false,false,true);
                    for(const side of [-1,1])add(new T.BoxGeometry(.126,.047,.006).rotateZ(-side*.58),a+.34*side,y+.228+.34*side*tilt,.013,0,S.paper,'#d0b778');
                }
                box(.448,1.413,.027,.632,.086,.071,oak,'#ddb58e');
                for(const x of [.229,.461,.672])rod([x,1.404,.061],[x,1.466,.143],.019,'#a88a61');
                curve([[.119,1.208,.157],[.23,1.439,.118],[.369,1.204,.144]],.022,'#665543');
                box(.235,.958,.162,.557,.521,.226,S.linen,'#647865');
                box(.235,.878,.289,.451,.243,.077,S.linen,'#899672');
                box(.235,1.145,.291,.575,.169,.081,S.linen,'#838f64');
                for(const x of [.063,.404]){
                    box(x,1.049,.341,.052,.316,.019,S.linen,'#816145');
                    box(x,1.014,.358,.07,.051,.02,null,gold);
                    box(x,1.018,.371,.049,.028,.01,null,'#604532');
                }
                label(.236,1.128,.337,.177,.072,'六年二班','#415256','#f3e3c2');
                curve([[.61,.754,.138],[.647,1.054,.141],[.675,1.447,.118],[.75,1.259,.15],[.848,.913,.102]],.028,'#a9382c');
            });
            solid(-2.661,-1.46,.362,.613,1.264,.618);
        });
        Bedroom.wallUnit(k,'flatAC',-6.313,2.43,-3.328,P/2);
        part('flatBed','双人木床 · 牡丹被面和竹凉席',-5.083,-1.266,()=>{
            const mat=cloth(.38,'#d4ad73',g=>{
                for(let i=0;i<128;i+=4){R(g,i,0,1,128,'#69483470');R(g,i+1,0,1,128,'#ffdf917c')}
                for(let y=14;y<128;y+=32)for(let i=0;i<128;i+=8)R(g,i,y,4,2,'#936245');
            });
            const striped=cloth(.38,'#e6e3d3',g=>{
                for(let i=0;i<128;i+=16){R(g,0,i,128,5,'#89afbc');R(g,i+2,0,1,128,'#64728b66')}
            });
            const x=-5.083,z=-1.266;
            shadow(x,z,3.63,3.18,.56);
            for(const d of [-1,1]){
                for(const a of [-1,1])box(x+1.032*d,.25,z+.868*a,.109,.5,.11,wood,mahogany);
                box(x,.348,z+.916*d,2.242,.218,.089,oak,walnut);
                box(-6.184,.612,z+d*.941,.13,1.18,.123,wood,walnut);
                ball(-6.184,1.214,z+d*.941,.083,.081,.081,gold);
                box(-6.165,.726,z+d*.449,.084,.49,.837,oak,'#dba477');
                box(-6.117,.746,z+d*.449,.014,.351,.743,oak,walnut);
                ball(-5.812,.661,z+d*.443,.275,.106,.396,cream,striped);
            }
            box(-6.219,.637,z,.088,.873,1.902,wood,walnut);
            curve([[-6.177,1.13,z-.919],[-6.177,1.109,z-.61],[-6.177,1.217,z],[-6.177,1.109,z+.61],[-6.177,1.13,z+.919]],.052,'#885337');
            box(x,.485,z,2.133,.133,1.814,ivory,'#ede0c6');
            box(x,.553,z,2.134,.021,1.817,mat);
            // Soft rolled edges, the calico hangs down a little on the aisle side.
            const geo=new T.PlaneGeometry(1,1,19,23),p=geo.attributes.position;
            for(let i=0;i<p.count;i++){
                const a=p.getX(i)+.5,b=-p.getY(i)*2;
                const drop=Math.max(0,(a-.84)/.16);
                p.setXYZ(i,(a-.5)*1.746-.123*drop*drop+.013*Math.cos(b*9),
                    .638+.023*Math.sin(a*23+b)+.016*Math.cos(a*15-b*11)+.06*Math.exp(-a*21)-drop*drop*.278-.147*Math.pow(b,14),
                    b*1.049+.017*Math.sin(a*9));
            }
            geo.computeVertexNormals();add(geo,-4.621,0,z,0,tex.rose,'#fff2ea');
            box(-5.474,.654,z,.133,.1,1.84,S.linen,'#ffddc8',.016);
            solid(x,z,2.224,1.94,.648);solid(-6.17,z,.154,2.014,1.22);
            // Framed embroidery, with a border and tiny cross stitches.
            const embroidery=A.textured(248,104,(g,w,h)=>{
                R(g,0,0,w,h,'#f6e5b9');L(g,[[0,81],[41,65],[80,32],[133,18]],'#6e4737',false,4);
                for(const [u,v] of [[22,54],[50,29],[67,68],[87,33],[116,15],[109,52]]){
                    for(let i=0;i<5;i++){
                        const t=i*1.257;
                        oval(g,u+Math.cos(t)*12,v+Math.sin(t)*14,10,6,'#587648');
                    }
                    for(let i=0;i<8;i++)oval(g,u+Math.cos(i*.785)*7,v+Math.sin(i*.785)*7,6,6,'#c8473c');
                    oval(g,u,v,5,5,'#ffaf5b');
                }
                ink(g,'花开富贵',187,56,24,'#5a3931','KaiTi,serif');R(g,221,64,10,10,'#bd382b');
                for(let x=0;x<w;x+=3)R(g,x,0,1,h,'#e7c6902b');A.grain(g,w,h,1600,.12);
            });
            box(-6.278,1.88,z,.065,.77,1.83,oak,walnut);
            plane(-6.241,1.88,z,1.72,.69,embroidery,P/2,true);
            // Soft cotton slippers pointing to the bed. Keep the aisle walkable.
            for(const [x,z,a] of [[-4.968,-.054,-.182],[-5.226,.019,.155]]){
                local(x,z,a,()=>{
                    ball(0,.029,0,.106,.029,.222,'#7e5641');
                    ball(0,.053,0,.099,.022,.217,'#d9b77e',S.linen);
                    ball(0,.079,-.089,.106,.066,.128,'#ab5144',S.linen);
                    ball(0,.09,-.011,.079,.043,.042,'#663c32');
                    for(const d of [-1,1])ball(.024*d,.146,-.096,.023,.007,.026,'#ffdaa0');
                });
                shadow(x,z,.368,.66,.53);
            }
        });
        part('flatWardrobe','三门衣橱与旧皮箱',-5.052,1.713,()=>{
            local(-5.052,1.713,P,()=>{
                cabinet(0,0,2.203,2.152,.703,3,1,'#d09b73');
                box(0,1.131,.401,.594,1.678,.046,null,'#749399');
                // Silvering has dulled along the very edge of the wardrobe mirror.
                mirrors.install('bedroom',-5.052,1.131,1.285,.562,1.64,P);
                const foxing=A.textured(72,192,(g,w,h)=>{
                    for(let i=0;i<130;i++){
                        const x=i%2?w-1-A.rand()**3*5:A.rand()**3*4;
                        R(g,x,A.rand()*h,1,1+A.rand()*2,i%3?'#75442d83':'#dcd1a28a');
                    }
                    for(const y of [26,32,118])L(g,[[0,y+40],[w,y]],'#e0f6ef20',false,y===26?6:2);
                    R(g,0,0,w,h,'#7da4ac24');
                });
                plane(0,1.131,.431,.562,1.64,foxing,0,false,true);
                box(.671,2.301,.027,.453,.283,.459,S.kraft,'#d6ac7d');
                box(.671,2.429,.027,.468,.082,.467,S.kraft,'#e9c693');
                label(.671,2.276,.261,.314,.105,'旧 照 片','#573f2a','#e9cca1');
                box(-.22,2.35,0,1.229,.388,.531,S.linen,'#925237');
                for(const a of [-1,1]){
                    box(-.22+a*.396,2.35,0,.066,.396,.543,null,'#5f3d37');
                    box(-.22+a*.396,2.35,.278,.098,.082,.021,null,gold);
                    box(a*.43,1.123,.401,.059,.272,.028,null,'#88633e');
                    box(a*.43,1.123,.466,.028,.194,.028,null,gold);
                    for(const d of [-1,1])rod([a*.43,1.123+.088*d,.401],[a*.43,1.123+.088*d,.462],.018,gold);
                    for(const h of [2.228,2.489])box(-.22+.578*a,h,.272,.081,.092,.014,null,'#ad804a');
                }
                box(-.22,2.35,.292,.277,.031,.055,null,dark);
                const luggage=A.textured(82,46,g=>{
                    R(g,0,0,82,46,'#e2d4ae');R(g,3,4,76,14,'#3d706d');
                    ink(g,'南塘站   行李票',41,15,10,'#fce9bd');
                    ink(g,'行 ·  023815',41,35,12,'#a73a29','monospace');
                });
                add(new T.PlaneGeometry(.241,.134).rotateZ(.13),.031,2.337,.271,0,luggage,'#f9e6c0',false,false,true);
            });
            solid(-5.052,1.713,2.24,.778,2.382);shadow(-5.052,1.584,3.57,1.545,.6);
        });
        interact('flatMusic',-4.491,-4.039,1.674,['听磁带的 B 面','按下停止键'],()=>{
            const x=-4.491,z=-4.039;
            box(x,.808,z,3.199,.079,.799,oak,'#eab688');
            plane(x,.81,z+.402,3.188,.058,tex.lip,0,true);
            cabinet(-5.739,z,.625,.776,.724,1,3);
            cabinet(-3.267,z,.627,.776,.724,1,2);
            box(x,.55,z-.33,2.22,.45,.052,wood,walnut);
            solid(x,z,3.198,.801,.849);shadow(x,z,4.016,1.509,.4);
            const spines=A.textured(176,16,(g,w,h)=>{
                R(g,0,0,w,h,'#faf0d7');
                for(let i=0;i<8;i++)ink(g,['语文','数学','美术','自然','音乐','英语','品德','作文'][i],11+i*22,12,10,'#6f4135');
            });
            for(let i=0;i<8;i++){
                const h=.324+.067*Math.cos(i*4);
                const u=-6.014+.069*i,b=z+.012*Math.cos(i*3);
                box(u,.847+h/2,b,.064,h,.271,S.paper,['#328698','#c0644a','#edda9c','#638c65'][i%4]);
                box(u,.953,b+.139,.06,.012,.008,null,cream);
                const spine=new T.PlaneGeometry(.091,.052).rotateZ(-P/2),uv=spine.attributes.uv;
                for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/8);
                add(spine,u,1.023,b+.138,0,spines,cream,false,false,true);
            }
            enamel(-5.241,.849,z+.167,'#319093');
            for(let i=0;i<6;i++)rod([-5.24,.958,z+.167],[-5.31+i*.03,1.213+.044*Math.cos(i*3),z+.136+i*.013],.01,i%2?'#ce6642':'#efbf5c');
            // Two-way cassette deck and tiny spindles seen through the smoky window.
            box(x,1.104,z,1.143,.479,.319,S.satin,'#777977');
            box(x,1.066,z+.162,1.126,.347,.025,S.vent,'#202027');
            for(const d of [-1,1]){
                const a=x+.405*d;
                cylinder(a,1.06,z+.186,.152,.152,.033,'#a9a69a','z',null,18);
                cylinder(a,1.06,z+.209,.139,.139,.021,'#292835','z',S.vent,18);
                ring(a,1.06,z+.221,.094,.009,'#565861');
                ball(a,1.06,z+.222,.052,.052,.017,'#363644');
                rod([x+.385*d,1.323,z],[x+.385*d,1.491,z],.023,'#443e39');
            }
            box(x,1.491,z,.819,.046,.056,null,'#393535');
            box(x,1.282,z+.165,1.097,.092,.022,null,dark);
            label(x,1.285,z+.18,.85,.062,'FM    88    92    96    100    104    108    MHz','#ffe4a7','#413b34');
            box(x,1.065,z+.205,.47,.322,.064,S.satin,'#aea89b');
            box(x,1.074,z+.24,.385,.235,.012,null,'#32383d');
            box(x,1.077,z+.25,.324,.126,.012,null,'#97794e');
            for(const d of [-1,1]){
                const a=x+.095*d;
                cylinder(a,1.08,z+.263,.054,.054,.009,'#d9d7c7','z',null,12);
                const reel=dynamic(scene,new T.BoxGeometry(.063,.02,.012),a,1.08,z+.272,'#29272b');
                ticks.push((_,dt)=>{if(on('flatMusic'))reel.rotation.z-=dt*2.9});
            }
            label(x,.982,z+.261,.251,.044,'B   英 语 听 力','#2b3636','#f0e5be');
            const led=dynamic(scene,new T.BoxGeometry(.054,.029,.014),x+.479,1.29,z+.188,'#ff4521');
            ticks.push(()=>led.visible=on('flatMusic'));
            for(let i=0;i<6;i++)box(x-.205+.08*i,1.358,z+.071,.072,.042,.119,null,i?'#353233':'#ba463f');
            for(let i=0;i<4;i++)box(-3.627,.876+i*.057,z+.162,.317,.049,.219,S.paper,['#e6ba7a','#6c9ba2','#c3503f','#fee3cc'][i],i*.093);
            // An opened exercise book, its margins full of pencilled maths.
            const exercise=A.textured(160,108,(g,w,h)=>{
                R(g,0,0,w,h,'#ebdfbc');
                for(const x of [0,81]){
                    R(g,x+7,4,1,h-6,'#c87063');
                    for(let y=19;y<h;y+=9)R(g,x+3,y,72,1,'#799bb2');
                    for(let j=0;j<(x?4:8);j++){
                        const line=x?(j+3)+' + '+(26-j)+' = 29':(8+j)+' × '+(j+2)+' = '+(8+j)*(j+2);
                        ink(g,line,x+36,18+9*j,8,'#5a6572','serif');
                    }
                }
                L(g,[[115,68],[145,65],[127,78],[125,72],[115,68],[145,65],[125,72]],'#87766a');
                R(g,79,0,3,h,'#a8a28f');R(g,78,0,1,h,'#fffbdc');
            });
            local(-5.656,z+.245,-.072,()=>{
                box(0,.86,0,.448,.022,.285,S.paper,'#5a8779');
                add(new T.PlaneGeometry(.432,.275).rotateX(-P/2),0,.875,0,0,exercise,'#fff7eb',false,false,true);
                rod([.124,.884,.125],[.162,.884,-.047],.009,'#cb7130');
                rod([.162,.884,-.047],[.166,.884,-.066],.006,'#5c4631');
            });
            cylinder(-3.17,.88,z,.161,.181,.064,'#984536','y',ivory,14);
            curve([[-3.17,.903,z],[-3.08,1.287,z-.041],[-3.148,1.437,z],[-3.302,1.472,z+.054]],.022,'#b29f7c');
            cylinder(-3.31,1.443,z+.095,.093,.231,.213,'#af4a35','y',ivory,14);
            ball(-3.31,1.327,z+.095,.148,.067,.149,'#ffdb88');
            glow(-3.31,1.29,z+.139,.88,.616,'#ffae45',.55);
            solid(x,z,1.174,.389,1.5,.84);
        });
        part('flatStool','写字台的方凳',-5.59,-3.194,()=>stool(-5.59,-3.194,P));
        part('flatWash','瓷面盆 · 塑料脚盆和毛巾架',-4.37,3.083,()=>{
            const x=-4.465,z=2.72;
            // Continuous porcelain profile from the foot up over the rolled lip
            // and down into the drain. The pedestal is narrower than the bowl.
            function ceramic(shape,squeeze,color){
                const lathe=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),28);
                lathe.scale(1,1,squeeze);
                add(lathe,x,0,z+.06,0,ivory,color);
            }
            ceramic([[.229,.001],[.232,.035],[.197,.08],[.14,.18],[.113,.49],[.133,.611],
                [.179,.662],[.346,.699],[.476,.786],[.53,.889],[.538,.939],[.53,.958],[.485,.972],
                [.463,.953]],.64,'#eeedde');
            ceramic([[.463,.953],[.417,.884],[.323,.781],[.217,.752],[.042,.742]],.64,'#ccd4c7');
            ceramic([[.529,.91],[.543,.919],[.543,.929],[.535,.933]],.64,'#a4b8ae');
            ball(x,.906,z-.214,.048,.018,.012,'#4e544c');
            cylinder(x,.744,z+.06,.052,.052,.008,'#526165','y',S.satin,12);
            ring(x,.75,z+.06,.048,.006,'#98a3a0',true);
            for(let j=0;j<6;j++)cylinder(x+.025*Math.sin(j*P/3),.75,z+.06+.025*Math.cos(j*P/3),.006,.006,.003,'#2d3334','y',null,5);
            box(x,.892,z-.298,.933,.131,.159,ivory,'#eeeeda');
            cylinder(x,.963,z-.297,.051,.074,.046,'#98a3a0','y',S.satin,12);
            for(const d of [-1,1]){
                const u=x+.152*d;
                cylinder(u,.992,z-.298,.048,.042,.07,'#bdc3bd','y',S.satin,10);
                box(u,1.031,z-.298,.111,.028,.04,ivory,'#e6e2c8',.23*d);
                cylinder(u,1.048,z-.298,.023,.023,.006,d<0?'#b54a33':'#5286a4','y',null);
            }
            shadow(x,z,1.226,1.226,.54);
            curve([[x,.96,z-.297],[x,1.152,z-.286],[x,1.174,z-.042],[x,1.103,z+.028]],.021,'#99b2ae');
            cylinder(x,1.103,z+.028,.029,.027,.05,'#b8bfab','y',S.satin);
            solid(x,z,1.169,.717,1.082);
            // A sloping mirror held by two old shelf stays. Even a child can
            // see their face from the front of the basin.
            const tilt=.347,h=1.732,mz=2.559;
            for(const d of [-1,1]){
                rod([x+.467*d,2.195,2.3],[x+.467*d,2.195,2.718],.021,'#777c72');
                rod([x+.467*d,1.319,2.3],[x+.467*d,1.319,2.427],.019,'#817869');
            }
            const tilted=(w,b,depth,dx,tex,c)=>add(new T.BoxGeometry(w,b,depth).rotateX(tilt),
                x,h-dx*Math.sin(tilt),mz+dx*Math.cos(tilt),0,tex,c);
            tilted(1.16,1.145,.061,0,S.satin,'#f3e3c4');
            if(Layout.editor)tilted(1.071,1.064,.012,.032,null,'#85a2a8');
            mirrors.install('wash',x,h-.037*Math.sin(tilt),mz+.037*Math.cos(tilt),1.071,1.064,0,tilt);
            const wipe=A.textured(144,156,(g,w,h)=>{
                R(g,0,0,w,h,'#9dbbbc26');
                for(let i=0;i<86;i++){
                    const a=A.rand()*w,b=h-A.rand()**3*44;
                    oval(g,a,b,.52+A.rand(),.72+A.rand()*.6,'#e8f9f86c');
                }
                for(let i=0;i<110;i++)R(g,i%2?A.rand()*3:140+A.rand()*4,A.rand()*h,1,2,'#6e5e4055');
                for(const y of [9,21,112])L(g,[[0,y+39],[w,y-39]],'#fff2dc12',false,y===21?5:11);
            });
            add(new T.PlaneGeometry(1.071,1.064).rotateX(tilt),x,h-.041*Math.sin(tilt),mz+.041*Math.cos(tilt),0,wipe,'#ffffff',true,true,true);
            box(x-.478,1.239,2.489,.329,.043,.334,ivory,'#e7d3b2');
            box(x+.421,1.239,2.489,.459,.043,.334,ivory,'#e7d3b2');
            for(const dx of [-.481,.481])box(x+dx,1.162,2.425,.062,.126,.218,S.satin,'#7c8a7c');
            enamel(x-.474,1.262,2.532,'#346fa6');
            for(const a of [-1,1]){
                rod([x-.474,1.414,2.537],[x-.474+.053*a,1.673,2.582],.012,a===1?'#ca5946':'#387f8b');
                box(x-.474+.053*a,1.646,2.593,.024,.053,.025,null,'#f6f1df');
            }
            cylinder(x+.495,1.388,2.559,.062,.067,.252,'#418576','y',ivory,12);
            cylinder(x+.495,1.532,2.559,.027,.062,.038,'#67a69b','y',ivory,12);
            cylinder(x+.495,1.565,2.559,.029,.029,.029,'#e5ddad','y',ivory);
            label(x+.495,1.388,2.626,.092,.109,'花露水','#3c6351','#ede5af');
            box(x+.286,1.284,2.54,.223,.044,.157,ivory,'#bd6457',.04);
            ball(x+.284,1.318,2.536,.093,.036,.061,'#eee1b3');
            rod([-5.76,1.76,4.542],[-3.57,1.76,4.542],.03,'#959ea1');
            for(const x of [-5.71,-3.65])rod([x,1.76,4.542],[x,1.76,4.736],.029,'#969a93');
            for(const [i,[w,h,shade]] of [[.43,.68,'#d58f82'],[.518,.877,'#8caeba'],[.373,.566,'#edc589']].entries()){
                const towel=new T.PlaneGeometry(1,1,15,16),pos=towel.attributes.position;
                for(let j=0;j<pos.count;j++){
                    const u=pos.getX(j),v=.5-pos.getY(j),wave=Math.sin(u*16+.7*v+i);
                    pos.setXYZ(j,u*w*(.944+.074*v),-v*h+v*(.031*wave+u*.037),
                        .021*wave+.016*Math.cos(v*8+i));
                }
                const pattern=A.textured(64,96,(g,w,h)=>{
                    R(g,0,0,w,h,'#fffeee');R(g,0,h-4,w,3,'#45352639');
                    for(const n of [9,14,16,18])R(g,0,h-n,w,n===9?3:1,'#7248386e');
                    for(let j=0;j<690;j++)R(g,A.rand()*w,A.rand()*h,1,1,'#5640281e');
                    if(i===1)for(let j=0;j<8;j++)oval(g,j*9,72,2,2,'#567176ab');
                });
                towel.computeVertexNormals();
                const a=-5.367+i*.618;
                add(towel,a,1.772,4.507,P,pattern,shade,false,false,true);
                cylinder(a,1.758,4.542,.046,.046,w*.944,shade,'x',S.linen,10);
                box(a,1.76-h*.27,4.593,w*.925,h*.54,.017,S.linen,shade);
            }
            for(let i=0;i<3;i++){
                cylinder(-3.239,.132+i*.119,4.112,.38,.278,.25,['#648bb7','#e6807b','#71aaa1'][i],'y',ivory,18);
                cylinder(-3.239,.259+i*.119,4.112,.392,.392,.018,'#f1e5cf','y',null,18);
            }
            cylinder(-3.239,.514,4.112,.369,.369,.015,'#417573','y',null,18);
            solid(-3.239,4.112,.776,.776,.53);
            local(-5.827,3.526,P/2,()=>{
                cylinder(.0,.188,.166,.252,.214,.378,'#e2e7d9','y',ivory,16);
                ball(0,.377,.175,.344,.183,.514,'#f6f4dc');
                ball(0,.519,.186,.344,.046,.522,'#e4eede');
                box(0,.72,-.269,.677,.597,.262,ivory,'#eedecd');
                box(0,1.028,-.269,.69,.058,.28,ivory,'#edf2e2');
            });
            solid(-5.827,3.526,1.17,.704,1.061);shadow(-5.816,3.526,1.942,1.45,.5);
        });
        part('flatGarden','阳台 · 铁架花盆和晾衣绳',.34,-6.295,()=>{
            box(.34,.358,-6.386,5.07,.062,.472,oak,'#bd9e7e');
            plane(.34,.356,-6.148,5.07,.055,tex.lip,0,true);
            for(const x of [-2.04,.34,2.72])for(const z of [-6.22,-6.56]){
                box(x,.181,z,.043,.362,.043,S.patina,'#5d7072');
                rod([x,.095,z],[x+(x>1?-.19:.19),.33,z],.017,'#617773');
            }
            shadow(.34,-6.362,6.7,1.22,.54);
            for(const [x,h,flower] of [[-1.9,1.213,true],[-1.188,.86],[-.75,.668,true],[1.033,.665],[1.533,.957,true],[2.409,1.355]]){
                const a=-6.38+Math.sin(x*12)*.021;
                cylinder(x,.406,a,.18*h,.165*h,.03,flower?'#9d5d44':'#778c8a','y',ivory,14);
                ring(x,.422,a,.18*h,.009,flower?'#da9f73':'#a3b9ab',true);
                plant(x,.417,a,h,flower);
            }
            // A little green tin watering can left in the gap between the pots.
            const mint='#679586';
            cylinder(-.087,.549,-6.36,.166,.172,.309,mint,'y',S.patina,14);
            for(const y of [.408,.686])cylinder(-.087,y,-6.36,.179,.179,.024,'#bdd4ba','y',S.patina,14);
            cylinder(-.087,.703,-6.36,.117,.135,.014,'#334c4f','y',null,14);
            curve([[-.241,.463,-6.38],[-.389,.606,-6.38],[-.304,.757,-6.38],[-.209,.696,-6.38]],.019,mint);
            curve([[-.082,.644,-6.485],[-.082,.84,-6.447],[-.082,.84,-6.263],[-.082,.644,-6.223]],.018,mint);
            rod([.043,.49,-6.322],[.27,.761,-6.332],.034,mint);
            const spout=new T.CylinderGeometry(.068,.036,.082,12).rotateZ(-.695);
            add(spout,.29,.79,-6.332,0,S.satin,'#cab894');
            solid(.34,-6.386,5.139,.48,1.19);
            rod([-2.365,2.614,-6.19],[3.02,2.614,-6.19],.013,'#777062');
            for(const x of [-2.321,3.003])box(x,2.614,-6.19,.072,.094,.075,S.patina,'#62706b');
            for(const [i,a] of [-.426,-.297,-.218,1.555,1.618].entries()){
                const pin=new T.BoxGeometry(.036,.135,.023).rotateZ(.24*Math.sin(i*4));
                add(pin,a,2.573,-6.181,0,ivory,['#79ad9e','#d9805d','#e3b15b'][i%3]);
            }
            const cloths=[[-1.695,.787,1.13,'#778ba2'],[-.888,.526,1.078,'#b49368'],[2.357,.727,.982,'#8895a7']];
            for(const [x,w,h,c] of cloths){
                const y=2.395,z=-6.19;
                curve([[x-.015,y+.068,z],[x+.066,y+.21,z],[x,y+.243,z],[x-.06,y+.2,z]],.011,'#a5a49f');
                for(const a of [-1,1])rod([x,y+.095,z],[x+a*w*.49,y-.042,z],.017,'#b27949');
                const geo=new T.PlaneGeometry(1,1,18,14),p=geo.attributes.position;
                for(let i=0;i<p.count;i++){
                    const u=p.getX(i),v=.5-p.getY(i),sleeves=w>.65&&v<.33;
                    const neck=w>.65?.084*Math.exp(-u*u*42):.042;
                    p.setXYZ(i,w*u*(sleeves?1.148:.84+.09*v),-v*h-(.32*Math.abs(u)+neck)*(1-v)+.04,
                        .032*Math.sin(u*23+v*3)+.05*Math.sin(v*6)+.063*v);
                }
                const fabric=A.textured(96,128,g=>{
                    g.drawImage(S.linen.image,0,0,96,128);
                    for(let j=0;j<96;j++)R(g,j,0,1,128,'rgba(47,44,33,'+(.091+.087*Math.sin(j*.24))+')');
                    R(g,0,120,96,2,'#70664d65');R(g,0,122,96,1,'#f4eed478');
                    if(w>.75){
                        for(let i=0;i<5;i++)R(g,0,17+i*6,96,3,'#32588998');
                        R(g,54,26,17,16,'#d7e2db');R(g,55,26,15,2,'#37566c99');
                    }else if(w<.65)for(const b of [12,109,114])R(g,0,b,96,2,'#70432a73');
                });
                geo.computeVertexNormals();
                const linen=dynamic(scene,geo,x,y,z,c,fabric);
                linen.material.side=T.DoubleSide;
                const rest=p.array.slice();
                ticks.push(time=>{
                    const breeze=.072*Math.sin(1.43*time+x)+.032*Math.sin(2.83*time+x);
                    for(let i=0;i<p.count;i++){
                        const v=1-geo.attributes.uv.getY(i),j=i*3;
                        p.setZ(i,rest[j+2]+v*(breeze+.023*Math.sin(2.12*time+rest[j]*8-v*3)));
                    }
                    p.needsUpdate=true;
                });
                for(const a of [-1,1])box(x+a*.19*w,y-.021,z+.026,.027,.128,.047,null,a<0?'#dfa546':'#308978');
            }
        });
        let chimeTime=10;
        interact('flatChime',.515,-6.138,1.32,['拨一下风铃','再拨一下风铃'],()=>{
            const x=.515,z=-6.19;
            add(new T.TorusGeometry(.033,.005,5,14),x,2.61,z,P/2,null,'#c38f4c');
            const hanger=new T.Group(),cap=new T.Group();
            scene.add(hanger);hanger.position.set(x,2.578,z);
            hanger.add(cap);cap.position.y=-.222;
            // Faceted highlights baked around each turned part. A pipe, its
            // crimped end and the suspension thread share one moving mesh.
            const finish=new T.MeshBasicMaterial({vertexColors:true});
            function turn(parent,profile,metal=false){
                const sides=metal?12:16;
                const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides),colors=[];
                for(let i=0;i<=sides;i++){
                    const a=i*P*2/sides;
                    const light=.73+.23*Math.cos(a+.64)+(metal?.62*Math.cos(a*1.5-.28)**10:.07*Math.cos(a*4));
                    for(const [,,col] of profile)new T.Color(col).multiplyScalar(light).toArray(colors,colors.length);
                }
                geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
                const mesh=new T.Mesh(geo,finish);parent.add(mesh);return mesh;
            }
            const brass='#c8924e',edge='#ffdf8a',cord='#cbb38d',ebony='#442720';
            turn(cap,[[0,-.004,brass],[.042,-.004,brass],[.047,.002,ebony],[.095,.002,'#a36134'],
                [.101,.002,ebony],[.104,.001,edge],[.108,.001,brass],[.111,.002,ebony],[.123,.002,'#a36134'],
                [.135,-.001,brass],[.153,.004,ebony],[.157,.012,'#b66735'],[.157,.017,edge],
                [.157,.021,brass],[.155,.03,ebony],[.141,.041,'#a05129'],[.042,.05,'#cf8648'],[0,.05,brass]]);
            for(let i=0;i<3;i++){
                const a=i*P*2/3,p=new T.Vector3(.128*Math.cos(a),-.186,.128*Math.sin(a));
                const line=dynamic(hanger,new T.CylinderGeometry(.0035,.0035,p.length(),5),p.x/2,p.y/2,p.z/2,cord);
                line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.normalize());
            }
            // Four graduated, hollow aluminium tubes, longest (lowest) first.
            const firstAngle=-.18;
            const tubes=[.438,.378,.357,.311].map((length,i)=>{
                const a=firstAngle+i*P/2,c=Math.cos(a),s=Math.sin(a),top=-.098-i*.009,b=top-length;
                const body=i%2?'#a9c7ce':'#d6d8c6';
                const tube=turn(cap,[[0,b+.013,'#192c36'],[.014,b+.013,'#263944'],[.015,b,'#4a5760'],
                    [.019,b,'#f3edda'],[.019,b+.009,brass],[.019,b+.011,edge],[.019,b+.013,body],
                    [.019,b+.064,body],[.019,top-.045,'#83969d'],[.019,top-.026,body],[.019,top-.024,brass],
                    [.019,top-.016,edge],[.019,top-.013,ebony],[.019,top-.011,body],[.019,top,body],
                    [.009,top,brass],[.009,top+.012,edge],[.0036,top+.016,cord],[.0036,.005,cord]],true);
                tube.position.set(.118*c,0,.118*s);
                return {tube,c,s,angle:0,velocity:0};
            });
            const clapper=turn(cap,[[0,-.412,ebony],[.022,-.41,brass],[.052,-.4,'#9d4621'],
                [.065,-.387,'#d67436'],[.065,-.368,'#e29948'],[.054,-.356,'#9b3925'],[.02,-.35,brass],
                [.015,-.337,edge],[.004,-.331,cord],[.004,.006,cord]]);
            const sail=turn(clapper,[[.004,-.221,brass],[.004,-.203,cord],[.015,-.19,brass],
                [.02,-.175,'#52a493'],[.016,-.162,'#a6dbb3'],[.006,-.154,brass],[.004,0,cord]]);
            sail.position.y=-.405;
            const brocade=A.textured(64,64,g=>{
                for(const [d,col] of [[0,'#78251d'],[2,'#d89943'],[4,'#a61d1b'],[7,'#ffcc68'],[8,'#c73322']])
                    R(g,d,d,64-2*d,64-2*d,col);
                for(const u of [12,51])for(const v of [12,51])oval(g,u,v,2.5,2.5,'#ffde77');
                g.translate(32,32);g.rotate(P/4);
                ink(g,'福',1,14,35,'#7f2718','KaiTi,serif');
                ink(g,'福',0,12,35,'#ffdf76','KaiTi,serif');
            });
            const tag=new T.BoxGeometry(.128,.128,.015);
            for(let i=0;i<16;i++)tag.attributes.uv.setXY(i,.01,.01);
            dynamic(sail,tag,0,-.296,0,'#fff7eb',brocade).rotation.z=P/4;
            const tassel=turn(sail,[[0,-.155,'#7c221b'],[.027,-.155,'#b92c21'],[.023,-.094,'#f04a28'],
                [.014,-.05,'#a11c19'],[.015,-.046,edge],[.015,-.036,brass],[.021,-.025,'#db482b'],
                [.015,-.013,'#f56c37'],[.004,0,brass]]);
            tassel.position.y=-.381;
            // Vary the thread bundles below the gold binding, leaving the knot intact.
            const {position:fringe,color:silk}=tassel.geometry.attributes;
            const {segments,points}=tassel.geometry.parameters;
            for(let i=0;i<=segments;i++){
                const end=i*points.length+1;
                fringe.setY(end,-.16+(i%2)*.018+.006*Math.sin(i*P*10/segments));
                for(let j=end;j<=end+2;j++){
                    const l=i%2?.32:1.12;
                    silk.setXYZ(j,silk.getX(j)*l,silk.getY(j)*l,silk.getZ(j)*l);
                }
            }
            // Impulses coincide with the four notes of the balcony recording.
            // Keep the angular velocities when the player nudges it again.
            let angle=0,velocity=0,lag=0;
            ticks.push((t,dt)=>{
                if(dt<=0)return;
                const wind=Math.sin(1.43*t+x)+.44*Math.sin(2.83*t+x);
                const interval=.146,steps=Math.ceil(dt*60),step=dt/steps;
                // A slow frame can span several notes. Keep the pendulums stable
                // and excite each tube only during its own time step.
                for(let n=0;n<steps;n++){
                    if(chimeTime===0)velocity=Math.min(2,velocity+1.73);
                    velocity+=((.064*wind-angle)*27-2.35*velocity)*step;
                    angle+=velocity*step;lag+=(angle-lag)*(1-Math.exp(-6*step));
                    for(let i=0;i<tubes.length;i++){
                        const pipe=tubes[i];
                        if(chimeTime<=i*interval&&chimeTime+step>i*interval)pipe.velocity=Math.min(.66,pipe.velocity+.48);
                        pipe.velocity-=((32+i*3.6)*pipe.angle+2.83*pipe.velocity)*step;
                        pipe.angle+=pipe.velocity*step;
                    }
                    chimeTime+=step;
                }
                const phase=firstAngle+chimeTime*P/(2*interval),strike=.094*Math.exp(-4*Math.max(0,chimeTime-3*interval));
                const follow=1-Math.exp(-52*dt);
                hanger.rotation.set(.012*wind,.09*Math.sin(t*.71),.019*Math.sin(1.57*t));
                clapper.rotation.z+=(strike*Math.cos(phase)+.009*wind-clapper.rotation.z)*follow;
                clapper.rotation.x+=(-strike*Math.sin(phase)+.011*Math.sin(t*2)-clapper.rotation.x)*follow;
                tubes.forEach((pipe,i)=>{
                    const {tube,c,s}=pipe;
                    const contact=c*clapper.rotation.z-s*clapper.rotation.x-.087;
                    const sway=Math.max(contact,pipe.angle+.009*Math.sin(t*2.2+i));
                    tube.rotation.set(-s*sway,.19*Math.cos(1.05*t+i),c*sway);
                });
                sail.rotation.set(.04*Math.sin(t*2.1)-.55*lag,-.24+.34*Math.sin(t*1.13)+angle*2,angle);
                tassel.rotation.set(.32*lag,0,1.3*(lag-angle)+.038*Math.sin(t*3.3));
            });
        });
        // The parapet overlooks the back yards of two apartment blocks.
        if(!Layout.editor){
            const ground=-6.24,storey=3.12,bay=3.6,steel='#73848e',edge='#ced4d9';
            const lane=-14.68,poles=[[-5.18,1],[4.2,-1]],wireZ=lane-2.12,shedZ=-21.74;
            const blocks=[
                {side:-1,end:-4.24,z:-21.7,paint:'#b6c9ec',rooms:['01302','35210','10425','23010']},
                {side: 1,end:3.6,z:-23.6,paint:'#d8c2dc',rooms:['15023','30210','52401','20135','13020']}
            ];
            // At this distance only the ground and facade need a grid for baked light.
            const slab=(x,y,z,w,h,d,col,map=null,emit=false)=>
                add(new T.BoxGeometry(w,h,d),x,y,z,0,map,col,emit);
            for(const [x,dir] of poles)light(x+dir,ground+4.1,wireZ+.76,4.95,'#ffcd87',1.87);
            light(.91,ground+2.01,shedZ+1.87,2.86,'#ffd998',1.32);
            for(const {side,end,z,rooms} of blocks){
                light(end+side*bay*1.5,ground+2.13,z+.77,2.47,'#ffca85',1.12);
                for(const [row,line] of rooms.entries())for(let col=0;col<3;col++){
                    if(line[col]!=='2')continue;
                    light(end+side*bay*(col+.5),ground+storey*row+1.52,z+.43,1.58,'#ffc681',.86);
                }
            }
            // Carry the ground to the distant skyline, including the oblique
            // views from the two ends of the balcony.
            slab(0,ground-.17,-30,146,.27,86,'#242e3c',null,true);
            slab(0,ground/2-.072,-4.72,13,-ground-.144,.32,'#997566',S.brick);
            slab(.34,ground/2-.072,-5.74,5.58,-ground-.144,2.08,'#b9c7c5',S.plaster);
            add(new T.PlaneGeometry(52,25,52,23).rotateX(-P/2),0,ground,-17.2,0,S.paving,'#bfc5d2');
            add(new T.PlaneGeometry(52,3.68,52,5).rotateX(-P/2),0,ground+.012,lane,0,S.asphalt,'#d5d1dd');
            for(const d of [-1,1]){
                slab(0,ground+.048,lane+d*1.88,52,.1,.137,edge,S.plaster);
                for(const x of [-8.55,-.88,7.1]){
                    const z=lane+d*1.61;
                    slab(x,ground+.019,z,.62,.014,.29,'#1e2736');
                    for(let j=-2;j<=2;j++)slab(x+j*.11,ground+.029,z,.043,.016,.27,steel);
                }
                // Low brick boundaries and the iron gates at either end of the lane.
                local(25.74*d,lane,-d*P/2,()=>{
                    for(const sign of [-1,1]){
                        const len=10.64,center=sign*(2.13+len/2);
                        slab(center,ground+.856,0,len,1.712,.218,'#bf9691',S.brick);
                        slab(center,ground+1.74,0,len,.095,.264,edge,S.plaster);
                        slab(sign*2.066,ground+1.084,0,.366,2.168,.366,'#cbac9e',S.brick);
                        slab(sign*2.066,ground+2.18,0,.475,.115,.475,edge,S.plaster);
                        slab(sign*.95,ground+.455,0,1.873,.804,.097,'#708b8b',S.patina);
                    }
                    for(const y of [.884,1.69])slab(0,ground+y,0,3.78,.064,.083,steel);
                    for(let i=-8;i<=8;i++)slab(i*.22,ground+1.337,0,.037,.926,.046,steel);
                });
            }
            // The atlas contains only the view behind the glass. Sashes, sills,
            // railings and equipment project from the wall and cast their own silhouettes.
            const panes=A.textured(384,56,g=>{
                const colors=[['#151e34','#334059'],['#273553','#4a6176'],['#e79862','#ffedb7'],
                    ['#ad6758','#ffc384'],['#3e6286','#b1def7'],['#171e31','#2d3148']];
                for(const [i,[top,base]] of colors.entries()){
                    g.save();g.translate(i*64,0);
                    const fill=g.createLinearGradient(0,0,0,48);
                    fill.addColorStop(0,top);fill.addColorStop(.64,base);fill.addColorStop(1,top);
                    R(g,0,0,64,56,fill);
                    if(i===2||i===3){
                        R(g,36,0,1,12,'#5f4544');
                        L(g,[[34,10],[39,10],[44,15],[29,15]],'#945446',true);
                        oval(g,36,15,6,1.6,'#fff4cd');
                    }
                    if(i===4){R(g,8,26,22,16,'#253457');R(g,10,28,18,12,'#93c4f8')}
                    if(i%2===0){
                        R(g,0,42,64,14,'#352f4375');R(g,43,35,8,8,'#5c4543');
                        for(let j=-2;j<=2;j++)L(g,[[47,36],[46+j*4,26+Math.abs(j)*3]],'#3e4247',false,2);
                    }
                    for(let x=0;x<64;x++){
                        if(x>7+i*3&&x<60-i*2)continue;
                        R(g,x,1,1,54,'rgba(37,34,54,'+(.33+.16*Math.sin(x*1.23))+')');
                    }
                    R(g,0,0,64,5,'#191c346e');g.restore();
                }
            });
            const condenser=A.textured(80,48,g=>{
                R(g,0,0,80,48,'#c2c5c3');oval(g,25,24,20,20,'#434857');
                for(let x=0;x<36;x+=3){
                    const h=Math.sqrt(19*19-(x-18)**2);
                    R(g,x+7,24-h,1,2*h,'#989fa8');
                }
                oval(g,25,24,5,5,'#9197a3');
                R(g,49,3,1,42,'#89888a');R(g,56,9,16,5,'#477999');R(g,68,9,4,5,'#b84336');
                for(let j=0;j<5;j++)R(g,55,26+j*2,18,1,'#717688');
            });
            function unit(x,y){
                for(const d of [-.31,.31]){
                    slab(x+d,y,.257,.053,.058,.53,steel);
                    rod([x+d,y-.28,0],[x+d,y,.46],.027,steel,null,4);
                }
                slab(x,y+.324,.294,.94,.59,.397,'#bbc4d3',S.ivory);
                plane(x,y+.324,.5,.916,.563,condenser,0,true);
            }
            function balcony(x,y,style,paint){
                slab(x,y+.007,.58,3.04,.196,1.22,edge,S.plaster);
                slab(x,y+.36,1.116,2.96,.53,.115,paint,S.plaster);
                // A wider ledge on the planted balconies keeps pots inside the rails.
                slab(x,y+.635,style===0?.95:1.116,3,.071,style===0?.482:.15,edge);
                slab(x,y+1.13,1.116,3,.067,.066,'#a6c3c8');
                for(let j=-5;j<=5;j++)slab(x+j*.289,y+.887,1.116,.036,.475,.042,steel);
                for(const d of [-1,1]){
                    slab(x+d*1.418,y+.36,.546,.141,.53,1.11,paint,S.plaster);
                    slab(x+d*1.418,y+1.13,.55,.054,.06,1.14,steel);
                    slab(x+d*1.418,y+.87,.57,.039,.53,.04,steel);
                }
                if(style===0){
                    for(const d of [-.99,-.46,.89]){
                        cylinder(x+d,y+.746,.846,.165,.121,.157,'#ca7951','y',null,7);
                        add(new T.IcosahedronGeometry(.239),x+d,y+.953,.846,d,null,'#59865e');
                    }
                }else if(style===1){
                    slab(x+.46,y+.704,1.227,1.23,.92,.068,'#e9c7b2',S.quilt);
                    cylinder(x+.46,y+1.136,1.161,.104,.104,1.23,'#e9c7b2','x',S.quilt,8);
                }else{
                    for(const d of [-1,1])slab(x+d*1.3,y+2.46,.49,.046,.053,1.02,steel);
                    slab(x,y+2.46,.978,2.65,.048,.045,steel);
                    slab(x-.62,y+1.941,.978,.94,1.067,.04,style===2?'#f0c3a7':'#acc6e3',S.linen);
                    slab(x+.294,y+2.082,.975,.57,.792,.041,'#dbdfd0',S.linen);
                }
            }
            for(const {side,end,z,paint,rooms} of blocks){
                const w=bay*5,h=storey*rooms.length,roof=ground+h,cx=end+side*w/2;
                local(cx,z,0,()=>{
                    box(0,ground+h/2,-3.4,w,h,6.8,S.plaster,paint);
                    slab(0,ground+.41,.012,w,.82,.059,'#c3b0bc',S.brick);
                    slab(0,roof+.085,-3.4,w+.42,.18,7.24,edge,S.plaster);
                    slab(0,roof+.265,-.06,w,.295,.15,paint,S.plaster);
                    for(const x of [-8.747,-1.788,8.747]){
                        cylinder(x,ground+h/2,.105,.065,.065,h,'#a1aabd','y',null,6);
                        for(let row=0;row<rooms.length;row++)slab(x,ground+row*storey+.85,.09,.173,.069,.18,steel);
                    }
                    // West roof stays low beneath the moon. An aerial rises over the stair head.
                    const hatch=side*4.34;
                    slab(hatch,roof+.98,-3.14,3.29,1.73,3.01,paint,S.plaster);
                    slab(hatch,roof+1.877,-3.14,3.61,.124,3.31,'#626877');
                    slab(hatch,roof+1.16,-1.61,1.23,.54,.083,'#202c40',null,true);
                    const mast=hatch-1.074;
                    slab(mast,roof+2.923,-2.31,.066,2.09,.066,steel);
                    slab(mast,roof+3.616,-2.31,2.16,.055,.049,steel);
                    for(let j=0;j<5;j++)slab(mast-.96+j*.427,roof+3.616,-2.31,.05,.048,1.43-j*.17,steel);
                    if(side>0){
                        const x=-4.67;
                        for(const d of [-.776,.776]){
                            slab(x+d,roof+.721,-1.972,.058,1.137,.065,steel);
                            rod([x+d,roof+.162,-.72],[x+d,roof+1.286,-1.972],.046,steel);
                        }
                        add(new T.BoxGeometry(1.73,.089,1.733).rotateX(.733),x,roof+.746,-1.36,0,S.vent,'#90bdef');
                        cylinder(x,roof+1.394,-1.972,.219,.219,1.984,'#e1e7ed','x',S.ivory,10);
                    }
                    for(const [row,line] of rooms.entries()){
                        const y=ground+row*storey;
                        slab(0,y+2.985,.027,w,.085,.096,'#929ba5',S.plaster);
                        // High, narrow landing windows on the gable facing the bicycle shed.
                        if(row<rooms.length-1)local(-side*w/2,-3.57,-side*P/2,()=>{
                            slab(0,y+2.88,.042,1.144,1.52,.1,'#526079');
                            slab(0,y+2.88,.099,.972,1.36,.03,row%2?'#a08267':'#222e48',null,true);
                            for(const dy of [-.225,.225])slab(0,y+2.88+dy,.136,1.02,.065,.058,steel);
                        });
                        for(let c=0;c<5;c++){
                            const x=side*(c-2)*bay;
                            if(!row&&c===1){
                                slab(x,y+1.165,.084,1.96,2.33,.173,'#364359');
                                for(const d of [-.425,.425]){
                                    slab(x+d,y+1.081,.192,.788,2.16,.062,'#627b76');
                                    slab(x+d,y+1.49,.233,.57,.86,.027,'#a27950',null,true);
                                }
                                slab(x,y+2.388,.622,2.74,.146,1.281,edge,S.plaster);
                                slab(x,y+2.28,1.05,.705,.09,.157,'#ffdf9a',null,true);
                                continue;
                            }
                            const open=row>0&&(side<0?c===0||c===2:c===1||c===3);
                            const ww=open?2.4:1.95,wh=open?2.314:1.535,cy=y+2.486-wh/2;
                            slab(x,cy,.055,ww+.161,wh+.16,.14,'#555c71');
                            const glass=new T.PlaneGeometry(ww,wh),uv=glass.attributes.uv;
                            for(let j=0;j<uv.count;j++)uv.setX(j,(Number(line[c])+.025+.95*uv.getX(j))/6);
                            add(glass,x,cy,.139,0,panes,'#ffffff',true);
                            slab(x,y+2.054,.174,ww+.043,.069,.068,steel);
                            for(const d of [-1,1])slab(x+d*ww/6,cy,.173,.068,wh,.067,steel);
                            if(open)balcony(x,y,(row+c+(side>0?1:0))%4,paint);
                            else{
                                slab(x,y+.895,.175,ww+.31,.11,.36,edge,S.plaster);
                                if(row&&(c+2*row)%3!==1)unit(x+side*.546,y+.17);
                            }
                        }
                    }
                });
            }
            // A shallow corrugated roof, propped up at the eaves, and two roadsters.
            slab(-.33,ground+1.333,shedZ,6.85,2.666,.2,'#c1978c',S.brick);
            for(const x of [-3.53,-.33,2.87])cylinder(x,ground+1.14,shedZ+2.028,.056,.068,2.28,steel,'y',null,6);
            const roof=new T.BoxGeometry(6.992,.13,2.517,7,1,2).rotateX(.156);
            add(roof,-.33,ground+2.495,shedZ+1.09,0,S.roof,'#8accc9');
            slab(-.33,ground+2.209,shedZ+2.028,6.917,.117,.114,steel);
            slab(.91,ground+2.112,shedZ+2.028,1.21,.087,.105,'#ffdfa7',null,true);
            glow(.91,ground+2.09,shedZ+2.09,2.96,1.42,'#ffc374',.41);
            for(const [x,a,c] of [[-2.05,-.296,'#be8264'],[1.324,.23,'#769f95']]){
                local(x,shedZ+1.51,a,()=>{
                    for(const u of [-.58,.58]){
                        add(new T.TorusGeometry(.335,.035,4,14),u,ground+.37,0,0,null,'#222333');
                        add(new T.TorusGeometry(.3,.014,3,14),u,ground+.37,0,0,null,edge);
                    }
                    const back=[-.58,ground+.37,0],seat=[-.253,ground+.903,0],pedal=[0,ground+.32,0],neck=[.364,ground+.856,0];
                    for(const [p,q] of [[back,seat],[back,pedal],[pedal,seat],[seat,neck],[pedal,neck],[[.58,ground+.37,0],[.275,ground+1.065,0]]])
                        rod(p,q,.029,c,null,4);
                    slab(-.253,ground+.93,0,.295,.081,.225,'#322934');
                    slab(.276,ground+1.065,0,.049,.054,.478,steel);
                    if(a>0)slab(.564,ground+.902,0,.367,.233,.342,'#cbbaa7',S.vent);
                });
                shadow(x,shedZ+1.51,2.62,1.061,.69).position.y=ground+.024;
            }
            // Keep the service wires anchored above the lane, below the main sightline.
            for(const [x,dir] of poles){
                const u=x+dir;
                cylinder(x,ground+3.42,wireZ,.079,.134,6.84,'#c5bcb1','y',S.plaster);
                slab(x,ground+6.606,wireZ,.115,.082,.881,steel);
                rod([x,ground+4.142,wireZ],[u,ground+4.947,wireZ+.76],.052,steel);
                cylinder(u,ground+4.88,wireZ+.76,.107,.316,.198,'#808899','y',null,8);
                add(new T.SphereGeometry(.167,8,5),u,ground+4.768,wireZ+.76,0,null,'#ffe3a5',true);
                glow(u,ground+4.76,wireZ+.76,3.31,2.8,'#ffae58',.64);
            }
            for(const offset of [-.339,.339]){
                const ends=poles.map(([x])=>[x,ground+6.67,wireZ+offset]);
                for(const [i,{end,side,z}] of blocks.entries()){
                    const x=end+side*bay,z0=z+.48+offset;
                    if(offset<0)slab(x,ground+7.07,z+.42,.083,.097,.887,steel);
                    curve([ends[i],[(x+ends[i][0])/2,ground+6.23,(z0+ends[i][2])/2],[x,ground+7.11,z0]],.016,'#232836');
                }
                curve([ends[0],[-.49,ground+5.97+offset*.2,wireZ+offset],ends[1]],.018,'#232836');
            }
            // A garden behind the cycle shed breaks up the gap between the two gable ends.
            slab(-.32,ground+.955,-29,8,1.91,.312,'#765850',S.brick);
            slab(-.32,ground+1.97,-29,8,.12,.398,steel,S.plaster);
            for(const [x,z,h] of [[-4.84,-11.43,6.79],[6.63,-18.93,7.065],[9.29,-11.65,6.22],
                [-1.66,-25.68,6.54],[1.733,-27.02,4.73]]){
                const tree=Trees.create(Math.round(x*1519),h);
                tree.position.set(x,ground,z);scene.add(tree);
                shadow(x,z,4.25,4.25,.58).position.y=ground+.024;
            }
        }
        let door;
        interact('flatExit',1.18,4.72,1.58,['回到三楼楼梯间','回到三楼楼梯间'],()=>{
            door=Stairwell.door301(k,1.18,0,4.72,P,true);
            solid(1.18,4.55,1.15,.39,2.3);
        });
        let prev=null;
        function update(time,state,dt){
            dt=dt??(prev===null?0:Math.min(.08,time-prev));prev=time;
            door.update(time);
            for(const tick of ticks)tick(time,dt,state);
        }
        model={objects,sky,get heatTime(){return heatTime},on,use,hasCan,takeCan,frameFridge,near,update,reflectHome:mirrors.reflect,openDoor:door.open};
        return model;
    }
    return {floor,zone,cameraBank,footing,build,stories:notes};
})();
