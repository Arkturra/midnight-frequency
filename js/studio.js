// 春光照相馆 · One-hour colour lab. All type, photographs and packaging are
// painted locally so the same shop works offline and in the scene editor.
const SpringStudio=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI,ink='#272a32',ivory='#fff0ce';
    const song='"SimSun","Songti SC",serif',kai='"KaiTi","STKaiti","SimSun",serif';
    const hei='"SimHei","Microsoft YaHei",sans-serif',mono='Consolas, monospace';
    const camera=[11.54,-12.14],printer=[14,-12.14];

    // Speckle and two-colour registration stay identical between game and editor.
    function litho(w,h,paint,age=.18){
        return A.textured(w,h,g=>{
            let seed=w*1177+h;
            const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
            const R=(x,y,a,b,c)=>A.rect(g,x,y,a,b,c);
            const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*P);g.fill()};
            const poly=(c,...p)=>A.path(g,p,c,true);
            const line=(c,n,...p)=>A.path(g,p,c,false,n);
            const txt=(s,x,y,size,c,font=song,align='center')=>{g.textAlign=align;A.text(g,s,x,y,size,c,true,font)};
            const tilt=(x,y,a,draw)=>{g.save();g.translate(x,y);g.rotate(a);draw();g.restore()};
            const grad=(...colors)=>{
                const f=g.createLinearGradient(0,0,0,h);
                colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
            };
            paint({g,w,h,R,dot,line,poly,txt,tilt,rand,grad});
            for(let j=0;j<w*h*age;j++)R(rand()*w,rand()*h,1,1,j%3?'#40241e18':'#ffedc328');
            if(age>.08){
                for(const y of [0,h-1])for(let i=0;i<w/4;i++)
                    R(w*rand(),y,2+rand()*3,1,i%3?'#5d311e40':'#fff6ca63');
                for(let i=0;i<8;i++)R(rand()*w,14+rand()*h,1,rand()*3,'#48382e30');
            }
        });
    }
    // An aperture around a rising sun, repeated on the fascia and counter.
    function logo({dot,tilt,poly},x,y,r){
        dot(x,y,r,'#faedbc');dot(x,y,.92*r,'#953524');
        for(let i=0;i<8;i++)
            tilt(x,y,P*i/4,()=>poly('#f9df9d',[-.54*r,-.63*r],[0,-.82*r],[.4*r,-.38*r],[-.28*r,-.38*r]));
        dot(x,y,.335*r,'#ffaf4f');
    }
    function fascia(){
        return litho(640,80,p=>{
            const {R,txt,grad,rand}=p;
            R(0,0,640,80,grad('#652f2a','#9f3930','#873027','#612325'));
            R(0,3,640,2,'#e7bf78');R(0,75,640,2,'#dbb687');
            for(let i=0;i<170;i++)R(rand()*640,rand()*5,1+rand()*2,1+rand()*3,'#8a584576');
            for(const x of [8,632,176,458])for(const y of [9,70])R(x,y,2,2,'#dda575');
            logo(p,55,40,29);
            for(let i=0;i<5;i++){
                const x=123+70*i,s='春光照相馆'[i];
                txt(s,x+2,66,56,'#441918',kai);txt(s,x,63,56,'#e2ac67',kai);txt(s,x-1,61,56,ivory,kai);
            }
            for(const x of [453,457])R(x,13,1,54,'#e6a770');
            txt('彩色扩印   证件快照',547,35,18,ivory,hei);
            txt('黑白放大   旧照翻新',547,60,18,ivory,hei);
        },.13);
    }
    function ticket(str,sub='',base='#963c2d',fg=ivory,w=152){
        return litho(w,54,({R,txt})=>{
            R(0,0,w,54,base);R(2,2,w-4,50,fg);R(3,3,w-6,48,base);
            txt(str,w/2,sub?32:37,Math.min(sub?25:29,(w-12)/str.length),fg);
            if(sub)txt(sub,w/2,46,10,fg,mono);
        },.084);
    }
    function poster(id){
        return litho(160,228,p=>{
            const {g,w,h,R,dot,poly,line,txt,tilt,grad,rand}=p;
            const paper='#f7dfac',navy='#213749',red='#ac3424',cream='#fff4ca';
            R(0,0,w,h,paper);g.save();g.beginPath();g.rect(4,4,152,220);g.clip();
            if(id===0){
                // Colour film advert, with the old foil wrapper in two-point perspective.
                R(4,4,152,220,grad('#f8d85c','#f7bc3c','#e6812e'));
                for(let i=0;i<5;i++)R(4,147+i*7,152,7,['#cf4729','#eda142','#eee392','#539b75','#235b65'][i]);
                dot(37,131,53,'#fff0ae');
                tilt(29,113,-.19,()=>{
                    poly('#8a451c',[3,-22],[91,-22],[111,-10],[25,-10]);
                    poly('#a83520',[91,-22],[111,-10],[111,51],[91,37]);
                    R(3,-22,88,60,cream);R(3,-22,88,25,red);R(3,23,88,15,'#e5b239');
                    txt('春光彩卷',47,-4,17,cream);txt('100',29,21,21,navy,mono);
                    txt('36张',69,18,12,red);txt('日光型 135',47,34,10,navy,song);
                    for(let j=0;j<5;j++)line('#eba452',1,[94+3*j,21+1.8*j],[94+3*j,-13+1.8*j]);
                });
                tilt(98,130,.22,()=>{
                    R(0,0,37,38,ink);R(2,5,33,28,'#efae23');R(7,10,21,14,red);
                    R(3,-2,31,4,ink);R(12,-5,13,4,ink);txt('100',18,21,10,cream,mono);
                    R(37,6,32,28,'#753528');
                    for(let i=0;i<6;i++)for(const y of [8,29])R(39+i*6,y,3,3,paper);
                });
                txt('春光彩卷',80,47,34,'#fff7cc',kai);txt('春光彩卷',79,45,34,red,kai);
                txt('色 彩 鲜 艳    层 次 丰 富',80,67,11,navy);
                R(0,182,160,44,red);txt('生活多姿又多彩',80,208,18,paper,kai);
            }else if(id===1){
                R(0,0,w,h,grad('#24455a','#427d7c','#d8c482'));dot(110,91,50,'#dabe71');
                for(let i=0;i<9;i++)R(29+i*4,159+i*4,127,2,'#f8dd9c77');
                tilt(81,115,-.155,()=>{
                    R(-56,-28,115,67,'#23272d');R(-56,-26,115,14,'#e8dcbf');R(-55,33,114,5,'#a5a08f');
                    poly(ink,[-28,-22],[-15,-42],[13,-42],[28,-22]);
                    R(-49,-32,18,5,ink);R(29,-33,21,6,ink);R(-50,-22,16,7,navy);R(34,-22,16,5,navy);
                    txt('春 光',0,-28,11,cream);
                    for(const [r,c] of [[35,ink],[31,'#c8bd9d'],[28,'#303339'],[23,'#736754'],[21,ink],[17,navy],[10,'#4f7f83'],[7,ink]])dot(0,7,r,c);
                    dot(-6,-1,4,cream);dot(8,15,2,'#ddb06f');
                });
                txt('留住好时光',80,36,27,cream,kai);txt('相 机 出 借   ·   机 内 备 卷',80,54,10,paper);
                R(0,182,160,46,'#193743');txt('春光照相馆',80,204,18,cream);txt('南 塘 里   八 号',80,217,10,paper);
            }else if(id===2){
                R(0,0,w,h,grad('#bd4935','#842729','#d76454'));
                dot(80,104,64,'#ed9467');dot(80,104,61,'#af342b');
                for(let j=0;j<22;j++){
                    const a=j*2.39996,x=80+Math.cos(a)*60,y=104+Math.sin(a)*60;
                    for(let i=0;i<5;i++)dot(x+3*Math.sin(i*P*.4+a),y+3*Math.cos(i*P*.4+a),2.3,j%2?cream:'#ffc1a1');
                    dot(x,y,1.6,'#ffe179');
                }
                txt('囍',80,119,68,cream);
                for(const x of [72,88]){
                    g.lineWidth=3;g.strokeStyle='#ffda72';g.beginPath();g.arc(x,133,12,0,2*P);g.stroke();
                }
                txt('新  婚  留  影',80,31,19,paper,kai);
                txt('百年好合',80,197,25,cream,kai);txt('婚纱摄影   全家福',80,215,12,paper);
            }else{
                R(0,0,w,h,grad('#577f88','#a8c2ae','#fae4bb','#6f998e'));dot(112,81,23,'#f9deb1');
                for(let j=0;j<4;j++){
                    const pt=[[0,150]];for(let x=0;x<=160;x+=8)pt.push([x,98+j*11-11*Math.sin(x*.074+j)-rand()*8]);
                    poly(['#88a59c','#76988e','#487c73','#27505a'][j],...pt,[160,150]);
                }
                for(let j=0;j<4;j++){
                    const a=12-j*2,y=103-9*j;
                    R(35-a*.5,y-6,a,7,navy);poly(navy,[35-a,y-9],[35,y-13],[35+a,y-9],[35+a+4,y-11],[35+a,y-6],[35-a,y-6],[35-a-4,y-11]);
                }
                R(34,58,2,12,navy);R(0,143,w,55,'#9ebeb2');
                for(let i=0;i<80;i++)R(rand()*w,143+rand()*49,rand()*17,1,i%2?'#c3caaa':'#48808b');
                for(const x of [0,41,82,123]){
                    g.beginPath();g.arc(x+20.5,147,20.5,P,2*P);g.lineWidth=6;g.strokeStyle=ivory;g.stroke();
                }
                R(0,118,160,8,cream);R(0,115,160,3,navy);
                for(let j=0;j<16;j++)R(4+10*j,110,2,6,navy);
                line(navy,1,[0,111],[160,111]);poly(ink,[69,157],[109,157],[101,163],[75,163]);
                R(76,150,22,7,navy);
                for(let i=0;i<8;i++)line('#244952',2,[154-i*3,-5],[137-i*4,23],[146-i*4,42+rand()*52]);
                txt('水乡留影',66,38,28,cream,kai);txt('风 景 摄 影 展',53,56,11,navy);
                R(4,184,152,40,paper);txt('江 南 好',80,208,20,navy,kai);txt('春 光 摄 影 社',80,220,9,navy);
            }
            for(let y=6;y<225;y+=3)for(let x=6+(y%2);x<156;x+=3)R(x,y,1,1,'#2d24191e');
            g.restore();
        },.235);
    }

    function wallClock(){
        return litho(96,96,({R,dot,tilt,line,txt})=>{
            dot(48,48,48,'#412c28');dot(48,48,45,'#dba662');dot(48,48,43,'#f0dfb7');
            txt('春光',48,35,7,'#962f29');
            for(let i=1;i<=60;i++){
                if(!(i%5))txt(i/5,48+Math.sin(i*P/30)*32,52-Math.cos(i*P/30)*32,11,ink,mono);
                tilt(48,48,i*P/30,()=>R(-.5,-42,1,i%5?2:5,ink));
            }
            line(ink,3,[48,48],[51,24]);line(ink,2,[48,48],[83,56]);line('#ac3928',1,[42,43],[26,75]);
            dot(48,48,3,'#a03025');
        },0);
    }
    function shop(k,bar){
        const {part,local,box,plane,cylinder,glow,solid,add}=k;
        const alu='#657870',brass='#e3c694',teal='#2f544f';
        const posters=[0,1,2,3].map(poster);
        const glass=litho(64,80,({R,poly,rand})=>{
            R(0,0,64,80,'#add3d422');poly('#b4dacf1f',[5,80],[43,0],[60,0],[22,80]);poly('#fff6de22',[25,80],[64,0],[64,7],[28,80]);
            for(let i=0;i<60;i++)R(rand()*64,rand()*80,1,1,'#aec7be21');
        },0);
        const ceramic=litho(64,64,({R})=>{
            R(0,0,64,64,'#998e7a');
            for(let i=0;i<4;i++)for(let j=0;j<4;j++){
                const x=16*i,y=16*j;
                R(x,y,15,15,(i+j)%3?'#c8c7ae':'#bcbca5');R(x,y,15,1,'#eee3bf');
            }
        },.09);
        ceramic.userData.scale=1.03;ceramic.wrapS=ceramic.wrapT=T.RepeatWrapping;
        const price=litho(194,132,({R,txt})=>{
            R(0,0,194,132,'#e3d4ae');
            txt('春 光 价 目 表',97,26,19,'#883127',hei);
            R(6,34,182,2,'#a24238');
            for(const [i,str] of ['一寸证件照     伍 元','二寸证件照     捌 元','彩卷冲洗       叁 元','五寸扩印       陆 角','老照片翻新    面 议'].entries()){
                R(9,53+i*18,176,1,'#9b9b82');txt(str,95,50+i*18,13,ink);
            }
        });
        part('studio','春光照相馆',14,-10,()=>{
            box(14,-.1,-10,12,.2,10,S.checker,'#d6c8ae');
            box(14,4.03,-10,12.34,.32,10.42,S.planks,'#ccbc9f');
            for(let i=0;i<5;i++)box(14,3.827,-5.64-i*2.12,11.76,.094,.091,S.oak,'#b2976f');
            for(const [x,z,w,d] of [[8,-10,.19,10],[20,-10,.19,10],[14,-15,12,.2]]){
                box(x,1.96,z,w,3.92,d,S.plaster,'#d7c29c');
                box(x,.59,z,w+.046,1.18,d+.046,S.plaster,'#769188');
                box(x,1.196,z,w+.081,.072,d+.081,S.oak,'#856349');
                box(x,.112,z,w+.096,.224,d+.096,S.patina,'#495752');
                solid(x,z,w,d);
            }
            // The two display windows have real depth. Behind each hanging poster
            // there's a second, different lithograph facing the waiting area.
            for(const [index,x] of [10.32,17.68].entries()){
                const c=x<14?1:-1;
                box(x,.373,-5.05,4.31,.746,.33,ceramic,'#e3dcba');
                box(x,.747,-5.05,4.34,.083,.45,S.plaster,'#979789');
                solid(x,-5.05,4.76,.39,3.13);
                for(const xx of [x-2.126,x+2.126]){
                    box(xx,1.58,-5.045,.304,3.16,.36,ceramic,'#ebe2c5');
                    box(xx,.174,-5.045,.372,.348,.416,S.patina,teal);
                }
                for(const yy of [.84,2.95])box(x,yy,-5.05,4.107,.091,.111,S.satin,alu);
                for(const u of [-1,0,1])box(x+1.949*u,1.88,-5.05,.083,2.12,.116,S.satin,alu);
                plane(x,1.899,-4.994,3.83,2.066,glass,0,false,true);
                plane(x,1.899,-5.106,3.83,2.066,glass,P,false,true);
                for(let i=0;i<2;i++){
                    const px=x-.955+1.91*i,yy=1.923+(i-.5)*c*.107;
                    const j=index*2+i;
                    box(px,yy,-5.23,1.17,1.656,.038,S.paper,'#ecdbbb');
                    plane(px,yy,-5.204,1.127,1.608,posters[j]);
                    plane(px,yy,-5.253,1.122,1.6,posters[(j+2)%4],P,true);
                    for(const side of [-1,1]){
                        box(px,yy+side*.832,-5.23,1.236,.042,.068,S.oak,'#b49861');
                        box(px+side*.39,(yy+.85+3.12)/2,-5.23,.012,3.12-(yy+.85),.012,null,ink);
                    }
                }
                box(x,2.83,-4.952,3.71,.04,.044,null,'#fff1bc',0,true);
                // Old aluminium sliding door pushed fully open behind the display.
                const dx=x+1.26*c;
                for(const s of [-1,1])box(dx+s*.678,1.38,-5.447,.055,2.76,.085,S.satin,'#a2aaa0');
                for(const y of [.08,2.737])box(dx,y,-5.447,1.38,.105,.085,S.satin,'#899992');
                for(const z of [-5.363,-5.531])cylinder(dx+c*.57,1.21,z,.022,.022,.56,brass,'y',S.satin);
                for(const y of [.948,1.466])box(dx+c*.57,y,-5.447,.037,.043,.168,S.satin,brass);
            }
            box(14,3.426,-5.069,12.05,.897,.32,S.upright,'#735444');
            box(14,2.927,-5.183,2.89,.163,.465,S.patina,alu);
            solid(14,-5.08,2.92,.35,4.05,2.84);
            for(const y of [2.927,.013])box(14,y,-5.226,2.82,.025,.186,S.satin,'#868989');
            box(14,.016,-5.94,2.32,.025,1.156,S.carpet,'#bd7855');
            const open=ticket('营业中','','#923e31',ivory,112);
            box(12.928,2.373,-5.023,.688,.339,.062,S.oak);
            plane(12.928,2.373,-4.985,.663,.315,open);
            for(const a of [-1,1])bar([12.928+.22*a,2.545,-5.023],[12.928,2.858,-5.023],.011,'#b2a48a');
            plane(15.53,2.247,-4.843,.273,.265,ticket('8号','','#285a72',ivory,59));
            // Painted enamel, a shallow striped valance and three gooseneck lamps.
            box(14,3.787,-4.843,12.064,1.6,.458,S.patina,'#71352d');
            plane(14,3.79,-4.606,11.941,1.493,fascia());
            for(const y of [2.994,4.583])box(14,y,-4.814,12.156,.092,.542,S.patina,'#705442');
            for(const x of [8.43,14,19.57])box(x,4.309,-5.118,.093,.611,.29,S.patina,alu);
            for(let j=0;j<39;j++){
                const x=8.15+j*.308,c=j%2?'#54796c':'#e1cba0';
                add(new T.BoxGeometry(.309,.034,.665).rotateX(.24),x,2.885,-4.596,0,S.linen,c);
                box(x,2.736,-4.28,.309,.161,.048,S.linen,c);
            }
            for(const x of [8.33,12.434,15.57,19.67])bar([x,2.338,-4.903],[x,2.79,-4.295],.021,alu,S.patina);
            for(const x of [9.91,13.92,18.03]){
                bar([x,4.525,-4.815],[x,4.947,-3.999],.041,teal,S.patina);
                bar([x,4.942,-3.997],[x,4.921,-3.76],.039,teal,S.patina);
                cylinder(x,4.843,-3.76,.075,.102,.167,alu,'y',S.patina);
                cylinder(x,4.717,-3.76,.125,.328,.145,teal,'y',S.patina,12);
                cylinder(x,4.634,-3.76,.265,.265,.028,'#dfb991','y',S.ivory,12);
                box(x,4.583,-3.76,.168,.083,.168,null,'#ffdf95',0,true);
                glow(x,4.531,-3.76,1.63,1.4,'#ffc96a',.54);
            }
            // A backlit projecting sign, legible from either approach.
            const blade=litho(68,166,({R,txt})=>{
                R(0,0,68,166,'#ffde8c');R(3,3,62,160,'#983028');
                txt('彩',34,57,46,ivory,kai);txt('扩',34,112,46,ivory,kai);
                R(3,125,62,38,'#ffde8c');txt('一小时',34,149,16,'#8d2826',hei);
            });
            for(const y of [2.868,4.284])box(8.65,y,-4.003,.065,.067,1.402,S.patina,ink);
            box(8.65,3.57,-3.402,.282,1.765,.744,S.patina,teal);
            for(const d of [-1,1])plane(8.65+d*.146,3.57,-3.402,.686,1.703,blade,d*P/2);
            // Clerestory and two tube lights above the waiting room.
            for(const x of [11.28,16.72]){
                for(const sign of [-1,1])cylinder(x+.84*sign,3.684,-8.58,.016,.016,.373,ink,'y',null);
                box(x,3.515,-8.58,2.586,.099,.334,S.ivory,'#bea687');
                for(const a of [-1,1])box(x,3.451,-8.58+.092*a,2.386,.048,.067,null,'#fff4cc',0,true);
                glow(x,3.393,-8.58,2.93,.682,'#ffde9d',.21);
            }
            cylinder(14,3.246,-14.818,.399,.399,.135,'#633e32','z',S.oak,20);
            plane(14,3.246,-14.742,.779,.779,wallClock(),0,false,true);
            box(15.936,2.072,-14.786,1.718,1.222,.104,S.oak,'#92593c');
            plane(15.936,2.072,-14.726,1.644,1.137,price);
            // Numbered pigeonholes with overlapping film sleeves.
            for(const x of [10.284,12.476]){
                box(x,1.681,-14.674,2.15,2.59,.395,S.upright,'#945c41');
                solid(x,-14.674,2.171,.58,3);
                box(x,1.89,-14.459,2.02,1.965,.045,S.oak,'#493529');
                for(let j=0;j<5;j++){
                    const y=.94+j*.386;
                    box(x,y,-14.321,2.01,.05,.29,S.oak,'#ba8a65');
                    for(let i=-2;i<=2;i++){
                        const u=x+i*.394,n=(j*7+i*3+(x<11?12:8));
                        if(i>-2)box(u-.192,y+.185,-14.312,.028,.363,.27,S.upright,'#ad7a5b');
                        if(n%5===0)continue;
                        box(u,y+.157,-14.356,.32,.278,.108,S.kraft,'#ccbaa6',.035*n);
                        box(u,y+.174,-14.271,.305,.26,.053,S.paper,n%3?'#e7c88d':'#e8dec4',-.026);
                        box(u,y+.229,-14.237,.225,.065,.01,null,n%2?'#a94834':'#3b7172');
                    }
                }
                for(const d of [-1,1]){
                    box(x+d*.488,.636,-14.438,.943,.375,.108,S.oak,'#b68459');
                    box(x+d*.488,.686,-14.361,.328,.062,.051,S.satin,brass);
                }
            }
            // A darkroom curtain and safety lamp.
            box(18.391,1.403,-14.775,1.897,2.806,.133,S.upright,'#462426');
            for(let i=0;i<14;i++)box(17.56+.128*i,1.395,-14.643,.163,2.734,.094,S.linen,i%2?'#703135':'#59262b',i%2?.391:-.391);
            solid(18.391,-14.71,1.91,.39,2.82);
            plane(18.39,3.022,-14.812,1.435,.366,ticket('暗房重地','','#982421','#ffd7aa',206));
        });
    }


    // A single pickup mesh for the silver prism, pebbled leather body, winding
    // lever, lens and fabric strap, so taking it leaves nothing on the cushion.
    function rangefinder(k,x,y,z){
        const pos=[],col=[],uv=[],v=new T.Vector3(),n=new T.Vector3();
        const atlas=litho(256,160,({R,dot,txt,tilt,rand})=>{
            R(0,0,256,160,'#ffffff');
            for(const [r,c] of [[77,'#282727'],[74,'#a39b7f'],[72,'#28262b'],[56,'#72685a'],
                [53,ink],[47,'#486775'],[38,'#283448'],[28,'#27525b'],[21,'#101b29']])dot(80,80,r,c);
            for(const [i,ch] of [...'S P R I N G   1 : 1 . 8   f = 5 0'].entries())
                tilt(80,80,-2.06+.125*i,()=>txt(ch,0,-59,11,ivory,mono));
            for(let j=0;j<5;j++)dot(92+j*2,100+j*2,10-j*1.7,'#b6deea16');
            dot(58,60,9,'#ccf6ec');dot(68,69,4,'#ecfff9');dot(103,101,6,'#c599ce');
            R(160,0,96,37,ink);txt('春 光',207,29,26,ivory,kai);
            R(160,40,96,112,'#38353a');
            for(let i=0;i<1660;i++)R(160+96*rand(),40+110*rand(),1,1,i%3?'#211f25':'#544f49');
        },0);
        function piece(g,a,b,d,color,area){
            const {position:t,normal:q,uv:tex}=g.attributes,index=g.index?.array,l=new T.Color(color);
            for(let i=0;i<(index?.length||t.count);i++){
                const j=index?index[i]:i;
                v.fromBufferAttribute(t,j);n.fromBufferAttribute(q,j);
                const f=area?1:.81+.29*n.y+.24*n.z+.14*n.x;
                pos.push(v.x+a,v.y+b,v.z+d);col.push(l.r*f,l.g*f*.97,l.b*f*.92);
                uv.push(...(area?[(area[0]+area[2]*tex.getX(j))/256,1-(area[1]+area[3]*(1-tex.getY(j)))/160]:[.91,.025]));
            }
            g.dispose();
        }
        const silver='#e4ddcc',black='#201f26',rim='#969185';
        const block=(u,v,w,a,b,c,color,area)=>piece(new T.BoxGeometry(a,b,c),u,v,w,color,area);
        const dial=(u,v,w,r,h,color)=>piece(new T.CylinderGeometry(r,r,h,12),u,v,w,color);
        block(0,.209,0,.797,.314,.242,'#ffffff',[163,42,89,101]);
        block(0,.049,0,.804,.049,.247,silver);block(0,.021,0,.775,.025,.236,black);
        block(0,.385,0,.805,.106,.246,silver);
        block(-.339,.197,.121,.115,.273,.078,black);
        for(const s of [-1,1]){
            block(s*.419,.328,0,.049,.046,.049,rim);
            dial(s*.279,.458,0,.083,.042,black);
            dial(s*.279,.485,0,.083,.019,silver);
            dial(s*.279,.498,0,.057,.012,rim);
            dial(s*.279,.512,0,.026,.018,black);
        }
        block(-.283,.398,.129,.152,.04,.016,black);block(.277,.392,.129,.108,.027,.018,'#496681');
        block(.317,.294,.129,.062,.029,.017,'#b73d24');
        const hood=new T.BoxGeometry(.294,.127,.264),p=hood.attributes.position;
        for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setX(i,.58*p.getX(i));
        hood.computeVertexNormals();piece(hood,0,.485,-.016,silver);
        block(0,.558,-.029,.111,.027,.124,black);block(0,.451,-.161,.156,.087,.049,black);
        block(0,.45,-.191,.109,.054,.012,'#593c49');
        piece(new T.PlaneGeometry(.195,.075),0,.461,.124,'#ffffff',[161,1,93,34]);
        piece(new T.BoxGeometry(.177,.024,.035).rotateY(-.55),-.319,.463,-.056,silver);
        for(const [offset,r,h,c] of [[.144,.197,.058,silver],[.189,.183,.052,black],[.227,.176,.023,rim],
            [.269,.173,.068,black],[.303,.171,.012,'#ba8e47'],[.331,.168,.048,black],[.361,.171,.016,silver]])
            piece(new T.CylinderGeometry(r,r,h,20).rotateX(P/2),0,.228,offset,c);
        for(let i=0;i<30;i++){
            const a=i*P/15;
            piece(new T.BoxGeometry(.013,.012,.061).rotateZ(-a),.175*Math.sin(a),.228+.175*Math.cos(a),.269,'#444143');
        }
        piece(new T.PlaneGeometry(.324,.324),0,.228,.371,'#ffffff',[0,0,160,160]);
        const cord=new T.CatmullRomCurve3([[-.414,.328,0],[-.53,.21,0],[-.46,.022,-.093],
            [-.31,.021,-.26],[.08,.025,-.249],[.497,.024,-.12],[.564,.124,.071],[.414,.328,0]].map(a=>new T.Vector3(...a)));
        piece(new T.TubeGeometry(cord,26,.026,5,false),0,0,0,'#8c3f2c');
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        const item=new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas,vertexColors:true}));
        item.position.set(x,y,z);item.rotation.y=.206;item.name='春光 · 机械胶片相机';
        k.scene.add(item);
        const diamond=litho(32,32,({line,poly,R})=>{
            poly('#433128',[16,1],[31,16],[16,31],[1,16]);line('#ffdf9a',2,[16,2],[30,16],[16,30],[2,16],[16,2]);
            R(9,12,14,8,'#ffd28b');R(13,10,6,2,'#ffd28b');R(14,14,4,4,ink);
        },0);
        const marker=new T.Sprite(new T.SpriteMaterial({map:diamond,transparent:true,depthWrite:false}));
        marker.position.set(0,.904,.12);marker.scale.setScalar(.346);marker.layers.set(1);item.add(marker);
        return item;
    }
    function minilab(k,x,z){
        const {box,plane,scene}=k;
        const cream='#d9d7ca',slate='#334848';
        box(x,1.516,z,1.656,.926,1.011,S.ivory,cream);
        box(x,1.991,z,1.696,.142,1.056,S.ivory,'#d6d2c2');
        box(x,2.11,z-.077,1.48,.142,.795,S.ivory,'#b7b8ab');
        box(x,2.219,z-.077,1.462,.079,.772,S.vent,'#8b9996');
        box(x,1.509,z+.524,1.597,.808,.097,S.ivory,'#bfc5b9');
        box(x,1.596,z+.592,.883,.584,.061,null,slate);
        box(x,1.823,z+.633,.822,.105,.058,null,'#171720');
        box(x,1.903,z+.66,.928,.078,.14,S.ivory,cream);
        box(x,1.159,z+.731,.929,.054,.433,S.satin,'#778681');
        box(x,1.198,z+.945,.954,.094,.037,S.satin,'#84988d');
        for(const d of [-1,1])box(x+d*.453,1.292,z+.786,.037,.207,.316,S.satin,'#62766e');
        for(let i=0;i<9;i++)box(x-.61,1.263+i*.06,z+.58,.194,.022,.021,null,'#495550');
        box(x+.602,1.718,z+.597,.269,.156,.049,null,ink);
        plane(x+.602,1.711,z+.625,.229,.096,ticket('36','','#263534','#98ffbd',107));
        for(let i=0;i<8;i++)box(x+.551+i%2*.085,1.335+Math.floor(i/2)*.071,z+.593,.068,.049,.039,null,i===0?'#883626':'#777e79');
        box(x+.626,1.213,z+.588,.18,.074,.037,null,'#77b6a4');
        const led=new T.Mesh(new T.BoxGeometry(.091,.031,.012),new T.MeshBasicMaterial({color:'#8ed994'}));
        led.position.set(x-.623,1.844,z+.581);scene.add(led);
        const strip=litho(328,22,({R,txt})=>{
            R(0,0,328,22,slate);txt('春 光   C O L O R   3 5',86,16,14,ivory);
            for(let i=0;i<5;i++)R(191+i*23,4,23,13,['#d66348','#f3ad39','#f4e189','#4fa584','#458d9e'][i]);
        });
        plane(x,1.997,z+.534,1.513,.095,strip);
        const sheet=new T.Mesh(new T.PlaneGeometry(.719,.561),new T.MeshBasicMaterial({color:'#eee7cc',side:T.DoubleSide}));
        const photo=new T.Mesh(new T.PlaneGeometry(.67,.503),new T.MeshBasicMaterial());
        photo.position.set(0,.009,.005);sheet.add(photo);sheet.rotation.x=-.352;sheet.visible=false;
        sheet.name='春光 · 出片口';scene.add(sheet);
        let start=null,job=0;
        function printPhoto(url){
            if(!url)return;
            const image=new Image(),id=++job;
            image.onload=()=>{
                if(job!==id)return;
                photo.material.map?.dispose();
                photo.material.map=A.tex(image);photo.material.needsUpdate=true;
                sheet.visible=false;start=-1;
            };
            image.src=url;
        }
        function update(t){
            if(start===null)return;
            if(start===-1)start=t;
            const f=T.MathUtils.smoothstep(t-start,.13,1.56),shift=.561*(.5-f);
            sheet.position.set(x,1.827+.939*shift,z+.654-.345*shift);
            sheet.visible=f>.001;
            led.material.color.set(f===1||Math.sin(t*17)>0?'#8ed994':'#f7c577');
            if(f===1)start=null;
        }
        return {update,printPhoto};
    }


    function counter(k,bar){
        const {part,box,solid,plane,glow,cylinder,add,surfaceShadow:shadow}=k;
        let item,lab;
        const film=litho(114,74,({R,txt})=>{
            R(0,0,114,74,'#ffc043');R(0,10,114,27,'#aa3828');txt('春光彩卷',57,31,19,ivory,hei);
            txt('100',28,61,21,'#453c32',mono);txt('135 36',81,59,12,'#4d462a',mono);
        });
        const slide=litho(128,64,({R,poly})=>{
            R(0,0,128,64,'#6292991b');poly('#b4d5cf21',[13,64],[56,0],[70,0],[27,64]);
            poly('#dfe9dc28',[57,64],[100,0],[104,0],[61,64]);
        },0);
        part('counter','胶片相机与彩色冲印台',14,-12.78,()=>{
            box(14,.126,-12.78,8.087,.226,1.268,S.upright,'#79523e');
            box(14,.563,-12.992,8.232,.754,.967,S.upright,'#795542');
            box(14,.176,-12.78,8.21,.084,1.32,S.oak,'#b48262');
            box(14,.996,-12.78,8.332,.126,1.413,S.oak,'#e5bd91');
            box(14,.954,-12.062,8.348,.031,.038,S.satin,'#dfb67d');
            solid(14,-12.78,8.37,1.435,1.134);
            solid(11.54,-12.587,1.27,1,1.716);solid(14,-12.68,1.736,1.263,2.274);
            solid(17.13,-12.84,1.42,1.31,2.674);
            shadow(14,-12.684,11.41,2.972,.73);
            for(const x of [11.54,14]){
                box(x,.574,-12.325,1.889,.749,.446,S.upright,'#b0805f');
                box(x,.59,-12.086,1.617,.566,.052,S.patina,'#5d4a37');
                plane(x,.59,-12.051,1.558,.508,x===14?
                    ticket('冲洗取相','彩 色 快 速 扩 印','#3c6967'):ticket('相机借用','春 光 牌   35 mm'));
            }
            for(const [x,w] of [[10.253,.626],[12.77,.524],[16.56,3.064]]){
                for(let i=0;i<2;i++)box(x,.226+i*.361,-12.32,w,.046,.422,S.oak,'#b48159');
                for(let i=0;i<Math.floor(w/.28);i++){
                    const u=x+(i+.5)*.28-w*.5;
                    if(i<5||w<1){
                        for(let j=0;j<2;j++){
                            box(u,.376+j*.362,-12.317,.251,.233,.276,S.kraft,j?'#cc6034':'#dea643');
                            plane(u,.376+j*.362,-12.171,.246,.167,film,0,true);
                        }
                    }else{
                        const h=.48+i%3*.066;
                        box(u,.243+h*.5,-12.316,.236,h,.332,S.linen,['#9b5850','#516164','#b99863'][i%3]);
                        for(const y of [.33,h+.144])box(u,y,-12.145,.231,.035,.013,null,'#d3ae6b');
                    }
                }
                plane(x,.569,-12.126,w,.695,slide,0,false,true);
            }
            for(const x of [9.94,10.582,12.509,13.022,14.98,16.521,18.07])
                box(x,.576,-12.302,.066,.758,.45,S.upright,'#ae8458');
            box(camera[0],1.093,-12.592,1.271,.068,.887,S.oak,'#804b31');
            box(camera[0],1.145,-12.592,1.205,.047,.819,S.upholstery,'#8c3423');
            item=rangefinder(k,camera[0],1.169,-12.648);
            lab=minilab(k,printer[0],-12.78);
            for(let i=0;i<3;i++){
                const x=10.188+i*.217;
                cylinder(x,1.21,-12.554,.095,.095,.302,'#e1ae35','y',S.ivory,12);
                for(const y of [1.079,1.366])cylinder(x,y,-12.554,.108,.111,.034,ink,'y',null,12);
                cylinder(x,1.412,-12.554,.046,.046,.061,ink,'y',null,8);
                box(x,1.225,-12.461,.123,.114,.023,null,'#b13327');
            }
            // Duplicate carbons, a ballpoint pen and an enamel pencil cup.
            for(let i=0;i<4;i++)box(12.601,1.072+i*.026,-12.533,.508,.026,.65,S.paper,i%2?'#ebd09a':'#89b7b2',.13+i*.057);
            bar([12.444,1.179,-12.54],[12.756,1.179,-12.636],.019,'#4d657e');
            cylinder(12.926,1.23,-13.079,.115,.084,.34,'#ecd896','y',S.ivory,12);
            for(let i=0;i<4;i++)
                bar([12.926,1.333,-13.078],[12.816+i*.066,1.6+i%2*.07,-13.122+i*.03],.02,i%2?'#803126':'#334754');
            // Darkroom side. Red safelight over a column enlarger and two baths.
            for(let i=0;i<2;i++){
                const x=15.371+i*.689;
                box(x,1.131,-12.563,.662,.135,.742,S.ivory);
                box(x,1.206,-12.563,.582,.028,.674,null,i?'#674039':'#47464d');
                if(!i){
                    add(new T.PlaneGeometry(.365,.472).rotateX(-P/2),x,1.224,-12.563,.17,Prints.get('prints',3),'#efd6af',false,false,true);
                    bar([x-.185,1.224,-12.316],[x+.103,1.265,-12.818],.014,'#b9ad92');
                }
            }
            box(17.224,1.139,-12.696,1.137,.145,.955,S.oak,'#8f6452');
            cylinder(17.224,1.873,-13.044,.071,.067,1.514,'#ac9883','y',S.satin);
            box(17.224,2.417,-12.787,.529,.148,.727,S.patina,'#443639');
            box(17.224,2.347,-12.555,.59,.548,.529,S.ivory,'#ac9787');
            for(let i=0;i<5;i++)box(17.224,2.214+i*.059,-12.283,.449,.025,.015,null,ink);
            cylinder(17.224,1.921,-12.557,.191,.118,.335,'#36343a','y',null,12);
            cylinder(17.224,1.712,-12.557,.135,.122,.098,'#9e948c','y',S.satin,12);
            for(const [x,c] of [[11.54,'#f7e4b6'],[17.218,'#ff6754']]){
                cylinder(x,3.423,-12.785,.019,.019,.89,'#3b3631','y',null);
                cylinder(x,2.976,-12.785,.116,.382,.278,'#36524f','y',S.patina,12);
                box(x,2.825,-12.785,.214,.092,.214,null,c,0,true);
                glow(x,2.782,-12.785,1.802,1.533,c,.49);
            }
        });
        return {printPhoto:lab.printPhoto,update(time,state){
            lab.update(time);
            item.visible=!state.hasCamera;
            if(item.visible)item.children[0].position.y=.904+Math.sin(time*2.3)*.064;
        }};
    }

    // The blue cloth unrolls from the lowest spindle. Keep the middle clear
    // so the seated player can frame a portrait from across the shop.
    function portrait(k,bar){
        const {part,local,box,add,cylinder,plane,seat,solid,surfaceShadow:shadow}=k;
        const z=-8.68,steel='#a09882';
        part('studioBackdrop','春光 · 三色证件照背景布',19.58,z,()=>{
            const blue=litho(192,136,({g,R,w,h,rand})=>{
                const pool=g.createRadialGradient(97,79,6,97,79,119);
                pool.addColorStop(0,'#99d3e5');pool.addColorStop(.6,'#4984b7');pool.addColorStop(1,'#21497f');
                R(0,0,w,h,pool);
                for(let i=0;i<260;i++){
                    const x=rand()*w,y=rand()*h;
                    const wash=g.createRadialGradient(x,y,0,x,y,4+rand()*16);
                    wash.addColorStop(0,i%2?'#fffbee12':'#203e7312');wash.addColorStop(1,'#6485b000');
                    R(x-20,y-20,40,40,wash);
                }
                for(let x=0;x<w;x++)R(x,0,1,h,'rgba(13,37,66,'+(.035+.023*Math.sin(x*.55)+.011*Math.cos(x*.94))+')');
            },.055);
            local(19.58,z,-P/2,()=>{
                for(const sign of [-1,1]){
                    box(2.205*sign,3.184,-.117,.087,.807,.356,S.patina,ink);
                    box(2.205*sign,3.184,-.258,.152,.924,.095,S.satin,steel);
                }
                for(const [i,color] of ['#538bc3','#b34034','#e2d5be'].entries()){
                    const y=2.932+i*.272;
                    cylinder(0,y,0,.097,.097,4.28,color,'x',S.linen,12);
                    for(const sign of [-1,1])cylinder(2.21*sign,y,0,.058,.058,.175,steel,'x',S.satin);
                }
                plane(0,1.505,.098,4.221,2.86,blue);
                cylinder(0,.077,.098,.036,.036,4.274,steel,'x',S.satin);
                for(const x of [2.263,2.31]){
                    cylinder(x,2.049,0,.009,.009,1.776,'#cab896','y',null,5);
                    cylinder(x,1.131,0,.025,.019,.086,'#835630','y',S.oak);
                }
            });
            solid(19.695,z,.502,4.62,3.609);
        });
        part('portraitSeat','春光 · 红皮升降凳',18.33,z,()=>{
            const x=18.33;
            cylinder(x,.062,z,.188,.318,.104,ink,'y',null,12);
            cylinder(x,.24,z,.06,.083,.352,steel,'y',S.satin,10);
            cylinder(x,.394,z,.101,.086,.099,ink,'y',null,10);
            cylinder(x,.447,z,.32,.285,.06,'#704531','y',S.oak,16);
            cylinder(x,.505,z,.319,.333,.105,'#aa3d32','y',S.upholstery,16);
            cylinder(x,.475,z,.338,.338,.018,'#dfb773','y',null,16);
            shadow(x,z,1.48,1.24,.67);solid(x,z,.581,.581,.558);
            seat(x,.558,z,-P/2,'portrait');
        });
        part('portraitFlash','春光 · 三脚架反光伞',16.62,-7.05,()=>{
            local(16.62,-7.05,2.33,()=>{
                for(let i=0;i<3;i++){
                    const a=i*2*P/3,x=Math.sin(a)*.456,d=Math.cos(a)*.456;
                    bar([0,.647,0],[x,.051,d],.027,ink);
                    bar([0,.25,0],[x*.626,.273,d*.626],.012,steel);
                    cylinder(x,.04,d,.041,.051,.08,ink,'y',null);
                }
                cylinder(0,.854,0,.031,.044,1.328,ink,'y',null);
                cylinder(0,1.82,0,.023,.023,.74,steel,'y',S.satin);
                for(const y of [.266,.635,1.495,2.076])cylinder(0,y,0,.063,.063,.083,ink,'y',null);
                box(0,2.219,.136,.208,.206,.382,S.patina,'#363c43');
                cylinder(0,2.219,-.089,.111,.081,.117,steel,'z',S.satin,12);
                box(0,2.224,.335,.138,.082,.04,null,'#b94b33');
                bar([0,2.345,-.588],[0,2.345,.375],.014,steel);
                // Two skins give the umbrella a dark exterior and silver lining.
                const profile=[[0,-.57],[.372,-.464],[.646,-.264]];
                for(const inside of [false,true]){
                    const points=profile.map(([r,d])=>new T.Vector2(r,d+(inside?.01:0)));
                    if(inside)points.reverse();
                    add(new T.LatheGeometry(points,8).rotateX(P/2),0,2.345,0,0,null,inside?'#ffe9bc':'#414456',inside);
                }
                for(let i=0;i<8;i++){
                    const angle=P*i/4;
                    const rib=profile.map(([r,d])=>[r*Math.sin(angle),2.345-r*Math.cos(angle),d+.008]);
                    bar(rib[0],rib[1],.012,steel);bar(rib[1],rib[2],.012,steel);
                    bar([0,2.345,-.206],rib[1],.009,ink);
                }
            });
            shadow(16.62,-7.05,1.66,1.42,.47);
            solid(16.62,-7.05,.673,.669,2.295);
            solid(16.31,-6.76,.956,.956,3.01,1.684);
        });
    }

    function wallPrints(k,cable){
        const {part,box,plane,scene}=k,prints=[];
        part('studioGallery','南塘留影墙',8.23,-10.29,()=>{
            for(let j=0;j<3;j++){
                const z=-12.73+j*2.44;
                box(8.171,2.109,z,.17,1.713,2.15,S.oak,'#695448');
                box(8.27,2.109,z,.03,1.564,2.033,S.paper);
                const paper=new T.Mesh(new T.PlaneGeometry(1.866,1.4),new T.MeshBasicMaterial({map:Prints.get('sample',j)}));
                paper.position.set(8.298,2.109,z);paper.rotation.y=P/2;
                scene.add(paper);prints.push({paper,stock:paper.material.map,source:null});
                box(8.184,3.156,z,.199,.108,1.611,S.patina,'#69574c');
                box(8.222,3.095,z,.098,.019,1.513,null,'#ffd89d',0,true);
            }
        });
        part('prints','相片夹',14,-11.58,()=>{
            cable([8.1,3.28,-11.58],[19.9,3.28,-11.58],.34);
            for(let i=0;i<13;i++){
                const x=8.772+i*.87,y=3.28-.34*(1-(x-14)**2/36),w=i%3?.398:.537,h=i%3?.481:.372;
                const a=.08*Math.sin(i*5);
                k.local(x,-11.58,a,()=>{
                    box(0,y-h*.5,0,w+.05,h+.05,.016,S.paper,'#eddfc3');
                    plane(0,y-h*.5+.016,.012,w,h,Prints.get('prints',i),0,true);
                    box(0,y,.02,.048,.138,.053,S.upright,'#d3a074');
                });
            }
        });
        return prints;
    }

    function build(k,bar,cable){
        shop(k,bar);
        const lab=counter(k,bar);
        portrait(k,bar);
        return {...lab,prints:wallPrints(k,cable)};
    }
    return {camera,printer,build};
})();
