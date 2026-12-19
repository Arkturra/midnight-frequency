// Life in the big tank. One instanced mesh per species, with flexible forked tails.
const Marine=(()=>{
    const T=THREE,A=Art,V=T.Vector3,P=Math.PI,tau=2*P;
    function fishSkin(tang){
        return A.textured(128,64,(g,w,h)=>{
            const fill=(points,c)=>A.path(g,points,c,true);
            const wash=g.createLinearGradient(0,2,0,61);
            for(const [y,c] of (tang?[[0,'#88cfff'],[.23,'#347bff'],[.65,'#1842c0'],[1,'#6fcfff']]:
                [[0,'#10568c'],[.32,'#4fa7c8'],[.52,'#c8f6ff'],[.66,'#eefbff'],[1,'#589fce']]))wash.addColorStop(y,c);
            g.fillStyle=wash;g.fillRect(0,0,w,h);
            if(tang){
                fill([[0,0],[34,0],[61,8],[119,9],[123,20],[91,15],[61,17],[32,32],[0,46]],'#101d50');
                fill([[23,37],[54,17],[91,14],[108,20],[88,26],[74,39],[38,37]],'#101c4c');
                fill([[45,28],[57,19],[78,18],[78,23],[64,30],[48,31]],'#2166dc');
                fill([[0,2],[28,31],[0,61]],'#ffda38');
                fill([[100,33],[78,41],[76,34]],'#121d4a');
                fill([[79,40],[78,34],[84,33]],'#ffce38');
                fill([[20,34],[56,56],[97,56],[65,63],[0,62]],'#07183e');
                A.path(g,[[117,36],[124,34],[128,36]],'#1c305d',false,1);
            }else{
                fill([[0,0],[52,21],[100,23],[127,14],[127,0]],'#175585');
                A.path(g,[[27,30],[78,26],[111,29]],'#f2ffff',false,2);
                for(let j=0;j<6;j++)A.rect(g,51+j*9,22,3,3,'#295777');
                fill([[107,33],[81,43],[90,33]],'#5190a3');
            }
            for(const [r,color] of [[6,'#7abed2'],[5,'#101d35'],[2,'#030b21']]){
                g.fillStyle=color;g.beginPath();g.arc(112,26,r,0,tau);g.fill();
            }
            A.rect(g,113,23,2,2,'#fffde2');
        });
    }
    function fishShape(tang){
        const pos=[],uv=[],col=[],indices=[];
        const h=tang?.268:.12,d=tang?.094:.072;
        const vert=(x,y,z,l)=>{
            const id=pos.length/3;
            pos.push(x,y*h,z*d);uv.push(x+.5,.5+y*.48);
            col.push(l*.79,l*.94,l);return id;
        };
        const profile=tang?[[-.315,.115,.21],[-.218,.46,.48],[-.078,.82,.83],[.116,1,1],[.29,.91,.85],[.426,.54,.51],[.50,.055,.08]]:
            [[-.315,.14,.17],[-.19,.45,.45],[.013,.86,.8],[.186,1,1],[.366,.75,.78],[.488,.095,.11]];
        for(let j=0;j<profile.length;j++){
            const [x,y,z]=profile[j];
            for(let i=0;i<8;i++){
                const a=i*P/4;
                const b=vert(x,Math.sin(a)*y,Math.cos(a)*z,.92+.37*Math.sin(a)+.085*Math.cos(a*2));
                if(j){
                    const c=i===7?b-7:b+1;
                    indices.push(b-8,b,c,b-8,c,c-8);
                }
            }
        }
        function fin(points,l){
            const ids=points.map(([x,y,z=0])=>vert(x,y,z,l));
            for(let i=2;i<ids.length;i++)indices.push(ids[0],ids[i-1],ids[i]);
        }
        const fan=tang?.64:1.15;
        fin([[-.274,.16],[-.493,fan],[-.431,.01],[-.493,-fan],[-.274,-.16]],1.06);
        fin([[-.16,.47],[.07,1.19],[.236,.85]],.84);
        fin([[-.195,-.42],[-.135,-.93],[.022,-.67]],.75);
        for(const v of [-1,1])fin([[.26,-.03,.83*v],[.056,-.4,1.64*v],[.145,-.09,v]],.97);
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
        geo.setIndex(indices);return geo;
    }
    function shoals(scene,rand){
        const clock={value:0},driver=new T.Object3D(),p=new V(),tangent=new V();
        const groups=[];
        for(const tang of [false,true]){
            const paths=[];
            function loop(points,n,speed,spread,size){
                const curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)),true);
                const speedU=speed/curve.getLength();
                for(let j=0;j<n;j++){
                    const angle=rand()*tau,r=Math.sqrt(rand())*spread;
                    paths.push({curve,speedU,phase:j/n*.31+rand()*.016,angle,
                        ax:r*Math.cos(angle),ay:r*Math.sin(angle),length:size*(.76+rand()*.48)});
                }
            }
            for(const sign of [-1,1]){
                const path=(points)=>points.map(([x,y,z])=>[sign*x,y,z*sign]);
                if(!tang){
                    loop(path([[4.65,2.3,-10],[4.25,2.18,-4],[4.5,2.81,4],[5.6,3.8,10],[8.1,2.88,6],[8.5,2.82,-6]]),48,1.25,.74,.51);
                    loop(path([[-6.4,4.6,3],[-2.4,5,4],[2,4.6,3.2],[6.54,4.25,.8],[7.6,5.6,-7],[0,6.2,-8.1],[-7.2,5.04,-6]]),72,1.56,.69,.57);
                }else{
                    loop(path([[4.31,1.75,10],[3.98,1.81,5],[4.21,1.5,-2],[4.8,2.58,-9],[7,3.6,-6],[7.17,2.24,4]]),11,.68,.61,.71);
                    loop(path([[-5.8,3.38,7.5],[-2.7,4.1,6.1],[1,4.8,6.72],[4.89,3.64,8],[6.4,5.13,2],[-1.7,5.3,1],[-6.33,4.47,1.1]]),9,.83,.47,.77);
                }
            }
            const geometry=fishShape(tang);
            geometry.setAttribute('beat',new T.InstancedBufferAttribute(Float32Array.from(paths,a=>a.angle),1));
            const material=new T.MeshBasicMaterial({map:fishSkin(tang),side:T.DoubleSide,vertexColors:true});
            material.onBeforeCompile=shader=>{
                shader.uniforms.swim=clock;
                shader.vertexShader='uniform float swim;attribute float beat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
                    #include <begin_vertex>
                    float sway=swim*(6.4+1.4*cos(beat))+beat-4.8*position.x;
                    transformed.z+=sin(sway)*(.012+.145*pow(.5-position.x,3.));
                    vColor.rgb*=.89+.13*sin(beat+swim*3.+position.x*2.);
                `);
            };
            const mesh=new T.InstancedMesh(geometry,material,paths.length);
            mesh.name=tang?'蓝倒吊':'沙丁鱼群';mesh.frustumCulled=false;
            mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
            groups.push({mesh,paths});
        }
        return time=>{
            clock.value=time;
            for(const {mesh,paths} of groups){
                paths.forEach(({curve,speedU,phase,angle,ax,ay,length},i)=>{
                    const f=(phase+time*speedU)%1;
                    curve.getPointAt(f,p);
                    curve.getTangentAt(f,tangent);
                    driver.position.copy(p);
                    driver.position.x+=ax*tangent.z;
                    driver.position.z-=ax*tangent.x;
                    driver.position.y+=ay+.087*Math.sin(time*1.24+angle);
                    driver.rotation.set(0,-Math.atan2(tangent.z,tangent.x),Math.asin(tangent.y),'YXZ');
                    driver.scale.setScalar(length);driver.updateMatrix();mesh.setMatrixAt(i,driver.matrix);
                });
                mesh.instanceMatrix.needsUpdate=true;
            }
        };
    }
    // A scalloped translucent bell, four horseshoe-shaped organs and drifting oral arms.
    function moonJellies(parent){
        const clock={value:0},creatures=[];
        function animal(tint){
            const pos=[],rgba=[],idx=[],light=new T.Color(tint);
            const vert=(x,y,z,b,a)=>{
                pos.push(x,y,z);rgba.push(light.r*b,light.g*b,light.b*b,a*(b>2.4?.44:.305));return pos.length/3-1;
            };
            function join(k,n){
                for(let i=0;i<n;i++){
                    const a=k+i,b=k+(i+1)%n;idx.push(a-n,a,b,b,a-n,b-n);
                }
            }
            const shell=[[.001,.41,1.6,.55],[.39,.367,1.45,.43],[.71,.267,1.12,.38],
                [.91,.111,1,.36],[1,-.07,1.37,.55],[.97,-.125,2.26,.86],[.89,-.098,1.49,.51],[.73,.026,1.04,.22],[.01,.197,1,.28]];
            for(let j=0;j<shell.length;j++){
                const [r,y,b,a]=shell[j],k=pos.length/3;
                for(let i=0;i<40;i++){
                    const phi=i*tau/40,frill=Math.sin(phi*10);
                    vert(r*Math.cos(phi),y+frill*.044*r**6,r*Math.sin(phi),b+(i%5?0:.5),a);
                }
                if(j)join(k,40);
            }
            function strand(points,width,alpha,brightness){
                const curve=new T.CatmullRomCurve3(points),geo=new T.TubeGeometry(curve,14,width,3,false);
                const p=geo.attributes.position,k=pos.length/3;
                for(let i=0;i<p.count;i++)vert(p.getX(i),p.getY(i),p.getZ(i),brightness,alpha);
                for(const i of geo.index.array)idx.push(k+i);
                geo.dispose();
            }
            for(let j=0;j<4;j++){
                const a=j*P/2;
                strand(Array.from({length:13},(_,i)=>{
                    const f=i*.46+.4;
                    return new V(.26+.17*Math.cos(f),.31,.17*Math.sin(f)).applyAxisAngle(new V(0,1,0),a);
                }),.033,.86,2.65);
            }
            for(let j=0;j<16;j++){
                const a=j*2.4,r=j<4?.27:.79,len=j<4?1.42+.23*Math.sin(a):.53+.61*Math.abs(Math.cos(a*7));
                const pts=Array.from({length:12},(_,i)=>{
                    const f=i/11;
                    return new V(r*Math.cos(a)+.088*Math.sin(a+f*11),-.076-len*f,r*Math.sin(a)+.072*Math.cos(a-f*10));
                });
                strand(pts,j<4?.048:.017,j<4?.56:.57,1.93);
            }
            const geometry=new T.BufferGeometry();
            geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4));geometry.setIndex(idx);
            const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
            m.forceSinglePass=true;
            m.onBeforeCompile=shader=>{
                shader.uniforms.pulse=clock;
                shader.vertexShader='uniform float pulse;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
                    #include <begin_vertex>
                    float phase=pulse*2.+modelMatrix[3].x*3.+modelMatrix[3].z;
                    float wave=sin(phase+position.y*1.4);
                    float f=max(0.,-position.y);
                    transformed.xz*=1.+.095*wave;
                    transformed.y-=.092*wave;
                    transformed.x+=f*.18*cos(phase-f*2.+position.z*3.);
                    transformed.z+=f*.1*sin(phase+f+position.x*3.);
                `);
            };
            return new T.Mesh(geometry,m);
        }
        const cyan=animal('#69ceff'),pink=animal('#f789ff'),lavender=animal('#b1a3ff');
        const halo=A.textured(64,64,g=>{
            const v=g.createRadialGradient(32,32,0,32,32,32);
            v.addColorStop(0,'#fffaff99');v.addColorStop(.52,'#a4caff40');v.addColorStop(1,'#475aff00');
            g.fillStyle=v;g.fillRect(0,0,64,64);
        });
        const lights=[0x628dff,0xf244ff,0x8a67ff].map(color=>new T.SpriteMaterial({color,map:halo,opacity:.57,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
        for(const [i,[x,y,z,r,t]] of [
            [-.61,2.75,.61,.455,0],[.54,1.84,1.03,.381,1],[1.21,3.13,-.14,.398,2],
            [-1.25,1.46,.24,.353,2],[.16,3.45,-.76,.322,1],[-.42,1.76,-1.04,.392,0],
            [1.18,1.27,-.79,.254,0],[-1.42,3.33,-.64,.27,1],[.13,2.35,1.59,.207,0],
            [-.63,1.19,1.26,.216,1],[1.37,2.33,.76,.258,0],[-.08,2.31,-.21,.261,2]
        ].entries()){
            const body=[cyan,pink,lavender][t].clone(),glow=new T.Sprite(lights[t]);
            body.scale.setScalar(r);glow.scale.setScalar(4.45);body.add(glow);
            body.renderOrder=3;glow.renderOrder=2;parent.add(body);
            creatures.push({body,x,y,z,i});
        }
        return time=>{
            clock.value=time;
            for(const {body,x,y,z,i} of creatures){
                const a=i*1.3+time*(.44+i*.014);
                body.position.set(x+.18*Math.sin(a),y+.243*Math.sin(a*1.19)+.04*Math.sin(time*2.2+i),z+.117*Math.cos(a));
                body.rotation.set(.19*Math.sin(a*2.2),a*.21,.31*Math.cos(a*1.68));
            }
        };
    }
    return {shoals,moonJellies};
})();
