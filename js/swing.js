// The tree, its bough and the swing share one editor transform.
const LaneSwing=(()=>{
    const T=THREE,V=T.Vector3,PI=Math.PI;
    // Quarter turn about the tree, counterclockwise in plan. The seat faces the open lane.
    const treeId='tree5--19',cx=.14,cz=1.76,axle=3.09,span=.643,yaw=-PI/2;
    const height=.558,length=axle-height,seatWidth=1.286;
    // Keep the tail and the back edge of the seat clear of the window behind the tree.
    const gravity=9.81/length,maxEnergy=gravity*(1-Math.cos(.73));
    const {clamp}=T.MathUtils;
    function branch(fork,bough,h){
        const a=new V(cx,axle+.227,cz-span),b=new V(cx,axle+.227,cz+span);
        const root=new V(.086,3.21,.71),tip=new V(.065,3.51,2.91);
        const crown=new V(-.22,h-.62,2.98),side=new V(-.99,h-.45,2.04);
        bough([fork,new V(.01,3.024,.39),root,a,new V(.115,3.35,1.69),
            new V(.145,3.30,2.13),b,tip,new V(-.05,3.94,3.18),crown],
            [.325,.28,.236,.198,.183,.167,.151,.123,.101,.049]);
        bough([root,new V(.41,3.53,1.17),new V(.65,3.96,1.29),new V(.91,h-.1,1.62)],
            [.156,.114,.085,.035]);
        bough([new V(.12,3.34,1.72),new V(-.34,3.70,1.79),new V(-.59,4.08,1.94),side],
            [.119,.095,.063,.03]);
        bough([tip,new V(.45,3.87,3.01),new V(.74,h-.53,2.69)],[.065,.044,.021]);
        const fringe=new V(-.46,4.165,3.41),inner=new V(-.83,4.06,1.43);
        bough([new V(-.02,3.75,3.12),new V(-.27,3.92,3.24),fringe],[.048,.031,.013]);
        bough([new V(-.38,3.77,1.82),new V(-.60,3.89,1.57),inner],[.041,.026,.012]);
        return [{center:crown,width:1.32},{center:side,width:1.46},
            {center:new V(.72,h-.5,2.27),width:1.34},
            {center:fringe,width:.91,flatten:.49},{center:inner,width:.72,flatten:.49}];
    }
    function materials(){
        let seed=30267;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const wood=Art.textured(192,96,(g,w,h)=>{
            // Bleached fibres on the top. The lip below gets a separate, darker strip.
            const stain=g.createLinearGradient(0,0,w,0);
            for(const [at,c] of [[0,'#785843'],[.14,'#9b7656'],[.46,'#ba9971'],[.84,'#a18160'],[1,'#73513e']])
                stain.addColorStop(at,c);
            g.fillStyle=stain;g.fillRect(0,0,w,h);
            Art.rect(g,0,64,w,32,'#542d2280');
            for(let j=0;j<196;j++){
                const u=rand()*232-54,v=rand()*h,len=rand()*76+14;
                const grain=Array.from({length:9},(_,n)=>{
                    const x=u+len*n/8,warp=Math.exp(-((x-61)**2)/295-(v-27)**2/76);
                    return [x,v+.74*Math.sin(.084*x+v*.34)+(v>27?4:-4)*warp+rand()*.64];
                });
                Art.path(g,grain,j%3?'#45251d54':'#efdeb365',false,.4+rand());
            }
            for(const [x,y] of [[61,27],[144,49],[117,76]]){
                for(let i=3;i>0;i--){
                    g.beginPath();g.ellipse(x,y,i*2.71,i*.94,-.12,0,PI*2);
                    g.strokeStyle='#492e22a0';g.stroke();
                }
                Art.rect(g,x-2,y-1,5,2,'#594133');
            }
            for(const x of [17,175]){
                const ring=g.createRadialGradient(x,32,3,x,32,12);
                ring.addColorStop(0,'#402118ca');ring.addColorStop(.35,'#593828a3');ring.addColorStop(1,'#65472b00');
                g.fillStyle=ring;g.fillRect(x-12,20,24,24);
            }
            for(const y of [4,58,67,88]){
                for(let j=0;j<44;j++)Art.rect(g,rand()*w,y+rand()*4,2+rand()*11,1,
                    j%3?'#e0c79d75':'#5a331f70');
            }
            for(const [u,y,d] of [[0,41,1],[0,15,1],[192,23,-1],[192,51,-1],[0,77,1]]){
                const x=u+d*(14+rand()*13);
                Art.path(g,[[u,y],[x,y+1],[x+6*d,y-1],[x+19*d,y-1],[x,y+2],[u,y+3]],'#452f24ce',true);
            }
        });
        const cord=Art.textured(32,80,(g,w,h)=>{
            Art.rect(g,0,0,w,h,'#b5a280');
            for(let i=-4;i<11;i++){
                const line=(y,col,width)=>Art.path(g,[[0,i*10+y],[w,i*10+y+20]],col,false,width);
                line(0,'#64523b',2.6);line(2,'#e7daba',1.5);line(5,'#817359',.8);
            }
            for(let i=0;i<390;i++)Art.rect(g,rand()*w,rand()*h,1,1+rand()*3,i%3?'#5947363f':'#fff0c166');
        },true);
        return {wood,cord};
    }
    function build(k,tree,x,z){
        const {cylinder,local,add}=k,up=new V(0,1,0);
        const {wood,cord}=materials();
        const frame=new T.Group(),pivot=new T.Group(),seat=new T.Group();
        frame.position.set(cx,0,cz);frame.rotation.y=yaw;
        pivot.position.y=axle;seat.position.y=-length;
        pivot.name='秋千 · 吊绳';seat.name='秋千 · 木座';
        pivot.add(seat);frame.add(pivot);tree.add(frame);
        const timber=new T.MeshLambertMaterial({map:wood,color:'#eadbcc'});
        const rope=new T.MeshLambertMaterial({map:cord,color:'#f1e5cb'});
        const hemp=rope.clone();hemp.vertexColors=true;
        const pin=new T.MeshLambertMaterial({color:'#584337'});
        function piece(parent,geo,x,y,z,mat){
            const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
        }
        // Rounded plank ends and two inset washers.
        const plank=new T.Shape(),w=seatWidth/2,d=.218,r=.065;
        plank.moveTo(-w+r,-d);
        for(const [u,v] of [[w,-d],[w,d],[-w,d],[-w,-d]]){
            const dx=Math.sign(u)*r,dz=Math.sign(v)*r;
            if(u*v<0){plank.lineTo(u-dx,v);plank.quadraticCurveTo(u,v,u,v-dz)}
            else {plank.lineTo(u,v-dz);plank.quadraticCurveTo(u,v,u-dx,v)}
        }
        const board=new T.ExtrudeGeometry(plank,{depth:.058,bevelSegments:1,curveSegments:3,bevelSize:.012,bevelThickness:.012});
        board.rotateX(-PI/2);board.translate(0,-.07,0);
        const {position:p,normal:n,uv}=board.attributes;
        for(let j=0;j<p.count;j++){
            const u=Math.abs(n.getX(j))>.9?p.getZ(j):p.getX(j);
            const v=Math.abs(n.getY(j))>.68?32-130*p.getZ(j):67-302*p.getY(j);
            uv.setXY(j,.5+u/1.32,1-v/96);
        }
        piece(seat,board,0,0,0,timber);
        const knot=new T.MeshLambertMaterial({color:'#78664b'});
        for(const s of [-1,1]){
            const u=s*.547;
            const axis=new V(u-s*span,-length-.082,0);
            const line=new T.CylinderGeometry(.024,.023,axis.length(),9,12,true);
            const st=line.attributes.uv;
            const fibers=[];
            for(let i=0;i<st.count;i++){
                const t=st.getY(i),fade=.91+.14*Math.sin(PI*t)+.07*Math.cos(t*33+s)-.21*(t<.1||t>.94);
                fibers.push(fade,fade,fade*.97);
                st.setY(i,t*7.3);
            }
            line.setAttribute('color',new T.Float32BufferAttribute(fibers,3));
            const strand=piece(pivot,line,(u+s*span)/2,axis.y*.5,0,hemp);
            strand.quaternion.setFromUnitVectors(up,axis.normalize());
            piece(seat,new T.CylinderGeometry(.04,.045,.016,10),u,.005,0,pin);
            piece(seat,new T.CylinderGeometry(.036,.036,.10,9),u,.075,0,knot);
            for(let i=0;i<4;i++)
                piece(seat,new T.TorusGeometry(.036,.011,5,9),u,.034+i*.024,0,rope).rotation.x=PI/2+.093;
            piece(seat,new T.IcosahedronGeometry(.059,0),u,-.119,0,rope);
            piece(seat,new T.CylinderGeometry(.016,.012,.088,6),u+s*.023,-.184,.008,rope).rotation.z=s*.48;
            for(let j=-1;j<=1;j++){
                const end=piece(seat,new T.CylinderGeometry(.007,.001,.057+.018*j,4),
                    u+s*(.05+j*.011),-.243-j*.009,j*.005+.008,j?rope:knot);
                end.rotation.z=s*(.42+.35*j);
            }
            // The upper loops hug the tapered branch. Each hinge hangs through its binding.
            local(x+cx,z+cz+s*span,yaw,()=>{
                const radius=s<0?.207:.16;
                for(let j=-2;j<=2;j++){
                    const wrap=new T.TorusGeometry(radius,.016,6,14);
                    wrap.rotateY(PI/2);
                    add(wrap,j*.028,axle+.227+j*.003,0,0,cord,j%2?'#ebdebb':'#d1c6ae');
                }
                cylinder(0,axle+.052,0,.03,.027,.135,'#655341','y',null,8);
                add(new T.TorusGeometry(.043,.012,6,12),0,axle,0,PI/2,null,'#58534a');
                add(new T.TorusGeometry(.036,.012,6,12),0,axle-.046,0,0,null,'#867763');
            });
        }
        const shade=k.surfaceShadow(x+cx,z+cz,.841,1.97,.68);
        k.solid(x+cx,z+cz,.43,seatWidth,1.65);

        let theta=0,speed=0,brake=null,orbit,tilt,head,pitch;
        const eye=new V(),aim=new V(),origin=new V(),worldRotation=new T.Quaternion();
        function near(level,state,ground){
            const [u,v]=level.point(treeId,x+cx,z+cz);
            const base=Layout.config.levels.river?.[treeId]?.y??0;
            return Math.abs(ground-base)<.18&&Math.hypot(u-state.x,v-state.z)<1.81;
        }
        function mount(){
            orbit=.38;tilt=.026;head=0;pitch=-.092;
            brake=null;speed=.91;
        }
        function stop(){
            if(!brake)brake={angle:theta,speed,elapsed:0,duration:.29+.51*Math.abs(theta)};
        }
        function reset(){
            brake=null;theta=speed=0;pivot.rotation.x=0;
            shade.position.x=x+cx;shade.material.opacity=.68;shade.scale.x=1;
        }
        function tick(t,dt,riding,drive,slow){
            if(!riding){
                theta=.009*Math.sin(t*1.65)+.004*Math.sin(t*2.13);
            }else if(brake){
                // Ease out from the current velocity and return to the foot of the arc.
                const u=Math.min(1,(brake.elapsed+=dt)/brake.duration);
                theta=(1-u)**2*(brake.angle*(1+2*u)+brake.speed*brake.duration*u);
                speed*=Math.exp(-10*dt);
                if(u===1){reset();return true}
            }else{
                // Apply work in the direction of motion. Friction gradually drains
                // it when the rider stops pumping. Short steps keep the arc stable.
                for(let remaining=dt;remaining>0;remaining-=1/120){
                    const h=Math.min(1/120,remaining),before=speed;
                    const energy=.5*speed*speed+gravity*(1-Math.cos(theta));
                    if(drive&&!slow&&energy<.005)speed=.25;
                    const damping=slow?3.6:drive?-.96*(1-energy/maxEnergy):.115;
                    speed-=h*(gravity*Math.sin(theta)+speed*damping);
                    theta+=speed*h;
                    if(before*speed<0&&Math.abs(theta)>.22)Radio.creak(Math.abs(theta));
                }
            }
            pivot.rotation.x=-theta;
            shade.position.x=x+cx-length*Math.sin(theta);
            shade.material.opacity=.65-.39*Math.abs(theta);
            shade.scale.x=1+.33*Math.abs(theta);
            return false;
        }
        function look(dx,dy,first){
            if(first){
                head=clamp(head-dx,-1.64,1.64);pitch=clamp(pitch-dy,-1.17,1.08);
            }else{
                orbit=clamp(orbit-dx,-.505,1.73);tilt=clamp(tilt+dy,-.17,.345);
            }
        }
        const lens=state=>clamp((state.first?74:state.monitor?47:52)+state.fovOffset,32,96);
        function view(camera,actor,shadow,state){
            const lean=theta*.29+.054*speed;
            frame.getWorldQuaternion(worldRotation);
            seat.getWorldQuaternion(actor.quaternion);
            actor.rotateX(lean);
            actor.scale.setScalar(.384);
            actor.position.set(0,-.146,-.023);seat.localToWorld(actor.position);
            actor.visible=!state.first;
            shadow.visible=false;
            const fov=lens(state);
            if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
            if(state.first){
                eye.set(0,1.24,.14).applyQuaternion(actor.quaternion).add(actor.position);
                const a=pitch+theta*.19;
                aim.set(Math.sin(head)*Math.cos(a),Math.sin(a),Math.cos(head)*Math.cos(a));
                aim.applyQuaternion(worldRotation).add(eye);
            }else{
                frame.getWorldPosition(origin);
                const dz=length*Math.sin(theta),dy=length*(1-Math.cos(theta));
                if(state.monitor)eye.set(6.36,3.25,3.12);
                else eye.set(5.1*Math.sin(orbit),1.76+tilt*4.85+dy*.37,5.1*Math.cos(orbit)+dz*.48);
                eye.applyQuaternion(worldRotation).add(origin);
                aim.set(0,(state.monitor?1.76:1.52)+dy*.65,dz*(state.monitor?.62:.86)).applyQuaternion(worldRotation).add(origin);
            }
            camera.position.copy(eye);camera.lookAt(aim);
        }
        return {near,mount,stop,reset,tick,look,view,lens,
            get stopping(){return !!brake},
            get lean(){return theta*.29+.054*speed},
            get kick(){return clamp(.64+theta*.78+speed*.19,.04,1.3)}};
    }
    return {treeId,branch,build};
})();
