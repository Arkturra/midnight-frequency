// The Nantang launch travels on the same water as the two playable quays.
// Local +X is the bow, both landings are alongside the port rail.
const Skiff=(()=>{
    const T=THREE,P=Math.PI,A=Art,S=Surfaces,V=T.Vector3,smooth=T.MathUtils.smoothstep;
    const stops={
        river:{x:18,edge:18,end:20.08,water:-.765,to:'harbor',title:'月湾渡口',sub:'南塘里发船',seconds:5.8},
        harbor:{x:-.67,edge:14,end:16.08,water:Tide.datum,to:'river',title:'南塘里',sub:'月湾渡口发船',seconds:7.4}
    };
    const arrival=place=>{
        const d=stops[place];
        return {x:d.x,z:d.edge-2.62,yaw:place==='harbor'?.085:-.09,angle:P,pitch:place==='harbor'?.137:.035};
    };
    function near(s){
        const d=stops[s.floor];
        return !!d&&Math.abs(s.x-d.x)<1.97&&s.z>d.edge-1.54;
    }
    function slip(k,place){
        const {x,edge,end}=stops[place],{box,cylinder,solid,light,glow}=k;
        light(x,1.7,end-.42,4.7,'#ffc083',.89);
        box(x,-.162,edge+1.04,3.58,.324,2.08,Wharf.boards,'#bbad9c');
        box(x,-.195,end,3.67,.39,.13,Wharf.iron,'#978d73');
        for(const side of [-1,1]){
            const a=x+side*1.67;
            for(const z of [end-.19,edge+.20]){
                cylinder(a,-.37,z,.133,.173,2.75,'#a29476','y',Wharf.post);
                for(const h of [.39,.73,.79,.85])cylinder(a,h,z,.145,.145,.056,'#b59d76','y',S.kraft);
                cylinder(a,1.014,z,.149,.156,.105,'#695c4c','y',Wharf.iron);
            }
            for(const y of [.39,.91])box(a,y,edge+1.04,.078,.081,1.75,Wharf.iron,'#ab9f87');
            box(a,1.2,end-.19,.164,.253,.167,null,'#ffe4aa',0,true);
            box(a,1.35,end-.19,.26,.063,.26,Wharf.iron);
            glow(a,1.21,end-.19,1.23,1.24,'#ffb473',.7);
            solid(a,edge+1,.15,1.91,1.14);
        }
        for(let j=-8;j<=8;j++)box(x+j*.182,.009,end-.118,.178,.018,.14,S.kraft,j%2?'#524940':'#edbd64');
    }
    function hull(k,root){
        const {box,add,rod,finish}=Beacon.shipyard(root);
        const teal='#446b66',brown='#774c35',rim='#b68e5e',wood='#915e3e',dark='#332c2a',red='#903d2e';
        const rail=[[-3.05,.73],[-2.64,1.03],[-1.66,1.14],[1.58,1.14],[2.38,.89],[3.18,.45],[3.54,0]];
        const contour=[...rail,...rail.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
        const curve=x=>.075*Math.max(0,Math.abs(x)-1.55)**1.48;
        function band(y,h,s,t,c){
            const shape=new T.Shape(contour.map(([x,z])=>new T.Vector2(x,-z)));
            const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-P/2),p=geo.attributes.position;
            for(let j=0;j<p.count;j++){
                const f=p.getY(j)>h*.5?t:s;
                p.setXYZ(j,p.getX(j)*f,p.getY(j)+curve(p.getX(j)),p.getZ(j)*f);
            }
            geo.computeVertexNormals();add(geo,0,y,0,c);
        }
        band(-.41,.58,.83,.955,'#4c2f28');band(.17,.34,.955,1,teal);
        band(.51,.06,1,1.008,'#e9d299');band(.57,.12,1,1,wood);
        band(.69,.035,1.01,1.01,rim);
        // The raised gunwales curve up into a short wooden prow.
        for(let i=0;i<contour.length;i++){
            const [a,z]=contour[i],[b,w]=contour[(i+1)%contour.length];
            for(const [h,c,r] of [[.45,dark,.046],[.756,brown,.087],[.852,rim,.043]]){
                rod([a,curve(a)+h,z],[b,curve(b)+h,w],r,c);
            }
        }
        for(let i=0;i<9;i++)box(1.78+i*.15,.727+curve(1.78+i*.15),0,.018,.013,1.98-i*.106,dark);
        for(const d of [-1,1]){
            for(const x of [-2.41,-.32,1.52]){
                const z=(x< -1?1.06:1.14)*d;
                add(new T.TorusGeometry(.197,.071,6,14),x,.49,z+d*.065,'#201e22');
                rod([x,.93,z],[x,.675,z+d*.067],.023,rim);
            }
            box(-.61,.905,d*.886,3.28,.39,.075,brown);
            box(-.615,1.129,d*.886,3.32,.063,.115,rim);
            // Gently arched passenger canopy. Brass window catches and lit shades.
            for(let i=0;i<4;i++){
                const x=-2.23+i*1.08;
                box(x,1.494,d*.862,.089,1.59,.11,brown);
                if(i===3)continue;
                box(x+.54,1.612,d*.834,1,.913,.04,i===1?'#bd7445':'#e5a25f',true);
                box(x+.54,1.914,d*.861,1.01,.045,.069,dark);
                box(x+.54,1.986,d*.865,.032,.231,.078,dark);
                box(x+.54,1.819,d*.87,.046,.93,.061,brown);
                box(x+.54,1.21,d*.897,.111,.044,.032,'#dbb56a');
                for(let j=0;j<4;j++)box(x+.54,1.18+j*.057,d*.877,1,.028,.034,'#ab6a43');
            }
            box(-.62,2.208,d*.88,3.66,.145,.097,teal);
            box(-.62,2.091,d*.898,3.52,.075,.055,rim);
            const arc=new T.BoxGeometry(3.87,.103,1.154).rotateX(.215*d);
            add(arc,-.625,2.407,d*.55,'#374b48');
            box(-.62,2.273,d*1.092,3.97,.073,.082,wood);
            for(let i=-2;i<=2;i++){
                const rib=new T.BoxGeometry(.048,.05,1.175).rotateX(.215*d);
                add(rib,i*.852-.62,2.473,d*.55,'#5c7266');
            }
            for(const x of [-2.23,1.01]){
                box(x,1.054,0,.098,.665,1.71,brown);
                box(x,1.767,d*.411,.069,.731,.75,'#d39653',true);
                box(x,1.794,0,.092,1.09,.063,wood);
                box(x,2.26,0,.099,.34,1.684,teal);
            }
            // A folded canvas awning at each end.
            for(let j=-2;j<=2;j++)box(-.62+d*1.717,2.133,j*.327,.067,.32,.306,j%2?'#315d61':'#2b4c51');
            for(const x of [1.38,2.67]){
                const z=(x>2?.7:1.083)*d;
                rod([x,.78,z],[x,1.32,z],.032,teal);
                if(x<2)rod([x,1.32,z],[2.67,1.32,.7*d],.032,rim);
            }
            rod([2.67,1.32,.7*d],[3.43,1.32,0],.032,rim);
        }
        box(-.625,2.56,0,3.99,.097,.144,'#715441');
        for(const d of [-1,1]){
            rod([-2.96,.8,.59*d],[-2.96,1.6,.59*d],.046,teal);
            box(-2.962,1.57,0,.088,.063,1.23,rim);
        }
        // A bow lantern and the life ring on the transom.
        const lampX=2.54,lampZ=.704;
        rod([lampX,.789,lampZ],[lampX,2.1,lampZ],.041,dark);
        rod([lampX-.065,2.1,lampZ+.04],[2.94,2.1,.26],.043,brown);
        rod([2.84,2.1,.37],[2.84,1.949,.37],.023,brown);
        add(new T.SphereGeometry(.149,10,6).scale(1,1.36,1),2.84,1.772,.37,'#ffbb5c',true);
        for(const h of [1.57,1.97])add(new T.CylinderGeometry(.101,.11,.059,10),2.84,h,.37,red);
        k.glow(2.84,1.77,.37,1.45,1.45,'#ff8d37',.75,root);
        add(new T.TorusGeometry(.294,.075,6,18).rotateY(P/2),-2.996,1.32,0,red);
        for(let j=0;j<4;j++)add(new T.TorusGeometry(.294,.078,6,4,.39).rotateZ(j*P/2).rotateY(P/2),-3,1.32,0,'#f0e5bd');
        finish();
        const label=A.textured(192,37,g=>{
            A.rect(g,0,0,192,37,'#28454b');
            g.textAlign='center';A.text(g,'南 塘  ·  ０６',96,27,23,'#f4d397',true,'SimSun');
            Wharf.scuff(g,192,37,7);
        });
        const mat=new T.MeshBasicMaterial({map:label}),geo=new T.PlaneGeometry(1.38,.265);
        for(const d of [-1,1]){
            const sign=new T.Mesh(geo,mat);sign.position.set(-.62,.956,.93*d);
            sign.rotation.y=d>0?0:P;root.add(sign);
            k.glow(-.62,1.59,d*.931,4.84,2.1,'#ffa257',.29,root);
        }
    }
    function build(k,place){
        const spec=stops[place],{x,end,water}=spec,z=end+1.325;
        const group=new T.Group(),boat=new T.Group();
        group.name='南塘 06 · 夜渡';group.add(boat);k.scene.add(group);hull(k,boat);
        const random=Horizon.random(54);
        // Two wakes spread behind the chine. Horizontal wavelets are broken
        // into small strokes so that they read at 320px as well as native.
        const spray=A.textured(256,128,g=>{
            for(let i=0;i<940;i++){
                const q=random(),v=64+(random()<.5?1:-1)*(11+q*38+random()*(3+q*15));
                g.globalAlpha=(1-q)**.8*(.22+random()*.72);
                A.rect(g,(1-q)*254,v,1+random()*11,1+random()*1.5,i%3?'#d9e6e4':'#87b6bf');
            }
        });
        const wake=new T.Mesh(new T.PlaneGeometry(10,6.6).rotateX(-P/2),new T.MeshBasicMaterial({
            map:spray,transparent:true,blending:T.AdditiveBlending,depthWrite:false
        }));
        group.add(wake);
        const reflection=A.textured(128,96,g=>{
            for(let i=0;i<219;i++){
                const q=random();
                g.globalAlpha=(1-q)*random()*.73;
                A.rect(g,random()*111,q*96,random()*13+2,1.6,'#efaf62');
            }
        });
        const glimmer=new T.Mesh(new T.PlaneGeometry(3.67,4).rotateX(-P/2),new T.MeshBasicMaterial({
            map:reflection,transparent:true,blending:T.AdditiveBlending,depthWrite:false
        }));
        glimmer.position.set(-.5,.031,2.78);group.add(glimmer);
        function pose(t,px,pz,a,speed){
            group.position.set(px,water,pz);
            group.rotation.y=a;
            boat.position.y=.027*Math.sin(t*1.53)+.018*Math.sin(2.31*t);
            boat.rotation.z=.009*Math.cos(t*1.59)+.012*speed;
            boat.rotation.x=.018*Math.sin(t*1.73);
            wake.visible=speed>.015;
            wake.scale.set(.66+speed*.31+.034*Math.sin(t*3.7),1,.94+.064*Math.cos(t*5.92));
            wake.position.set(1.06-5*wake.scale.x,.048,0);
            wake.material.opacity=.77*speed;
            glimmer.scale.x=1+.12*Math.cos(t*3.81);
            glimmer.material.opacity=(place==='river'?.84:.34)*(1-.35*speed);
        }
        function idle(t){pose(t,x,z,0,0)}
        idle(0);
        const point=new V(),goal=new V();
        // Both sides use the actual mooring and the river's centre arch.
        function sail(c,actor,t,u,outbound){
            const river=place==='river',departure=outbound===river;
            const q=departure?u*u*(1.9-.9*u):1-(1-u)**2*(1+.9*u);
            const speed=departure?smooth(u,0,.59):1-smooth(u,.44,1);
            const nearBridge=river?26.02:33;
            const endX=departure?(river?32.65:36):(river?-31:-33);
            const px=departure?x+(endX-x)*q:endX+(x-endX)*q;
            const phase=departure?q:1-q;
            const w=river&&departure?.81:river?.49:.92;
            const v=Math.min(1,phase/w),turn=v*v*(3-2*v);
            // Keep the return shot clear of the willows on the south bank.
            // A smooth inward arc leaves the bridge and the landing tangents level.
            const farBank=river&&!departure;
            const bend=farBank?2.01*smooth(px,-27,-13)*(1-smooth(px,-7,12)):0;
            const slopeAt=f=>f>0&&f<1?6*f*(1-f):0;
            const bendSlope=farBank?2.01*(slopeAt((px+27)/14)/14-slopeAt((px+7)/19)/19):0;
            const pz=z+(nearBridge-z)*turn-bend;
            const slope=(nearBridge-z)*6*v*(1-v)/(w*(endX-x))-bendSlope;
            pose(t,px,pz,-Math.atan(slope),speed);
            boat.updateWorldMatrix(true,false);
            actor.visible=true;
            actor.position.set(1.964,.778,.3);
            boat.localToWorld(actor.position);
            actor.rotation.set(0,group.rotation.y+1.18,0,'YXZ');
            // A short bow view on open water, then a shore-side tracking shot.
            const prow=!river&&!departure&&u<.335;
            if(prow){
                actor.visible=false;
                point.set(1.48,2.01,.19);
                boat.localToWorld(point);
                goal.set(4.6,5.1,2.3);
            }else if(river){
                const gap=smooth(Math.abs(px),24.5,32.5);
                const offset=departure?1.56-3.48*smooth(q,0,.42)-4.79*gap:2.73+4.41*gap;
                point.set(px+offset,1.59+.97*(1-gap),Math.min(29.87,pz+7.19));
                goal.set(px+.32,.39,pz);
            }else{
                point.set(px+(departure?4.1+speed*1.36:3.38+3.61*speed),2.19+2.17*speed,pz+8.97);
                goal.set(px+.28,1.48,pz-.49);
            }
            c.position.copy(point);c.lookAt(goal);
            return speed;
        }
        return {idle,sail};
    }
    return {stops,near,arrival,slip,build};
})();
