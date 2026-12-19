// The two unequal wings share the same section curves as the walkable floor.
const Conservatory=(()=>{
    const T=THREE,A=Art,P=Math.PI,V=T.Vector3,plan=Horizon.garden;
    const Z=plan.z,wallZ=plan.section(6).front,outer=12.42,rampX=6.23;
    // The two tanks sit exactly under the rounded ends of the first gallery.
    function landing(y,radius,extension){
        const mid=(radius+outer)*.5;
        return {y,radius,extension,span:P+2*extension,angle:P/2-extension,
            x:mid*Math.cos(extension),z:Z+mid*Math.sin(extension),cap:(outer-radius)*.5};
    }
    // Open the tips outwards. Keep the lower inner rim inside the first comb plate.
    const levels=[landing(4.25,7.74,.378),landing(8.45,6.38,.409)];
    const upperFlight={x:8.7,start:-20.65,end:-13.48,opening:-18.74};
    const {x:columnX,z:columnZ}=levels[0];
    // Leave space to turn between the upper tanks and the second flight.
    const bayAngle=.626;
    function fixture(angle,r){
        return {x:r*Math.sin(angle),z:Z-r*Math.cos(angle),angle};
    }
    const banner=fixture(bayAngle*.5,outer-.4),upperTank=fixture(1.133,outer-.82);
    function waterDistance(x,z,deck=false){
        const center=deck?upperTank:levels[0];
        return Math.hypot(Math.abs(x)-center.x,z-center.z);
    }
    function onGallery(x,z,tier=0){
        const {radius,extension,cap,x:cx,z:cz}=levels[tier];
        const r=Horizon.radius(x,z);
        if(r>outer-.31)return false;
        if(z-Z>Math.tan(extension)*Math.abs(x))return Math.hypot(Math.abs(x)-cx,z-cz)<=cap-.31;
        return r>=radius+.88;
    }
    // Both the chamber and the editor use a small prefiltered studio sky on the brushed alloy.
    function alloy(){
        const rng=Horizon.random(1719);
        const brush=A.textured(64,128,(g,w,h)=>{
            for(let i=0;i<h;i++){
                A.rect(g,0,i,w,1,`hsl(205,12%,${77+20*rng()}%)`);
                A.rect(g,rng()*w,i,32,1,'#c4f4ff29');
            }
        },true);
        brush.repeat.set(1,2.5);brush.magFilter=T.LinearFilter;
        const env=A.textured(256,128,(g,w,h)=>{
            const grad=g.createLinearGradient(0,0,0,h);
            for(const [q,c] of [[0,'#08204e'],[.2,'#5489d1'],[.36,'#eefaff'],[.47,'#335171'],[.54,'#cfe7f1'],[.76,'#183d5b'],[1,'#29466b']])
                grad.addColorStop(q,c);
            A.rect(g,0,0,w,h,grad);
            for(const x of [18,42,104,118,172,208,232])A.rect(g,x,36,4+9*rng(),57,'#e6fcff');
        });
        env.mapping=T.EquirectangularReflectionMapping;env.magFilter=T.LinearFilter;
        return new T.MeshStandardMaterial({color:'#bccddc',map:brush,envMap:env,envMapIntensity:1.34,
            roughness:.285,metalness:.81});
    }
    function glazing(pal){
        return pal.shader(`
            void main(){
                vec3 ray=normalize(wp-cameraPosition);
                vec3 n=normalize(wn);
                if(dot(ray,n)>0.)n=-n;
                float mu=clamp(-dot(n,ray),0.,1.);
                vec3 v=reflect(ray,n);
                // Slightly different panel angles break up the reflection across each mullion.
                float az=atan(wp.x,wp.z+17.);
                float facet=fract(az*5.729578)-.5;
                v.xz+=vec2(n.z,-n.x)*facet*.23;
                v=normalize(v);
                vec3 through=refract(ray,n,1./1.48);
                vec3 sky=air(v);
                vec3 garden=mix(vec3(.016,.096,.184),vec3(.06,.39,.28),.45+.35*cos(v.x*10.+v.y*6.));
                vec3 env=mix(garden,sky,smoothstep(-.06,.012,v.y));
                float edge=pow(1.-mu,2.35);
                float band=pow(max(.0,1.-abs(v.y-.63)),25.)*(.33+.65*abs(v.x));
                float spec=pow(max(0.,dot(v,sun)),180.)+.51*pow(max(0.,dot(v,normalize(vec3(.57,.41,.71)))),87.);
                float streak=exp(-34.*abs(v.y+v.x*.21-.24))*.48;
                float line=abs(sin(4.2*az+1.33*v.z-.4*v.x+wp.y*.054));
                float glint=spec+band*.63+streak+.305*exp(-32.*line)+.126*exp(-6.*line);
                float side=gl_FrontFacing?1.:.51;
                vec3 tint=mix(vec3(.026,.201,.351),vec3(.069,.44,.59),.5+.4*through.y);
                vec3 coat=mix(tint,env,.63)+vec3(.17,.58,.73)*edge+vec3(.76,.93,1.)*glint;
                float alpha=side*(.294+.6*edge+.49*glint+.063*abs(through.y));
                gl_FragColor=vec4(mist(coat,distance(wp,cameraPosition)),min(.81,alpha));
            }
        `,{transparent:true,depthWrite:false,side:T.DoubleSide});
    }
    // Batch the fixed posts and ribs, keeping their surface normals for moving specular highlights.
    function frame(scene,material){
        const p=[],n=[],uv=[],index=[];
        function add(geo,x,y,z){
            const start=p.length/3;
            geo.translate(x,y,z);
            p.push(...geo.attributes.position.array);n.push(...geo.attributes.normal.array);uv.push(...geo.attributes.uv.array);
            for(const i of geo.index.array)index.push(start+i);
            geo.dispose();
        }
        function rod(from,to,r){
            const axis=to.clone().sub(from),mid=from.clone().lerp(to,.5);
            const beam=new T.CylinderGeometry(r,r,axis.length(),8);
            beam.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
            add(beam,mid.x,mid.y,mid.z);
        }
        function ring(r,y,w,x=0,z=Z){
            add(new T.TorusGeometry(r,w,8,r<2?32:72).rotateX(P/2),x,y,z);
        }
        function finish(name){
            const geo=new T.BufferGeometry();
            for(const [key,list,size] of [['position',p,3],['normal',n,3],['uv',uv,2]])
                geo.setAttribute(key,new T.Float32BufferAttribute(list,size));
            geo.setIndex(index);
            const mesh=new T.Mesh(geo,material);mesh.name=name;scene.add(mesh);
        }
        return {add,rod,ring,finish};
    }
    // Batched coloured surfaces with a custom cross section. The curves are sampled
    // along their length so the chamfers and recessed light coves stay continuous.
    function surfaces(scene,name){
        const pos=[],colors=[],ids=[],palette=new Map();
        function strip(count,profile,point,shade=()=>1){
            const width=profile.length,base=pos.length/3;
            for(let i=0;i<=count;i++){
                const t=i/count;
                for(let j=0;j<width;j++){
                    const [a,b,c]=profile[j];
                    const p=point(t,a,b);
                    if(!palette.has(c))palette.set(c,new T.Color(c));
                    const light=palette.get(c),v=shade(t,a,b,p);
                    pos.push(...p);colors.push(v*light.r,v*light.g,v*light.b);
                    if(i&&j){
                        const n=base+i*width+j;
                        ids.push(n-1,n-width-1,n,n,n-width-1,n-width);
                    }
                }
            }
        }
        function lathe(x,y,z,profile,from=0,span=P*2,steps=40){
            strip(steps,profile,(t,r,h)=>{
                const a=from+span*t;return [x+r*Math.sin(a),y+h,z+r*Math.cos(a)];
            },t=>.825+.167*Math.cos(from+span*t-.72));
        }
        function finish(){
            const g=new T.BufferGeometry();
            g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
            g.setIndex(ids);
            const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
            mesh.name=name;scene.add(mesh);
        }
        return {strip,lathe,finish};
    }
    // The whole envelope is lofted through unequal transverse sections. No radial
    // repetition: two unequal crests, a low saddle over the entry and slim wing tips.
    function pavilion(k,pal,glass,metal){
        const scene=k.scene,f=frame(scene,metal);
        const hull=surfaces(scene,'双翼曲面与嵌光檐口');
        const {sections,end,section,door}=plan,n=sections.length-1;
        function lattice(name,rows,flip){
            const pos=[],idx=[],width=rows[0].length;
            for(const row of rows)for(let j=0;j<width;j++){
                const i=pos.length/3;
                pos.push(...row[j]);
                if(i<width||!j)continue;
                const a=i-width-1,b=flip?i-1:i-width,c=flip?i-width:i-1;
                idx.push(a,b,i,a,i,c);
            }
            const g=new T.BufferGeometry();
            g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            g.setIndex(idx);g.computeVertexNormals();
            const mesh=new T.Mesh(g,glass);mesh.name=name;
            mesh.renderOrder=-3;scene.add(mesh);
        }
        const beam=(a,b,w)=>{
            if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>.001)f.rod(new V(...a),new V(...b),w);
        };
        const lift=x=>T.MathUtils.smoothstep(Math.abs(x),2.31,9.6);
        function panel(s,front,t){
            const {x,low,high,back,lip}=s;
            const lean=lift(x);
            return [x+.048*x*t*lean,(front?low:high)*t,
                front?s.front+.34*lip*t*lean:back-.25*lip*t];
        }
        // The ridge sweeps diagonally from the front of the west bay to the
        // rear of the east bay. Both flanks meet it with a horizontal tangent.
        function roof(s,v){
            const a=panel(s,true,1),b=panel(s,false,1);
            const ridge=.446+.082*Math.sin(.14*s.x),front=v<ridge;
            const t=Math.abs(v-ridge)/(front?ridge:1-ridge);
            const h=s.peak+((front?s.low:s.high)-s.peak)*t*t*(.8+.2*t);
            return [a[0],h,a[2]+v*(b[2]-a[2])];
        }
        for(const front of [true,false]){
            const rows=[];
            for(let i=0;i<n;i++){
                const s=sections[i],q=sections[i+1];
                const opening=front&&Math.abs((s.x+q.x)*.5)<door;
                const p=panel(s,front,0),r=panel(q,front,0);
                if(!opening)k.panel(p[0],p[2],r[0],r[2],.135,Math.max(s.low,q.low,s.high,q.high));
                const base=c=>panel(c,front,opening?4.08/c.low:0);
                const a=base(s),b=base(q),c=panel(s,front,1),d=panel(q,front,1);
                if(!i||Math.abs(rows.at(-1)[0][1]-a[1])>.01)rows.push([a,c]);
                rows.push([b,d]);
                beam(a,b,.071);beam(c,d,.067);
                if(!opening)beam([a[0],.148,a[2]],[b[0],.148,b[2]],.025);
                if(i%3===0&&!opening)beam(a,c,.043);
                if(opening||front&&Math.abs(s.x)<door+.1)continue;
                for(const v of [.34,.67]){
                    if(v===.34&&s.low<7&&front)continue;
                    beam(panel(s,front,v),panel(q,front,v),.018);
                }
            }
            lattice(front?'临坡斜幕墙':'北侧观景窗',rows,!front);
        }
        const roofRows=sections.map((s,i)=>{
            const row=[];
            for(let j=0;j<=20;j++){
                const v=j/20,p=roof(s,v);
                row.push(p);
                if(i%4===0&&j)beam(row[j-1],p,.034);
                if(i&&j%2===0)beam(roof(sections[i-1],v),p,.025);
            }
            return row;
        });
        lattice('流线天窗',roofRows,false);

        // A single folded edge. A narrow light sits just below the silver leading edge.
        const sheen=(t,d,h,p)=>.83+.12*Math.sin(t*12.8+.15*p[1])+.18*Math.cos(t*7)**10;
        const runningLight=pal.shader(`
            void main(){
                float tail=pow(.5+.5*cos(6.28318*coords.x-tm*.23),12.);
                float fine=1.-smoothstep(.25,.5,abs(coords.y-.5));
                gl_FragColor=vec4(mist(vec3(.46,.86,1.)+tail*.48,
                    distance(cameraPosition,wp)),fine*(.69+.28*tail));
            }
        `,{side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
        for(const front of [true,false]){
            const profile=[[0,.19,'#b2cbd3'],[.42,.202,'#e0ebef'],[.81,.143,'#f6fffd'],
                [.974,.066,'#ffffff'],[1,.024,'#f5faff'],[.989,-.013,'#b5ced8'],
                [.955,-.058,'#8aabbc'],[.881,-.105,'#668491'],[.77,-.152,'#99bbc5'],
                [.63,-.184,'#daeaea'],[.49,-.202,'#fffcdf'],[.436,-.202,'#fffdf4'],
                [.397,-.195,'#bec8ca'],[0,-.152,'#9daeb9'],[0,.19,'#abbcca']];
            const eave=(t,u,h)=>{
                const s=section(t*end),p=roof(s,front?0:1);
                const reach=s.lip*u*(front?1:.72);
                return [p[0]+reach*.019*s.x,p[1]+h*(.61+.41*s.lip)-reach*.025,
                    p[2]+reach*(front?1:-1)];
            };
            hull.strip(168,profile,eave,sheen);
            const led=new T.PlaneGeometry(1,1,168,1);
            for(let i=0;i<=168;i++){
                led.attributes.position.setXYZ(i,...eave(i/168,1.004,.013));
                led.attributes.position.setXYZ(i+169,...eave(i/168,.965,-.062));
            }
            const seam=new T.Mesh(led,runningLight);seam.name='檐下导光带';scene.add(seam);
        }
        // Two tapered rails describe the long skylight, with uninterrupted glass in the middle.
        const rib=[[0,.122,'#f3fcfd'],[-.77,.104,'#c8dfe6'],[-1,.018,'#f1f8fa'],
            [-.92,-.105,'#809aa8'],[-.76,-.133,'#fffbdc'],[-.58,-.144,'#fffcf2'],
            [0,-.174,'#aec1c8'],[.58,-.144,'#fffcf2'],[.76,-.133,'#fffbdc'],
            [.92,-.105,'#809aa8'],[1,.018,'#f1f8fa'],[.77,.104,'#d7ebed'],[0,.122,'#f3fcfd']];
        for(const side of [-1,1]){
            hull.strip(168,rib,(t,u,h)=>{
                const s=section(t*end);
                const eye=Math.sin(t*P);
                const mid=.48+.056*Math.sin(5.1*t-.3)+side*.363*eye;
                const width=.011+.017*(1-eye)+.006*Math.cos(5*t+side);
                const p=roof(s,mid+width*u);
                p[1]+=h*(.5+.61*eye);
                return p;
            },sheen);
        }
        // Each fork rises from a mullion and actually meets the springline at both tips.
        const stem=Array.from({length:13},(_,j)=>{
            const a=j*P/6;
            return [Math.cos(a),Math.sin(a),['#8ca8b5','#c8dbe0','#edf6f5','#f9faf5',
                '#d8e5e9','#b0c7cd','#86a3ad','#a5b5b5','#dadfda','#faf5e4','#d7d9d7','#a6bcc6'][j%12]];
        });
        function branch(q,reach,front){
            const eastFork=q===12&&reach>0;
            const sample=(t)=>{
                const u=T.MathUtils.clamp((t-.39)/.61,0,1);
                let a=q+reach*u*u*(.27+.73*u),height=t;
                if(eastFork&&t>.32){
                    // The eave descends faster than a linear wall fraction
                    // rises here. Interpolate in metres to avoid a hooked end.
                    const h=s=>front?s.low:s.high;
                    const start=.32*h(section(q)),endQ=end-.78,top=h(section(endQ))-.028;
                    const v=(t-.32)/.68;
                    a=q+(endQ-q)*(1-Math.cos(v*P*.5));
                    height=(start+(top-start)*(.48*Math.sin(v*P*.5)+.52*v))/h(section(a));
                }
                const p=panel(section(a),front,height);
                p[2]+=(front?1:-1)*(.074+.044*t);
                return new V(...p);
            };
            const steps=48;
            const centers=Array.from({length:steps+1},(_,i)=>sample(i/steps));
            const axes=centers.map((p,i)=>{
                const tangent=centers[Math.min(i+1,steps)].clone().sub(centers[Math.max(0,i-1)]).normalize();
                const u=new V().crossVectors(tangent,new V(0,0,1)).normalize();
                return [u,new V().crossVectors(u,tangent)];
            });
            hull.strip(steps,stem,(t,u,v)=>{
                const i=Math.round(t*steps),[a,b]=axes[i];
                const taper=eastFork?1-.56*T.MathUtils.smoothstep(t,.58,1):1;
                const size=.101+.111*t+.074*Math.sin(P*t)**4;
                return centers[i].clone().addScaledVector(a,u*size*taper).addScaledVector(b,v*.148*taper).toArray();
            },t=>.71+.28*t);
        }
        for(const front of [true,false]){
            for(const [q,left,right] of [[1.5,1.5,1.5],[4.5,1.5,1.48],[8.5,1.48,1.5],[12,2,2]]){
                branch(q,-left,front);branch(q,right,front);
            }
        }
        // A glazed petal above the sign. Its rear edge follows the sloping
        // facade; the outer edge curls back to meet it at both ends.
        const canopy=[];
        for(let i=0;i<=48;i++){
            const a=P*(i/48-.5),c=Math.cos(a),s=section(6.5+.87*Math.sin(a));
            const base=panel(s,true,(4.71+.65*c*c)/s.low);
            const p=[base[0]+.22*Math.sin(2*a),base[1]-.13*c,base[2]+1.83*c];
            canopy.push([base,p]);
            if(i){
                beam(canopy[i-1][1],p,.048);
                beam(canopy[i-1][0],base,.042);
            }
            if(i===13||i===35)beam(panel(s,true,5.91/s.low),p,.026);
        }
        lattice('玻璃门廊',canopy,true);
        hull.finish();f.finish('钛银玻璃肋架');
    }
    function shell(k,pal,{box,halo,metal}){
        const scene=k.scene,glass=glazing(pal),doors=[],half=plan.door-.115;
        k.part('conservatory','流线双翼与玻璃天幕',0,Z,()=>{
            pavilion(k,pal,glass,metal);
            const led='#c8faff',porcelain='#ebf4f2';
            for(const d of [-1,1]){
                box(d*(half+.075),2.04,wallZ,.17,4.08,.24,porcelain);
                box(d*(half+.075),2.04,wallZ+.127,.054,4.08,.021,led);
                const door=new T.Group();
                const slab=(x,y,w,h,c)=>{
                    const m=new T.Mesh(new T.BoxGeometry(w,h,.065),new T.MeshBasicMaterial({color:c}));
                    m.position.set(x,y,0);door.add(m);
                };
                const m=new T.Mesh(new T.PlaneGeometry(half,4.07),glass);
                m.position.y=2.035;door.add(m);
                for(const e of [-1,1])slab((half*.5-.024)*e,2.035,.049,4.07,porcelain);
                for(const y of [.077,1.35,1.47,4.02])slab(0,y,half,y===1.47?.027:.084,led);
                door.position.set(d*half*.5,0,wallZ+.07);
                doors.push({door,d});scene.add(door);
            }

            for(const d of [-1,1])k.solid(d*2.265,wallZ,.184,.28,4.08);
            box(0,4.114,wallZ+.05,4.67,.152,.25,'#8fadb7');
            box(0,4.055,wallZ+.178,4.44,.032,.026,'#fffbd7');
            const title=A.textured(384,64,(g,w,h)=>{
                g.textAlign='center';
                A.text(g,'视 窗 彼 岸',w/2,35,31,'#f4ffff');
                A.text(g,'B O T A N I C A L    •    G A R D E N',w/2,56,13,'#bcf6ff',true,'Consolas');
            });
            k.plane(0,4.58,wallZ+.21,3.31,.552,title,0,false,true);
            halo(0,4.17,wallZ+.62,5.8,1.65,'#ffedbd',.24);
            box(0,.012,wallZ+.13,4.7,.036,.72,'#567b9c');
            for(let j=0;j<3;j++)box(0,.01,wallZ+.55+j*.19,4.41,.027,.042,led);
        });
        return open=>{for(const {door,d} of doors)door.position.x=d*half*(.5+open)};
    }
    function diffuser(scene,x,z,metal,halo,tier,scale){
        // A flush collar under the soffit instead of a remote cantilever.
        const y=levels[tier].y-.47;
        const collar=surfaces(scene,'水柱顶端嵌灯');
        collar.lathe(x,y,z,[[.84,.012,'#7c8d91'],[.83,-.028,'#8ca7a9'],
            [.765,-.065,'#ecf7f8'],[.705,-.08,'#ffffff'],[.612,-.082,'#ccd9dc'],
            [.57,-.1,'#6c929e'],[.537,-.116,'#a5f4ff'],[.507,-.129,'#eeffff'],
            [.495,-.13,'#d9ffff'],[0,-.13,'#96f5ff']].map(([r,v,c])=>[r*scale,v,c]),0,P*2,56);
        collar.finish();
        const ring=frame(scene,metal);
        ring.ring(.555*scale,y-.098,.023,x,z);
        ring.finish('水柱收口');
        halo(x,y-.17,z,1.91,.79,'#98f7ff',.49);
        return y-.13;
    }
    // The opaque backs of the galleries alternate with glazed garden alcoves.
    function gallery(k){
        const scene=k.scene;
        const shell=surfaces(scene,'月光回廊 · 灯槽、窗龛与垂藤');
        const rnd=Horizon.random(642);
        const polar=(a,r,y)=>[r*Math.sin(a),y,Z+r*Math.cos(a)];
        // Only the lower floors have an opaque arcade. The lookout opens to the glass skin.
        for(const [level,y] of [0,levels[0].y].entries()){
            const h=3.79;
            for(let j=-2;j<=2;j++){
                const mid=P+j*bayAngle;
                const shade=t=>.83+.19*Math.cos(t*P*2)+.06*Math.cos(j*4);
                const place=(t,w,u)=>{
                    const k=Math.cos(P*2*t);
                    const cut=.41*Math.pow(Math.abs(Math.sin(P*t)),.36);
                    const top=h*(.42+cut+.036*k);
                    return polar(mid+(t-.5)*bayAngle,outer+.19+w,y+top+u*(h-top));
                };
                shell.strip(48,[[.13,0,'#7b919d'],[0,0,'#fff7dc'],[-.013,.054,'#fffdec'],
                    [-.018,.12,'#e8dbc0'],[-.013,.6,'#b9ac9a'],[-.03,.86,'#e5dbc3'],
                    [-.09,1,'#fff3ce']],place,shade);
                for(const d of [-1,1]){
                    if(level===0){
                        const [x,,z]=polar(mid+d*bayAngle/2,outer+.08,0);
                        const [u,,v]=polar(mid+d*.247,outer+.08,0);
                        k.panel(x,z,u,v,.265,h);
                    }
                    shell.strip(16,[[0,0,'#899a9c'],[0,.08,'#d3ccbb'],[.12,.49,'#f7eace'],[.24,.5,'#fdf2d8']],
                        (t,w,u)=>polar(mid+d*(bayAngle/2-u*(.132+.044*t**4)),outer+.19-w,y+t*(h-.08)),
                        t=>.62+.36*Math.sin(t*P*.61));
                }
                for(const k of [-1,0,1]){
                    const a=mid+k*.116;
                    shell.lathe((outer+.24)*Math.sin(a),y,Z+(outer+.24)*Math.cos(a),
                        [[.032,0,'#536b7e'],[.032,h,'#a9b5b5']],0,2*P,6);
                }
            }
            shell.lathe(0,y,Z,[[outer+.17,h-.3,'#f1e8d3'],[outer-.07,h-.17,'#fffce9'],
                [outer-.13,h-.128,'#fffefa'],[outer-.25,h-.11,'#c9bda1'],[outer-.4,h-.025,'#ad9e8b'],
                [outer-.46,h+.02,'#d4d1c2']],P*.5,P,82);
        }
        function creeper(a,r,y,length,soil){
            // A single trailing vine arches over the glazing before dropping below the ceramic lip.
            const phase=rnd()*6.28,bend=(rnd()-.5)*.45;
            const node=(t,u=0,v=0,h=0)=>{
                const b=a+(.049*Math.sin(phase+t*8)+bend*t+u)/r;
                const d=r+v+.046*Math.sin(4*t+phase)-.12*(1-Math.exp(-12*t));
                return polar(b,d,y-length*t+h);
            };
            shell.strip(10,[[-.009,0,'#254939'],[.009,0,'#426340']],node);
            shell.strip(12,[[-.018,0,'#204931'],[.018,0,'#45834f']],(t,u)=>{
                const s=.5-.5*Math.cos(P*t);
                return node(0,u,s*(soil-r),.64*Math.sin(t*P)-.29*s);
            });
            for(let i=0;i<12;i++){
                const t=i/16,s=.5-.5*Math.cos(P*t);
                shell.strip(3,[[-1,0,'#0d4937'],[0,.028,'#4c9660'],[1,0,'#266e48']],(q,u,v)=>
                    node(0,(i%2?-.15:.15)*q+u*.062*Math.sin(P*q),s*(soil-r)-q*.105,
                        .64*Math.sin(t*P)-.29*s-.15*q+v));
            }
            for(let i=0;i<length*12;i++){
                const t=i/(length*12),d=i%2?1:-1;
                const width=(.064+.094*rnd())*(1-t*.54);
                const col=rnd()>.42?'#30865d':'#62955b';
                shell.strip(3,[[-1,0,'#195043'],[0,.25,col],[1,0,'#255e41']],(q,u,v)=>{
                    const span=width*Math.sin(P*q);
                    return node(t,d*(width*q+u*span*.41),-width*q-v*span,-q*width*1.64+u*span*.43);
                },q=>.74+.36*q);
            }
        }
        // The outer rim and rounded ends use the same section to keep the
        // reveal and LED continuous under the curved glass.
        const edge=[
            [.21,.019,'#d4e3e0'],[.043,.021,'#f3faf7'],[-.025,.015,'#f9ffff'],
            [-.04,-.059,'#deeceb'],[-.038,-.247,'#b4c4c7'],[.006,-.36,'#96a7b0'],
            [.074,-.449,'#c3cbc9'],[.145,-.486,'#fff3cd'],[.175,-.495,'#fffdf2'],
            [.303,-.495,'#fffefb'],[.338,-.485,'#fff6d0'],[.39,-.479,'#e5d8bd'],
            [.68,-.48,'#cfccc2'],[1.12,-.474,'#d9d6ca']
        ];
        const trim=(x,y,z,r,a,sweep)=>shell.strip(Math.max(44,Math.ceil(sweep*r*6)),edge,
            (t,d,h)=>[x+(r-d)*Math.sin(a+t*sweep),y+h,z+(r-d)*Math.cos(a+t*sweep)],
            (t,d,h)=>h<-.483?1.12:.96+.04*Math.sin(t*P*4));
        function outerEdge(level){
            trim(0,level.y,Z,outer,level.angle,level.span);
        }
        function balcony(tier,y,r,start,sweep){
            const len=r*sweep;
            const lip=t=>r-(tier?.28+.26*Math.cos(4*(start+sweep*t)+.48):.203)*
                Math.sin(t*P)**2*(.55+.45*Math.cos(6*(start+sweep*t)));
            shell.strip(Math.ceil(len*6),edge,(t,d,h)=>polar(start+t*sweep,lip(t)+d,y+h),
            (t,d,h)=>h<-.483?1.12:.91+.11*Math.sin(t*len*1.36)+.05*Math.cos(t*len*2.3));
            // Ends of the partition touch the actual planter, never the escalator throat.
            for(let s=.86+rnd()*.53;s<len-.94;s+=1.35+rnd()*1.68){
                const a=start+s/r,n=4+Math.floor(4*rnd()),drop=.94+.73*rnd();
                if(!tier&&Math.abs(Math.sin(a))<.245)continue;
                for(let i=0;i<n;i++){
                    const q=a+(.62*rnd()-.31)/r;
                    const d=lip(s/len)-.059;
                    creeper(q,d,y+.69,drop*(.44+.65*rnd()),r+.31);
                }
            }
        }
        function roundEnd(x,y,z,r,start){
            trim(x,y,z,r,start,P);
            shell.lathe(x,y,z,[[r-.04,.92,'#526a78'],[r+.02,.92,'#436475'],
                [r+.02,.969,'#809eab'],[r-.04,.969,'#bedbe2'],[r-.04,.92,'#608495']],start,P,48);
        }
        return {balcony,roundEnd,outerEdge,finish:shell.finish};
    }
    function borderPlant(cove,rnd,x,y,z,size,palm=false){
        // Folded arching blades, with a darker lower fan around each stem.
        for(let i=0;i<29;i++){
            const a=i*2.399+rnd()*.35,u=Math.cos(a),v=Math.sin(a);
            const n=i/28,tall=(1.15-.76*n)*(.67+.59*rnd())*size;
            const side=(.26+.41*n)*(.7+rnd()*.45)*size,bend=n*.82;
            const wide=(.067+rnd()*.071)*size;
            cove.strip(6,[[-1,0,'#094439'],[-.21,.21,'#177758'],[0,.36,'#79b467'],
                [.12,.3,'#488a42'],[1,0,'#155641']],(t,w,h)=>{
                    const r=size*.037+side*(.35*t+.65*t*t),d=wide*(.028+Math.sin(t**1.32*P)**.8);
                    return [x+r*u-w*d*v,y+tall*t*(1.6-(.6+bend)*t)+h*d,z+r*v+w*d*u];
                },t=>.32+t*(.45+.48*Math.cos(i*5.2)**2));
        }
        if(!palm)return;
        const axis=(t)=>[x+.088*size*Math.sin(t*3),y+t*1.41*size,z+.087*t];
        cove.strip(12,Array.from({length:9},(_,i)=>[.06*Math.sin(i*P/4),.06*Math.cos(i*P/4),i%2?'#806e42':'#564d32']),
            (t,d,u)=>{const p=axis(t);return [p[0]+d,p[1],p[2]+u]});
        for(let i=0;i<13;i++){
            const a=2.4*i,v=Math.sin(a),u=Math.cos(a),base=axis(1);
            const length=(.61+rnd()*.6)*size,height=(.55+rnd()*.7)*size;
            const fold=.3+i*.056;
            const at=(t,w=0,h=0)=>[base[0]+length*t*u-w*v,base[1]+height*t*(1.6-fold*1.68*t)+h,base[2]+length*t*v+w*u];
            cove.strip(13,[[-.015,0,'#396533'],[.015,0,'#729445']],at);
            for(let j=0;j<12;j++)for(const d of [1,-1]){
                const b=.045+j*.073,spread=size*(.086+.18*Math.sin(P*b));
                cove.strip(3,[[-1,0,'#134942'],[0,.032,'#459756'],[1,0,'#145233']],
                    (t,w,h)=>at(b+.163*t+.025*w*(1-t),d*t*spread,h-t*t*spread*.81),t=>.93-.42*t);
            }
        }
    }
    function lounge(scene,x,z){
        const shell=surfaces(scene,'贝壳座与蓝绿软垫');
        // The backrest drops into the armrests. The cushion and pearl shell
        // follow one common spine and roll over together at each rounded end.
        const section=[
            [1.32,.08,'#53696e'],[1.2,.13,'#97b5bd'],[1.07,.24,'#eaf6f0'],[1.021,.31,'#ffffff'],
            [1.05,.355,'#b8d2d8'],[1.14,.385,'#597c87'],[1.09,.421,'#085262'],
            [1.086,.495,'#2590a4'],[1.16,.56,'#39a1ae'],[1.42,.573,'#258995'],
            [1.69,.54,'#0b5668'],[1.74,.53,'#003a50'],[1.715,.61,'#0a6779'],
            [1.762,.94,'#20839a'],[1.84,1.099,'#3ea6b2'],[1.91,1.12,'#165a6d'],
            [1.94,1.08,'#204855'],[1.952,1.136,'#fffcef'],[2.017,1.11,'#f4ffff'],
            [2.1,.95,'#d1e0e2'],[2.14,.68,'#bfd8dc'],[2.08,.412,'#91aeb8'],
            [1.96,.233,'#708c98'],[1.79,.12,'#516a71'],[1.32,.08,'#344e60']
        ];
        shell.strip(76,section,(t,r,h)=>{
            const a=.46+t*2.51;
            const f=Math.min(1,12*Math.min(t,1-t));
            const end=Math.sqrt(Math.max(0,f*(2-f)));
            const radius=1.56+(r-1.56)*end;
            const lift=Math.pow(Math.sin(P*t),.73);
            const height=h-Math.max(0,h-.54)*.88*(1-lift);
            return [x+radius*Math.cos(a),.36+(height-.36)*end,z-radius*Math.sin(a)];
        },t=>.77+.19*Math.cos(t*P*2)+.059*Math.cos(t*P*4));
        shell.lathe(x,.016,z-.61,[[0,0,'#246072'],[2.044,0,'#215d6b'],[2.072,0,'#499399'],
            [2.083,0,'#9edbd8'],[2.12,0,'#286575'],[2.152,-.01,'#234853']],0,P*2,52);
        shell.lathe(x,0,z,[[.47,.018,'#4e6870'],[.48,.08,'#98b6bf'],[.434,.11,'#f9ffff'],
            [.188,.177,'#b5cbce'],[.108,.329,'#829fa9'],[.122,.466,'#a2c4cc'],
            [.21,.578,'#d1ecee'],[.727,.61,'#82a4aa'],[.764,.642,'#cff6fc']]);
        shell.finish();
    }
    function planters({lit,box}){
        const rnd=Horizon.random(509);
        const leaf=A.textured(64,32,(g,w,h)=>{
            const ramp=g.createLinearGradient(0,0,w,0);
            ['#044644','#047156','#13a979','#51dc6e','#c1f790'].forEach((c,i)=>ramp.addColorStop(i*.25,c));
            A.rect(g,0,0,w,h,ramp);
            for(let i=0;i<6;i++)A.path(g,[[0,i*6],[63,i*6-5]],'#daffbf45',false,.78);
        });
        // The ceramic sides, recessed soil and raised lips share one pair of circular arcs.
        return function bed(radius,y,angle,sweep,curve,offset){
            const from=radius+.095,to=radius+.746,span=sweep*radius;
            const tile=(inner,outer,h,c)=>{
                const g=new T.RingGeometry(inner,outer,Math.max(12,Math.ceil(span*3)),1,angle-P/2,sweep);
                lit(g.rotateX(-P/2),0,y+h,Z,c);
            };
            for(const r of [from,to]){
                curve(r,y+.208,.418,'#dbeef6',offset,sweep);
                curve(r,y+.393,.036,'#f2feff',offset,sweep);
            }
            tile(from,to,.353,'#104338');
            tile(from,from+.071,.42,'#dcf6ff');tile(to-.07,to,.42,'#eafaff');
            for(const a of [angle,angle+sweep]){
                const r=(from+to)*.5;
                box(r*Math.sin(a),y+.205,Z+r*Math.cos(a),to-from,.426,.076,'#dcecf5',a-P/2);
            }
            const pos=[],uv=[];
            function tri(a,b,c,light){
                for(const p of [a,b,c,c,b,a]){
                    pos.push(...p);uv.push(Math.min(.98,light+(p[1]-y-.4)*.245),p[1]-y-.3);
                }
            }
            function frond(root,a,s,fern){
                const f=Math.cos(a),q=Math.sin(a),roll=(rnd()-.5)*.71;
                const point=(r,u,h)=>[root[0]+s*(f*r-q*u),root[1]+s*(h+u*roll),root[2]+s*(q*r+f*u)];
                const lift=.69+rnd()*.52,bend=.74+rnd()*.48;
                const arc=t=>fern?point(t*.61*bend,0,lift*(1.61*t-1.17*t*t)):
                    point((.23*t+.26*t*t)*bend,0,lift*(1.08*t-.1*t*t+.082*Math.sin(5*t)));
                const green=(fern?.405:.175)+rnd()*.215;
                let stem=arc(0);
                for(let n=1;n<=8;n++){
                    const head=arc(n/8);
                    const edge=p=>[p[0]-q*.012*s,p[1],p[2]+f*.012*s];
                    tri(stem,edge(stem),head,green+.11);
                    tri(edge(stem),head,edge(head),green+.11);
                    stem=head;
                }
                if(fern){
                    // Narrow, alternating pairs of pinnae along a bowed stem.
                    for(let i=1;i<=8;i++)for(const side of [-1,1]){
                        const t=(i+.24*side)/9.7,wide=.19*Math.sin(t*2.95)**.8;
                        const h=(arc(t)[1]-root[1])/s;
                        const blade=point(bend*.61*t+.12,wide*side,h+.033);
                        const mid=point(bend*.61*t+.051,wide*side*.68,h+.053);
                        tri(arc(t),blade,mid,green+side*.056);
                        tri(arc(t+.086),mid,blade,green+side*.084);
                        tri(arc(t+.086),arc(t),mid,green+.02);
                    }
                }else{
                    // Each leaf narrows into five separate lobes on each side of the midrib.
                    for(const side of [-1,1]){
                        for(let j=0;j<5;j++){
                            const t=.425+.115*j;
                            const d=.233*(1-(j/5)**2)*side;
                            const l=arc(t),r=arc(t+.115),fold=arc(t+.058);
                            const mid=(fold[1]-root[1])/s;
                            const rad=(.23*t+.26*t*t)*bend;
                            const outer=point(rad+.072,d,mid+(j?-.025:-.093));
                            const crest=point(rad+.116,d*.87,mid+.031);
                            const notch=point(rad+.064,d*.44,mid+.042);
                            tri(l,outer,crest,green+side*.066);
                            tri(l,crest,notch,green+side*.061+.041);
                            tri(l,notch,r,green+side*.066+.085);
                        }
                    }
                }
            }
            let cluster=.19;
            while(cluster<span-.12){
                const a=angle+cluster/radius,r=from+.221+rnd()*.189;
                const root=[r*Math.sin(a),y+.35,Z+r*Math.cos(a)];
                const fern=rnd()<.56,h=(fern?.72:.96)+rnd()*.61;
                for(let i=0;i<(fern?7:5);i++)frond(root,a+i*2.395+.31*rnd(),h*(.68+.45*rnd()),fern);
                // Small rosettes cover the potting soil between the larger leaf fans.
                for(let i=0;i<10;i++){
                    const b=a+i*2.4,l=.13+rnd()*.25,u=Math.cos(b),v=Math.sin(b);
                    const tip=[root[0]+l*u,y+.52+rnd()*.29,root[2]+l*v];
                    const mid=[root[0]+l*u*.38,y+.518,root[2]+l*v*.38];
                    for(const d of [-.052,.052])tri(root,[mid[0]+v*d,mid[1],mid[2]-u*d],tip,d>0?.46:.3);
                }
                cluster+=.254+.34*rnd();
            }
            const mesh=new T.BufferGeometry();
            mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
            mesh.computeVertexNormals();lit(mesh,0,0,0,'#ffffff',0,leaf);
        };
    }
    return {alloy,shell,diffuser,planters,surfaces,gallery,borderPlant,lounge,levels,onGallery,
        columnX,columnZ,waterDistance,upperTank,banner,upperFlight,outer,rampX,wallZ};
})();
