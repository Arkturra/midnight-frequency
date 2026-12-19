// 月湾渡口 · 海风洗衣店 / 六号码头 / 夜间游乐园
const Harbor=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI,V=T.Vector3;
    const floor={id:'06',name:'月湾渡口',detail:'海风洗衣店 · 木栈桥 · 海上摩天轮',
        stairs:[-3.69,12.65],spawn:{x:-.57,z:9.52,yaw:.089,pitch:.148,angle:3.03},
        rooms:[[-19,20,3,14],[-17,-5,-7,3],[-2.55,2.55,-14,3],[-6.5,6.5,-21.5,-14],[12,18,-10,3],[10,20,-14.65,-10],[-2.46,1.12,14,16.08]]};
    const gate={id:'ferryBoard',x:14.68,z:17.39};
    const stops=[
        {...Laundry.washer,title:'海风自助洗衣',hint:'到左边的洗衣店，给 03 号机投一枚硬币。',note:'一件蓝衬衣，在玻璃里看了半小时的海。'},
        {id:'pierBell',x:-2.65,z:-19.88,title:'六号船的旧钟',hint:'走到木栈桥尽头，拉响那口刻着船锚的旧船钟。',note:'钟声还没散，海上亮起了一排小纸船。'},
        {id:'wheelGate',x:14.18,z:-13.53,title:'最后一圈',hint:'右手边的摩天轮还亮着灯，去检票亭坐一圈。',note:'升到最高处时，整座城都装进了车窗。'}
    ];
    const indoors=(x,z)=>x>-17&&x< -5&&z<3&&z> -7;
    function zone(x,z){
        return z>13.86?['06','FERRY  /  NANTANG','月湾船埠']:indoors(x,z)?['06','SEA BREEZE  /  24H','海风自助洗衣店']:
            z<3&&x>9?['06','THE MOON WHEEL','海上摩天轮']:z<2?['06','PIER No. 6','月湾栈桥']:['06','MOON BAY','月湾渡口'];
    }
    function paint(cn,en,tint='#174862',ink='#fff4cb',w=280){
        return A.textured(w,80,g=>{
            g.fillStyle=tint;g.fillRect(0,0,w,80);
            g.strokeStyle='#97ced0';g.lineWidth=2;g.strokeRect(4,4,w-8,72);
            g.textAlign='center';
            A.text(g,cn,w/2,46,Math.min(34,Math.floor((w-28)/cn.length)),ink,true,'Microsoft YaHei');
            A.text(g,en,w/2,65,13,'#a9e0eb',true,'Consolas');
            for(const x of [10,w-10])for(const y of [10,70]){g.fillStyle='#e2c69f';g.fillRect(x-1,y-1,3,3)}
            for(let i=0;i<w*2;i++){g.fillStyle='#12162f28';g.fillRect(A.rand()*w,A.rand()*80,2,1)}
            Wharf.scuff(g,w,80,926);
        });
    }
    function signpost(k,id,x,z,caption,en){
        k.part(id,caption,x,z,()=>{
            for(const i of [-1,1]){
                k.cylinder(x+i,1.07,z,.055,.072,2.14,'#95b7b4','y',S.patina);
                k.cylinder(x+i,.17,z,.124,.155,.34,'#426878');
            }
            k.box(x,1.73,z,2.57,.79,.15,S.patina,'#36556d');
            const tex=paint(caption,en,'#1b5065');
            k.plane(x,1.73,z-.08,2.5,.72,tex,P);
            k.plane(x,1.73,z+.08,2.5,.72,paint(caption.slice(1).trim()+'  →',en,'#1b5065'));
            k.box(x,2.13,z,2.7,.044,.24,null,'#ffe5af',0,true);
            k.glow(x,2.15,z-.14,3,.55,'#ffe4b8',.34);
            k.solid(x,z,2.57,.21,2.15);
        });
    }
    function riverGate(k){
        signpost(k,gate.id,gate.x,gate.z,'←  月湾渡口','06  /  NIGHT FERRY');
    }
    function build(k){
        const {box,plane,light,glow,solid,part,scene,cylinder,add}=k;
        const sea=Tide.ocean(scene),beacon=Beacon.build(k);
        const wheel=part('moonWheel','海上摩天轮',15.9,-18.55,()=>Ferris.build(k));
        const store=Laundry.build(k);
        function rod(a,b,r,color,lit=false){
            const v=new V(...a),d=new V(...b).sub(v);
            const geo=new T.CylinderGeometry(r,r,d.length(),5);
            v.addScaledVector(d,.5);
            geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));
            add(geo,v.x,v.y,v.z,0,null,color,lit);
        }
        const posts=[];
        function lamp(x,z,high=3.36,id=x){
            light(x,high-.49,z,6,'#fdd39f',1.24);
            posts.push([x,z]);
            part('pierLamp'+id+'_'+z,'码头路灯',x,z,()=>{
                cylinder(x,.22,z,.13,.17,.44,'#385166');
                cylinder(x,(high-.33)/2,z,.055,.081,high-.33,'#7c9290','y',Wharf.iron);
                cylinder(x,high-.35,z,.166,.09,.15,'#1f374a');
                add(new T.CylinderGeometry(.168,.121,.32,8),x,high-.118,z,0,null,'#ffe2a5',true);
                cylinder(x,high+.136,z,.068,.318,.19,'#364b59');
                cylinder(x,high+.26,z,.039,.068,.085,'#4b6677');
                glow(x,high-.1,z,2.5,2.5,'#ffb471',.69);
                glow(x,high-.1,z,.69,.62,'#ffdfa4',.9);
                solid(x,z,.23,.23,high);
            });
        }
        function rope(x1,z1,x2,z2,n,h,lit){
            const pos=u=>[x1+(x2-x1)*u,h-Math.sin(u*P)*(lit?.62:.16),z1+(z2-z1)*u];
            let prev=pos(0);
            for(let i=1;i<=n;i++){
                const p=pos(i/n);
                rod(prev,p,lit?.014:.023,lit?'#223441':'#b29a71');
                if(lit&&i<n){
                    const [x,y,z]=p,col=['#f9d094','#a3eeee','#ffd88f','#ff9987'][i%4];
                    cylinder(x,y-.054,z,.025,.034,.105,'#30414b');
                    add(new T.SphereGeometry(.067,6,4),x,y-.155,z,0,null,col,true);
                    if(i%2)glow(x,y-.16,z,.73,.73,col,.56);
                }
                prev=p;
            }
        }
        function rail(x1,z1,x2,z2){
            const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.73);
            let a=x1,b=z1;
            for(let j=0;j<=n;j++){
                let x=x1+(x2-x1)*j/n,z=z1+(z2-z1)*j/n;
                // At a lamp or a corner the next span ties to the existing post.
                const post=posts.find(([px,pz])=>Math.hypot(px-x,pz-z)<.16);
                if(post)[x,z]=post;
                else {
                    posts.push([x,z]);
                    cylinder(x,-.38,z,.115,.147,2.94,'#ac9481','y',Wharf.post);
                    cylinder(x,1.09,z,.125,.133,.12,'#8b9289','y',Wharf.iron);
                    for(const y of [.4,.91])cylinder(x,y,z,.13,.13,.074,'#c2ae94','y',S.kraft);
                }
                if(j)for(const y of [.4,.91])rope(a,b,x,z,5,y,false);
                a=x;b=z;
            }
        }
        for(const d of [-1,1]){
            const x=d*2.35;
            lamp(x,2.52,4.26);
            for(const z of [-5.72,-13.87])lamp(x,z,3.85);
            rope(x,2.52,x,-5.72,12,3.48,true);
            rope(x,-5.72,x,-13.87,12,3.48,true);
            lamp(6.25*d,-21.3);
            rail(x,2.52,x,-13.87);
            rail(x,-14.16,6.29*d,-14.16);rail(6.29*d,-14.16,6.29*d,-21.34);
            lamp(15+d*2.8,3.16);lamp(15+d*2.8,-9.8);
            rail(15+d*2.8,3.16,15+d*2.8,-9.8);
            rail(15+d*2.8,-10.21,15+d*4.76,-10.21);
            rail(15+d*4.76,-10.21,15+d*4.76,-14.6);
            rope(15+d*2.8,3.16,15+d*2.8,-9.8,16,3.11,true);
        }
        rail(-6.3,-21.34,6.3,-21.34);
        rail(-18.8,3.18,-17,3.18);rail(-5,3.18,-2.56,3.18);
        rail(2.56,3.18,11.92,3.18);rail(18.1,3.18,19.82,3.18);
        rail(-18.8,3.18,-18.8,13.78);rail(19.82,3.18,19.82,13.78);
        rail(-18.8,13.78,-2.39,13.78);
        rail(1.06,13.78,19.82,13.78);
        Skiff.slip(k,'harbor');
        const launch=Skiff.build(k,'harbor');
        rail(10.21,-14.6,19.79,-14.6);
        for(const [x,id] of [[-18.17,-17],[-5.68],[5.68],[16.28,17.3]])lamp(x,12.9,4.06,id);
        for(const x of [-18.35,9.8])lamp(x,3.85,4.06);
        light(-11,3.2,4.1,7,'#97eaff',1.35);
        light(15,3,-12,7,'#ffbe98',1.13);
        light(0,3,3,7.5,'#88e5ec',1.28);
        light(0,3,-18,7,'#ceeeff',.64);
        for(const [i,[l,r,a,b]] of floor.rooms.slice(0,6).entries()){
            const wood=i>=2,end=i===5?-23:a,mid=(l+r)/2,z=(end+b)/2;
            box(mid,-.34,z,r-l,.68,b-end,wood?Wharf.boards:Wharf.paving,wood?'#c9bfb3':'#a5aab7');
            if(!wood)box(mid,-.9,z,r-l-.07,.46,b-end-.06,S.brick,'#b0b8ca');
            else{
                for(const side of [l+.12,r-.12]){
                    box(side,-.53,z,.23,.54,b-end,S.oak,'#97735d');
                    box(side,.017,z,.225,.034,b-end,S.upright,'#baa885');
                    for(let j=end+.6;j<b;j+=3)cylinder(side,-1.04,j,.185,.2,1.49,'#765750','y',S.upright);
                }
            }
        }
        Wharf.apron(k);
        // Enamel entry sign, with a half-moon and three printed tide lines.
        part('pierSign','六号码头灯牌',0,2.52,()=>{
            const map=A.textured(440,86,g=>{
                const grad=g.createLinearGradient(0,0,0,86);
                grad.addColorStop(0,'#277585');grad.addColorStop(1,'#0d344e');
                g.fillStyle=grad;g.fillRect(0,0,440,86);
                g.strokeStyle='#91e3e6';g.lineWidth=2;g.strokeRect(4,4,432,78);
                g.textAlign='center';
                A.text(g,'月  湾  渡  口',220,51,42,'#fff2ce',true,'SimSun');
                A.text(g,'M O O N   B A Y    /    P I E R   0 6',220,72,12,'#b5e5e5',true,'Consolas');
                for(const x of [54,386]){
                    g.fillStyle='#ffdf94';g.beginPath();g.arc(x,39,18,0,2*P);g.fill();
                    g.fillStyle=grad;g.beginPath();g.arc(x+8,32,15,0,2*P);g.fill();
                    g.strokeStyle='#87e3ee';
                    for(let j=0;j<3;j++){
                        g.beginPath();
                        for(let i=-26;i<=26;i++)g.lineTo(x+i,54+j*5+1.8*Math.sin(.32*i+j));
                        g.stroke();
                    }
                }
                Wharf.scuff(g,440,86,92);
            });
            const y=3.35,z=2.52;
            box(0,y,z,4,.858,.184,Wharf.iron,'#597678');
            for(const d of [-1,1]){
                plane(0,y,z+d*.098,3.91,.765,map,d>0?0:P);
                for(const h of [y-.28,y+.28]){
                    cylinder(d*2.35,h,z,.089,.089,.098,'#8c968f','y',Wharf.iron);
                    box(d*2.145,h,z,.302,.069,.084,Wharf.iron,'#947b5a');
                    box(d*2.009,h,z,.037,.158,.138,Wharf.iron,'#af9165');
                }
            }
            box(0,y+.451,z,4.09,.053,.273,S.oxide,'#ae8067');
            box(0,y-.434,z,3.94,.027,.143,null,'#91cdca',0,true);
        });
        signpost(k,'returnBoard',...floor.stairs,'←  南塘里','07  /  NIGHT FERRY');
        for(const x of [-12.7,-9.8,4.1,7.1,10.1,13.1])k.bench(x,12.93,P);
        for(const x of [-4.65,4.65])k.bench(x,-15.02,P);
        // Painted rescue rings hanging from the rail.
        function ringBuoy(x,y,z,a){
            const geo=new T.TorusGeometry(.362,.089,6,32);
            add(geo,x,y,z,a,null,'#ff6835');
            for(let j=0;j<4;j++)add(new T.TorusGeometry(.362,.091,6,5,.4).rotateZ(j*P/2-.2),x,y,z,a,null,'#ffe5bd');
        }
        ringBuoy(5.19,.824,3.325,0);
        ringBuoy(2.21,.822,-7.1,-P/2);
        ringBuoy(-6.15,.822,-17.3,P/2);
        ringBuoy(14.91,.84,13.624,P);
        for(const x of [-16.39,-6.95,18.65])part('cargo'+x,'缆桩和旧木箱',x,12.47,()=>{
            for(const [a,y,z] of [[0,.42,0],[0,1.26,0],[-.96,.42,.1]]){
                box(x+a,y,12.47+z,.91,.83,1.03,S.oak,'#c2a079');
                for(const d of [-1,1])box(x+a+d*.32,y,12.47+z,.083,.84,1.04,S.patina,'#928975');
                solid(x+a,12.47+z,.91,1.04,y+.42);
            }
        });
        part('wheelGate','摩天轮检票亭',stops[2].x,stops[2].z,()=>{
            const {x,z}=stops[2];
            box(x,.55,z,1.86,1.1,1.38,Wharf.post,'#bf6556');
            for(let i=0;i<7;i++)box(x-.8+i*.266,.58,z+.7,.07,1.05,.032,S.ivory,'#ffdb9c');
            box(x,1.15,z,2.04,.1,1.68,S.oak,'#ddb68a');
            for(const d of [-1,1]){
                box(x+d*.84,1.74,z,.11,1.32,1.38,S.oxide,'#db9277');
                box(x,2.26,z+d*.73,2.05,.14,.14,null,'#ffdea1',0,true);
            }
            box(x,1.74,z-.65,1.8,1.12,.15,S.oak,'#f7d69c');
            box(x,2.47,z,2.45,.31,1.97,Wharf.iron,'#ab564b');
            box(x,2.27,z,2.55,.095,2.05,S.ivory);
            for(let i=-5;i<=5;i++)add(new T.SphereGeometry(.052,6,5),x+i*.216,2.45,z+1,0,null,'#fff2b1',true);
            box(x,2.90,z+.885,2,.57,.21,Wharf.iron,'#e2c9a4');
            plane(x,2.90,z+.995,1.95,.543,paint('月湾摩天轮','T I C K E T S','#893e3d'));
            plane(x,1.71,z-.567,1.21,.36,paint('夜 间 票  2 元','ADMIT ONE'));
            box(x,1.23,z+.42,.38,.04,.24,S.paper,'#fde39b');
            box(x,1.28,z+.42,.13,.08,.12,S.oxide,'#94383e');
            cylinder(x,1.36,z+.42,.07,.042,.12,'#b84737');
            solid(x,z,1.91,1.49,2.76);
            glow(x,2.21,z+.81,2.9,1.41,'#ffd49b',.44);
        });
        const {id,x,z}=stops[1];
        const swing=part(id,'栈桥 · 六号船的旧船钟',x,z,()=>Wharf.shipBell(k,x,z));
        // Paper lanterns are folded sails, a glowing candle and a shallow paper hull.
        const random=Horizon.random(966),boats=[],paper=new T.MeshBasicMaterial({color:'#ffbb64'}),
            sail=new T.MeshBasicMaterial({color:'#ffdd97'}),candle=new T.MeshBasicMaterial({color:'#fffad3'});
        const hull=new T.CylinderGeometry(.48,.224,.18,4,1,false,P/4).scale(1.72,1,.75);
        const flame=new T.OctahedronGeometry(.11).scale(.7,1.64,.7);
        const fold=new T.ConeGeometry(.284,.296,4,1,false,P/4).scale(1,1,.77);
        for(let i=0;i<16;i++){
            const group=new T.Group();
            for(const [g,m,y] of [[hull,paper,0],[fold,sail,.177],[flame,candle,.393]]){
                const mesh=new T.Mesh(g,m);mesh.position.y=y;group.add(mesh);
            }
            glow(0,.344,0,2.05,1.75,'#ffa44e',.85,group);
            scene.add(group);boats.push({group,x:-14+i*2.27,z:-24.38-random()*8.59,a:random()*P});
        }
        const icon=A.textured(32,32,g=>{
            g.translate(16,16);g.rotate(P/4);
            g.fillStyle='#191d47';g.fillRect(-10,-10,20,20);
            g.fillStyle='#ffe9a6';g.fillRect(-9,-9,18,18);
            g.fillStyle='#8a5046';g.fillRect(-6,-6,12,12);
            g.fillStyle='#fffcbd';g.fillRect(-3,-3,6,6);
        });
        const pins=stops.map(({x,z},i)=>{
            const p=new T.Sprite(new T.SpriteMaterial({map:icon,transparent:true,depthWrite:false}));
            p.scale.setScalar(.36);p.position.set(x,[2.52,3.06,3.46][i],z+.23);
            scene.add(p);return p;
        });
        let age=Infinity;
        return {sky:sea.sky,reflect:sea.reflect,wheel,pins,launch,
            ring(){age=0},
            update(t,s,dt=0){
                sea.update(t,s.weather,dt);beacon(t);store(t,s,dt);wheel.update(dt);launch.idle(t);
                age+=dt;
                pins.forEach((p,i)=>{
                    p.visible=!Layout.editor&&!s.harbor[i];
                    p.position.y=[2.52,3.06,3.46][i]+Math.sin(2*t+i)*.075;
                });
                swing(age);
                boats.forEach(({group,x,z,a},i)=>{
                    group.visible=s.harbor[1]&&age>i*.085;
                    if(!group.visible)return;
                    group.position.set(x+1.18*Math.sin(.21*t+a),Tide.datum+.048*Math.cos(1.7*t+a),z+.95*Math.cos(t*.11+a)+3.51*Math.exp(-.24*age));
                    group.rotation.set(.076*Math.sin(t*2+a),.67*Math.cos(t*.14+a),.07*Math.cos(t*2+a));
                });
            }};
    }
    // An illustrated paper stub doubles as the stamp record. The three punches
    // reflect the saved visit flags, so the order of exploration stays free.
    function ticket(done,boarding){
        const stamps=['洗衣','船钟','夜游'].map((text,i)=>
            '<g transform="translate('+(227+43*i)+' 37) rotate('+(i*16-11)+')" fill="'+(done[i]?'#bd4737':'#718989')+'">'+
            '<circle r="18" fill="none" stroke="'+(done[i]?'#bd4737':'#718989')+'" stroke-width="1.4" '+(done[i]?'':'stroke-dasharray="3 3"')+'/>'+
            '<text font-size="11.5" y="4" text-anchor="middle" font-weight="bold">'+text+'</text>'+
            (done[i]?'<path d="M-5 8h10l-5 4zM-5-8h10l-5-4z"/>':'')+'</g>').join('');
        const spokes=Array.from({length:12},(_,i)=>'<g transform="rotate('+30*i+')"><path d="M0 0V-33" stroke="#275575"/><rect x="-3.8" y="-37" width="7.6" height="7.6" rx="2" fill="#ae4840"/></g>').join('');
        return `<svg viewBox="0 0 420 126" role="img" aria-label="月湾夜游票，已盖章 ${done.filter(Boolean).length} 枚" class="bayTicket">
            <defs>
                <linearGradient id="bayDusk" x2="0" y2="1">
                    <stop stop-color="#3775a4"/><stop offset=".62" stop-color="#fab385"/><stop offset="1" stop-color="#ffeaba"/>
                </linearGradient>
            </defs>
            <path fill="#f5e7c6" d="M0 0H420V54a9 9 0 0 0 0 18v54H0V72a9 9 0 0 0 0-18Z"/>
            <rect x="15" y="11" width="104" height="104" fill="url(#bayDusk)"/>
            <circle cx="41" cy="37" r="17" fill="#fff0c2"/>
            <path d="M15 77L32 59L51 72L90 63L119 74V94H15Z" fill="#56749a"/>
            <g transform="translate(78 54)">
                <path d="M-13 39L0 0L13 39" stroke="#204562" fill="none" stroke-width="3"/>
                <circle r="33" fill="none" stroke="#1d4366" stroke-width="1.8"/>
                ${spokes}<circle r="4" fill="#f9d993"/>
            </g>
            <path fill="#21466b" d="M15 91L119 87V115H15Z"/>
            <path fill="#ffeeaa" d="M22 98h30l-15 2Zm8 6h39l-27 2Zm55-7h25l-13 2Z"/>
            <g fill="#194467" font-weight="bold">
                <text x="132" y="33" font-size="15.5">月湾渡口</text><text x="132" y="51" font-size="10" letter-spacing="1.4">MOON BAY</text>
                <text x="132" y="85" font-size="18.5" letter-spacing="1">${boarding?'海上摩天轮  ·  单程券':'海风洗衣店  ·  六号码头'}</text>
                <text x="132" y="107" font-size="11" letter-spacing="1.15" font-family="Consolas,monospace">NIGHT PASS   /   NO. 061217</text>
            </g>
            <path d="M130 63H337 M348 0V126" stroke="#8e8165" stroke-dasharray="3 3"/>
            <g fill="#b74439" font-weight="bold" text-anchor="middle">
                <text x="380" y="41" font-size="18">副券</text>
                <text x="380" y="83" font-family="Georgia" font-size="39">06</text>
                <text x="380" y="103" font-size="9">ADMIT ONE</text>
            </g>${stamps}</svg>`;
    }
    return {floor,gate,stops,indoors,zone,build,riverGate,ticket};
})();
