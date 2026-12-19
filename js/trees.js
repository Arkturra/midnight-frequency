// A tree is a single editable group. Opaque wood, dense foliage and cutout leaves are batched separately.
const Trees=(()=>{
    const T=THREE,V=T.Vector3,A=Art,PI=Math.PI,tau=PI*2;
    function seeded(seed){
        return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    }
    const r=seeded(449);
    const bark=A.textured(64,96,(g,w,h)=>{
        A.rect(g,0,0,w,h,'#c4b39f');
        for(let n=0;n<240;n++){
            const x=r()*w,y=r()*h,d=3+18*r();
            A.path(g,[[x,y],[x-1,y+d*.36],[x+1,y+d]],n%3?'#51474087':'#ffedd3a8',false,r()*2+.5);
        }
        for(let n=0;n<480;n++)A.rect(g,r()*w,r()*h,1,2,n%2?'#46342247':'#ffe9c648');
    });
    const whitewash=A.textured(64,64,(g,w,h)=>{
        A.rect(g,0,0,w,h,'#d7d0b7');
        for(let i=0;i<210;i++){
            const x=r()*w,y=r()*h;
            A.rect(g,x,y,1,1+r()*7,'#55483331');
            if(y<6||y>55)A.rect(g,x,y,2+r()*4,3,'#63544386');
        }
    });
    const dirt=A.textured(64,64,(g,w,h)=>{
        A.rect(g,0,0,w,h,'#866953');
        for(let i=0;i<740;i++)A.rect(g,r()*w,r()*h,1+r()*2,1+r(),['#4e3b2b','#77643d','#b19369','#504f35'][i%4]);
    });
    // Fine, broken scales of grey-brown bark. Keep the lime wash continuous
    // across the flared base, with just a little soil staining at ground level.
    function camphorBark(washed){
        const rand=seeded(5282);
        return A.textured(128,192,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#645143');
            for(let i=0;i<530;i++){
                const x=rand()*w,y=rand()*h,d=3+rand()*14,b=1+rand()*6;
                A.path(g,[[x,y],[x+b,y+2],[x+b*.85,y+d],[x+1,y+d+1],[x-.6,y+d*.46]],
                    i%2?'#35292340':'#b49a7835',true);
                if(i%4===0)A.path(g,[[x,y],[x-.6,y+d*.46],[x+1,y+d+1]],'#251e1a62',false,.82);
            }
            for(let i=0;i<1350;i++)A.rect(g,rand()*w,rand()*h,1,1+rand()*2,i%2?'#301e1c33':'#f3dbb926');
            if(washed){
                for(let x=0;x<w;x++){
                    const top=h-37+Math.floor(Math.sin(x*.24)+rand()*1.7);
                    A.rect(g,x,top,1,h-top,'rgba(190,190,172,'+(.68+rand()*.1)+')');
                }
                for(let j=0;j<166;j++)A.rect(g,rand()*w,h-36+rand()*36,1+rand(),1+rand()*2,'#4c433a39');
                for(let i=0;i<10;i++)A.rect(g,0,h-10+i,w,1,'rgba(76,65,50,'+i*.066+')');
            }
        },true);
    }
    function leaf(g,x,y,angle,len,width,col){
        const u=Math.cos(angle),v=Math.sin(angle);
        A.path(g,[[x,y],[x+u*.44*len-v*width,y+v*.44*len+u*width],[x+u*len,y+v*len],
            [x+u*.59*len+v*width,y+v*.59*len-u*width]],col,true);
    }
    const core=A.textured(64,64,(g,w,h)=>{
        A.rect(g,0,0,w,h,'#425541');
        for(let i=0;i<440;i++){
            const x=r()*w,y=r()*h,a=r()*tau;
            for(let j=0;j<4;j++)leaf(g,x,y,a+j*1.52,3+6*r(),1.5+r(),['#566650','#788752','#425643','#344b40','#94a262'][i%5]);
        }
    });
    const sprig=A.textured(64,64,g=>{
        for(let i=0;i<8;i++){
            const a=-2.99+i*.39;
            const x=32+Math.cos(a)*(20+r()*7),y=47+Math.sin(a)*(34+r()*7);
            A.path(g,[[31,60],[x,y]],'#494936',false,1.4);
            for(let j=1;j<=7;j++){
                const t=j/7,dir=a+(j%2?.86:-.74);
                leaf(g,32+(x-32)*t,59+(y-59)*t,dir,7+r()*6,2.2+r()*1.8,
                    ['#97a25e','#506044','#82944c','#5c734c','#9d9e59'][Math.floor(r()*5)]);
            }
        }
    });
    const willow=A.textured(48,128,g=>{
        for(let n=0;n<4;n++){
            const x=6+12*n,h=89+Math.floor(32*r());
            A.path(g,[[x,0],[x-2,43],[x+1,h]],'#4a5035',false,1.2);
            for(let j=0;j<h;j+=4){
                const a=PI/2+(j%8?.55:-.46);
                leaf(g,x-2+j*.024,j,a,8+r()*10,1.2+r()*.9,
                    ['#849450','#98a963','#566f41','#b2b36c'][Math.floor(r()*4)]);
            }
        }
    });
    const clock={value:0},shared=new Map();
    function material(tex){
        if(!shared.has(tex)){
            const cut=tex===sprig||tex===willow;
            const m=new T.MeshBasicMaterial({vertexColors:true,map:tex,side:T.DoubleSide,alphaTest:cut?.44:0});
            if(cut){
                m.onBeforeCompile=shader=>{
                    shader.uniforms.breeze=clock;
                    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',
                    '#include <begin_vertex>\nfloat tip=smoothstep(0.0,1.0,'+(tex===willow?'1.0-uv.y':'uv.y')+');\n'+
                    'transformed.x+=tip*0.072*sin(breeze*1.33+position.x*1.7+modelMatrix[3].x);'+
                    'transformed.z+=tip*0.041*cos(breeze+position.z*1.8+modelMatrix[3].z);');
                };
                m.customProgramCacheKey=()=>tex===willow?'willow':'sprig';
            }
            shared.set(tex,m);
        }
        return shared.get(tex);
    }
    // On the courtyard side the crown spreads well beyond the trunk. Keep the
    // lower forks clear of the swing and the far side short of the balconies.
    function oldCamphor(append,bough,branch,h){
        const rand=seeded(71978);
        const radial=(a,r,y)=>new V(Math.cos(a)*r,y,Math.sin(a)*r);
        // Low, nearly flush edging. Small patches of grass and dry leaves
        // soften the transition between the soil and the pavement.
        const ring=1.018;
        append(new T.CylinderGeometry(ring-.029,ring,.055,16),new V(0,.025,0),dirt,'#827363');
        for(let i=0;i<16;i++){
            const a=tau*(i+.5)/16;
            const edge=new T.BoxGeometry(.386,.088+rand()*.008,.098);
            edge.rotateY(PI/2-a);
            append(edge,radial(a,ring,.033),Surfaces.plaster,['#817d70','#8c887b','#79796e'][i%3]);
        }
        for(const a of [.27,.48,.72,1.55,1.86,2.92,3.14,3.23,4.39,5.45]){
            const base=radial(a,.73+rand()*.146,.04);
            for(let i=0;i<7;i++){
                const blade=new T.PlaneGeometry(.028+rand()*.026,.096+rand()*.135);
                const p=blade.attributes.position;
                for(let j=0;j<p.count;j++)if(p.getY(j)>0)p.setX(j,p.getX(j)*.092);
                blade.translate(0,blade.parameters.height*.5,0);
                blade.rotateX(.28+.84*rand());blade.rotateY(2.4*i);
                append(blade,base,null,['#81914f','#55683f','#6c8140','#4f6540'][i%4]);
            }
        }
        for(let i=0;i<49;i++){
            const a=tau*rand(),r=i<28?.66+rand()*.266:1.19+rand()**2*1.16;
            const leaf=new T.OctahedronGeometry(.037+rand()*.035);
            leaf.scale(.46,.132,1.09);leaf.rotateY(2*a+rand()*2);
            append(leaf,radial(a,r,r<1?.061:.015),null,['#97753d','#b78d43','#626736','#887044'][i%4]);
        }
        // One gently flared trunk from the soil to the top fork. Its foot
        // widens within the same rings, so the whitewash never breaks apart.
        const base=new V(-.082,2.32,.035),fork=new V(-.091,2.69,-.024);
        const split=new V(-.24,3.67,-.29),leader=new V(-.09,4.89,-.52);
        bough([new V(0,-.01,0),new V(.003,.155,0),new V(0,.38,.009),
            new V(-.016,.75,.018),new V(-.069,1.55,.058),
            base,fork,split,new V(-.213,4.23,-.44),leader],
            [.651,.542,.467,.423,.392,.374,.38,.307,.257,.188],true);
        const tufts=branch(fork,bough,h);
        // A broad, high fan pointing into the lane, plus shorter limbs along the facade.
        function fan(points,radii,width,flatten=.58,top=false){
            bough(points,radii);
            tufts.push({center:points[points.length-1],width,flatten,top});
        }
        const elbow=new V(-1.18,3.89,.05),low=new V(-2.55,4.48,.46);
        fan([base,new V(-.54,3.12,-.087),elbow,low,new V(-3.59,4.73,.27),
            new V(-4.11,5.28,.06)],[.273,.246,.182,.133,.096,.038],1.69,.59);
        fan([low,new V(-2.96,4.78,.96),new V(-3.26,5.35,1.21)],[.138,.106,.044],1.36,.46);
        fan([elbow,new V(-1.82,4.73,-.08),new V(-2.51,5.74,-.33),
            new V(-2.74,6.35,.16)],[.19,.146,.105,.037],2.21,.58,true);
        fan([fork,new V(.13,3.28,-.62),new V(.14,3.69,-1.27),
            new V(-.19,4.21,-1.73),new V(-.47,5.39,-2.09)],[.21,.186,.146,.115,.043],1.67);
        fan([split,new V(-1.24,4.28,-1.03),new V(-1.82,4.85,-1.91),
            new V(-2.73,5.64,-2.04)],[.225,.184,.119,.05],1.68,.59);
        fan([leader,new V(-.57,5.65,-.64),new V(-1.12,6.43,-.28),
            new V(-1.23,7.07,-.07)],[.187,.167,.103,.038],2.48,.636,true);
        fan([leader,new V(.67,5.31,-.43),new V(1.05,6.12,-.94)],[.178,.128,.045],1.53,.65);
        fan([split,new V(-.03,4.32,.77),new V(.26,4.98,1.025),
            new V(-.34,6.54,1.71)],[.172,.145,.113,.037],2.04,.64,true);
        fan([new V(-.03,4.32,.77),new V(-1.33,4.73,1.28),new V(-1.72,5.14,2.13)],
            [.12,.083,.033],1.54,.57);
        // A lower shelf of foliage ties the end of the swing limb to the crown.
        tufts.push({center:new V(-.21,4.83,3.07),width:1.21,flatten:.57});
        // Small leaf sprays break the lower silhouette without hiding the rope eyes.
        for(const [p,tip] of [[low,new V(-3.36,4.11,1.26)],[elbow,new V(-1.86,3.94,.86)],
            [new V(-.01,3.77,3.13),new V(.21,3.87,3.68)]]){
            bough([p,p.clone().lerp(tip,.62).add(new V(0,.11,.04)),tip],[.046,.026,.011]);
            for(let i=0;i<8;i++){
                const a=i*2.4,spray=new T.PlaneGeometry(.37+rand()*.29,.34+rand()*.23);
                spray.rotateZ(rand()-.5);spray.rotateX(.68+rand()*1.41);spray.rotateY(PI/2-a);
                append(spray,radial(a,.146,.18*rand()-.06).add(tip),sprig,'#aeb98b',true);
            }
        }
        return tufts;
    }
    function create(seed,h,droop=false,wood=null,tint='#92725a',branch=null){
        const random=seeded(seed),group=new T.Group(),batches=new Map();
        // Moving a tree keeps its silhouette. All trees have mature trunks.
        const growth=seeded(Math.imul(seed,48271)^0x48a1ca);
        const girth=1.37+.15*growth(),lush=growth();
        const spread=.96+growth()*.11+lush*.06,full=1.02+lush*lush*.19;
        if(branch)h=6.03;
        const up=new V(0,1,0),normal=new V(),v=new V(),color=new T.Color();
        const radial=(angle,radius,y)=>new V(Math.cos(angle)*radius,y,Math.sin(angle)*radius);
        function append(geo,origin,tex,base,foliage=false){
            let b=batches.get(tex);
            if(!b){b={pos:[],col:[],uv:[],indices:[]};batches.set(tex,b)}
            const {position:p,normal:n,uv}=geo.attributes,offset=b.pos.length/3;
            color.set(base);
            for(let i=0;i<p.count;i++){
                v.fromBufferAttribute(p,i).add(origin);normal.fromBufferAttribute(n,i);
                const directional=.75+normal.y*.19+normal.x*.12-normal.z*.07;
                const sky=!foliage?.94:branch?.53+.64*T.MathUtils.smoothstep(v.y,3.44,7.68):
                    .57+.61*T.MathUtils.smoothstep(v.y,h-1.36,h+1.46);
                let light=directional*sky;
                if(branch&&!foliage){
                    // Contact with the soil and dappled shade just under the canopy.
                    light*=1-.27*T.MathUtils.smoothstep(v.y,2.9,5.15);
                    if(v.y<.41&&v.x*v.x+v.z*v.z<.53)
                        light*=.49+.51*T.MathUtils.smoothstep(v.y,.035,.41);
                }
                b.pos.push(v.x,v.y,v.z);b.uv.push(uv.getX(i),uv.getY(i));
                b.col.push(color.r*light*.84,color.g*light*.92,color.b*light);
            }
            const index=geo.index?.array;
            for(let i=0;i<(index?.length||p.count);i++)b.indices.push((index?index[i]:i)+offset);
            geo.dispose();
        }
        function limb(a,b,ra,rb,tex=wood||bark,col=tint,sides=7){
            const direction=b.clone().sub(a);
            const segment=new T.CylinderGeometry(rb,ra,direction.length()+.016,sides,1,true);
            segment.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,direction.normalize()));
            append(segment,a.clone().lerp(b,.5),tex,col);
        }
        // Continuous growth rings avoid open cylinder ends on the low, visible bough.
        const furrows=branch&&camphorBark(false);
        function bough(points,radii,trunk=false){
            const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.42);
            const steps=(points.length-1)*3,sides=trunk?23:radii[0]>.2?11:7;
            const geo=new T.CylinderGeometry(1,1,1,sides,steps,true);
            const {position:p,uv}=geo.attributes;
            const across=new V(),out=new V(),along=new V(),center=new V();
            for(let i=0;i<=steps;i++){
                const u=i/steps,j=Math.min(points.length-2,Math.floor(i/3));
                const radius=T.MathUtils.lerp(radii[j],radii[j+1],i/3-j);
                curve.getPoint(u,center);
                curve.getTangent(u,along);
                if(!i)across.set(Math.abs(along.x)>.9?0:1,0,Math.abs(along.x)>.9?1:0);
                out.crossVectors(across,along).normalize();
                across.crossVectors(along,out).normalize();
                const flare=trunk?1-T.MathUtils.smoothstep(center.y,.02,.48):0;
                for(let k=0;k<=sides;k++){
                    const a=tau*k/sides,n=i*(sides+1)+k;
                    const r=radius*(1+.024*Math.sin(3*a+2*u)+.013*Math.cos(5*a-u)
                        +flare*(.083*Math.cos(4*a)+.052*Math.sin(7*a)));
                    v.copy(center).addScaledVector(across,r*Math.cos(a)).addScaledVector(out,r*Math.sin(a));
                    p.setXYZ(n,v.x,v.y,v.z);
                    uv.setXY(n,(trunk?2:1)*k/sides,trunk?Math.max(.005,v.y*.185):u);
                }
            }
            geo.computeVertexNormals();
            append(geo,new V(),trunk?camphorBark(true):furrows,trunk?'#f8efdf':'#e6dbd0');
        }
        function youngTrunk(){
            // An inset soil bed, a segmented edging and splayed roots that sink into the pavement.
            append(new T.CylinderGeometry(.704,.71,.06,10),new V(0,.028,0),dirt,'#746454');
            for(let i=0;i<10;i++){
                const a=(i+.5)*tau/10;
                const edge=new T.BoxGeometry(.441,.105,.099);edge.rotateY(PI*.5-a);
                append(edge,radial(a,.708,.047),Surfaces.plaster,i%2?'#919185':'#a39e8d');
            }
            for(let i=0;i<6;i++){
                const a=i*tau/6+random()*.4,d=radial(a,.406+random()*.07,.095);
                limb(radial(a-.12,.145*girth,.227+random()*.125),d,.079*girth,.067);
                limb(d,radial(a+.44*random(),.596+random()*.067,.044),.069,.021);
                if(i%2===0)limb(d,radial(a-.31,.522,.05),.034,.012);
            }
            for(let i=0;i<11;i++){
                const a=i*2.4;
                const moss=new T.IcosahedronGeometry(.073+.029*Math.cos(a));
                moss.scale(1.46,.33,.73);moss.rotateY(-a);
                append(moss,radial(a,.48+.075*Math.cos(a*3),.061),null,i%3?'#50582d':'#7d7940');
            }
            for(let i=0;i<28;i++){
                const a=random()*tau;
                const bit=new T.OctahedronGeometry(.025+.048*random());bit.scale(.62,.24,1.32);bit.rotateY(a+random()*2);
                append(bit,radial(a,.365+random()*1.09,.021),null,['#9c732e','#a78442','#675e36','#785e29'][i%4]);
            }
            const zero=new V(0,.026,0),foot=new V(.006,.333,-.003);
            const lean=radial(random()*tau,.045+random()*.116,0);
            const low=lean.clone().multiplyScalar(.23);low.y=1.03;
            const fork=lean.clone();fork.y=h*(.48+.065*growth());
            limb(zero,foot,.245*girth,.165*girth,wood||bark,tint,8);
            limb(foot,low,.175*girth,.155*girth,whitewash,'#b9b9af',8);
            limb(low,fork,.155*girth,.128*girth,wood||bark,tint,8);
            const leader=fork.clone().addScaledVector(lean,.7);leader.y=h*.9;
            limb(fork,leader,.134*girth,.075*girth);
            return {fork,leader};
        }
        const {fork,leader}=branch?{}:youngTrunk();
        const extra=branch?oldCamphor(append,bough,branch,h):[];
        const turn=random()*tau;
        // The old tree grows its crown from the individual tips of the scaffold branches.
        for(let i=0;i<(branch?extra.length:7);i++){
            const tuft=extra[i],a=tuft?Math.atan2(tuft.center.z,tuft.center.x):i*PI/3+turn,top=tuft?!!tuft.top:i===6;
            const y=h+(top?.29:-.14)+(random()-.5)*.32;
            const radius=top?0:(.91+.24*random())*spread;
            const c=tuft?.center||radial(a,radius,y);
            if(!tuft&&!top&&i%2===0){
                const bend=radial(a,.48,h*(.69+.06*growth()));
                limb(fork.clone().lerp(leader,i*.068),bend,.082*girth,.078);
                limb(bend,c,.08,.031);
                limb(bend,radial(a+.63,1.02,y-.16),.066,.027);
            }
            const width=tuft?.width??(top?1.97:1.25+random()*.31)*spread;
            const ball=new T.IcosahedronGeometry(1,1);
            const points=ball.attributes.position;
            for(let n=0;n<points.count;n++){
                const x=points.getX(n),y=points.getY(n),z=points.getZ(n);
                const radius=.86+.053*Math.sin(6*x+4*y+a)*Math.cos(5*z+2*x-a);
                points.setXYZ(n,x*radius,y*radius,z*radius);
            }
            const depth=width*(tuft?.flatten??(droop?.46:.58))*full;
            ball.scale(width,depth,width*.97);ball.rotateY(a);
            ball.computeVertexNormals();
            const col=['#adc2a6','#8bb2a7','#b8bc8e','#aab583','#adc3a6'][i%5];
            append(ball,c,core,col,true);
            // Fans grow out from each branch with individual tilts and broken silhouettes.
            const fans=Math.round(tuft?width*(top?17:12):(top?25:14)*(1+.95*lush*lush));
            for(let j=0;j<fans;j++){
                const angle=top?j*2.39996:a+(j%8-3.5)*.447,elevation=.54+(j%5)*.431+random()*.19;
                const center=radial(angle,width*.839*Math.sin(elevation),depth*.858*Math.cos(elevation)).add(c);
                const frond=new T.PlaneGeometry(.54+.35*random(),.39+.32*random());
                frond.rotateZ((random()-.5)*1.43);frond.rotateX(.1+elevation*.515);frond.rotateY(PI*.5-angle);
                append(frond,center,sprig,col,true);
            }
            if(droop&&!top)for(let j=0,n=Math.round(7+5*lush);j<n;j++){
                const angle=a-.88+j*1.76/(n-1);
                const base=radial(angle,width*.78,0).add(c);
                const length=1.05+random()*1.34;
                const curtain=new T.PlaneGeometry(.31+.29*random(),length,1,5);
                const position=curtain.attributes.position;
                for(let k=0;k<position.count;k++){
                    const t=.5-position.getY(k)/length;
                    position.setZ(k,.32*Math.sin(t*1.74)+.051*Math.cos(t*7+j));
                    position.setX(k,position.getX(k)+.072*Math.sin(j+t*6.2));
                }
                curtain.rotateY(PI*.5-angle);
                base.y+=.12-length/2;
                append(curtain,base,willow,col,true);
            }
        }
        for(const [tex,b] of batches){
            const geo=new T.BufferGeometry();
            geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
            geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
            geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
            geo.setIndex(b.indices);
            const mesh=new T.Mesh(geo,material(tex));
            if(tex===core||tex===willow)mesh.userData.canopy=true;
            group.add(mesh);
        }
        return group;
    }
    return {create,tick:t=>{clock.value=t}};
})();
