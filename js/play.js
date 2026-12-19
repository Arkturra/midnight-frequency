// Short playable interludes. Geometry is created lazily in the active WebGL context.
const Play=(()=>{
    const T=THREE,A=Art,PI=Math.PI;
    function carriage(){
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,4/3,.035,36);
        scene.background=new T.Color('#101721');
        const make=(geo,x,y,z,c,tex,lit=false)=>{
            const obj=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,map:tex||null,vertexColors:lit}));
            obj.position.set(x,y,z);scene.add(obj);return obj;
        };
        // Bake the warm light strips and the darker undersides into the low-poly panels.
        function box(x,y,z,w,h,d,c,m,emissive=false){
            const geo=new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/.45)),Math.ceil(h/.7),Math.ceil(d/.55));
            const col=[],{normal:n,position:p}=geo.attributes;
            for(let i=0;i<p.count;i++){
                const u=Math.abs(x+p.getX(i)),v=y+p.getY(i),s=z+p.getZ(i);
                const pool=.84+.16*Math.cos(2.61*s);
                const value=emissive?1:pool*(.52+.24*n.getY(i)+.08*n.getZ(i)+.14*v)
                    *(1-.39*Math.max(0,u-1))*(.82+.21*Math.cos((u-.6)*3));
                col.push(value*.89,value,value*1.03);
            }
            geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
            return make(geo,x,y,z,c,m,true);
        }
        const rod=(x,y,z,r,h,c)=>make(new T.CylinderGeometry(r,r,h,8),x,y,z,c);
        const sign=(msg,sub)=>A.textured(320,64,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#142927');
            A.text(g,msg,15,32,27,'#f4d19b');
            A.text(g,sub,16,54,14,'#9bdac6',true,'Consolas');
            for(let i=0;i<64;i+=3)A.rect(g,0,i,w,1,'#09111138');
        });
        const route=A.textured(192,118,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#eadbb5');
            A.rect(g,0,0,w,25,'#4b7672');
            A.text(g,'城市轨道交通     02',7,19,17,'#f2eddb');
            for(const [p,c] of [[[[0,67],[55,67],[87,35],[136,35],[173,72],[192,72]],'#bb6a42'],
                [[[40,100],[75,67],[118,67],[170,15]],'#58836c'],[[[90,0],[90,44],[140,94],[180,94]],'#6883a1']]){
                A.path(g,p,c,false,5);
                for(const [x,y] of p){A.rect(g,x-4,y-4,8,8,c);A.rect(g,x-2,y-2,4,4,'white')}
            }
            A.text(g,'NIGHT SERVICE   00:17',7,113,13,'#384550',true,'Consolas');
            A.grain(g,w,h,1400,.22);
        });
        const fabric=A.textured(64,64,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#82adab');
            for(let i=0;i<64;i+=4){
                A.rect(g,i,0,1,64,'#5b887e');
                A.rect(g,0,i,64,1,'#aac8c0');
            }
            for(let i=0;i<6;i++)for(let j=0;j<6;j++){
                const x=12*i+6*(j%2);
                A.path(g,[[x,j*12],[x+3,j*12+3],[x+6,j*12]],j%3?'#668583':'#cfbb85',false,2);
            }
            A.grain(g,w,h,900,.21);
        });
        const glass=A.textured(96,96,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#162937');
            A.path(g,[[0,70],[96,44],[96,70],[0,96]],'#52677940',true);
            for(let i=0;i<3;i++)A.rect(g,8+30*i,9,23,3,'#97a7a650');
            A.rect(g,4,59,88,1,'#8ba3a340');
            A.grain(g,w,h,260,.17);
        });
        box(0,2.33,-3.802,2.14,.487,.093,'#393e3a');
        const next=sign('下一站   千禧街口','02   /   QIANXI JIEKOU');
        const board=make(new T.PlaneGeometry(2.06,.405),0,2.33,-3.75,'white',next);
        const arriving=sign('到站   千禧街口','PLEASE MIND THE GAP');
        const mat=Surfaces.rubber.clone();mat.wrapT=mat.wrapS=T.RepeatWrapping;mat.repeat.set(2,7);mat.needsUpdate=true;
        box(0,-.08,0,3.6,.16,11,'#9c9886',mat);
        box(0,2.84,0,3.61,.16,11,'#d5cbb6',Surfaces.ivory);
        box(0,1.37,-3.95,3.53,2.79,.19,'#cec2a4',Surfaces.ivory);
        box(0,1.04,-3.85,1.74,2.127,.08,'#303632');
        for(let j=0;j<6;j++){
            const z=-3.5+j*1.57;
            box(0,2.742,z,3.53,.041,.038,'#736c5b');
            if(j%2===0)box(0,2.741,z+.58,.62,.048,.86,'#706e66',Surfaces.vent);
        }
        for(const d of [-1,1]){
            box(d*.411,1.04,-3.792,.8,2.07,.083,'#afbbb5',Surfaces.satin);
            box(d*.411,1.41,-3.748,.628,.93,.038,'#202a2c');
            box(d*.411,1.41,-3.726,.561,.852,.018,'white',glass,true);
            box(d*.411,.17,-3.736,.779,.25,.033,'#848783',Surfaces.steel);
            box(d*.411,.781,-3.736,.8,.136,.033,'#b89a5b');
            box(d*.093,.79,-3.705,.039,.247,.057,'#d9d0ad');
            box(d*1.254,1.72,-3.817,.776,.944,.087,'#686d60');
            make(new T.PlaneGeometry(.717,.865),d*1.254,1.72,-3.764,'#d4cbb0',d<0?route:Prints.get('metro'));
            box(d*1.264,.86,-3.815,.75,.112,.067,'#518076');
            box(d*.78,2.716,0,.268,.097,11,'#625c4c');
            for(let j=0;j<6;j++)box(d*.78,2.653,-3.05+j*1.52,.182,.046,1.446,'#fff0c7',null,true);
            box(d*1.78,.617,0,.106,1.235,11,'#ded8c2',Surfaces.ivory);
            box(d*1.78,2.42,0,.106,.82,11,'#ded8c2',Surfaces.ivory);
            box(d*1.693,2.047,0,.088,.058,11,'#a98c61');
            box(d*1.693,1.226,0,.091,.061,11,'#667370');
            box(d*1.69,2.58,0,.211,.136,11,'#837c65',Surfaces.vent);
            for(let j=0;j<7;j++){
                const z=-3.29+j*.998;
                box(d*1.77,1.603,z,.066,1.026,1,'white',glass,true);
                box(d*1.71,1.604,z+.499,.176,1.22,.106,'#bcc5b8');
                box(d*1.45,.304,z,.58,.57,.98,'#374947',Surfaces.vent);
                box(d*1.414,.608,z,.704,.159,.965,'#edf0e3',fabric);
                box(d*1.641,.936,z,.15,.563,.965,'#c0d9d0',fabric);
                box(d*1.089,.497,z,.039,.051,.982,'#c1bfa8');
                box(d*1.647,1.206,z,.182,.061,.965,'#3d5048');
                if(j%3===0){
                    rod(d*1.028,1.345,z,.032,2.705,'#a9bcb0');
                    rod(d*1.028,.071,z,.078,.142,'#505b52');
                    rod(d*1.028,1.145,z,.039,.316,'#bc8244');
                }
                const poster=make(new T.PlaneGeometry(.81,.342),d*1.692,2.309,z,'#cabdb2',j%2?route:Prints.get('car',j/2+(d>0?4:0)));
                poster.rotation.y=-d*PI/2;
            }
            rod(d*.71,2.57,0,.033,10,'#474d45').rotation.x=PI/2;
            box(d*1.09,.01,0,.049,.012,9,'#dfa75e');
        }
        const lights=[],straps=[];
        for(const d of [-1,1])for(let j=0;j<10;j++){
            const z=-3.37+j*.675;
            const band=box(d*.71,2.401,z,.032,.326,.055,'#716b59');
            const ring=make(new T.TorusGeometry(.086,.021,5,10),d*.71,2.176,z,'#ead8b0');
            const light=box(d*1.715,1.659,z,.036,.224,.226,j%3?'#728f91':'#e9bd7c',null,true);
            straps.push({d,band,ring});lights.push(light);
        }
        function update(t){
            const travel=Math.min(1,t/5.55);
            board.material.map=t>4?arriving:next;
            let j=0;
            for(const lamp of lights)lamp.position.z=-4.22+((j++%10)*2.66+43*(1-(1-travel)**1.56))%26.6;
            for(const {d,band,ring} of straps){
                const a=Math.sin(t*4.1+.72*band.position.z)*(.12-.059*travel);
                band.rotation.z=a;
                band.position.x=d*.71+Math.sin(a)*.162;
                ring.position.x=d*.71+Math.sin(a)*.339;
            }
            camera.position.set(.23+.038*Math.sin(4*t),1.283+.012*Math.sin(t*12),2.17-t*.236);
            camera.lookAt(.11*Math.sin(t),1.47+.127*travel,-3.77);
        }
        return {scene,camera,update};
    }
    function basketball(level,s,notify,save){
        const root=level.group;
        // Evaluate all channels in sphere coordinates so they remain flush at the UV seam.
        const mat=A.textured(256,128,(g,w,h)=>{
            for(let j=0;j<h;j++)for(let i=0;i<w;i++){
                const lat=((j+.5)/h-.5)*PI,lon=2*PI*(i+.5)/w;
                const y=Math.sin(lat),x=Math.sin(lon)*Math.cos(lat);
                const band=.597+.264*Math.cos(lon*2);
                const dist=Math.min(Math.abs(y),Math.abs(x),Math.abs(Math.abs(lat)-band));
                const dot=(i+(j>>1)%2)%3===0&&j%3===0;
                const panel=y*x>0?'#da6725':'#cd551d';
                A.rect(g,i,j,1,1,dist<.033?'#361d18':dist<.051?'#8e371b':dist<.068?'#fb9046':dot?'#a3421b':panel);
            }
            A.grain(g,w,h,18200,.24);
            g.textAlign='center';A.text(g,'南 塘',96,54,8,'#66311d',true,'SimSun');
            A.rect(g,93,35,3,3,'#4f2f1e');
        });
        mat.wrapS=T.RepeatWrapping;
        const r=.196,gravity=10.2;
        const ball=new T.Mesh(new T.SphereGeometry(r,24,16),new T.MeshLambertMaterial({map:mat,color:'#ffcfa0',emissive:'#3b1706'}));
        const p=ball.position,v=new T.Vector3();
        ball.rotation.set(-.32,.43,.45);root.add(ball);
        const shadow=new T.Mesh(new T.CircleGeometry(.221,12),new T.MeshBasicMaterial({color:'#111520',transparent:true,depthWrite:false}));
        shadow.rotation.x=-PI/2;root.add(shadow);
        const hud=document.getElementById('courtHUD'),meter=hud.querySelector('em');
        const msg=hud.querySelector('span'),number=hud.querySelector('b');
        let held=false,aiming=false,power=0,air=false,scored=false,age=0,side=-1;
        let dribble=null,phase=0,hand=0,walking=false,lift=0;
        const tap=document.getElementById('dribble');
        const bouncing=()=>held&&!aiming&&(dribble??walking);
        function toggle(){
            if(!held||aiming)return;
            dribble=!bouncing();
            if(s.first&&dribble)s.pitch=Math.min(s.pitch,-.41);
        }
        const spot=new T.Vector3(-16.37,r+.02,-2.17);
        const allowed=()=>s.x> -25.6&&s.x< -9.65&&s.z> -8.93&&s.z<7.8;
        function reset(){
            held=aiming=air=false;hud.hidden=true;lift=0;
            p.copy(spot);v.set(0,0,0);
        }
        reset();
        function follow(){
            const a=s.first?s.yaw:PI-s.angle;
            if(s.first){
                p.set(s.x+Math.sin(a)*.68+Math.cos(a)*.276,1.01+s.pitch*.38,s.z-Math.cos(a)*.68+Math.sin(a)*.276);
            }else{
                const fall=Math.sin(PI*phase),reach=.72+.275*fall,forward=.126-.112*fall;
                p.set(s.x+Math.sin(s.angle)*forward+Math.cos(s.angle)*reach,.854,s.z+Math.cos(s.angle)*forward-Math.sin(s.angle)*reach);
            }
        }
        function pickup(){
            held=true;aiming=air=false;hud.hidden=false;power=phase=hand=0;dribble=null;
            side=s.z<-.55?-1:1;follow();
            if(!matchMedia('(pointer:coarse)').matches)notify('移动时自动运球 · G 拍球或收球 · 空格蓄力');
        }
        function drop(){
            if(!held)return;
            held=aiming=false;hud.hidden=true;v.set(0,0,0);air=true;age=0;
        }
        function begin(){if(held&&!aiming){aiming=true;phase=power=0}}
        function release(){
            if(!aiming||!held)return;
            const x=-17.7,z=-.55+side*6.23;
            p.set(s.x,1.42+lift,s.z);
            const distance=Math.hypot(x-p.x,z-p.z);
            const span=.94+.044*distance;
            const strength=1+(power<.54?(power-.54)*.75:power>.76?(power-.76)*.91:0);
            v.set((x-p.x)/span*strength,(3.053-p.y)/span+.5*gravity*span,(z-p.z)/span*strength);
            age=0;scored=false;air=true;held=aiming=false;hud.hidden=true;
            // Face the basket for the release without yanking the player's camera.
            if(!s.monitor)s.angle=Math.atan2(x-s.x,z-s.z);
        }
        const hoopNormal=new T.Vector3();
        function step(dt){
            const oldY=p.y;
            v.y-=gravity*dt;
            p.addScaledVector(v,dt);
            if(p.y<r+.018){
                p.y=r+.018;
                if(v.y< -1.57)Radio.bounce(-v.y);
                v.y=Math.abs(v.y)*.61;
                if(v.y<.34)v.y=0;
                const f=v.y?.817:Math.exp(-dt*2.8);
                v.x*=f;v.z*=f;
            }
            for(const d of [-1,1]){
                const board=-.55+d*6.63,rz=-.55+d*6.23;
                if(Math.abs(p.x+17.7)<1.49&&p.y>2.63&&p.y<4.62&&Math.abs(p.z-board)<.267){
                    const n=Math.sign(p.z-board)||-d;
                    p.z=board+.268*n;if(v.z*n<0)v.z*=-.72;
                }
                const dx=p.x+17.7,dz=p.z-rz,h=p.y-3.053,l=Math.hypot(dx,dz);
                if(oldY>=3.053 && h<0 && l<.205 && !scored){
                    scored=true;level.nets.get(d).hit();s.baskets++;save();Radio.chime();notify('空心入网！  /  已投进 '+s.baskets+' 球');
                }
                if(l>.001&&l<.593&&Math.abs(h)<.245){
                    hoopNormal.set(dx*(1-.35/l),h,dz*(1-.35/l));
                    const separation=hoopNormal.length();
                    if(separation<r+.027){
                        hoopNormal.normalize();p.addScaledVector(hoopNormal,r+.028-separation);
                        const speed=v.dot(hoopNormal);
                        if(speed<0)v.addScaledVector(hoopNormal,-1.6*speed);
                    }
                }
            }
            for(const [key,min,max] of [['x',-25.2,-10.2],['z',-8.48,7.42]]){
                if(p[key]<min||p[key]>max){
                    p[key]=T.MathUtils.clamp(p[key],min,max);v[key]*=-.49;
                }
            }
        }
        function update(dt,move,height=0){
            for(const net of level.nets.values())net.tick(dt);
            lift=height;
            walking=move;
            if(held){
                if(!allowed()){reset();notify('篮球已放回操场');return}
                side=s.z<-.55?-1:1;
                if(lift>0)phase=0;
                follow();
                p.y+=lift;
                const bounce=!lift&&bouncing();
                if(bounce||phase>0){
                    const next=phase+dt*(walking?1.88:1.58);
                    if(phase<.5&&next>=.5)Radio.bounce(4.15);
                    phase=next>=1?(bounce?next-1:0):next;
                    const fall=phase<.5?2*phase:2-2*phase;
                    p.y-=(p.y-r-.018)*fall*fall;
                    ball.rotation.z+=dt*2.7;
                }
                hand=Math.sin(phase*2*PI);
                if(aiming){
                    power=Math.min(1,power+dt*.96);
                    p.y+=Math.min(1,power*4)*(s.first?.142:.43);
                }
                const label=bounce?'收球':'拍球';
                if(tap.firstChild.nodeValue!==label){
                    tap.firstChild.nodeValue=label;tap.setAttribute('aria-label',label);
                    tap.setAttribute('aria-pressed',String(bounce));
                }
                tap.disabled=aiming;
                meter.style.width=(100*power)+'%';
                number.textContent='入篮 '+s.baskets;
                msg.textContent=(side<0?'北篮':'南篮')+'  /  '+(aiming?'浅色区松开':bounce?'运球中 · G 收球':'空格蓄力');
            }else if(air){
                age+=dt;
                for(let t=dt;t>0;t-=.006)step(Math.min(t,.006));
                ball.rotation.x+=dt*v.z/r;ball.rotation.z-=dt*v.x/r;
                if(age>7 || (p.y<r+.025&&v.length()<.05)){air=false;p.y=r+.018}
            }
            shadow.position.set(p.x,.022,p.z);shadow.material.opacity=.57/(1+p.y*.78);
            shadow.scale.setScalar(1+p.y*.19);
        }
        return {update,begin,release,drop,pickup,reset,toggle,position:p,get hand(){return hand},get held(){return held},get aiming(){return aiming},
            canTake:()=>!held&&allowed()&&(!air||age>.56)&&p.y<1.93&&Math.hypot(s.x-p.x,s.z-p.z)<1.91};
    }
    function paperPlane(level,s,camera){
        const {model,shade}=level.glider,root=level.group;
        // Read the actual tabletop after the editor has applied the desk transform.
        if(level.entries.get('desk0-0')?.node.visible===false)return null;
        root.attach(model);root.attach(shade);
        const p=model.position,home=p.clone(),rest=model.quaternion.clone(),scale=model.scale.clone();
        const homeShadow=shade.position.clone(),shadowScale=shade.scale.clone();
        const hand=new T.Vector3(),release=new T.Vector3(),from=new T.Quaternion(),to=new T.Quaternion();
        let state='home',age=0,heading=0,speed=0,climb=0,turn=0,handScale=1;
        const windup=.145;
        const clamp=T.MathUtils.clamp;
        function reset(){
            state='home';age=0;
            p.copy(home);model.quaternion.copy(rest);model.scale.copy(scale);
            shade.visible=true;shade.position.copy(homeShadow);shade.scale.copy(shadowScale);
            shade.material.opacity=.44;
        }
        function near(q){
            if(Math.hypot(s.x-q.x,s.z-q.z)>1.6)return false;
            // Don't grab paper through the classroom wall.
            for(let i=1;i<8;i++){
                const t=i/8;
                if(!Station.canWalk(s.x+(q.x-s.x)*t,s.z+(q.z-s.z)*t,.025,1.63))return false;
            }
            return true;
        }
        function action(){
            if(state==='held')return 'throwPlane';
            if(state==='launch'||state==='flight')return null;
            if(near(p))return 'takePlane';
            if(state==='landed'&&near(home))return 'returnPlane';
            return null;
        }
        function carry(feet){
            if(s.first){
                const f=Math.tan(camera.fov*PI/360)/camera.zoom;
                // Keep the held model on the near side of the desk when looking down.
                const distance=.42;
                p.set(.54*f*Math.min(1,camera.aspect*.75),-.46*f,-1).multiplyScalar(distance).applyQuaternion(camera.quaternion).add(camera.position);
                model.rotation.set(-s.pitch-.045,PI-s.yaw-.12,-.08,'YXZ');
                model.scale.setScalar(Math.min(.47,f*.63*camera.aspect,f*.63));
            }else{
                const a=s.angle,sn=Math.sin(a),cs=Math.cos(a);
                p.set(s.x-.61*cs+.08*sn,feet+.735,s.z+.61*sn+.08*cs);
                model.rotation.set(-.45,a+.15,.21,'YXZ');model.scale.setScalar(1);
            }
        }
        function interact(feet){
            const target=action();
            if(target==='returnPlane'){reset();return}
            if(target==='takePlane'){
                state='held';shade.visible=false;carry(feet);return;
            }
            if(target!=='throwPlane')return;
            heading=s.monitor?s.angle:PI-s.yaw;
            s.angle=heading;
            const pitch=s.monitor ? .10 : clamp(s.pitch,-.5,.62);
            speed=5.72*Math.cos(pitch*.6);
            climb=1.08+pitch*3.2;
            turn=0;age=0;state='launch';
            hand.copy(p);handScale=model.scale.x;from.copy(model.quaternion);
            const dx=Math.sin(heading),dz=Math.cos(heading);
            // Pull back the release point if the player is throwing against a wall.
            let reach=.49;
            while(reach>-.09&&!Station.canWalk(s.x+dx*(reach+.30),s.z+dz*(reach+.30),.04,feet+1.26))reach-=.06;
            release.set(s.x+dx*reach,feet+1.26,s.z+dz*reach);
            to.setFromEuler(new T.Euler(-Math.atan2(climb,speed),heading,0,'YXZ'));
            Radio.paper();
        }
        function fly(dt){
            age+=dt;
            // Let the first-person prop clear the camera before it reaches full size.
            if(handScale<1&&model.scale.x<1)model.scale.setScalar(T.MathUtils.lerp(handScale,1,T.MathUtils.smoothstep(age,0,.19)));
            // Airspeed bleeds away, then the nose drops as the wings lose lift.
            speed*=Math.exp(-.32*dt);
            climb=T.MathUtils.damp(climb,-.44-.37*Math.max(0,3.6-speed),3.1,dt);
            turn=T.MathUtils.damp(turn,.23*Math.sin(age*3.75),4,dt);
            heading+=turn*dt;
            const dx=Math.sin(heading),dz=Math.cos(heading);
            const nx=p.x+dx*speed*dt,nz=p.z+dz*speed*dt;
            if(speed>.1){
                if(Station.canWalk(nx+dx*.255,nz+dz*.255,.055,p.y+.014)&&Station.canWalk(nx,nz,.06,p.y)){
                    p.x=nx;p.z=nz;
                }else{
                    // Lose forward speed against the obstacle and flutter down on this side.
                    speed=.08;climb=Math.min(climb,0);turn=-turn;
                }
            }
            const support=Station.clearance(p.x,p.z,p.y,.06);
            p.y+=climb*dt;
            if(p.y>Math.min(2.85,support.ceiling-.17)){
                p.y=Math.min(2.85,support.ceiling-.17);climb=-.18;
            }
            const ground=support.ground+.006;
            const height=Math.max(0,p.y-ground);
            const tilt=Math.min(1,height*5);
            model.rotation.set(clamp(-Math.atan2(climb,Math.max(1.12,speed)),-.4,.56)*tilt,
                heading,(-turn*.89+.062*Math.sin(7*age))*tilt,'YXZ');
            shade.position.set(p.x,ground-.002,p.z);
            shade.scale.setScalar(1+height*.25);shade.material.opacity=.44/(1+height*2);
            if(height===0){p.y=ground;state='landed'}
        }
        function update(dt,feet){
            if(state==='held')carry(feet);
            if(state==='launch'){
                const used=Math.min(dt,windup-age);
                age+=used;dt-=used;
                const t=age/windup;
                p.lerpVectors(hand,release,t*t);p.y+=.084*Math.sin(PI*t);
                model.quaternion.slerpQuaternions(from,to,t);
                if(age>=windup){state='flight';shade.visible=true;age=0}
            }
            if(state==='flight'){
                for(let t=dt;t>0&&state==='flight';t-=.01)fly(Math.min(t,.01));
            }
        }
        return {action,interact,update,reset,get held(){return state==='held'},
            get lift(){return state==='launch'?age/windup:state==='flight'?1-T.MathUtils.smoothstep(age,0,.24):0}};
    }
    return {basketball,carriage,paperPlane};
})();
