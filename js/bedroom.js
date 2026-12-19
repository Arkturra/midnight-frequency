// Seventh floor. The interactive CRT, chair and bed keep their old reference points.
const Bedroom=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI,V=T.Vector3;
    const cream='#efdeb7',jade='#86b5af',iron='#67737b',honey='#e5b981';
    const {rect:R,path:F,textured:paint}=A;
    function round(g,x,y,r,c){
        g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*P);g.fill();
    }
    function wire(k,points,r,color){
        const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)));
        k.add(new T.TubeGeometry(path,points.length*3,r,4),0,0,0,0,null,color);
    }
    function flat(k,x,y,z,w,d,map,yaw=0){
        k.add(new T.PlaneGeometry(w,d).rotateX(-P/2),x,y,z,yaw,map,'#ffffff',false,false,true);
    }
    // The wire guards turn with the motor while the blades spin independently.
    // Combine the smaller parts into one coloured draw per moving subassembly.
    function fanAssembly(parent,name,make){
        const points=[],tones=[],p=new V(),n=new V(),col=new T.Color();
        function add(geo,dx,dy,dz,c){
            const {position,normal}=geo.attributes,id=geo.index;
            col.set(c);
            for(let j=0;j<(id?id.count:position.count);j++){
                const i=id?id.getX(j):j;
                p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i);
                const l=.68+.22*n.y+.16*n.x+.14*n.z;
                points.push(p.x+dx,p.y+dy,p.z+dz);
                tones.push(col.r*l*.88,col.g*l*.97,col.b*l*1.13);
            }
            geo.dispose();
        }
        make(add);
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
        const unit=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
        unit.name=name;parent.add(unit);
        return unit;
    }
    function fan(k){
        const {box,cylinder}=k,x=-2.054,z=-3.55;
        const head=new T.Group();
        head.position.set(x,1.66,z);head.name='鸿运台扇';
        k.scene.add(head);
        // Pushed steel stand with a timer dial and the four bakelite speed keys.
        for(const [y,r,h,d,c] of [[1.015,.334,.046,1.04,iron],[1.075,.327,.078,1.09,jade],[1.131,.252,.042,1.08,cream]]){
            const foot=new T.CylinderGeometry(r*.9,r,h,14);
            foot.scale(1,1,d);k.add(foot,x,y,z,0,S.ivory,c);
        }
        for(let i=0;i<4;i++)box(x-.125+i*.074,1.165-(i===2?.013:0),z+.161,.056,.043,.078,S.ivory,i?'#455d67':'#cb543d');
        cylinder(x+.172,1.156,z+.032,.049,.054,.04,iron,'y',null,12);
        cylinder(x,1.38,z,.054,.092,.484,cream,'y',S.ivory);
        cylinder(x,1.195,z,.106,.122,.129,jade,'y',S.ivory,12);
        k.surfaceShadow(x,z,.96,.81,.62).position.y=.997;
        fanAssembly(head,'扇罩',add=>{
            add(new T.CylinderGeometry(.149,.134,.377,12).rotateX(P/2),0,0,-.11,jade);
            add(new T.CylinderGeometry(.131,.112,.073,12).rotateX(P/2),0,0,-.321,iron);
            add(new T.CylinderGeometry(.028,.028,.082,7),0,.163,-.204,cream);
            for(const [r,d,q,c] of [[.437,.037,.013,'#425864'],[.432,.068,.008,cream],
                [.353,.122,.007,'#979fa4'],[.267,.166,.007,'#a8afb3'],[.164,.192,.007,'#afb6b5'],
                [.105,.201,.013,jade],[.301,-.032,.007,'#838e91']]){
                add(new T.TorusGeometry(r,q,4,28),0,0,d,c);
            }
            for(let j=0;j<20;j++){
                const a=P*j/10;
                add(new T.CylinderGeometry(.006,.006,.361,4).rotateX(-.385).rotateZ(a),
                    -.265*Math.sin(a),.265*Math.cos(a),.135,'#b1b3a8');
                if(j%2===0)add(new T.CylinderGeometry(.007,.007,.324,4).rotateX(.464).rotateZ(a),
                    -.286*Math.sin(a),.286*Math.cos(a),-.018,'#7e9296');
            }
            add(new T.CylinderGeometry(.098,.106,.044,16).rotateX(P/2),0,0,.197,cream);
            add(new T.TorusGeometry(.074,.006,4,16),0,0,.221,'#8e453a');
            for(let i=0;i<3;i++){
                const a=i*P*2/3;
                add(new T.SphereGeometry(.034,6,4).scale(.48,1,.13).rotateZ(.44+a),
                    -.029*Math.sin(a),.029*Math.cos(a),.223,'#b84432');
            }
        });
        const rotor=fanAssembly(head,'三叶转子',add=>{
            for(let i=0;i<3;i++){
                // Swept blades, cambered towards the intake, with a light outer ridge.
                const ang=i*P*2/3,blade=new T.PlaneGeometry(1,1,3,7),p=blade.attributes.position;
                for(let j=0;j<p.count;j++){
                    const t=p.getY(j)+.5,u=p.getX(j)*2;
                    const s=.022+.102*Math.sin(P*Math.pow(t,1.44));
                    p.setXYZ(j,u*s+.106*t*t,.042+.344*t,.032*u+.018*t);
                }
                blade.computeVertexNormals();add(blade.rotateZ(ang),0,0,.064,'#437f96');
            }
            add(new T.CylinderGeometry(.077,.067,.093,10).rotateX(P/2),0,0,.071,'#3e6278');
        });
        return time=>{
            head.rotation.set(-.045,.353+.35*Math.sin(time*.61),0,'YXZ');
            rotor.rotation.z=-time*7.16;
        };
    }
    function tower(k){
        const {box,cylinder}=k,x=.772,z=-3.629;
        // Pearl plastic bezel, a translucent-looking blue skirt and a pressed side panel.
        box(x,1.466,z,.608,.917,.857,S.ivory,'#d8d3ba');
        box(x,1.014,z,.554,.04,.812,S.patina,iron);
        box(x,1.471,-3.175,.573,.875,.097,S.ivory,'#c1d7d1');
        box(x,1.276,-3.116,.529,.435,.057,S.ivory,'#77a6bc');
        for(const d of [-1,1]){
            box(x+d*.289,1.47,-3.152,.026,.86,.058,S.satin,'#7094a3');
            box(x+d*.306,1.281,z-.04,.011,.302,.409,S.vent,'#777975');
        }
        const drive=paint(128,90,g=>{
            R(g,0,0,128,90,'#b0ac9d');
            for(const y of [1,37,61]){
                R(g,1,y,126,31,'#696c6a');R(g,2,y,124,28,'#e2ddc9');
                R(g,4,y+1,120,2,'#f6efd9');R(g,3,y+26,121,2,'#bfb7a6');
            }
            R(g,6,6,116,15,'#6e6a63');R(g,7,7,114,13,'#cbc8be');
            A.text(g,'52X',93,18,12,'#484846',true,'Consolas');
            A.text(g,'COMPACT DISC',11,15,7,'#6a6c68',true,'Consolas');
            R(g,7,23,12,3,'#597763');R(g,100,23,19,3,'#817e72');
            R(g,11,68,104,11,'#92928b');R(g,14,71,99,5,'#242b33');
            R(g,56,69,14,6,'#363c3f');R(g,101,82,15,4,'#97948c');
        });
        k.plane(x,1.698,-3.124,.506,.352,drive,0,true);
        box(x,1.439,-3.083,.471,.059,.013,null,'#3c6577');
        const model=paint(100,16,g=>{
            R(g,0,0,100,16,'#38586b');
            A.text(g,'海 星',6,13,12,'#d5f1ee');A.text(g,'MULTIMEDIA',49,12,8,'#dbeaec',true,'Consolas');
        });
        k.plane(x,1.439,-3.074,.432,.052,model);
        for(const [r,d,c] of [[.086,-3.08,iron],[.069,-3.067,cream],[.048,-3.057,'#a5d3d7']])
            cylinder(x,1.297,d,r,r,.02,c,'z',S.ivory,12);
        for(let i=0;i<4;i++)box(x,1.102+i*.026,-3.085,.389,.011,.011,null,'#4d6875');
        for(const side of [-1,1]){
            box(x+side*.207,1.299,-3.084,.042,.062,.015,S.ivory,'#497285');
            box(x+side*.207,1.299,-3.073,.017,.037,.012,null,side<0?'#90ffae':'#713f2f',0,true);
        }
        const led=new T.Mesh(new T.BoxGeometry(.018,.038,.008),new T.MeshBasicMaterial({color:'#ffc06d'}));
        led.position.set(x+.207,1.299,-3.062);k.scene.add(led);
        k.surfaceShadow(x,z,1.01,1.48,.67).position.y=.996;
        return t=>{const u=t%3.71;led.visible=u<.138||(u>.2&&u<.28)||(u>1.84&&u<1.91)};
    }
    function computer(k){
        const {box,cylinder}=k,spin=fan(k),blink=tower(k);
        for(const x of [-1.19,.346]){
            box(x,1.268,-3.51,.221,.548,.265,S.ivory,'#e4d7bf');
            box(x,1.263,-3.375,.191,.505,.023,S.ivory,'#cbc2ad');
            for(const [y,r] of [[1.235,.078],[1.417,.056]]){
                cylinder(x,y,-3.358,r+.007,r+.009,.021,'#777977','z',S.satin,12);
                cylinder(x,y,-3.343,r,r,.013,'#373a4a','z',null,12);
                cylinder(x,y,-3.333,r*.43,r*.54,.012,'#515565','z',null,10);
            }
            cylinder(x+.039,1.082,-3.349,.034,.034,.049,cream,'z',S.ivory,10);
            box(x-.047,1.082,-3.357,.02,.013,.02,null,'#9bffb6',0,true);
        }
        // Shape and placement are shared with the seated hand targets.
        box(-.4,1.026,-2.968,.975,.043,.328,S.ivory,'#d3cdc1');
        const keys=paint(256,92,g=>{
            R(g,0,0,256,92,'#8f938f');
            const mark=(x,y,w,h,label,cap)=>{
                R(g,x,y,w,h,'#656d73');R(g,x+1,y,w-1,h-2,cap);R(g,x+1,y,w-1,1,'#fff9ee');
                A.text(g,label,x+2,y+8,7,'#4d5558',true,'Consolas');
            };
            for(const [i,row] of ['1234567890-=','QWERTYUIOP[]','ASDFGHJKL;','ZXCVBNM,./'].entries()){
                const start=[3,14,18,24][i];
                if(i)mark(3,16+i*15,start-4,14,i===3?'SHIFT':'','#c0beb9');
                for(let j=0;j<row.length;j++)
                    mark(start+j*14,16+i*15,13,14,row[j],'#f2ead5');
                mark(start+row.length*14,16+i*15,197-start-row.length*14,14,i===2?'ENTER':'','#d0ccc7');
            }
            for(let j=0;j<16;j++)mark(3+j*12,3,11,10,j?'F'+j:'',j?'#c3c1bc':'#c6928a');
            for(let j=0;j<4;j++)for(let i=0;i<5;i++)
                mark(200+j*14,16+i*15,13,14,(10-j-i*3).toString().slice(-1),j===3?'#b3c6d2':'#f3ebd6');
            for(const [x,w] of [[3,19],[23,19],[43,15],[59,91],[151,18],[170,26]])mark(x,76,w,14,'','#e5dcc7');
            for(let j=0;j<3;j++)R(g,208+j*15,7,7,3,j?'#49514b':'#69dc88');
        });
        box(-.4,1.056,-2.968,.946,.018,.312,S.ivory,'#b9b2a3');
        flat(k,-.4,1.066,-2.968,.946,.312,keys);
        box(.34,1.011,-2.968,.364,.024,.406,S.linen,'#49618b');
        const mouse=new T.SphereGeometry(1,10,8).scale(.074,.061,.112);
        k.add(mouse,.34,1.04,-2.966,0,S.ivory,'#e3ded4');
        box(.34,1.096,-2.999,.011,.01,.055,null,'#555669');
        for(const [x,z,q] of [[.34,-3.06,.19],[-.39,-3.12,-.22]]){
            const u=x<0?.228:.484;
            wire(k,[[x,1.038,z],[x+q,1.033,-3.238],[u,1.009,-3.371],[u,1.012,-4.157],[.882,1.106,-4.17]],.009,'#c3bdaa');
        }
        // Slightly askew cases, an inked CD-R and a wired, translucent controller.
        const disc=paint(100,100,g=>{
            for(let j=0;j<160;j++){
                g.fillStyle='hsl('+(j*8.4%360)+',58%,'+(67+15*Math.cos(j*.16))+'%)';
                g.beginPath();g.moveTo(50,50);g.arc(50,50,50,j*P/80,(j+1.3)*P/80);g.fill();
            }
            round(g,50,50,43,'#cfdef5ae');round(g,50,50,16,'#f4ebee');
            round(g,50,50,13,'#adb6bc');round(g,50,50,7,'#313849');
            g.textAlign='center';A.text(g,'CD-R',50,26,12,'#404867');
            A.text(g,'夏日精选',50,80,13,'#44517b',false,'KaiTi');
        });
        for(let j=0;j<4;j++)k.local(1.514,-3.129,.114-.052*j*j,()=>{
            box(0,1.023+j*.062,0,.604,.061,.536,S.satin,'#d3dbe6');
            box(0,1.022+j*.062,.269,.572,.039,.008,null,['#ccc0a7','#567caf','#973c32','#d3bd8e'][j]);
            box(-.227,1.022+j*.062,.274,.056,.027,.005,null,'#fff4df');
        });
        box(1.5,1.249,-3.129,.559,.024,.506,S.ivory,'#454b5a',-.28);
        const disk=new T.CircleGeometry(.247,24).rotateX(-P/2);
        k.add(disk,1.501,1.265,-3.134,-.253,disc,'#ffffff',false,false,true);
        for(const side of [-1,1]){
            const grip=new T.SphereGeometry(1,10,6).scale(.121,.062,.152).rotateY(-side*.32);
            k.add(grip,.888+.168*side,1.06,-2.893,0,S.ivory,'#5fa8bc');
            cylinder(.888+.153*side,1.109,-2.936,.098,.092,.026,'#3b727f','y',null,12);
        }
        box(.888,1.068,-2.917,.315,.087,.157,null,'#75beda');
        for(const [w,d] of [[.114,.042],[.042,.114]])box(.735,1.13,-2.933,w,.032,d,null,'#25384b');
        for(let j=0;j<4;j++)cylinder(1.047+.048*Math.sin(j*P/2),1.132,-2.939+.048*Math.cos(j*P/2),
            .021,.023,.031,['#efa16e','#bc6261','#9dc175','#8fa4dd'][j],'y',null);
        wire(k,[[.888,1.064,-2.981],[.936,1.011,-3.042],[1.128,1.015,-3.136],[1.13,1.01,-3.829],[1.058,1.093,-4.107]],.01,'#303546');
        k.surfaceShadow(.888,-2.922,.799,.472,.63).position.y=.999;
        // A clamshell phone with a tiny monochrome LCD instead of the PC wallpaper.
        const lcd=paint(48,40,g=>{
            R(g,0,0,48,40,'#85cebc');
            for(let i=0;i<4;i++)R(g,3+i*3,10-i*2,2,2+i*2,'#296566');
            R(g,32,4,12,6,'#296566');R(g,33,5,3,4,'#9cddc7');
            g.textAlign='center';A.text(g,'00:17',24,26,15,'#204748',true,'Consolas');
            A.text(g,'短信',24,37,9,'#204748');
        });
        k.local(-1.592,-2.946,.21,()=>{
            box(0,1.027,0,.19,.062,.291,S.ivory,'#f6b9af');
            for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(.052*(i-1),1.063,j*.045-.057,.042,.014,.031,null,'#ece5d2');
            cylinder(0,1.058,-.134,.037,.037,.205,'#c7b9b5','x',S.satin);
            k.add(new T.BoxGeometry(.187,.281,.05).rotateX(-.33),0,1.192,-.181,0,S.ivory,'#e5aeae');
            k.add(new T.PlaneGeometry(.132,.12).rotateX(-.33),0,1.207,-.156,0,lcd,'#ffffff',true);
            box(0,1.311,-.19,.056,.013,.018,null,'#725b5f');
            cylinder(.075,1.129,-.181,.013,.012,.215,'#bfa2a5','y',null);
        });
        return time=>{spin(time);blink(time)};
    }
    function windowDress(k){
        const {box,cylinder}=k;
        // Split sliding sash with a central latch and a shallow blue reflection.
        for(const x of [-3.147,-1.552,-.041,.041,1.554,3.147])
            box(x,2.373,-4.926,.064,1.84,.085,S.satin,'#748397');
        for(const y of [1.513,2.842,3.24])box(0,y,-4.924,6.4,.064,.092,S.satin,'#6f8089');
        for(const x of [-.096,.096])box(x,2.046,-4.844,.033,.215,.042,S.patina,cream);
        box(0,2.113,-4.821,.193,.036,.023,null,iron);
        const glass=paint(192,96,g=>{
            R(g,0,0,192,96,'#79b2be0e');
            for(const x of [4,13,23,141,150,184])F(g,[[x,0],[x+7,0],[x-35,96],[x-42,96]],'#d1ffff15',true);
            for(let i=0;i<120;i++)R(g,(i*71)%192,i*i%96,1,i%3+1,'#d0ffff11');
        });
        for(const side of [-1,1])k.plane(0,2.378,-4.927+side*.007,6.27,1.806,glass,side>0?0:P,false,true);
        // Sewn-in flowers over a vertical herringbone stripe. The curtain
        // gathers in the middle, leaving both portions of the window exposed.
        const calico=paint(80,144,g=>{
            R(g,0,0,80,144,'#8ea9a3');
            for(let x=0;x<80;x+=8)for(let y=0;y<144;y+=4)
                F(g,[[x,y],[x+3,y+2],[x+7,y]],'#d0e6c843',false,1);
            for(let y=10;y<136;y+=22)for(let j=0;j<4;j++){
                const x=j*20+8+3*Math.cos(y),h=y+5*(j%2);
                for(let t=0;t<5;t++)round(g,x+2.1*Math.sin(1.257*t),h+2.1*Math.cos(1.257*t),1.63,'#f7e3c9');
                round(g,x,h,1.1,'#bb845c');
            }
            for(const j of [0,137,140])R(g,0,j,80,2,'#e4e5c1');
        });
        cylinder(0,3.465,-4.676,.026,.026,7.71,'#ac8d55','x',S.satin);
        for(const side of [-1,1]){
            cylinder(side*3.639,3.465,-4.831,.034,.034,.329,iron,'z',S.patina);
            k.add(new T.SphereGeometry(.079,8,5),side*3.866,3.465,-4.676,0,S.satin,honey);
            for(let i=0;i<6;i++)k.add(new T.TorusGeometry(.052,.008,4,8).rotateY(P/2),side*(2.26+i*.258),3.45,-4.676,0,S.satin,honey);
            const drape=new T.PlaneGeometry(1,1,28,12),p=drape.attributes.position;
            for(let i=0;i<p.count;i++){
                const u=.5+side*p.getX(i),v=.5-p.getY(i);
                const gather=Math.exp(-((v-.64)**2)/.059);
                const x=(2.127+.844*gather)+(1.56-.924*gather)*u;
                const y=3.413-v*2.776+.046*Math.sin(9*u)*v;
                const z=-4.583+.104*Math.cos(u*12*P+v*.77)*(1-.44*gather)+v*.093;
                p.setXYZ(i,x*side,y,z);
            }
            drape.computeVertexNormals();k.add(drape,0,0,0,0,calico,'#ede4d7',false,false,true);
            box(side*3.283,1.66,-4.454,.655,.086,.091,S.linen,'#c09977');
            for(let i=0;i<2;i++)cylinder(side*(3.041+i*.063),1.54-i*.056,-4.376,.013,.049,.211,'#b87540','y',S.linen);
        }
        // The bulbs are attached to the cord, each with its own dark socket.
        const cord=[];
        for(let j=0;j<19;j++){
            const x=-3.15+j*.35,y=3.488-.295*Math.abs(Math.sin(j*P/9));
            cord.push([x,y,-4.349]);
            if(j%9===0)cylinder(x,3.552,-4.349,.014,.014,.142,iron,'y',null);
            cylinder(x,y-.035,-4.349,.029,.025,.068,'#4a5a50','y',null);
            k.add(new T.SphereGeometry(.048,7,5).scale(.81,1.33,.81),x,y-.108,-4.349,0,null,['#ffcaa0','#95d5de','#ffe1ad'][j%3],true);
            k.glow(x,y-.108,-4.295,.389,.441,j%3===1?'#88daef':'#ffc397',.41);
        }
        wire(k,cord,.009,'#46524e');
    }
    // Wall-mounted indoor half of the old 清风 split unit. Local +Z faces the room.
    function wallUnit(k,id,x,y,z,yaw){
        const side=Math.sign(yaw),{box,cylinder}=k;
        k.part(id,'清风 · 壁挂空调',x,z,()=>{
            k.local(x,z,yaw,()=>{
                // The lower panel steps back to leave a real recess for the outlet.
                const shell=new T.Shape([
                    [.017,.247],[.292,.247],[.334,.231],[.362,.194],[.362,-.071],
                    [.339,-.095],[.233,-.095],[.196,-.225],[.161,-.247],[.017,-.247]
                ].map(([depth,h])=>new T.Vector2(-depth,h)));
                const body=new T.ExtrudeGeometry(shell,{depth:1.65,bevelSegments:1,bevelSize:.012,bevelThickness:.014});
                k.add(body.rotateY(P/2),-.825,y,0,0,S.ivory,'#fff9e2');
                box(0,y,.006,1.608,.446,.012,null,'#8c897b');
                const face=paint(304,50,g=>{
                    R(g,0,0,304,50,'#e3dec9');
                    for(let i=0;i<6;i++){
                        R(g,4,2+5*i,250,3,'#736e63');
                        R(g,4,3+5*i,250,1,'#454642');
                        R(g,4,5+5*i,250,1,'#f8f0dc');
                    }
                    for(let i=0;i<7;i++)R(g,19+i*36,2,2,29,'#d8d4bb');
                    R(g,0,34,304,1,'#ada996');R(g,0,35,304,1,'#fff7e2');
                    R(g,260,2,1,29,'#b5af9b');
                    for(let i=0;i<3;i++)F(g,[[266,8+4*i],[272,4+4*i],[280,7+4*i],[289,7+4*i],[298,3+4*i]],'#227781',false,2);
                    A.text(g,'清风',270,30,12,'#314f5b',true,'KaiTi, serif');
                    A.text(g,'冷热两用',7,46,8,'#786f62');
                    R(g,243,37,57,12,'#384a4b');R(g,249,40,10,5,'#192e34');
                    for(const u of [272,282,292])round(g,u,43,2,'#76817a');
                });
                k.plane(0,y+.062,.376,1.593,.26,face,0,true);
                box(.629,y-.031,.378,.018,.012,.004,null,'#f4864f',0,true);
                box(0,y-.085,.368,1.57,.011,.008,null,'#9b8c75');
                const tilt=(u,v,d,w,h,b,c,angle=.512)=>{
                    k.add(new T.BoxGeometry(w,h,b).rotateX(angle),u,y+v,d,0,null,c);
                };
                tilt(0,-.172,.26,1.543,.148,.014,'#30373a');
                for(let i=-7;i<=7;i++)tilt(i*.101,-.17,.282,.011,.124,.032,'#797870');
                for(const u of [-.785,.785])tilt(u,-.166,.278,.036,.156,.06,'#dbd2ba');
                tilt(0,-.185,.313,1.554,.021,.104,'#c4bfa9',.35);
                tilt(0,-.234,.253,1.554,.018,.09,'#e3dcc7',.21);
                // Wrapped refrigerant bundle through the wall and a separate short power lead.
                wire(k,[[.813*side,y-.087,.109],[.934*side,y-.092,.109],[1.029*side,y-.127,.079],[1.043*side,y-.153,.007]],.043,'#c9bda2');
                cylinder(1.043*side,y-.153,.012,.069,.069,.023,'#a3947c','z',S.ivory,12);
                const u=-1.036*side;
                box(u,y-.104,.024,.149,.156,.045,S.ivory,'#e9e1c8');
                cylinder(u,y-.104,.071,.047,.047,.066,'#777569','z',null,10);
                wire(k,[[u,y-.105,.089],[u,y-.257,.113],[-.941*side,y-.317,.105],[-.872*side,y-.224,.089],[-.811*side,y-.154,.081]],.012,'#787264');
            });
            k.solid(x+.19*side,z,.38,1.68,y+.26,y-.26);
        });
    }
    function corner(k){
        const {box,cylinder}=k;
        wallUnit(k,'bedroomAC',4.903,2.787,-3.085,-P/2);
        k.part('studyStand','床尾 · 小台灯和闹钟',-4.31,-2.966,()=>{
            k.local(-4.31,-2.966,P/2,()=>{
                // A bedside cabinet reused for homework. One drawer is not quite shut.
                box(0,.44,0,1.41,.79,.861,S.upright,'#bd906f');
                box(0,.879,0,1.502,.094,.949,S.oak,'#efc391');
                for(let j=0;j<3;j++){
                    const y=.195+.247*j,z=.463+(j===1?.064:0);
                    box(0,y,z-.029,1.33,.221,.112,S.oak,'#d3b48c');
                    for(const x of [-.433,.433]){
                        cylinder(x,y,z+.054,.039,.023,.076,honey,'z',S.satin);
                        cylinder(x,y,z+.072,.033,.047,.027,'#cf9c59','z',S.patina);
                    }
                }
                for(const x of [-.611,.611])box(x,.045,0,.081,.09,.762,S.oak);
                // Sea-green enamel gooseneck shade, exposed bulb and brass swivel.
                const mint='#578678';
                cylinder(.377,.962,-.067,.238,.25,.074,mint,'y',S.ivory,12);
                cylinder(.377,1.014,-.067,.121,.148,.068,'#619589','y',S.satin,12);
                box(.327,1.01,.079,.067,.049,.08,null,'#a95238');
                wire(k,[[.377,1.038,-.067],[.423,1.413,-.11],[.392,1.793,-.132],[.124,1.826,-.068],[.049,1.708,.006]],.031,'#6e766e');
                const shade=new T.CylinderGeometry(.092,.281,.262,16).rotateZ(-.34);
                k.add(shade,0,1.629,.012,0,S.ivory,mint);
                k.add(new T.TorusGeometry(.28,.014,5,16).rotateX(P/2).rotateZ(-.34),-.045,1.505,.012,0,S.satin,honey);
                k.add(new T.SphereGeometry(.097,9,7),-.048,1.507,.012,0,null,'#fff4c7',true);
                for(const [i,c] of ['#4d796d','#724438','#959eb9'].entries()){
                    box(-.31,.954+i*.052,.164,.49,.046,.386,S.paper,c,.059-.084*i);
                    if(i===2)box(-.33,1.088,.121,.443,.011,.353,S.paper,'#f0dba8',-.104);
                }
                const face=paint(64,64,g=>{
                    R(g,0,0,64,64,'#f7e2b9');round(g,32,32,29,'#414631');round(g,32,32,28,'#ecd8b3');
                    for(let j=1;j<=12;j++){
                        const a=j*P/6;g.textAlign='center';
                        A.text(g,String(j),32+21*Math.sin(a),35-21*Math.cos(a),9,'#36322f');
                    }
                    F(g,[[36,18],[32,32],[52,36]],'#383b35',false,2.6);
                    round(g,32,32,2.4,'#b03626');
                });
                for(const d of [-1,1]){
                    cylinder(-.427+d*.098,1.124,-.022,.015,.019,.082,'#3e3e3e','y',null);
                    k.add(new T.SphereGeometry(.083,8,6).scale(1,.56,.77).rotateZ(-d*.47),-.427+d*.108,1.466,-.026,0,S.ivory,'#cc5944');
                }
                cylinder(-.427,1.308,-.016,.189,.19,.138,'#bf5940','z',S.ivory,16);
                k.add(new T.CircleGeometry(.161,20),-.427,1.308,.057,0,face,'#ffffff',false,false,true);
                k.add(new T.TorusGeometry(.168,.016,5,20),-.427,1.308,.054,0,S.satin,honey);
            });
            k.solid(-4.31,-2.966,.97,1.52,1.91);
            k.surfaceShadow(-4.28,-2.967,1.94,2.387,.589);
            k.glow(-4.192,1.473,-2.902,1.39,1.42,'#ffbf70',.47);
        });
        k.part('postcards','床尾 · 照片夹',-4.83,-3.366,()=>{
            PhotoSticker.clip(k);
            k.local(-4.83,-3.366,P/2,()=>{
                // A line of clipped photographs alludes to the print shop downstairs.
                wire(k,[[-.994,2.817,-.01],[-.477,2.719,.042],[0,2.678,.049],[.568,2.719,.04],[.97,2.827,-.01]],.009,'#967658');
                for(const x of [-.994,.97])cylinder(x,2.82,-.027,.022,.022,.133,iron,'z',S.patina);
                for(let i=0;i<3;i++){
                    const x=(i-1)*.651,y=i===1?2.471:2.546,spin=[-.087,.063,.11][i];
                    const card=new T.BoxGeometry(.56,.481,.014).rotateZ(spin);
                    k.add(card,x,y,.061,0,S.paper,'#fff3d5');
                    k.add(new T.PlaneGeometry(.512,.385).rotateZ(spin),x,y+.02,.072,0,Prints.get('sample',i),'#f4dfc5',false,false,true);
                    box(x,y+.244,.084,.041,.121,.054,S.upright,'#edb271');
                }
            });
        });
    }
    function storage(k){
        const {box,cylinder}=k;
        k.part('wardrobe','老式双门衣橱和旅行包',1.411,3.408,()=>{
            k.local(1.411,3.408,P,()=>{
                box(0,1.309,0,1.267,2.515,.85,S.upright,'#9a725a');
                box(0,2.577,0,1.341,.085,.92,S.oak,'#deac7a');
                box(0,.064,0,1.201,.128,.78,S.oak,'#a07864');
                for(const d of [-1,1]){
                    const x=.31*d;
                    box(x,1.442,.44,.598,2.063,.064,S.upright,'#ddae7c');
                    for(const y of [.808,1.69]){
                        const h=y>1?.952:.632;
                        box(x,y,.473,.504,h,.026,S.upright,'#ae856f');
                        box(x,y,.489,.441,h-.061,.021,S.upright,'#cb9768');
                    }
                    for(let j=0;j<3;j++)box(x,2.226+j*.061,.47,.466,.026,.023,S.oak,'#6e5140');
                    box(d*.086,1.211,.512,.043,.278,.041,S.satin,'#d4be83');
                    box(d*.08,.248,.515,.093,.037,.039,S.satin,honey);
                }
                box(0,.249,.446,1.221,.228,.094,S.oak,'#c99670');
                wire(k,[[.074,1.264,.538],[.074,1.227,.561],[.101,1.016,.553]],.009,'#bd4835');
                k.add(new T.TorusGeometry(.033,.009,4,10),.101,.988,.554,0,S.satin,honey);
                box(.091,.934,.547,.017,.066,.017,S.satin,honey);
                // Soft, bulged sides over a boxy zipper seam.
                const bag=new T.BoxGeometry(1.051,.49,.609,6,5,4),p=bag.attributes.position;
                for(let i=0;i<p.count;i++){
                    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
                    p.setXYZ(i,x*(1-.19*Math.max(y*3,0)**2),y-.08*x*x,z*(1.06-.54*y*y-.32*x*x));
                }
                bag.computeVertexNormals();k.add(bag,0,2.873,.01,0,S.linen,'#486371');
                for(const d of [-1,1]){
                    box(.31*d,2.861,.328,.068,.41,.026,S.linen,'#b4aa88');
                    box(.31*d,3.119,.014,.068,.025,.603,S.linen,'#b4aa88');
                }
                wire(k,[[-.21,3.101,.028],[-.143,3.227,.024],[.137,3.227,.024],[.203,3.101,.028]],.024,'#423e36');
                box(0,2.88,.34,.23,.104,.009,S.paper,'#e6d6ae');
            });
            k.solid(1.411,3.408,1.329,1.022,3.253);
            k.surfaceShadow(1.411,3.371,2,1.66,.65);
        });
        k.part('blanketChest','矮柜 · 暖瓶和搪瓷杯',3.261,3.454,()=>{
            k.local(3.261,3.454,P,()=>{
                box(0,.461,0,2.27,.858,.738,S.upright,'#c29169');
                box(0,.921,0,2.367,.089,.815,S.oak,honey);
                box(0,.098,0,2.2,.196,.711,S.oak,'#96735c');
                for(const d of [-1,1]){
                    const x=.555*d;
                    for(let j=0;j<2;j++){
                        box(x,.336+j*.341,.382,1.073,.302,.064,S.oak,'#e3b182');
                        box(x,.343+j*.341,.436,.178,.034,.046,S.satin,'#574638');
                    }
                }
                // The faded floral transfer on a red vacuum flask.
                const decal=paint(96,64,g=>{
                    R(g,0,0,96,64,'#bd4038');
                    for(let i=0;i<3;i++)F(g,[[47,53],[44,32],[27+i*14,14+i*5]],'#565943',false,2);
                    for(const [x,y,r] of [[52,30,6],[39,17,6],[31,22,4]]){
                        for(let j=0;j<5;j++)round(g,x+r*Math.cos(j*P*.4),y+r*Math.sin(j*P*.4),r*.77,'#f9cf9e');
                        round(g,x,y,r*.51,'#f1a547');
                    }
                    for(const y of [3,5,59])R(g,0,y,96,1,'#f0b55f');
                },true);
                k.add(new T.CylinderGeometry(.157,.159,.583,12),-.651,1.307,.013,-P, decal,'#ffe5cd',false,false,true);
                cylinder(-.651,1.004,.013,.166,.162,.074,iron,'y',S.satin,12);
                cylinder(-.651,1.638,.013,.098,.156,.114,'#bdb49d','y',S.satin,12);
                cylinder(-.651,1.733,.013,.094,.095,.117,'#e5d2a0','y',S.ivory,10);
                wire(k,[[-.802,1.526,.013],[-.899,1.498,.013],[-.885,1.344,.013],[-.806,1.304,.013]],.021,'#bf5942');
                cylinder(-.23,.984,.124,.169,.131,.032,cream,'y',S.ivory,12);
                cylinder(-.23,1.108,.124,.102,.094,.227,cream,'y',S.ivory,12);
                cylinder(-.23,1.222,.124,.108,.108,.025,'#275075','y',null,12);
                cylinder(-.23,1.236,.124,.091,.091,.005,'#7b5030','y',null,12);
                k.add(new T.TorusGeometry(.059,.013,4,11),-.127,1.113,.124,0,S.ivory,cream);
                for(let j=0;j<3;j++){
                    const y=.99+.052*j,a=.16-j*.06;
                    box(.55,y,.016,.468,.049,.573,S.paper,['#b58555','#98798b','#5e887f'][j],a);
                    if(j===2)flat(k,.55,y+.027,.016,.459,.563,Prints.get('news',1),a);
                }
            });
            k.solid(3.261,3.454,2.373,.913,1.805);
            k.surfaceShadow(3.261,3.429,3.19,1.63,.65);
        });
        k.part('insideDoor','卧室 · 老木门和墙壁开关',4.783,-1.019,()=>{
            // An open door against the wall, clear of the full entrance width.
            k.local(4.783,-1.019,-P/2,()=>{
                box(0,1.323,0,1.891,2.606,.092,S.upright,'#c39061');
                box(0,.547,.049,1.592,.793,.041,S.upright,'#ad8052');
                box(0,.546,.07,1.474,.688,.018,S.upright,'#d6a46b');
                const glass=paint(88,80,g=>{
                    R(g,0,0,88,80,'#617876');
                    for(let i=0;i<88;i+=4){
                        R(g,i,0,2,80,'#a8c5b93f');R(g,i+3,0,1,80,'#28384147');
                    }
                });
                k.plane(0,1.788,.05,1.584,1.259,glass,0,true);
                for(let j=-1;j<=1;j++)box(.396*j,1.788,.067,.043,1.27,.039,S.upright,'#c99669');
                box(0,1.784,.067,1.584,.054,.046,S.oak,'#c99669');
                cylinder(-.823,1.069,.117,.044,.034,.154,'#bbaa86','z',S.satin);
                k.add(new T.SphereGeometry(.066,8,6),-.823,1.069,.189,0,S.satin,honey);
                for(const y of [.272,1.32,2.381])cylinder(.961,y,.014,.026,.026,.184,iron,'y',S.patina);
                box(-1.181,1.432,-.089,.189,.272,.064,S.ivory,cream);
                box(-1.181,1.432,-.046,.119,.143,.031,S.ivory,'#d9c8b3');
            });
            k.solid(4.741,-1.019,.234,1.889,2.599);
        });
    }
    function rug(k){
        // The centre medallion and the smaller repeated diamonds share the
        // same stepped wool borders, with a few missing knots on each edge.
        const map=paint(192,144,(g,w,h)=>{
            for(const [d,c] of [[0,'#653e34'],[2,'#cda272'],[4,'#443544'],[6,'#865053'],[15,'#dbc38c'],[17,'#4f4755'],[19,'#475669']])
                R(g,d,d,w-2*d,h-2*d,c);
            function diamond(x,y,r,c){
                F(g,[[x-r*1.24,y],[x,y-r],[x+r*1.24,y],[x,y+r]],c,true);
            }
            for(let x=12;x<186;x+=12)for(const y of [10,134])diamond(x,y,3,'#e4b77a');
            for(let y=22;y<129;y+=11)for(const x of [10,182])diamond(x,y,3,'#e4b77a');
            for(let i=0;i<4;i++){
                const x=i%2?172:20,y=i>1?124:20;
                F(g,[[x,y],[x+(i%2?-39:39),y],[x,y+(i>1?-35:35)]],'#80535a',true);
                diamond(x+(i%2?-11:11),y+(i>1?-10:10),5,'#d2ae7b');
            }
            for(const [x,y,r] of [[96,72,44],[42,72,15],[150,72,15]]){
                for(const [s,c] of [[1,'#dfb37e'],[.93,'#47404b'],[.86,'#9a5c56'],[.64,'#d4ac78'],[.51,'#465562'],[.32,'#e5b784'],[.18,'#ad5340']])
                    diamond(x,y,r*s,c);
            }
            for(let y=0;y<h;y+=2)R(g,0,y,w,1,'#231e291f');
            for(let i=0;i<879;i++)R(g,(i*71)%w,(i*i*7+23*i)%h,1,1,'#fff6ec24');
        });
        flat(k,-.3,.008,.22,3.62,2.75,map);
        for(const d of [-1,1])for(let i=0;i<48;i++)
            k.box(-.3+1.863*d,.005,-1.096+i*.056,.091+.033*Math.sin(i*4),.008,.032,S.linen,'#e9ce9a',Math.cos(3*i)*.23);
    }
    return {computer,windowDress,corner,storage,rug,fanAssembly,wallUnit};
})();
