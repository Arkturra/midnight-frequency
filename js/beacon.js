// Moon Bay. Everything that floats shares the ocean's waterline.
const Beacon=(()=>{
    const T=THREE,A=Art,P=Math.PI,V=T.Vector3;
    const cream='#d6cdb1',ink='#23333d',red='#b95139',teal='#366b6f';
    // Bake the moonlit hull, fittings and cabin lights together so the whole
    // ferry can rock in the reflection without a draw call per railing.
    function shipyard(parent){
        const positions=[],colors=[],indices=[],up=new V(0,1,0);
        function add(g,x,y,z,color,lit=false){
            const {position:p,normal:n}=g.attributes,start=positions.length/3,c=new T.Color(color);
            for(let j=0;j<p.count;j++){
                const h=p.getY(j)+y,face=Math.max(0,n.getX(j)*.48+n.getY(j)*.78+n.getZ(j)*.31);
                const glow=Math.min(.85,.37+.47*face)*Math.max(.34,Math.min(1,h+.19));
                positions.push(p.getX(j)+x,h,p.getZ(j)+z);
                colors.push(c.r*(lit?1:glow*.81),c.g*(lit?1:glow),c.b*(lit?1:glow*1.2));
            }
            if(g.index)for(const j of g.index.array)indices.push(j+start);
            else for(let j=0;j<p.count;j++)indices.push(j+start);
            g.dispose();
        }
        function box(x,y,z,w,h,d,c,l){add(new T.BoxGeometry(w,h,d),x,y,z,c,l)}
        function rod(a,b,r,c){
            const d=new V(...b).sub(new V(...a)),g=new T.CylinderGeometry(r,r,d.length(),6);
            g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
            add(g,...a.map((v,i)=>(v+b[i])/2),c);
        }
        function finish(){
            const g=new T.BufferGeometry();
            g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
            g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
            parent.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true})));
        }
        return {add,box,rod,finish};
    }
    function ferry(k){
        const quay=new T.Group(),boat=new T.Group(),{add,box,rod,finish}=shipyard(boat);
        k.scene.add(quay);quay.position.set(-10.35,Tide.datum,-16.9);quay.rotation.y=.11;quay.add(boat);
        // Deck plan runs from the flat transom to the stem.
        const half=[[1.54,-4.9],[2.1,-4.2],[2.1,2.4],[1.61,3.54],[.87,4.61],[0,5.19]];
        const outline=[...half,...half.slice(0,-1).reverse().map(([x,z])=>[-x,z])];
        function shell(y,h,s,t,c){
            const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
            const g=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:h}).rotateX(-P/2);
            const p=g.attributes.position;
            for(let j=0;j<p.count;j++){
                const f=p.getY(j)>h*.5?t:s;
                p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f);
            }
            g.computeVertexNormals();
            add(g,0,y,0,c);
        }
        shell(-.48,.72,.8,.95,'#b44437');shell(.24,.69,.95,1,teal);
        shell(.93,.14,1.025,1.025,ink);shell(1.07,.5,1,1.02,cream);
        shell(1.57,.085,1.03,1.03,'#a47542');
        const rail=[];
        outline.forEach(([x,z],i)=>{
            const [u,v]=outline[(i+1)%outline.length],count=Math.ceil(Math.hypot(x-u,z-v)/1.53);
            for(let j=0;j<count;j++)rail.push([x+(u-x)*j/count,z+(v-z)*j/count]);
        });
        rail.forEach(([x,z],i)=>{
            const [u,v]=rail[(i+1)%rail.length];
            rod([x,1.64,z],[x,2.21,z],.026,cream);
            for(const h of [1.88,2.21])rod([x,h,z],[u,h,v],.024,cream);
        });
        function cabin(base,z,w,d,n){
            box(0,base+.869,z,w,1.76,d,cream);
            box(0,base+.24,z,w+.025,.23,d+.025,teal);
            box(0,base+1.795,z,w+.48,.15,d+.5,teal);
            box(0,base+1.883,z,w+.5,.06,d+.53,cream);
            for(const side of [-1,1]){
                for(let j=0;j<n;j++){
                    const cz=z+d*((j+.5)/n-.5),pitch=d/n;
                    box(side*(w/2+.02),base+1.09,cz,.05,.92,pitch-.14,ink);
                    box(side*(w/2+.054),base+1.09,cz,.023,.79,pitch-.25,
                        j%5===2?'#407080':j%2?'#ffcf83':'#fff0b1',true);
                    box(side*(w/2+.08),base+1.31,cz,.03,.045,pitch-.17,ink);
                }
                for(let j=-1;j<=1;j++){
                    box(j*w*.31,base+1.09,z+side*(d*.5+.014),w*.282,.98,.04,ink);
                    box(j*w*.31,base+1.09,z+side*(d*.5+.043),w*.247,.85,.026,j?'#f1b677':'#ffe6a5',true);
                }
            }
        }
        cabin(1.65,-.59,3.29,6.46,7);
        cabin(3.55,1.09,2.68,2.48,3);
        const badge=A.textured(144,30,g=>{
            A.rect(g,0,0,144,30,'#15354a');A.text(g,'月 湾  0 6',12,23,22,'#ffe5af');
        });
        const name=new T.MeshBasicMaterial({map:badge});
        for(const s of [-1,1]){
            const plate=new T.Mesh(new T.PlaneGeometry(1.59,.325),name);
            plate.rotation.y=s*P/2;plate.position.set(s*2.151,1.315,.64);boat.add(plate);
            for(const z of [-3.47,-1.35,2.1]){
                rod([s*2.18,.88,z],[s*2.09,1.79,z],.028,'#af986c');
                add(new T.TorusGeometry(.323,.121,6,13).rotateY(P/2),s*2.245,.83,z,'#19202b');
            }
            for(let i=0;i<8;i++){
                const arc=new T.TorusGeometry(.38,.097,6,4,P/4).rotateZ(i*P/4).rotateY(P/2);
                add(arc,s*2.184,2.135,-2.53,i%2?red:cream);
            }
            box(s*1.34,5.57,2,.16,.22,.18,s===1?'#67fff2':'#ff4539',true);
            k.glow(s*1.75,2.84,-.12,5.5,3.1,'#ffbd6d',.32,boat);
        }
        for(const [y,h,c] of [[4.21,1.33,red],[5.04,.34,cream],[5.43,.48,ink]]){
            add(new T.CylinderGeometry(.55,.55,h,12),0,y,-1.79,c);
        }
        rod([0,5.45,.52],[0,7.58,.52],.055,cream);
        rod([-1,6.39,.52],[1,6.39,.52],.041,cream);
        for(const s of [-1,1]){
            rod([s,6.39,.52],[s*1.31,5.45,.52],.014,ink);
            box(s,6.5,.52,.128,.15,.128,'#ffda91',true);
        }
        // Signal pennants strung between the cabin mast and the bow.
        rod([0,7.35,.52],[0,2.21,5.19],.022,ink);
        for(let i=0;i<9;i++){
            const a=.13+.087*i;
            const flag=new T.ConeGeometry(.215,.46,3).rotateY(P/2).rotateX(P+.53);
            add(flag,0,7.35-5.14*a-.18,.52+4.67*a-.09,[red,cream,'#48c6d2','#ffcc58'][i%4]);
        }
        add(new T.OctahedronGeometry(.114),0,7.61,.52,'#fffab7',true);
        k.glow(0,7.63,.52,1.72,1.72,'#ffdf9e',.78,boat);
        finish();
        const dock=shipyard(quay),cords=[];
        for(const s of [-1,1]){
            const x=2.88,z=s*3.81;
            dock.add(new T.CylinderGeometry(.198,.225,3.55,9),x,.39,z,'#805d49');
            for(const h of [1.43,1.61,2.14])dock.add(new T.CylinderGeometry(.206,.206,.117,9),x,h,z,cream);
            const g=new T.CylinderGeometry(.031,.031,1,6).translate(0,.5,0);
            const rope=new T.Mesh(g,new T.MeshBasicMaterial({color:'#bc9f74'}));
            rope.position.set(x,1.755,z);quay.add(rope);
            cords.push([rope,new V(2.08,1.68,s*2.28)]);
        }
        dock.finish();
        const delta=new V(),up=new V(0,1,0);
        return t=>{
            boat.position.y=.073*Math.sin(1.66*t)+.039*Math.sin(2.39*t);
            boat.rotation.set(.017*Math.cos(t),0,.036*Math.sin(1.63*t+.5));
            for(const [rope,anchor] of cords){
                delta.copy(anchor).applyQuaternion(boat.quaternion).add(boat.position).sub(rope.position);
                rope.scale.y=delta.length();rope.quaternion.setFromUnitVectors(up,delta.normalize());
            }
        };
    }
    function lighthouse(k){
        const isle=new T.Group(),m=shipyard(isle),random=Horizon.random(693);
        k.scene.add(isle);isle.position.set(-20,0,-38);
        for(let j=0;j<36;j++){
            const a=P*2*j/36,r=4.9+random()*1.58;
            const rock=new T.DodecahedronGeometry(1).rotateY(a).scale(1.3+random()*1.82,1.6+random()*1.52,1.87);
            m.add(rock,r*1.2*Math.cos(a)-1,-.92,r*.74*Math.sin(a),j%4?'#434762':'#525873');
        }
        function ring(y,h,r,b,c,l=false){
            m.add(new T.CylinderGeometry(r,b,h,18),0,y,0,c,l);
        }
        ring(.05,2.25,4.18,5.8,'#505168');
        ring(1.45,.65,2.08,2.2,'#777884');
        for(let j=0;j<5;j++){
            ring(2.72+2*j,2,1.67-.122*(j+1),1.67-.122*j,j%2?red:cream);
            const a=.22+j*.42,r=1.62-.122*j;
            m.add(new T.BoxGeometry(.36,.7,.09).rotateY(a),Math.sin(a)*r,2.71+2*j,Math.cos(a)*r,'#ffdf9e',true);
        }
        ring(11.97,.58,1.81,1.1,cream);ring(12.28,.13,1.87,1.87,ink);
        for(let j=0;j<20;j++){
            const a=j*P/10;
            m.box(1.74*Math.sin(a),12.69,1.74*Math.cos(a),.05,.81,.05,ink);
            if(j%4===0)m.box(.96*Math.sin(a),13.35,.96*Math.cos(a),.07,2,.07,ink);
        }
        m.add(new T.TorusGeometry(1.74,.053,4,20).rotateX(P/2),0,13.09,0,ink);
        ring(12.59,.52,1.02,1.06,red);ring(13.59,1.58,.91,.91,'#fff1bc',true);
        ring(14.46,.16,1.29,1.29,ink);ring(15.02,1.01,.09,1.32,red);
        ring(15.89,.89,.04,.05,ink);
        m.box(-3.68,2.13,.26,3.89,2.34,3.26,cream);
        m.add(new T.CylinderGeometry(2.58,2.58,3.69,3).rotateX(-P/2).scale(1,.58,1),-3.68,3.92,.26,'#ae5542');
        m.box(-4.61,4.38,-.53,.36,1.82,.47,cream);
        for(let j=0;j<3;j++)m.box(-4.93+j*1.24,2.31,1.9,.69,.85,.052,'#ffcd7d',true);
        m.finish();
        const halo=k.glow(0,13.56,0,11,11,'#ffd897',.98,isle);
        // Soft, tapering shaft, with no visible polygon at its far end.
        const beam=new T.Mesh(new T.ConeGeometry(3.26,36,24,1,true).rotateZ(P/2).translate(18,0,0),
            new T.ShaderMaterial({
                transparent:true,depthWrite:false,blending:T.AdditiveBlending,
                vertexShader:`varying float d;varying vec3 n,v;
                    void main(){
                        vec4 p=modelViewMatrix*vec4(position,1.);
                        n=normalMatrix*normal;v=-p.xyz;d=position.x/36.;
                        gl_Position=projectionMatrix*p;
                    }`,
                fragmentShader:`varying float d;varying vec3 n,v;
                    void main(){
                        float falloff=pow(1.-clamp(d,0.,1.),1.9);
                        float edge=max(0.,dot(normalize(v),normalize(n)));
                        gl_FragColor=vec4(1.,.872,.65,.49*falloff*sqrt(edge));
                    }`
            }));
        beam.position.y=13.59;isle.add(beam);
        return t=>{
            beam.rotation.y=-.39*t-.52;
            halo.material.opacity=.67+.33*Math.pow(Math.max(0,Math.cos(beam.rotation.y+1.15)),14);
        };
    }
    // Leave open water in front of the bell. With the horizon unobstructed
    // the port to the west and the road bridge to the east frame the fairway.
    function channel(k){
        const T=THREE,scene=k.scene,basalt='#16243a',iron='#2a3450',sky='#617591';
        const lamp='#ffd293',cold='#a4cbd7',oxide='#783f43',signal='#ff7855';
        const works=new T.Group(),m=shipyard(works);
        works.name='月湾 · 西港装卸区';works.position.set(-47,0,-67);works.rotation.y=.36;
        scene.add(works);
        m.box(-4,-.25,0,45,2.03,10,basalt);
        m.box(-4,.81,0,45,.32,10,iron);
        const rnd=Horizon.random(697);
        for(let i=0;i<12;i++){
            const x=-24+i*3.58,h=1.21+1.52*rnd();
            m.box(x,.98+h/2,-1.39,3.47,h,3.6,i%3?iron:basalt);
            m.box(x,h+1.014,-1.39,3.54,.18,3.77,basalt);
            if(i%3!==0)m.box(x,h+.53,.44,2.87,.14,.03,i%2?lamp:cold,true);
            m.box(x,.97,4.7,.16,.27,.16,i%4?lamp:signal,true);
        }
        function crane(x,z,s){
            const p=(u,h,v=0)=>[x+s*u,.98+s*h,z+s*v];
            const rod=(a,b,r,c=oxide)=>m.rod(p(...a),p(...b),s*r,c);
            for(const v of [-.75,.75]){
                for(const d of [-1,1])rod([d*1.9,0,v],[d,4.1,v],.185);
                rod([-1.66,1.13,v],[1,3.86,v],.095);
                rod([1.66,1.13,v],[-1,3.86,v],.095);
            }
            m.box(...p(0,4.13),3.45*s,.55*s,2.25*s,iron);
            m.box(...p(-.15,5.1),2.32*s,1.47*s,1.74*s,oxide);
            m.box(...p(.3,5.36,.89),1.12*s,.37*s,.055*s,lamp,true);
            rod([-1,5.4],[-1.77,10.24],.173);
            rod([.22,5.34],[-1.77,10.24],.164);
            rod([-3.41,6.06],[.67,5.23],.29);
            m.box(...p(-2.96,5.8),1.56*s,1.21*s,1.61*s,basalt);
            rod([-3.4,6.1],[-1.77,10.24],.054,iron);
            rod([-1.77,10.24],[7.06,8.17],.062,iron);
            for(let i=0;i<7;i++){
                const u=i+.06,h=5.01+.4*i;
                rod([u,h],[u+1,h+.4],.121);
                rod([u,h+.72],[u+1,h+1.12],.106);
                rod([u,h+(i%2?.72:0)],[u+1,h+(i%2?.4:1.12)],.065);
            }
            rod([7.06,8.31],[7.06,3.67],.045,iron);
            m.box(...p(7.06,3.54),.51*s,.3*s,.39*s,iron);
            m.box(...p(-1.77,10.36),.24*s,.28*s,.24*s,signal,true);
        }
        crane(-18,2.66,.83);crane(-4,2.75,1.19);crane(8.2,2.73,.81);
        m.finish();

        const crossing=new T.Group(),b=shipyard(crossing);
        crossing.name='月湾 · 海湾斜拉桥';crossing.position.set(12,0,-81);crossing.rotation.y=-.337;
        scene.add(crossing);
        const height=x=>1.08+3.69*T.MathUtils.smoothstep(x,0,24)-2.74*T.MathUtils.smoothstep(x,52,91);
        for(let j=0;j<30;j++){
            const x=3*j,y=height(x),h=height(x+3);
            b.rod([x,y,0],[x+3,h,0],.296,iron);
            b.rod([x,y+.214,.21],[x+3,h+.214,.21],.075,sky);
            if(j%3===0&&j!==12){
                b.box(x,(y-1.39)/2,0,.47,y+1.38,1.12,iron);
                b.box(x,y-.53,0,1.11,.27,1.4,basalt);
            }
            b.box(x,y+.55,0,.058,.61,.052,basalt);
            b.box(x,y+.931,0,.216,.198,.21,j%5?lamp:cold,true);
        }
        for(const x of [21,51]){
            const y=height(x),top=y+9.1;
            for(const d of [-1,1]){
                b.rod([x,-1,d*1.36],[x,top,d*.23],.268,sky);
                for(let i=1;i<=6;i++){
                    const u=x+i*2.35*d;
                    b.rod([x,top-3.37+i*.48,0],[u,height(u),0],.056,sky);
                }
            }
            b.box(x,top-.95,0,.58,1.98,1.03,sky);
            b.box(x,top+.15,0,.27,.31,.29,signal,true);
            b.box(x,.13,0,2.46,2.49,4.25,basalt);
        }
        // The causeway turns out to sea beyond the breakwater.
        b.box(0,-.48,0,9.62,2.06,3.82,basalt);
        b.box(0,.79,0,9.13,.56,3.54,iron);
        b.box(.6,.54,-10.6,2.15,.89,18.9,iron);
        for(let i=0;i<4;i++)b.box(-.26,1.15,-2.4-i*4,.12,.13,.13,lamp,true);
        b.box(-1.96,1.78,.19,1.77,1.47,1.57,sky);
        b.box(-1.96,2.53,.19,2.14,.16,1.81,basalt);
        b.box(-1.96,2.17,1,1.27,.21,.053,lamp,true);
        b.box(-3.98,1.1,1.12,.21,1.57,.22,iron);
        b.box(-3.98,1.93,1.12,.31,.32,.31,'#74ffbf',true);
        // The far abutment meets an industrial island, also seen from the wheel.
        b.box(95,-.33,1,21.72,3.07,13.8,basalt);
        b.box(90,.61,0,9.92,2.48,2.42,iron);
        b.box(97.52,2.66,1.75,8.4,3.42,5.82,iron);
        b.box(97.52,4.48,1.75,8.89,.27,6.1,basalt);
        for(let i=0;i<6;i++)b.box(93.96+i*1.41,3.52,4.7,.84,.33,.11,i%3===0?lamp:cold,true);
        for(let i=0;i<3;i++){
            const z=-2.61+2.49*i;
            b.add(new T.CylinderGeometry(1.14,1.14,5.52,10),91.43,3.73,z,sky);
            b.add(new T.ConeGeometry(1.18,.78,10),91.43,6.88,z,iron);
        }
        b.box(102.14,5.96,-1.63,.72,10.07,.72,iron);
        b.box(102.14,11.13,-1.63,.27,.32,.29,signal,true);
        for(let i=0;i<9;i++)b.box(85+i*2.33,1.33,7.6,.18,.18,.15,lamp,true);
        b.finish();

        // An anchored coastal freighter with a low cargo deck and a lit wheelhouse.
        const cargo=new T.Group(),v=shipyard(cargo);
        cargo.name='外锚地 · 货轮';scene.add(cargo);
        const hull=new T.Shape();
        hull.moveTo(-6.94,-.35);hull.lineTo(6.36,-.35);hull.lineTo(7.79,1.28);
        hull.lineTo(5,1.12);hull.lineTo(4.6,.88);hull.lineTo(-7.38,.88);hull.closePath();
        v.add(new T.ExtrudeGeometry(hull,{depth:2.28,bevelEnabled:false}),0,0,-1.14,basalt);
        v.box(-.27,.095,0,13.45,.31,2.31,oxide);
        for(let i=0;i<5;i++){
            v.box(-2.73+i*1.77,1.22,0,1.69,.68,1.83,[iron,oxide,iron,teal,iron][i]);
            if(i>0&&i<4)v.box(-2.73+i*1.77,1.94,0,1.69,.68,1.83,i%2?oxide:iron);
        }
        v.box(-5.21,1.48,0,2.24,1.35,1.84,sky);
        v.box(-5.08,2.46,0,2.8,.76,2,sky);
        v.box(-5.08,2.89,0,2.97,.13,2.04,basalt);
        for(let j=0;j<4;j++)v.box(-5.93+j*.61,2.53,1.03,.42,.27,.071,lamp,true);
        v.box(-6.36,2.93,0,.64,1.48,.61,oxide);
        for(const [x,h] of [[-4.51,4.15],[6.45,3.09]]){
            v.box(x,h/2,0,.087,h,.096,iron);
            v.box(x,h,0,.15,.19,.14,x>0?signal:cold,true);
        }
        v.finish();cargo.position.set(-8.27,Tide.datum,-64.82);
        const flash=k.glow(6.45,3.09,0,1.02,.86,'#ff9468',.78,cargo);
        return t=>{
            cargo.rotation.y=.24+.044*Math.sin(t*.104);
            cargo.rotation.z=.009*Math.sin(t*.89);
            cargo.position.y=Tide.datum+.068*Math.cos(t*.74);
            flash.material.opacity=.16+.84*Math.max(0,Math.cos(t*2.35))**16;
        };
    }
    function oppositeShore(k){
        const random=Horizon.random(249),positions=[],colors=[];
        function light(x,y,z,c){
            positions.push(x,y,z);colors.push(...new T.Color(c).toArray());
        }
        // Leave wide gaps between the little clusters in the outer bay.
        for(let i=0;i<97;i++){
            const a=2*P*i/97,c=Math.cos(a),s=Math.sin(a),r=63+random()*11;
            const strip=c<0?.26:c>.4?1:.73;
            if(random()>.42+strip*.55||Math.abs(a-P)<1.14)continue;
            const x=r*s,z=r*c,h=1.3+strip*(3.1+random()**2*12),w=3.26+random()*4;
            k.box(x-s*1.9,-.55,z-c*1.9,8.44,1.92,9.43,null,'#17223c',a,true);
            k.box(x,h/2-1,z,w,h,4.4,null,i%3?'#202940':'#333952',a,true);
            if(h>10){
                k.box(x,h-.44,z,w*.54,1.4,2.82,null,'#323952',a,true);
                k.box(x,h+.87,z,.14,1.74,.14,null,'#202940',a,true);
                light(x,h+1.76,z,'#fc7a52');
            }
            for(let y=.71;y<h-1.56;y+=1.09){
                for(let u=.4-w/2;u<w/2-.21;u+=.72){
                    if(random()>.47)continue;
                    light(x+u*c-s*2.26,y,z-u*s-c*2.26,random()<.4?'#b4d6fe':'#ffbe82');
                }
            }
            for(let j=0;j<9;j++)light(x-6*s+(j-4)*c*.83,.53,z-6*c-(j-4)*s*.83,j%3?'#e5b773':'#cc8287');
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        k.scene.add(new T.Points(g,new T.PointsMaterial({vertexColors:true,size:1.44,sizeAttenuation:false})));
    }
    function build(k){
        const drift=k.part('moonFerry','月湾六号渡船',-10.35,-16.9,()=>ferry(k));
        const sweep=k.part('moonBeacon','月湾灯塔',-20,-38,()=>lighthouse(k));
        oppositeShore(k);
        const offshore=channel(k);
        return t=>{drift(t);sweep(t);offshore(t)};
    }
    return {build,shipyard};
})();
