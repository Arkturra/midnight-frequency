// Painted lightboxes and small working fixtures from the three original storefronts.
const Shopfront=(()=>{
    const T=THREE,A=Art,P=Math.PI,{rect:r,text:write,path:line,textured:paint}=A;
    const circle=(g,x,y,rad,c)=>{g.beginPath();g.arc(x,y,rad,0,P*2);g.fillStyle=c;g.fill()};
    const serif='SimSun, serif',pen='KaiTi, STKaiti, serif';
    function fascia(i){
        const colors=[['#173756','#96e8df','#f7f6d6'],['#8a3424','#f5c773','#fff0ba'],['#492f46','#ef8c61','#ffda89']];
        const [dark,light,paper]=colors[i];
        return paint(704,108,(g,w,h)=>{
            r(g,0,0,w,h,dark);
            for(let y=1;y<h;y+=4)r(g,0,y,w,1,'#100e1c29');
            for(const y of [4,101])r(g,4,y,w-8,2,light);
            g.textAlign='center';
            if(i===0){
                // Curved CRT globe and registration arcs on a blue painted fascia.
                for(let j=0;j<5;j++)line(g,[[0,94-j*7],[115,94-j*7],[169,32-j*6],[296,32-j*6]],'#2f6486',false,4);
                circle(g,79,52,38,'#33848e');
                for(const a of [14,27,38]){
                    g.strokeStyle=light;g.lineWidth=2;g.beginPath();g.ellipse(79,52,a,38,-.34,0,2*P);g.stroke();
                }
                for(const y of [-23,0,23])line(g,[[79-Math.sqrt(1444-y*y),52+y],[79+Math.sqrt(1444-y*y),52+y]],light,false,2);
                g.beginPath();g.ellipse(79,52,57,13,-.38,0,P*2);g.strokeStyle=paper;g.lineWidth=4;g.stroke();
                for(let j=0;j<6;j++)line(g,[[453+j*11,69],[476+j*11,23]],light,false,5);
                write(g,'宽带上网',601,47,28,paper,true,serif);
                write(g,'包时 · 计费 · 打印',601,78,16,light,true,serif);
            }else if(i===1){
                for(let j=0;j<4;j++)r(g,0,54+j*7,704,2,'#df945a99');
                circle(g,76,53,47,'#421f2a');circle(g,76,53,44,'#201d25');
                for(let j=0;j<5;j++){g.strokeStyle='#81534b';g.beginPath();g.arc(76,53,23+j*4,0,2*P);g.stroke()}
                circle(g,76,53,18,light);circle(g,76,53,5,dark);
                line(g,[[83,48],[102,21],[128,21],[97,53]],'#fae8bd9e',true);
                r(g,500,15,183,79,paper);
                write(g,'CD  VCD  磁带',592,50,23,dark,true,serif);
                r(g,515,58,154,2,dark);write(g,'零 售　·　出 租',592,83,16,dark,true,serif);
            }else{
                for(let j=0;j<9;j++)for(let n=0;n<5;n++)if((j+n)%2)r(g,4+j*16,14+n*16,16,16,'#6c3e51');
                for(let j=0;j<3;j++)line(g,[[141+j*22,10],[114+j*22,10],[69+j*22,97],[96+j*22,97]],['#548585','#ffbb53','#c34b2d'][j],true);
                line(g,[[77,31],[94,62]],paper,false,9);circle(g,73,30,16,'#fa6138');circle(g,69,24,5,paper);
                line(g,[[49,74],[70,52],[120,52],[134,74]],'#242338',true);r(g,49,74,84,11,light);
                for(let j=0;j<3;j++)r(g,92+j*10,55,7,5,paper);
                write(g,'电子游艺厅',596,50,26,light,true,serif);write(g,'投  币  ·  娱  乐',596,78,17,paper,true,serif);
            }
            g.save();g.translate(314,0);g.transform(1,0,[0,-.11,-.18][i],1,0,0);
            for(let j=0;j<4;j++){
                const x=(j-1.5)*84,t=['蓝港网吧','星河音像','极光游艺'][i][j];
                for(const [off,c] of [[5,'#221d2b'],[3,i===0?'#3a94b4':'#b8532c'],[0,paper]])write(g,t,x+off,72+off,66,c,true,i===1?pen:i===0?serif:'SimHei');
            }
            g.restore();
            r(g,166,81,299,18,dark);
            write(g,['B L U E   P O R T    ×    56 K','★   G A L A X Y   R E C O R D S   ★','A U R O R A    /    G A M E S'][i],316,96,14,light,true,'Consolas');
            A.grain(g,w,h,8888,.185);
            for(let n=0;n<6;n++)for(const y of [7,99])circle(g,9+137*n,y,1.83,'#462934b3');
        });
    }
    function handbill(i,d){
        const paper=['#dbebd1','#f9df9e','#ffe5bd'][i],ink=['#293656','#98281a','#57263d'][i];
        const [title,big,sub]=[['夜间特惠','5 元','通宵包时'],['新装宽带','上机','凭卡计时'],['每周新碟','试听','轻拿轻放'],['出租特价','1 元','凭证租碟'],['游戏代币','1 元','可兑两枚'],['双人对战','挑战','高手擂台']][2*i+(d>0?1:0)];
        return paint(111,131,(g,w,h)=>{
            r(g,0,0,w,h,paper);g.textAlign='center';
            r(g,5,8,101,25,ink);
            write(g,title,55,27,18,paper,true,serif);
            g.save();g.translate(54,77);g.rotate(-.082);
            write(g,big,0,4,40,'#b33322',true,pen);g.restore();
            line(g,[[12,93],[99,88],[18,98]],ink,false,2);
            write(g,sub,55,120,18,ink,true,serif);
            A.grain(g,w,h,1250,.23);
        });
    }
    function glassCard(k,x,i,d){
        const v=1.976;
        const p=new T.PlaneGeometry(.825,.957);p.rotateZ(.045*d);
        k.add(p,x,v,-2.895,0,handbill(i,d),'#e7e2cc',true,false,true);
        for(const a of [-1,1])k.box(x+.223*a,v+.475+.009*a*d,-2.889,.133,.063,.009,null,'#c3b593');
    }
    function monitor(k){
        const game=paint(152,112,(g,w,h)=>{
            r(g,0,0,w,h,'#137973');r(g,0,100,w,12,'#cbcfbf');
            r(g,1,101,24,10,'#f7eacd');write(g,'开始',3,109,8,'#172e26');
            for(let i=0;i<3;i++){
                r(g,7,i*31+5,11,12,i===1?'#fff2b4':'#9fbfe6');
                r(g,9,i*31+7,7,6,'#283560');
                r(g,4,i*31+21,18,3,'#fff8df');
            }
            r(g,37,3,102,96,'#c5c9c3');r(g,39,5,98,12,'#224285');
            write(g,'扫 雷',45,15,10,'#ffffff');r(g,43,19,31,11,'#1d2226');write(g,'008',47,29,10,'#eb5835');
            circle(g,89,24,5,'#f5d837');
            for(let i=0;i<10;i++)for(let j=0;j<7;j++){
                const x=i*9+43,y=j*9+32;
                r(g,x,y,9,9,'#787977');r(g,x,y,8,8,'#f4fff1');r(g,x+1,y+1,7,7,'#c5c9c3');
                if(i+j<6)write(g,i+j>3?'1':' ',x+1,y+8,8,'#234793');
            }
        });
        return game;
    }
    function headset(k,x,z,n){
        const {add,box,plane}=k;
        const color=['#294054','#30313a','#855948'][n%3];
        const xx=x-.86;
        box(xx,.944,z-.053,.337,.038,.304,Surfaces.steel,'#7b7a74');
        box(xx,1.264,z-.134,.04,.656,.038,Surfaces.satin,'#8a8781');
        box(xx,1.58,z+.004,.067,.04,.346,Surfaces.satin,'#8a8781');
        add(new T.TorusGeometry(.201,.025,5,14,P),xx,1.403,z+.104,0,null,color);
        for(const side of [-1,1]){
            const x1=xx+side*.178;
            add(new T.SphereGeometry(.093,8,6).scale(.718,1.33,1),x1,1.373,z+.104,0,null,'#21212b');
            box(x1,1.38,z+.185,.062,.096,.037,null,'#aca287');
        }
        const wire=new T.CatmullRomCurve3([[xx-.18,1.287,.115],[xx-.17,1.003,.245],[xx-.09,.942,.507],[xx-.205,.791,.67],[xx-.28,.235,.58],[xx-.15,.152,.08]].map(([u,y,v])=>new T.Vector3(u,y,z+v)));
        add(new T.TubeGeometry(wire,15,.011,4),0,0,0,0,null,'#222432');
        const badge=paint(73,33,g=>{
            r(g,0,0,73,33,'#194452');write(g,String(n).padStart(2,'0'),18,27,27,'#fbeab8',true,'Consolas');
        });
        plane(x-1.249,1.096,z+.086,.197,.085,badge);
    }
    function cafe(k){
        const S=Surfaces,{box,plane,cylinder}=k;
        const card=paint(368,140,(g,w,h)=>{
            r(g,0,0,w,h,'#d3cfb5');r(g,6,5,w-12,h-10,'#244b53');
            g.textAlign='center';write(g,'蓝港上机价目表',w/2,38,26,'#f8e8bb',true,serif);
            for(const [j,t] of ['普 通 机　　2.00　元／时','会 员 机　　1.50　元／时','通 宵 包 时　5.00　元／晚'].entries()){
                r(g,33,48+j*26,302,1,'#adbeac');write(g,t,w/2,69+j*26,16,'#e1eacc',true,serif);
            }
            A.grain(g,w,h,1290,.15);
        });
        k.part('cafeCard','网吧 · 计费牌和上网卡',-14.46,-11.69,()=>{
            box(-14.46,2.816,-11.755,2.61,1.08,.116,S.patina,'#51443a');
            plane(-14.46,2.82,-11.686,2.52,.962,card);
            for(let i=0;i<5;i++)box(-15.46+i*.321,2.18,-11.676,.196,.274,.02,S.paper,i%2?'#efd5ac':'#a2dcd2',0);
        });
        // Trunking, colour-coded patch leads and a rack of blinking modem lamps.
        for(const side of [-1,1]){
            const x=-11+side*4.776;
            box(x,2.32,-7.48,.087,.096,8.6,S.ivory,'#a2a092');
            for(const z of [-6.67,-10.81])box(x,1.37,z,.082,1.9,.07,S.ivory,'#afac95');
            for(let j=0;j<4;j++)box(-11+side*3.645,3.55,-11.8,2.38,.038,.089,null,'#8eaeab');
        }
        k.part('modem','网吧 · 集线器与打印纸',-7.516,-11.71,()=>{
            box(-7.516,2.682,-11.637,2.177,.91,.359,S.patina,'#38404a');
            for(let i=0;i<3;i++){
                const y=2.429+i*.256;
                box(-7.516,y,-11.44,2.023,.219,.07,S.vent,'#d2cfb5');
                for(let j=0;j<10;j++){
                    const u=-8.31+j*.175;
                    box(u,y,-11.38,.077,.069,.079,null,'#222830');
                    box(u,y+.07,-11.372,.05,.028,.037,null,(j+i)%3?'#90ff94':'#fbc570',0,true);
                    if(i===0&&j<6){
                        const points=[[u,y,-11.379],[u-.03,2.291,-11.253],[u-.37,2.146-j*.017,-11.397],[-8.622,2.364-j*.065,-11.736],[-8.769,1.097,-11.811]];
                        k.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),15,.013,4),0,0,0,0,null,j%2?'#6698c7':'#c3c4b5');
                    }
                }
            }
        });
        const instant=paint(84,36,g=>{
            r(g,0,0,84,36,'#b23924');r(g,0,24,84,6,'#d7a54c');write(g,'牛 肉 面',6,22,18,'#fff2bc',true,pen);
        });
        for(const [u,v] of [[-12.416,-6.31],[-6.477,-10.52]]){
            cylinder(u,1.102,v,.162,.123,.343,'#bb502f','y',null,12);
            cylinder(u,1.279,v,.166,.166,.023,'#f4daa8','y',null,12);
            plane(u,1.115,v+.155,.244,.109,instant);
            for(let j=0;j<2;j++)k.add(new T.CylinderGeometry(.01,.007,.41,5).rotateZ(.31+j*.14),u-.078,1.391,v,0,null,'#d7b072');
        }
        plane(-8.335,2.453,-3.149,1.94,.34,paint(196,41,g=>{
            r(g,0,0,196,41,'#f3dfa6');write(g,'下机请到前台结账',11,29,21,'#9e3d27',true,pen);
        }),P);
    }
    function tapeDeck(k){
        const S=Surfaces,{box,plane,cylinder,add}=k;
        const x=-2.98,z=-6.101,y=1.432;
        const display=paint(196,71,()=>{});
        display.generateMipmaps=false;display.minFilter=T.LinearFilter;
        const g=display.image.getContext('2d');
        k.part('cassetteDeck','星河音像 · 双卡录音机',x,z,()=>{
            box(x,1.371,z,2.603,.137,.823,S.oak,'#865a45');
            box(x,y+.374,z,2.34,.749,.511,S.patina,'#51504a');
            box(x,y+.795,z,2.37,.132,.534,S.satin,'#a79e8b');
            for(const d of [-1,1]){
                box(x+d*.916,y+.381,z+.27,.488,.64,.073,S.vent,'#3b3940');
                for(const [rad,dep,col] of [[.23,.334,'#ac977a'],[.208,.349,'#282634'],[.148,.363,'#393945'],[.072,.373,'#888584']])
                    cylinder(x+d*.914,y+.39,z+dep,rad,rad,.025,col,'z',null,16);
                box(x+d*.613,y+.967,z,.072,.249,.068,S.patina,'#323239');
            }
            box(x,y+1.076,z,1.291,.08,.074,S.patina,'#353237');
            box(x,y+.414,z+.262,1.16,.503,.056,S.ivory,'#9f9a8a');
            plane(x,y+.438,z+.297,1.08,.388,display);
            for(let j=0;j<7;j++)box(x-.437+j*.147,y+.104,z+.301,.123,.079,.081,S.ivory,j?'#d8d0b8':'#cd3e25');
            for(let j=0;j<3;j++)box(x-.51+j*.334,y+.884,z-.125,.33,.066,.192,S.paper,['#aac4be','#d18f72','#ded7b2'][j]);
            box(x+.73,1.041,-5.565,.936,.469,.041,S.satin,'#725636');
            plane(x+.73,1.041,-5.535,.884,.429,paint(156,75,(g,w,h)=>{
                g.textAlign='center';r(g,0,0,w,h,'#f5dd9d');
                write(g,'磁带试听',w/2,38,32,'#963226',true,pen);
                write(g,'双卡　·　立体声',w/2,62,14,'#523427',true,serif);
            }));
            k.solid(x,z,2.36,.697,2.335);
        });
        let stamp=-1;
        return time=>{
            const tick=Math.floor(time*9);
            if(tick===stamp)return;
            stamp=tick;
            const song=typeof Radio!=='undefined'?Radio.tape():{cn:'星河音像'};
            r(g,0,0,196,71,'#192329');
            for(const side of [-1,1]){
                const u=49+26*side;
                circle(g,u,37,18,'#544f47');circle(g,u,37,13,'#e0cca2');circle(g,u,37,6,'#403633');
                for(let i=0;i<5;i++){
                    const a=i*P*.4+(song.playing?tick*.207:0);
                    circle(g,u+Math.sin(a)*10,37+Math.cos(a)*10,2,'#544337');
                }
            }
            g.textAlign='center';write(g,song.cn,144,25,16,'#b1f4bc',true,serif);
            for(let j=0;j<2;j++)for(let i=0;i<13;i++)r(g,102+i*6.6,37+j*11,5,7,!song.playing||i>7+4*Math.sin(tick*.62+j*1.29)?'#475258':i>=10?'#ff8856':'#bbdd7a');
            display.needsUpdate=true;
        };
    }
    // Each prize is one coloured low-poly mesh, including the embroidered face.
    function rabbit(coat,scarf){
        const pos=[],rgb=[];
        function puff(x,y,z,a,b,d,col,tilt=0){
            const geo=new T.SphereGeometry(1,9,7).scale(a,b,d).rotateZ(tilt).translate(x,y,z);
            const c=new T.Color(col),v=geo.attributes.position,n=geo.attributes.normal;
            for(const i of geo.index.array){
                const l=.66+.29*n.getY(i)+.14*n.getZ(i)-.08*n.getX(i);
                pos.push(v.getX(i),v.getY(i),v.getZ(i));rgb.push(c.r*l,c.g*l,c.b*l);
            }
            geo.dispose();
        }
        for(const d of [-1,1]){
            puff(d*.073,.425,0,.048,.123,.045,coat,-d*.162);
            puff(d*.074,.433,.024,.024,.088,.029,'#ed977c',-d*.162);
            puff(d*.107,.145,.011,.055,.07,.061,coat,d*.43);
            puff(d*.071,.052,.065,.061,.052,.065,coat);
        }
        puff(0,.133,0,.116,.116,.1,coat);
        puff(0,.194,0,.121,.045,.113,scarf);
        puff(-.054,.154,.096,.035,.063,.019,scarf,-.56);
        puff(0,.304,0,.162,.13,.135,coat);
        for(const d of [-1,1]){
            puff(d*.062,.313,.123,.015,.019,.012,'#301f21');
            puff(d*.062-.003,.319,.133,.005,.005,.005,'#fff9ef');
            puff(d*.098,.284,.107,.024,.012,.012,'#ed9c93');
        }
        puff(0,.281,.135,.014,.008,.007,'#884d41');
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true}));
    }
    const coats=['#f2d9b2','#ffeedd','#f5b597'],scarves=['#44868a','#903935','#405aab'];
    function souvenir(k,x,z){
        // Keep the exact prize picked up at the arcade, down to its scarf colour.
        for(let i=0;i<coats.length;i++){
            const plush=rabbit(coats[i],scarves[i]);
            plush.position.set(x-.248,.574,z-.234);
            plush.scale.setScalar(1.21);plush.rotation.y=1.781;
            plush.name='arcadeBunny'+(i+1);
            plush.visible=false;k.scene.add(plush);
        }
    }
    const machineX=9.51,machineZ=-6.77;
    function crane(k){
        const S=Surfaces,{box,cylinder,solid,plane,add}=k,x=machineX,z=machineZ;
        const peach='#cd6657',mint='#44868a',ivory='#f9deb1',red='#903935';
        const root=new T.Group(),arm=new T.Group(),jaws=[],prizes=[];
        arm.name='幸运夹夹乐 · 抓钩';
        const locations=[-.322,.153,.628];
        const lobby=paint(328,64,(g,w,h)=>{
            r(g,0,0,w,h,'#8c353b');
            for(let j=0;j<25;j++)r(g,4+j*13,4,6,3,'#ffc773');
            write(g,'幸 运 夹 夹 乐',52,44,31,'#ffe6a2',true,pen);
            for(const u of [29,298])write(g,'★',u-12,42,24,'#f7d085');
            r(g,4,55,319,3,'#ffbf7c');
        });
        const stars=paint(192,120,(g,w,h)=>{
            r(g,0,0,w,h,'#285263');
            for(let i=0;i<54;i++)write(g,'★',A.rand()*w,A.rand()*h,i%3?7:13,i%2?'#afe6d8':'#ffdb87');
            for(let j=0;j<8;j++)circle(g,j*30,h,23,'#72aaaf');
        });
        const glass=paint(128,94,(g,w,h)=>{
            r(g,0,0,w,h,'#99eeff12');
            for(const a of [10,24,109])line(g,[[a-35,h],[a+22,0],[a+27,0],[a-30,h]],'#d7faff1a',true);
        });
        k.part('crane','游艺厅 · 幸运夹夹乐',x,z,()=>{
            root.position.set(x,0,z);root.add(arm);k.scene.add(root);
            solid(x,z+.11,2.172,1.377,2.613);
            box(x,.428,z,2.162,.856,1.12,S.patina,mint);
            box(x,.122,z,2.227,.211,1.18,S.patina,'#523841');
            box(x,.869,z,2.199,.076,1.162,S.satin,ivory);
            box(x-.763,.906,z,.456,.045,.584,null,'#172933');
            box(x-.513,1.021,z,.055,.271,.911,S.ivory,'#c88063');
            box(x,1.573,z-.544,2.13,1.497,.085,S.ivory);
            plane(x,1.579,z-.489,2,1.405,stars);
            for(const d of [-1,1]){
                for(const j of [-1,1])box(x+1.024*d,1.615,z+.524*j,.111,1.528,.132,S.patina,peach);
                plane(x+1.017*d,1.603,z,1.055,1.427,glass,d*P/2,false,true);
                box(x+.952*d,1.598,z+.536,.03,1.412,.033,null,'#ffe3a2',0,true);
            }
            plane(x,1.636,z+.513,2.013,1.423,glass,0,false,true);
            box(x,2.461,z,2.213,.39,1.208,S.ivory,peach);
            plane(x,2.463,z+.614,2.13,.355,lobby);
            box(x,2.251,z+.24,1.925,.034,.083,null,'#fff1bc',0,true);
            box(x+.225,.801,z+.663,1.414,.163,.384,S.patina,'#b64648');
            cylinder(x+.601,.925,z+.649,.106,.116,.088,'#ffbe57','y',S.ivory,12);
            cylinder(x-.14,.966,z+.649,.034,.034,.184,'#ede0bf','y',S.satin);
            add(new T.SphereGeometry(.087,10,6),x-.14,1.07,z+.649,0,null,'#ac211e');
            for(const xx of [x+.38,x+.667]){
                box(xx,.479,z+.586,.221,.319,.091,S.steel,'#8f8263');
                box(xx,.539,z+.633,.038,.124,.01,null,'#181820');
                box(xx,.398,z+.64,.114,.063,.021,null,'#e97746',0,true);
            }
            box(x-.753,.485,z+.579,.591,.604,.109,S.ivory,red);
            box(x-.753,.473,z+.642,.512,.531,.028,null,'#16232a',0,true);
            box(x-.753,.198,z+.709,.63,.068,.328,S.satin,ivory);
            const piece=(g,c,u,v,w)=>{
                const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));
                mesh.position.set(u,v,w);arm.add(mesh);return mesh;
            };
            piece(new T.CylinderGeometry(.117,.096,.132,10),'#d29e5e',0,0,0);
            piece(new T.CylinderGeometry(.077,.075,.07,10),'#6a4845',0,-.086,0);
            for(const d of [-1,1]){
                const finger=new T.Group();
                const shape=new T.CatmullRomCurve3([[0,0],[d*.113,-.086],[d*.145,-.21],[d*.122,-.29],[d*.069,-.339]].map(([u,v])=>new T.Vector3(u,v,0)));
                finger.add(new T.Mesh(new T.TubeGeometry(shape,9,.015,5),new T.MeshBasicMaterial({color:'#f2d79c'})));
                finger.position.set(d*.032,-.097,0);jaws.push(finger);arm.add(finger);
            }
            for(const [i,col] of coats.entries()){
                const toy=rabbit(col,scarves[i]);toy.position.set(locations[i],.914,.027);root.add(toy);prizes.push(toy);
            }
            k.surfaceShadow(x,z,3.1,1.97,.64);
        });
        const wire=new T.Mesh(new T.CylinderGeometry(.014,.014,1,6),new T.MeshBasicMaterial({color:'#515451'}));
        root.add(wire);
        let locked=null,won=false,phase=0,at=0,last=0,hold=-1;
        const ease=(u,a,b)=>T.MathUtils.smoothstep(u,a,b);
        function trigger(s){
            if(won){
                s.bunny=hold+1;
                prizes[hold].position.set(locations[hold],.914,.027);prizes[hold].scale.setScalar(1);
                hold=-1;won=false;at=-P/2;Radio.pad(2);return;
            }
            if(locked!==null)return;
            locked=arm.position.x;phase=0;
            hold=locations.findIndex(u=>Math.abs(u-locked)<.135);
            Radio.pad(0);
        }
        function update(t,s){
            const dt=Math.min(.083,t-last);last=t;
            let u=0,depth=0,curl=0;
            if(locked===null){
                if(!won)at+=dt*1.43;
                u=won?-.753:.165+.618*Math.sin(at);
            }else{
                phase+=dt;
                const grasp=ease(phase,.69,.98),up=ease(phase,1,1.65),cross=ease(phase,1.61,2.43);
                const release=ease(phase,2.46,2.69),drop=ease(phase,2.64,3.13);
                depth=(ease(phase,0,.71)-up)*.577;
                curl=grasp-release;
                u=T.MathUtils.lerp(locked,hold>=0?-.753:locked,cross);
                if(hold>=0){
                    const toy=prizes[hold];
                    toy.position.set(T.MathUtils.lerp(locations[hold],u,grasp),.914+up*.577-1.26*drop,.027+.747*ease(phase,3,3.3));
                    toy.scale.setScalar(1-.174*drop);
                }
                if(phase>(hold<0?1.724:3.31)){
                    locked=null;won=hold>=0;
                    if(Math.hypot(s.x-x,s.z-z)<4.9)Radio.pad(won?3:1);
                }
            }
            arm.position.set(u,2.067-depth,.027);
            wire.position.set(u,(2.288+arm.position.y)*.5,.027);wire.scale.y=2.288-arm.position.y;
            jaws[0].rotation.z=curl*.19-.142;jaws[1].rotation.z=-jaws[0].rotation.z;
        }
        return {trigger,update,label:()=>locked!==null?null:won?'取出小兔玩偶':'按下抓钩'};
    }
    function build(k){
        cafe(k);
        const deck=tapeDeck(k),claw=crane(k);
        return {claw,update(time,state){deck(time);claw.update(time,state)}};
    }
    return {fascia,glassCard,headset,monitor,build,souvenir,machineX,machineZ};
})();
