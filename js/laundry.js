// The coin laundry is open directly onto the harbour promenade.
const Laundry=(()=>{
    const washer={id:'laundryDrum',x:-11,z:-5.45};
    const T=THREE,S=Surfaces,A=Art,P=Math.PI;
    const {rect:R,path:L,text:write,textured:paint}=A;
    function oval(g,x,y,w,h,color,a=0){
        g.beginPath();g.ellipse(x,y,w,h,a,0,2*P);g.fillStyle=color;g.fill();
    }
    function fade(g,w,h,colors){
        const grad=g.createLinearGradient(0,0,0,h);
        colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
        R(g,0,0,w,h,grad);
    }
    function tiles(floor){
        const tex=paint(128,128,g=>{
            R(g,0,0,128,128,floor?'#7b8e88':'#abc6b8');
            const step=floor?32:16;
            for(let y=0;y<128;y+=step)for(let x=0;x<128;x+=step){
                const c=floor?((x+y)%64?'#b7d1bc':'#f6e9cd'):['#4c9896','#539990','#509299','#639e97'][(x+y*3)/step%4];
                R(g,x,y,step-1,step-1,c);R(g,x,y,step-1,1,'#ffffff58');
                R(g,x+step-2,y,1,step-1,'#193c422e');
                if(floor)L(g,[[x,y+4],[x+4,y],[x,y-4],[x-4,y]],'#497c79',true);
            }
            A.grain(g,128,128,720,.12);
            const rnd=Horizon.random(floor?180:831);
            for(let i=0;i<32;i++){
                const x=Math.floor(rnd()*128/step)*step,y=rnd()*128;
                R(g,x,y,1+rnd()*3,1+rnd()*3,'#4f453969');
                if(!floor)R(g,x,y,1,rnd()*11,'#543d312a');
            }
        },true);
        tex.userData.scale=floor?2.16:1.62;
        if(floor)tex.userData.finish=.083;
        return tex;
    }
    function marquee(){
        return paint(640,80,(g,w,h)=>{
            fade(g,w,h,['#25576f','#2d868e','#196d86']);
            for(const x of [0,574])for(let n=0;n<4;n++){
                R(g,x,n*6+36,66,3,n%2?'#87e0cb':'#d7ffed');
            }
            oval(g,103,40,34,34,'#e0fff0');
            oval(g,103,40,31,31,'#50b4b9');
            L(g,[[77,29],[92,20],[98,22],[100,26],[107,26],[112,20],[129,29],
                [123,39],[119,37],[119,57],[88,57],[88,37],[83,39]],'#faffdf',true);
            for(let j=0;j<2;j++)L(g,[[86,43+j*5],[94,41+j*5],[108,45+j*5],[121,42+j*5]],'#359aab',false,2);
            g.textAlign='center';
            const title='海风自助洗衣';
            for(let i=0;i<title.length;i++){
                write(g,title[i],176+i*57,52,48,'#13445d',true,'SimHei, sans-serif');
                write(g,title[i],174+i*57,49,48,'#fff6d5',true,'SimHei, sans-serif');
            }
            write(g,'月 湾 港 客 运 站 · 旅 客 服 务 部',318,71,16,'#e4ffdc',true,'SimSun, serif');
            oval(g,534,40,32,32,'#fff2ba');oval(g,534,40,29,29,'#be4d30');
            write(g,'昼夜',534,38,21,'#ffffd5',true,'SimHei, sans-serif');
            write(g,'营业',534,58,19,'#ffefb5',true,'SimHei, sans-serif');
            A.grain(g,w,h,3700,.11);
            Wharf.scuff(g,w,h,342);
        });
    }
    function prices(){
        return paint(142,190,(g,w,h)=>{
            R(g,0,0,w,h,'#fdf4d5');
            R(g,6,6,130,38,'#367c87');
            write(g,'收费标准',21,33,24,'#fff7cf');
            for(const [i,[name,cost]] of [['洗衣  6 kg','3 元'],['烘干  15 分','1 元'],['洗衣粉','5 角']].entries()){
                const y=68+i*33;
                write(g,name,10,y,15,'#23566d');
                write(g,cost,103,y,14,'#ab4a37');R(g,10,y+9,122,1,'#4f8884');
            }
            write(g,'请使用一元硬币',14,169,16,'#963a29');
            A.grain(g,w,h,1800,.13);
        });
    }
    // Folded fabrics turn with the basket, behind a fixed curved reflection on the porthole.
    function fabrics(colors){
        return paint(96,96,g=>{
            R(g,0,0,96,96,'#1d3243');
            for(let i=0;i<8;i++){
                const a=i*P*.25;
                g.save();g.translate(48+28*Math.cos(a),48+28*Math.sin(a));g.rotate(a+.32);
                oval(g,0,0,21,28,'#122537');
                oval(g,2,-1,18,27,colors[i%3]);
                for(const d of [0,9]){
                    L(g,[[-7+d,-18],[-2+d,-6],[-8+d,10],[-7+d,15]],'#22374e56',false,6);
                    L(g,[[-8+d,-18],[-4+d,-6],[-9+d,10]],'#e9f2d53d',false,2);
                }
                g.restore();
            }
            const grad=g.createRadialGradient(48,48,5,48,48,48);
            grad.addColorStop(0,'#041526aa');grad.addColorStop(.55,'#16394e14');grad.addColorStop(1,'#071523c5');
            R(g,0,0,96,96,grad);A.grain(g,96,96,900,.18);
        });
    }
    function foldingRoom(k){
        const {part,box,add,cylinder:cyl,plane,glow,solid,surfaceShadow:shadow,local,scene}=k;
        const tubes=['#eeae5b','#72b9c7','#b37675'];
        // An open, tapered laundry basket with two ruled bands of actual holes.
        function basket(x,y,z,index){
            const tint=tubes[index],towel=['#c8dfe2','#f2c7b2','#ebdfbc'][index];
            for(const [h,w,d] of [[.053,.84,.557],[.335,.909,.642],[.599,.997,.72]]){
                for(const s of [-1,1]){
                    box(x+s*w/2,y+h,z,.046,.065,d+.041,null,tint);
                    box(x,y+h,z+s*d/2,w,.065,.046,null,tint);
                }
            }
            for(const s of [-1,1]){
                for(let j=-5;j<=5;j++){
                    const stick=new T.BoxGeometry(.054,.586,.042);
                    stick.rotateX(.148*s);stick.rotateZ(-j*.027);
                    add(stick,x+.092*j,y+.328,z+.32*s,0,null,tint);
                }
                for(let j=-3;j<=3;j++){
                    const stick=new T.BoxGeometry(.042,.586,.055);
                    stick.rotateZ(-.134*s);stick.rotateX(j*.041);
                    add(stick,x+.46*s,y+.328,z+.091*j,0,null,tint);
                }
                box(x+s*.495,y+.668,z,.055,.108,.33,S.ivory);
            }
            box(x,y+.06,z,.85,.098,.571,null,tint);
            for(const d of [-1,1]){
                box(x+.04*d,y+.194+(1+d)*.117,z,.703,.228,.518,S.linen,d===1?towel:'#94adbd',-.09*d);
                const top=new T.SphereGeometry(.227,9,6).scale(.87,.88,1.14);
                add(top,x+.191*d,y+.545+.025*d,z,0,S.linen,d===1?towel:'#96b5bb');
            }
        }
        part('laundryTable','折衣台与洗衣篮',-6.14,-1.55,()=>{
            box(-6.14,1.05,-1.55,1.46,.14,4.63,S.ivory);
            box(-6.86,1.032,-1.55,.068,.148,4.58,S.oak);
            box(-6.14,.42,-1.55,1.18,.08,4.21,S.planks);
            for(const x of [-6.695,-5.59])for(const z of [-3.64,.54])
                cyl(x,.527,z,.051,.064,1.04,'#668999','y',S.satin);
            solid(-6.14,-1.55,1.49,4.64,1.11);
            shadow(-6.17,-1.55,3.6,7,.52);
            basket(-6.12,1.12,.137,1);solid(-6.12,.137,1.02,.73,1.86,1.12);
            for(let j=0;j<4;j++){
                const c=['#cf938d','#efe3cc','#99bdbc','#9cabc1'][j];
                box(-6.293,1.194+j*.137,-.93,.875,.138,.823,S.linen,c,j*.042);
                box(-6.731,1.201+j*.137,-1.09,.015,.132,.028,null,'#ebdfb7',j*.042);
            }
            for(let i=0;i<3;i++){
                const z=-3.364+.327*i,c=tubes[i],h=.446+.054*i;
                cyl(-6.066,1.122+h*.5,z,.131,.148,h,c,'y',null,10);
                cyl(-6.066,1.17+h,z,.052,.131,.097,c,'y',null,10);
                cyl(-6.066,1.258+h,z,.063,.063,.102,'#f9dcab','y',null,10);
                cyl(-6.066,1.122+h*.53,z,.145,.146,.198,'#fff3cb','y',null,10);
                box(-6.211,1.122+h*.55,z,.011,.1,.118,null,'#518baa');
            }
            for(const z of [-3.11,-1.58,-.05])
                box(-6.16,.682,z,.865,.433,1.175,S.kraft,'#efddbf');
            for(const z of [-2.88,-1.17]){
                const x=-7.53;
                cyl(x,.612,z,.385,.381,.095,'#7aafab','y',null,16);
                cyl(x,.536,z,.311,.318,.078,'#dee2cf','y',S.ivory,16);
                for(const s of [-1,1])for(const d of [-1,1])
                    cyl(x+s*.203,.273,z+d*.203,.034,.036,.54,'#b6cbd1','y',S.satin);
                solid(x,z,.706,.706,.672);shadow(x,z,1.87,1.6,.6);
            }
        });
        part('laundryBasket','待洗衣篮',-13.67,-4.58,()=>{
            basket(-13.67,.01,-4.58,0);shadow(-13.67,-4.58,1.84,1.28,.69);
            solid(-13.67,-4.58,.99,.738,.66);
        });
        part('laundryWait','等候长椅与晚报',-14.525,2.08,()=>{
            const x=-14.525;
            k.seat(x,.626,2.058,Math.PI,'laundry');
            for(let n=0;n<4;n++)box(x,.586,1.779+.183*n,3.063,.08,.162,S.seatWood[n%3]);
            for(let n=0;n<3;n++)box(x,.876+.19*n,2.394,3.063,.173,.065,S.seatWood[n]);
            for(const d of [-1,1]){
                const a=x+d*1.24;
                for(const z of [1.794,2.347])
                    box(a,z>2?.658:.287,z,.076,z>2?1.31:.55,.075,S.patina,'#55696c');
                box(a,.504,2.079,.12,.091,.772,S.satin);
                box(a,.786,2.079,.053,.416,.07,S.patina);
                box(a,.974,2.079,.119,.059,.69,S.oak);
            }
            shadow(x,2.078,4.56,1.846,.58);solid(x,2.082,3.1,.784,1.32);
            const sheet=paint(72,52,(g,w,h)=>{
                R(g,0,0,w,h,'#d8d0b7');R(g,4,3,35,13,'#b95039');
                write(g,'湾区晚报',6,13,8,'#fff6e9');R(g,5,21,17,17,'#557982');
                for(let x=25;x<67;x+=22)for(let y=x===25?20:6;y<49;y+=3)
                    R(g,x,y,18-(y%5),1,'#68675e');
            });
            box(x-.36,.64,2.063,.762,.019,.515,S.paper,'#fff2df',-.24);
            add(new T.PlaneGeometry(.738,.496).rotateX(-P/2),x-.36,.651,2.063,P-.24,sheet,'#ffffff',false,false,true);
        });
        part('laundryTV','末班天气预报',-6.375,1.943,()=>{
            // An old honey-coloured TV table, facing into the waiting area.
            const x=-6.375,z=1.943;
            local(x,z,-P*.677,()=>{
                box(0,.573,0,1.47,1.096,.862,S.upright);
                box(0,1.163,0,1.56,.092,.942,S.oak);
                for(const dx of [-.318,.318]){
                    box(dx,.61,.445,.616,.88,.062,S.oak);
                    cyl(dx*.36,.62,.499,.041,.041,.064,'#af865c','z',null);
                }
                box(0,1.692,0,1.177,.949,.81,S.ivory,'#c1b9a7');
                box(-.097,1.697,.41,.942,.811,.046,null,'#343b43');
                const crt=paint(108,84,(g,w,h)=>{
                    fade(g,w,h,['#183d80','#225c8c','#27474f']);
                    write(g,'明 日 天 气',11,20,11,'#e4f8fc');
                    oval(g,35,46,17,17,'#ffd896');
                    for(const [a,b,c] of [[27,57,11],[39,52,15],[51,57,10]])oval(g,a,b,c,8,'#e0eeee');
                    write(g,'6 ℃',67,55,15,'#ebedb2');
                    R(g,0,69,108,11,'#b13c32');write(g,'西北风  3 级   晴转多云',4,77,8,'#f2eecc');
                    for(let j=0;j<h;j+=2)R(g,0,j,w,1,'#10193353');
                });
                plane(-.094,1.702,.437,.855,.696,crt);
                for(const y of [1.87,1.993])cyl(.471,y,.438,.055,.055,.066,'#888476','z',S.patina);
                box(.472,1.547,.406,.147,.342,.02,S.vent);
            });
            solid(x,z,1.48,1.49,2.156);shadow(x,z,2.56,2.56,.54);
            glow(x-.358,1.68,z-.198,1.72,1.46,'#9ed9ed',.35);
        });
        let fan;
        part('laundryFan','绿叶台扇',-6.07,-1.995,()=>{
            const x=-6.07,y=1.977,z=-1.995;
            cyl(x,1.18,z,.254,.304,.106,'#6a9584','y',S.ivory,16);
            cyl(x,1.535,z,.043,.078,.668,'#7fa596','y',S.satin);
            cyl(x,y,z,.134,.131,.429,'#77a89a','x',S.ivory,14);
            for(const r of [.155,.31,.47])
                add(new T.TorusGeometry(r,.012,4,24),x-.288,y,z,P/2,S.satin,'#c9e0d9');
            for(let i=0;i<9;i++){
                const spoke=new T.CylinderGeometry(.008,.008,.926,4);
                spoke.rotateZ(i*P/9);
                add(spoke,x-.292,y,z,P/2,null,'#acc4ba');
            }
            cyl(x-.3,y,z,.093,.088,.06,'#fcdd9e','x',S.ivory,14);
            fan=new T.Group();fan.position.set(x-.225,y,z);scene.add(fan);
            const blade=new T.SphereGeometry(.14,9,5).scale(.132,1.57,.864).rotateX(.32).translate(0,.217,0);
            const enamel=new T.MeshBasicMaterial({color:0x6fb4a0});
            for(let i=0;i<3;i++){
                const piece=new T.Mesh(blade,enamel);piece.rotation.x=i*2*P/3;fan.add(piece);
            }
            solid(x,z,.62,.956,2.44,1.12);
        });
        return t=>{fan.rotation.x=t*8.46};
    }
    function build(k){
        const {part,box,add,cylinder:cyl,plane,light,glow,solid,surfaceShadow:shadow,local,scene}=k;
        const wall=tiles(false),floor=tiles(true),teal='#4c9297',cream='#fff0d1';
        const lampPositions=[[-14.56,-3.65],[-11,-3.65],[-7.44,-3.65],[-14.56,.74],[-7.44,.74]];
        for(const [x,z] of lampPositions)light(x,3.5,z,3.65,x<-13?'#beeaff':'#ffebc5',.80);
        light(-10.98,2.5,2.25,3.7,'#86faff',.7);
        light(-11,1.4,-4.23,2.48,'#fce3b6',.48);
        for(const x of [-15,-7])light(x,3.36,3.18,2.8,'#95e6fc',.52);
        part('laundryHall','海风洗衣 · 建筑',-11,-2,()=>{
            box(-11,-.043,-2,12,.11,10,floor);
            box(-11,4.36,-2,12,.25,10,S.plaster);
            box(-11,4.536,-2,12,.108,10,S.satin,teal);
            // The low roof is visible from the observation wheel.
            for(const x of [-16.93,-5.07])box(x,4.62,-2,.14,.19,10,S.patina,cream);
            for(const z of [2.93,-6.93])box(-11,4.62,z,12,.19,.14,S.patina,cream);
            for(let j=0;j<18;j++)box(-16.5+j*.65,4.598,-2,.043,.034,9.85,S.satin,'#55969d');
            for(const x of [-14.6,-12.8]){
                box(x,4.96,-4.43,1.48,.74,1.69,S.vent,'#7b929f');
                box(x,5.37,-4.43,1.58,.1,1.79,S.ivory);
                cyl(x,5.44,-4.43,.59,.6,.06,'#1a3248','y',null,16);
                for(let i=-4;i<5;i++)box(x+i*.116,5.484,-4.43,.028,.022,2*Math.sqrt(.34-(i*.116)**2),S.satin);
                cyl(x,4.81,-5.81,.103,.103,1.13,'#a8dce4','z',S.oxide);
            }
            // Two strips of frosted clerestory glass with worn aluminium mullions.
            for(const x of [-14.07,-8.05]){
                box(x,3.03,-7.027,4.48,1.16,.104,S.patina,'#739da8');
                for(let i=0;i<6;i++)box(x-1.832+i*.733,3.03,-7.09,.686,1.027,.033,null,i===2?'#77a9af':'#ddc896',0,true);
                box(x,3.72,-7.19,4.73,.13,.62,S.oxide,'#68969a');
                box(x,2.42,-7.141,4.63,.135,.424,S.ivory);
            }
            for(const z of [-6.22,2.29]){
                cyl(-4.938,2.29,z,.061,.061,4.57,'#96bbbd','y',S.patina);
                for(const y of [.46,2.15,3.88])cyl(-4.938,y,z,.077,.077,.073,'#446477');
            }
            const mural=WallPrints.crossing();
            box(-4.954,2.25,-2, .091,2.43,7.11,S.patina,'#345572');
            plane(-4.894,2.25,-2,6.98,2.34,mural,P/2);
            box(-4.83,3.6,-2,.4,.11,7.35,S.satin,teal);
            box(-4.698,3.535,-2,.058,.035,6.8,null,'#ffeab7',0,true);
            solid(-11,-2,12,10,4.59,4.23);
            for(const [x,z,span,a] of [[-11,-6.89,12,0],[-16.89,-2,10,P/2],[-5.11,-2,10,-P/2]]){
                local(x,z,a,()=>{
                    box(0,2.11,0,span,4.22,.2,Wharf.plaster);
                    box(0,1.0,0,span,2,.224,wall);
                    box(0,.12,0,span,.24,.254,S.patina,'#255958');
                    for(const y of [2.05,4.08])box(0,y,0,span,.105,.26,S.satin,teal);
                });
                solid(x,z,a?.235:span,a?span:.235,4.38);
            }
            // Suspended fluorescent tubes and surface-mounted conduit.
            for(const z of [-3.65,.74])cyl(-11,4.196,z,.027,.027,11.7,'#adaca0','x',S.patina);
            for(const [x,z] of lampPositions){
                const tint=x<-13?'#e3ffff':'#fff4c5';
                for(const d of [-1,1]){
                    cyl(x+.77*d,4.057,z,.019,.019,.36,'#878279','y',S.satin);
                    box(x,3.827,z+.086*d,2.08,.055,.07,null,tint,0,true);
                }
                box(x,3.91,z,2.2,.11,.36,S.ivory);
                glow(x,3.803,z,3.97,1.48,tint,.32);
            }
            for(const x of [-15.82,-6.18]){
                for(let i=0;i<2;i++)cyl(x+i*.165,2.07,-6.58,.048,.048,4.13,'#799b93','y',S.patina);
            }
            for(let i=0;i<2;i++)cyl(-11,3.81+i*.14,-6.58,.051,.051,11.55,'#c0c5bc','x',S.patina);
            const glass=paint(128,96,(g,w,h)=>{
                fade(g,w,h,['#86caf653','#71a2ca0b','#45879336']);
                for(const x of [20,27,105])L(g,[[x,0],[x-41,h]],'#ddeeff20',false,x===27?8:2);
            });
            for(const x of [-14.82,-7.18]){
                box(x,.355,2.87,4.32,.71,.24,wall);
                box(x,.738,2.87,4.32,.08,.26,S.satin);
                solid(x,2.87,4.32,.26,3.39);
                for(const dx of [-2.1,-.7,.7,2.1])box(x+dx,2.035,2.87,.101,2.58,.117,S.satin);
                for(const y of [.82,2.79,3.28])box(x,y,2.87,4.21,.075,.118,S.satin);
                for(const d of [-1,1]){
                    plane(x,2.03,2.87+d*.01,4.2,2.48,glass,d>0?0:P,false,true);
                    box(x,1.265,2.87+d*.03,4.27,.09,.016,null,'#529f9d');
                    box(x,1.341,2.87+d*.03,4.27,.026,.016,null,'#d7b868');
                }
            }
            const windowWord=paint(124,61,(g,w,h)=>{
                R(g,0,0,w,h,'#193f52dd');R(g,4,4,w-8,h-8,'#9c4932');
                write(g,'营 业 中',12,39,27,'#fff6cf');
            });
            plane(-8.56,2.17,2.939,1.085,.528,windowWord);
            for(const x of [-8.85,-8.27])box(x,2.61,2.91,.013,.36,.012,null,'#918e7d');
            for(const x of [-16.89,-12.68,-9.32,-5.11]){
                box(x,1.64,2.87,.21,3.28,.26,S.satin,'#cdf5e8');
                solid(x,2.87,.22,.25);
            }
            box(-11,3.745,2.78,11.97,.97,.27,wall);
            box(-11,3.844,2.905,11.94,1.206,.13,S.satin,'#cdcdbc');
            plane(-11,3.844,2.982,11.77,1.105,marquee());
            box(-11,3.275,2.885,11.86,.025,.095,null,'#fff1b8',0,true);
            solid(-11,2.81,11.96,.38,4.43,3.23);
            for(const x of [-15,-11,-7])glow(x,3.72,3.01,5.75,1.9,'#69cee7',.24);
            box(-11,.021,2.12,3.11,.012,1.38,S.rubber,'#4b8397');
            for(const x of [-12.29,-9.71])box(x,.03,2.12,.078,.006,1.34,null,'#e4d5ac');
        });
        const marks=paint(324,68,(g,w,h)=>{
            R(g,0,0,w,h,'#11435a');
            for(let i=0;i<5;i++){
                R(g,11+i*65,8,43,49,i===2?'#fdf3c2':'#427986');
                write(g,'0'+(i+1),15+i*65,45,31,i===2?'#a05236':'#fff2c4');
            }
        });
        part('laundrySigns','洗衣须知与海报',-11,-6.68,()=>{
            k.posterFrame(-11,2.918,-6.703,8.83,1.3,marks);
            // Leave the centre of the wall clear for the oscillating fan.
            k.posterFrame(-5.284,2.94,-3.49,1.31,1.76,prices(),-P/2);
            k.posterFrame(-5.284,2.94,-.43,1.31,1.76,WallPrints.laundry(),-P/2);
        });
        const drums=[];
        const loads=[['#d4b7af','#c47b62','#90c9dc'],['#88a5c6','#88b7af','#99acad'],['#db8848','#87cee2','#f1ddb8']].map(fabrics);
        const panel=paint(144,31,(g,w,h)=>{
            R(g,0,0,w,h,'#24536a');R(g,1,1,142,3,'#75b9b3');R(g,0,24,144,3,'#be754f');
            write(g,'海 风',4,18,12,'#e1edd4');R(g,44,7,23,15,'#19282f');
            write(g,'30',47,19,13,'#91dabc',true,'Consolas');
            for(let i=0;i<4;i++)R(g,72+i*6,9,4,3,'#cdcfac');
            write(g,'投 币',113,19,9,'#d9dbcc');
        });
        const shine=paint(96,96,(g,w,h)=>{
            const grad=g.createRadialGradient(47,48,8,48,48,48);
            grad.addColorStop(0,'#16497416');grad.addColorStop(.72,'#4983b63b');grad.addColorStop(1,'#001b38c4');
            R(g,0,0,w,h,grad);
            oval(g,32,18,24,7,'#dfffff60',-.35);
            oval(g,34,16,18,2.8,'#f1ffffad',-.35);
            oval(g,69,77,14,3,'#adffff80',-.58);
        });
        function machine(x,z,high,dryer,n){
            const a=dryer?P/2:0,y=high+(dryer?.742:.973),r=dryer?.44:.556;
            const h=dryer?1.7:2.22,w=dryer?1.55:1.736;
            local(x,z,a,()=>{
                box(0,high+h*.5,-.631,w,h,1.26,S.ivory,dryer?'#c7d6c9':'#f6f5ee');
                box(0,high+.093,-.62,w+.01,.175,1.28,S.patina,'#365665');
                box(0,high+h-.047,-.62,w+.012,.075,1.29,S.satin);
                plane(0,high+h-.294,.009,w-.044,.348,panel,0,true);
                box(.64,high+h-.286,.045,.05,.136,.075,null,'#1c343d');
                for(let i=0;i<4;i++)box(-.493,high+.24+i*.045,.016,.39,.018,.03,null,'#687b79');
                cyl(0,y,.019,r+.066,r+.066,.047,'#263d4d','z',null,24);
                add(new T.TorusGeometry(r,.06,7,24),0,y,.079,0,S.satin,'#e5ece4');
                cyl(0,y,.054,r-.048,r-.048,.035,'#182938','z',null,24);
                box(r+.01,y,.123,.107,.258,.102,S.ivory);
                box(-r-.018,y,.1,.091,.31,.067,S.satin);
                add(new T.CircleGeometry(r-.061,28),0,y,.089,0,shine,'#fff',true,true,true);
            });
            const clothes=new T.Mesh(new T.CircleGeometry(r-.06,28),new T.MeshBasicMaterial({map:loads[n%3]}));
            clothes.position.set(x+Math.sin(a)*.078,y,z+Math.cos(a)*.078);
            clothes.rotation.order='YXZ';clothes.rotation.y=a;
            scene.add(clothes);
            const led=new T.Mesh(new T.BoxGeometry(.11,.09,.021),new T.MeshBasicMaterial());
            led.rotation.y=a;led.position.set(x+(dryer?.038:.354),high+h-.293,z+(dryer?-.354:.038));
            scene.add(led);
            drums.push({clothes,led,n,angle:n*2.517});
        }
        for(let i=0;i<5;i++){
            const x=-11+(i-2)*1.77;
            part(i===2?washer.id:'laundryDrum'+i,'投币洗衣机 0'+(i+1),x,washer.z,()=>{
                machine(x,washer.z,0,false,i);solid(x,-6.02,1.74,1.42,2.22);
                shadow(x,-5.45,2.47,1.45,.58);
            });
        }
        for(let i=0;i<3;i++){
            const z=-3.49+i*1.61;
            part('laundryDry'+i,'双层干衣机',-16.06,z,()=>{
                machine(-15.43,z,0,true,5+i*2);machine(-15.43,z,1.7,true,6+i*2);
                solid(-16.02,z,1.45,1.58,3.4);shadow(-15.52,z,1.86,2.37,.57);
            });
        }
        const fan=foldingRoom(k);
        return function update(t,state,dt=0){
            fan(t);
            for(const drum of drums){
                const live=drum.n===2?state.washing:drum.n%3===0;
                if(live)drum.angle+=(drum.n%2?-1:1)*(2.6+.57*Math.sin(t*1.6+drum.n))*dt;
                drum.clothes.rotation.z=drum.angle;
                drum.led.material.color.setHex(live?0x86ff9e:drum.n===2?0xffa050:0x795b4c);
            }
        };
    }
    return {build,washer};
})();
