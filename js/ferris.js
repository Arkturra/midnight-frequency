// 月湾 · A rear truss keeps the bay completely open in front of the windows.
const Ferris=(()=>{
    const T=THREE,V=T.Vector3,P=Math.PI,turn=2*P;
    const radius=9.18, count=16, step=turn/count, lap=24;
    const iron='#4d5669', enamel='#a9b8b8', cream='#ffe7b8', aqua='#8fd5d2';
    const paint=['#bc6153','#629fa0','#c38e50','#89769c'];
    const polar=(r,a,z)=>[r*Math.sin(a),-r*Math.cos(a),z];

    // Batch the coloured, faceted parts once. Only the gantry, rotor and car
    // transforms are needed at runtime, even with all the little fair lights.
    function batch(){
        const pos=[],rgb=[],idx=[];
        function add(shape,x,y,z,color,lit=false){
            const {position:p,normal:n}=shape.attributes,c=new T.Color(color),start=pos.length/3;
            for(let i=0;i<p.count;i++){
                const l=lit?1:.72+.21*n.getY(i)+.13*n.getZ(i)-.09*n.getX(i);
                pos.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
                rgb.push(c.r*l,c.g*l,c.b*l);
            }
            if(shape.index)for(const i of shape.index.array)idx.push(start+i);
            else for(let i=0;i<p.count;i++)idx.push(start+i);
            shape.dispose();
        }
        function box(x,y,z,w,h,d,c,lit){
            add(new T.BoxGeometry(w,h,d),x,y,z,c,lit);
        }
        function strut(from,to,r,c,lit=false,r2=r){
            const a=new V(...from),b=new V(...to),delta=b.clone().sub(a),mid=b.add(a).multiplyScalar(.5);
            const shape=new T.CylinderGeometry(r2,r,delta.length(),6);
            shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()));
            add(shape,mid.x,mid.y,mid.z,c,lit);
        }
        function ring(r,w,z,c,lit=false,sides=64){
            add(new T.TorusGeometry(r,w,5,sides),0,0,z,c,lit);
        }
        function disc(r,z,d,c,sides=24){
            add(new T.CylinderGeometry(r,r,d,sides).rotateX(P/2),0,0,z,c);
        }
        function finish(){
            const g=new T.BufferGeometry();
            g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
            g.setIndex(idx);
            return g;
        }
        return {add,box,strut,ring,disc,finish};
    }
    function gantry(){
        const m=batch();
        for(const s of [-1,1]){
            for(const [x,z] of [[3.28,-1.68],[2.42,-2.76]]){
                m.box(s*x,-11.07,z,.82,.4,.87,'#75839b');
                m.box(s*x,-10.81,z,.76,.16,.81,iron);
                m.box(s*x,-10.69,z,.71,.09,.76,'#c5b482');
                m.strut([s*x,-10.7,z],[0,0,-1.98],.315,iron,false,.215);
                m.strut([s*x,-10.66,z+.14],[0,0,-1.84],.234,enamel,false,.158);
                m.strut([s*x,-10.55,z+.365],[0,0,-1.68],.029,cream,true);
            }
            for(let i=0;i<5;i++){
                const y=-10.5+i*1.82;
                m.strut([s*3.28*-y/10.7,y,-1.68],[s*2.42*(-y-1.82)/10.7,y+1.82,-2.76],.077,'#647f8a');
            }
        }
        for(const y of [-10.23,-8.45,-5.75])
            m.strut([3.28*y/10.7,y,-1.68],[-3.28*y/10.7,y,-1.68],.115,'#667f95');
        m.disc(.72,-1.87,.81,iron);
        m.disc(.54,-1.33,1.55,enamel);
        // A little crescent and four-pointed stars on the fixed axle cap.
        m.disc(1.19,-.53,.26,iron,40);
        m.ring(1.15,.059,-.39,cream,true,40);
        m.ring(1.02,.026,-.39,aqua,true,40);
        const moon=new T.Shape();
        moon.absarc(-.075,0,.744,.4*P,1.825*P,false);
        moon.quadraticCurveTo(-.51,-.4,-.24,.319);
        moon.quadraticCurveTo(-.148,.58,.155,.707);
        m.add(new T.ShapeGeometry(moon,16),0,0,-.376,'#fff1bc',true);
        for(const [x,y,r] of [[.32,.267,.213],[.704,.028,.096],[.053,-.085,.052]]){
            const star=new T.Shape();
            for(let i=0;i<8;i++){
                const [a,b]=polar(i%2?.28*r:r,i*P/4,0);
                if(i)star.lineTo(a,b);else star.moveTo(a,b);
            }
            m.add(new T.ShapeGeometry(star),x,y,-.369,'#fffce4',true);
        }
        return m.finish();
    }
    function rotor(group,mat){
        const m=batch(),lights=[],colors=[];
        function bulb(at,r,color){
            m.add(new T.OctahedronGeometry(r),...at,color,true);
            lights.push(...at);
            const c=new T.Color(color);colors.push(c.r,c.g,c.b);
        }
        for(const r of [3.43,6.72,8.41,9.18]){
            m.ring(r,.064,-1.2,'#8496b3');
            m.ring(r,.037,-1.133,r===6.72?aqua:cream,true);
        }
        for(let i=0;i<count;i++){
            const a=i*step,b=a+step/2;
            const light=i%2?'#ffe3a5':'#86e7e0';
            m.strut(polar(.8,a,-1.29),polar(radius,a,-1.29),.104,iron,false,.071);
            m.strut(polar(.83,a,-1.16),polar(radius,a,-1.16),.047,light,true);
            for(const j of [0,1]){
                const q=a+j*step;
                m.strut(polar(.88,q,-1.36),polar(3.43,b,-1.36),.044,enamel);
                m.strut(polar(3.43,b,-1.34),polar(6.72,q,-1.34),.044,'#91c0c9');
                m.strut(polar(6.72,q,-1.29),polar(8.41,b,-1.29),.044,enamel);
                m.strut(polar(8.41,b,-1.32),polar(radius,q,-1.32),.051,iron);
            }
            for(let j=0;j<9;j++)bulb(polar(1.51+.57*j,a,-1.074),.091,light);
            for(let j=0;j<7;j++){
                const t=a+j*step/7;
                bulb(polar(8.41,t,-1.048),.094,cream);
                if(j%2===1)bulb(polar(6.72,t,-1.048),.084,aqua);
            }
            bulb(polar(3.43,b,-1.065),.107,'#ffbda6');
            m.strut(polar(radius,a,-1.41),polar(radius,a,.4),.094,iron);
        }
        group.add(new T.Mesh(m.finish(),mat));
        const tint=new T.BufferGeometry();
        tint.setAttribute('position',new T.Float32BufferAttribute(lights,3));
        tint.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        const diffuse=Art.textured(32,32,g=>{
            const l=g.createRadialGradient(16,16,0,16,16,16);
            l.addColorStop(0,'#ffffffee');l.addColorStop(.22,'#ffffff68');
            l.addColorStop(.52,'#ffffff14');l.addColorStop(1,'#ffffff00');
            g.fillStyle=l;g.fillRect(0,0,32,32);
        });
        group.add(new T.Points(tint,new T.PointsMaterial({map:diffuse,size:.76,vertexColors:true,
            transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.66})));
    }
    function cabin(c){
        const m=batch();
        // Octagonal shells leave a wide flat opening at the front.
        const shell=(y,top,base,h,col,lit=false)=>m.add(
            new T.CylinderGeometry(top,base,h,8,1,false,P/8),0,y,0,col,lit);
        m.strut([0,0,-.39],[0,0,.45],.148,'#a2b2c3');
        m.strut([0,0,.45],[0,0,.476],.098,cream,true);
        for(const s of [-1,1]){
            m.strut([0,0,0],[s*.58,-.26,0],.046,iron);
            m.strut([0,0,0],[0,-.28,s*.59],.052,iron);
        }
        shell(-.267,.53,.984,.16,c);
        shell(-.368,.984,.984,.058,cream,true);
        shell(-.418,.971,.955,.049,iron);
        shell(-1.596,.909,.914,.066,cream,true);
        // Recessed window ledge inside the body, visible on the descent.
        shell(-1.548,.879,.878,.040,'#406176');
        shell(-1.521,.846,.85,.016,'#264058');
        shell(-1.717,.916,.84,.206,c);
        shell(-1.842,.835,.71,.068,iron);
        for(let j=0;j<8;j++){
            const [x,z]=polar(.887,(j+.5)*P/4,0);
            if(z<.7)m.strut([x,-1.59,z],[x,-.419,z],.028,'#ffe4b8');
            if(j<2||j>4){
                const [xx,zz]=polar(.887,(j+1.5)*P/4,0);
                m.strut([x,-1.323,z],[xx,-1.323,zz],.023,enamel);
            }
        }
        m.box(0,-1.344,-.51,1.092,.154,.34,'#856666');
        m.box(0,-1.154,-.655,.982,.322,.082,c);
        return m.finish();
    }
    function build(k){
        const group=new T.Group(),wheel=new T.Group();
        group.position.set(15.9,11.26,-18.55);group.rotation.y=-.88;
        k.scene.add(group);
        const mat=new T.MeshBasicMaterial({vertexColors:true});
        group.add(new T.Mesh(gantry(),mat),wheel);
        rotor(wheel,mat);
        const cars=paint.map(c=>{
            const mesh=new T.InstancedMesh(cabin(c),mat,count/paint.length);
            mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
            mesh.frustumCulled=false;
            group.add(mesh);
            return mesh;
        });
        const matrix=new T.Matrix4(),cabinWorld=new T.Matrix4(),target=new V();
        let angle=.12,seat=0,clock=0;
        function update(dt=0){
            clock+=dt;
            angle=(angle-dt*turn/lap)%turn;
            wheel.rotation.z=angle;
            for(let i=0;i<count;i++){
                const a=angle+i*step;
                matrix.makeRotationZ(.018*Math.sin(clock*1.79+i*.71)-.013*Math.sin(a));
                matrix.setPosition(radius*Math.sin(a),-radius*Math.cos(a),0);
                cars[i%cars.length].setMatrixAt(Math.floor(i/cars.length),matrix);
            }
            for(const mesh of cars)mesh.instanceMatrix.needsUpdate=true;
        }
        function board(){
            seat=Math.round(-angle/step)%count;
        }
        function view(camera,time){
            // Follow the selected pivot through the editor's placement transform.
            group.updateWorldMatrix(true,false);
            cars[seat%cars.length].getMatrixAt(Math.floor(seat/cars.length),matrix);
            cabinWorld.multiplyMatrices(group.matrixWorld,matrix);
            const t=turn*time/lap,lift=(1-Math.cos(t))*.5;
            const yaw=-.358-.111*Math.sin(t+.48),pitch=.075+lift*.557;
            camera.position.set(-.035,-.883,.105+.364*lift);
            target.set(Math.sin(yaw),-Math.tan(pitch),Math.cos(yaw)).add(camera.position);
            camera.position.applyMatrix4(cabinWorld);
            camera.lookAt(target.applyMatrix4(cabinWorld));
        }
        update();
        return {update,board,view,leave(){seat=0}};
    }
    return {build};
})();
