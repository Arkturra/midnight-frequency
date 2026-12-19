// Screen-printed artwork, newsstand covers, local adverts and analogue photographs.
// Each print has its own deterministic grain, independent of the level builder.
const Prints=(()=>{
    const A=Art,P=Math.PI,cache=new Map();
    const scenes={
        hall:['纸鸢','茶水'],
        south:['时光倒带','时空穿梭','明日来信'],
        north:['逆时针','平行时空','时间沙漏'],
        platform:['光年以外','时间回环','时光快车'],
        cafe:['拨号','光盘'],
        record:['电波','黑胶','卡带','琴键','巡演'],
        arcade:['像素','赛车'],
        news:['足球','科学','电影'],
        study:['天文'],
        studio:['相机','暗房','快照','胶卷','放大','相册'],
        metro:['远足']
    };
    function get(place,i=0){
        const key=place+'-'+i;
        if(cache.has(key))return cache.get(key);
        let seed=7923;
        for(const s of key)seed=Math.imul(seed,31)+s.charCodeAt(0);
        const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const photo=place==='prints'||place==='sample',banner=place==='bus'||place==='car';
        const [w,h]=photo?(place==='sample'?[160,120]:[80,96]):banner?(place==='bus'?[288,72]:[192,80]):[128,184];
        const texture=A.textured(w,h,g=>{
            const paper='#f4e4b9',milk='#fff4dc',dark='#202936',red='#b94332',navy='#25395c';
            const R=(x,y,b,d,c)=>A.rect(g,x,y,b,d,c);
            const B=c=>R(0,0,w,h,c);
            const F=(p,c)=>A.path(g,p,c,true);
            const L=(p,c,n=1)=>A.path(g,p,c,false,n);
            const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,P*2);g.fillStyle=c;g.fill()};
            const text=(t,x,y,sz,c,align='left',font='SimSun, serif')=>{
                g.textAlign=align;A.text(g,t,x,y,sz,c,true,font);
            };
            const mono=(t,x,y,sz,c,align='left')=>text(t,x,y,sz,c,align,'Consolas, monospace');
            const center=(t,y,sz,c)=>text(t,w/2,y,sz,c,'center');
            const small=(t,y,c)=>mono(t,w/2,y,10,c,'center');
            const turn=(x,y,a,paint)=>{g.save();g.translate(x,y);g.rotate(a);paint();g.restore()};
            const sky=(a,b,y=h)=>{
                const grad=g.createLinearGradient(0,0,0,y);grad.addColorStop(0,a);grad.addColorStop(1,b);B(grad);
            };
            function stars(n){
                for(let j=0;j<n;j++)R(random()*w,random()*h,1+random(),1,paper);
            }
            function hills(y,c,tall){
                const a=[[0,h]];
                for(let j=0;j<=16;j++)a.push([w*j/16,y-tall*random()]);
                F([...a,[w,h]],c);
            }
            function blocks(y,c,lit){
                for(let x=-1;x<w;x+=10){
                    const a=6+Math.floor(random()*30);
                    R(x,y-a,11,a+1,c);
                    for(let j=0;j<a-5;j+=5)for(let f=0;f<2;f++)
                        if(random()<.37)R(x+2+4*f,y-a+3+j,2,2,lit);
                }
            }
            function boat(x,y,s){
                turn(x,y,0,()=>{
                    g.scale(s,s);
                    F([[-19,0],[18,0],[12,6],[-12,6]],dark);
                    F([[1,-2],[1,-38],[16,-2]],milk);
                    F([[-2,-4],[-2,-29],[-16,-4]],paper);
                });
            }
            function orbit(x,y,r){
                dot(x,y,r,'#d49167');
                for(let j=0;j<3;j++){
                    g.beginPath();g.ellipse(x,y,r*1.72+j*3,r*.32+j,-.43,0,P*2);g.strokeStyle=paper;g.lineWidth=2;g.stroke();
                }
                g.beginPath();g.arc(x,y,r,-P-.43,-.43);g.fillStyle='#edb777';g.fill();
            }
            function blossom(x,y,size,color){
                for(let j=0;j<5;j++)turn(x,y,j*P*.4,()=>dot(0,-size*.56,size*.47,color));
                dot(x,y,size*.26,'#efb551');
            }
            function camera(x,y,s){
                turn(x,y,-.1,()=>{
                    g.scale(s,s);R(-44,-22,87,51,dark);R(-44,-22,87,13,'#b1b8b3');
                    R(-18,-32,36,14,dark);R(-11,-29,22,6,paper);R(26,-26,12,5,'#6a6861');
                    for(const [r,c] of [[24,dark],[21,paper],[18,navy],[13,dark],[9,'#497982'],[6,navy]])dot(0,4,r,c);
                    dot(-4,0,3,milk);R(27,-17,9,4,dark);R(-37,3,7,4,red);
                });
            }
            function train(x,y,s){
                turn(x,y,0,()=>{
                    g.scale(s,s);
                    F([[0,0],[68,12],[68,44],[0,54]],'#92afab');
                    R(-44,0,49,54,paper);R(-43,6,45,22,navy);
                    R(-23,5,2,22,paper);R(-44,32,49,7,'#bf5237');
                    F([[5,32],[68,30],[68,34],[5,39]],'#b9573a');
                    for(let j=0;j<6;j++)R(8+j*10,8+j,7,18-j,navy);
                    for(const j of [-36,-5])dot(j,45,4,milk);
                    R(-39,54,37,6,dark);
                });
            }
            function landscape(n){
                const colors=[
                    ['#537786','#ebc98d','#647769','#255054'],['#866781','#e99269','#865a60','#3a3447'],
                    ['#8faca2','#f2ddaa','#807d54','#394f41'],['#344667','#91b9ca','#426885','#29384b'],
                    ['#67655b','#e7dda9','#948068','#52483d']
                ][n%5];
                const [a,b,c,d]=colors;
                sky(a,b,h*.65);
                const y=h*.63;
                dot(w*(.17+.66*random()),h*(.18+.24*random()),w*(.062+.085*random()),paper);
                if(n%4===1)blocks(y,c,paper);else hills(y,c,h*.24);
                if(n%4===2)hills(y+6,d,h*.18);
                R(0,y,w,h,b);
                for(let j=0;j<130;j++)R(random()*w,y+random()*h*.37,2+random()*w*.17,1,j%4?c:a);
                if(n%4===0)boat(w*.53,y+h*.16,w/114);
                if(n%4===1){
                    for(const px of [.17,.77])R(w*px,y-12,3,34,d);
                    R(0,y+1,w,5,d);
                    for(let j=0;j<12;j++)R(w*j/12,y-3,1,5,d);
                }
                if(n%4===2){
                    const xx=w*.29;R(xx,0,3,h,d);R(xx-12,12,24,3,d);
                    L([[0,15],[xx,9],[w,20]],d,1.5);
                }
                if(n%4===3){
                    R(w*.6,y-h*.32,w*.09,h*.35,paper);R(w*.59,y-h*.34,w*.11,5,red);
                    F([[w*.58,y-h*.34],[w*.645,y-h*.43],[w*.72,y-h*.34]],d);
                }
                F([[0,h*.91],[w*.27,h*.83],[w,h],[0,h]],d);
                mono("35mm  "+String(n%36+1).padStart(2,'0')+'A',w-3,h-4,7,'#ffb165','right');
            }
            function advert(){
                const bus=place==='bus';
                const titles=bus?['鲜奶到家','冬季运动会','鲜橙汽水','南塘晚报']:['明信片','钟表维修','收音机','花鸟市集','海滨一日','夜校招生','市图书馆','旅行摄影'];
                const colors=bus?['#426579','#a0483a','#de9d3d','#365953']:['#ad6757','#41565b','#762f2d','#47796e','#4e7797','#654563','#335770','#bf6846'];
                const bg=colors[i],ink=bus&&i===2?dark:milk;
                B(bg);R(2,2,w-4,2,paper);R(2,h-4,w-4,2,paper);
                dot(39,h/2,27,paper);
                if(bus&&i===0){R(30,23,18,31,'#7291b1');R(34,15,10,9,'#7291b1');R(30,31,18,15,milk)}
                else if(bus&&i===1){for(let m=0;m<4;m++)F([[18+m*10,52],[32+m*10,18],[39+m*10,18],[25+m*10,52]],red)}
                else if(bus&&i===2){dot(39,39,19,'#ea772c');F([[37,26],[45,10],[56,15]],'#537445')}
                else if(!bus&&i===1){dot(39,40,22,navy);dot(39,40,19,paper);L([[39,26],[39,40],[54,45]],red,3)}
                else if(!bus&&i===3)blossom(39,40,22,'#de7c73');
                else if(!bus&&i===4)boat(39,52,.79);
                else if(!bus&&i===7)camera(39,40,.51);
                else if(!bus&&i===2){R(19,28,39,24,navy);dot(29,40,8,red);R(41,34,12,4,paper);L([[23,30],[47,15]],navy,2)}
                else{R(21,26,36,26,bg);R(24,29,30,19,milk);for(let j=0;j<4;j++)R(27,32+j*4,16+j%2*8,2,bg)}
                text(titles[i],78,bus?41:44,bus?29:21,ink);
                mono((bus?'NANTANG   07   ':'LINE 02  ')+(i%2?'PM':'AM'),80,bus?56:61,10,ink);
            }
            // Last train, line 02. Three triptychs share silver type and offset ink.
            function timePrint(title){
                const ice='#a7f5ed',silver='#f7f5dc',violet='#806cc6',rose='#ff888e',ink='#1b1639',lemon='#ffe999';
                const id=({south:1,north:4,platform:7})[place]+i;
                const foil=(x,y,r,c=silver)=>{
                    F([[x-r,y],[x-2,y-2],[x,y-r*1.4],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r*1.4],[x-2,y+2]],c);
                };
                function rings(x,y,r,c,n=1){
                    g.lineWidth=n;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,0,2*P);g.stroke();
                }
                const dial=(x,y,r,c)=>{
                    rings(x,y,r,c,2);
                    for(let j=0;j<60;j++)turn(x,y,j*P/30,()=>R(-.5,-r,j%5?1:3,j%5?3:8,c));
                    const minute=id===2?59:56;
                    turn(x,y,minute*P/30,()=>R(-1,-r*.79,2,r*.81,c));
                    turn(x,y,id===2?-P/360:1.84,()=>R(-1,-r*.53,3,r*.55,c));dot(x,y,4,c);
                };
                const floor=(horizon,c)=>{
                    F([[0,horizon],[128,horizon],[128,184],[0,184]],ink);
                    for(let j=-8;j<=8;j++)L([[64,horizon],[64+j*31,184]],c,1.2);
                    for(let j=0;j<10;j++)R(0,horizon+j*j,128,1,c);
                };
                const caption=(word,y,sz,c)=>{
                    turn(63,y,0,()=>{
                        g.transform(1,0,-.18,1,0,0);
                        g.textAlign='center';g.font='900 '+sz+'px "Microsoft YaHei",sans-serif';
                        g.lineJoin='round';g.lineWidth=4;g.strokeStyle=ink;g.strokeText(word,0,0);
                        for(const [dx,dy,tint] of [[2,2,'#d95075'],[-1,-1,'#60cdda'],[0,0,c]]){
                            g.fillStyle=tint;g.fillText(word,dx,dy);
                        }
                    });
                };
                const names=['REWIND','TIME WARP','TOMORROW','REVERSE','PARALLEL','SAND GLASS','LIGHT YEAR','TIME LOOP','EXPRESS'];
                sky(['#30387a','#201741','#075678','#2b4472','#87395f','#144675','#433677','#163938','#303461'][id-1],
                    ['#f07887','#c3579a','#90deca','#74c3b4','#ffae76','#e5ad85','#e8829d','#407c90','#e67150'][id-1],142);
                stars(78);
                g.save();g.beginPath();g.rect(0,17,128,133);g.clip();
                switch(id){
                case 1:
                    // A cassette spilling its tape into an infinity sign.
                    for(let j=0;j<6;j++)rings(64,83,18+j*8,j%2?'#6a68b8':rose,1.4);
                    for(const x of [22,49,76])F([[x,41],[x+22,27],[x+22,55]],lemon);
                    turn(65,87,-.24,()=>{
                        R(-50,-29,102,64,ink);R(-49,-32,99,60,ice);R(-45,-27,91,51,ink);
                        R(-40,-23,81,31,silver);R(-40,-11,81,6,rose);
                        mono('SIDE A  /  60',0,-14,10,ink,'center');
                        R(-28,-6,56,14,ink);
                        for(const x of [-21,21]){dot(x,1,7,silver);dot(x,1,4,ink)}
                        F([[-24,22],[-19,13],[19,13],[24,22]],violet);
                        for(const x of [-41,41])for(const y of [-24,20])dot(x,y,1.6,silver);
                    });
                    g.beginPath();g.moveTo(37,116);g.bezierCurveTo(22,148,107,91,98,121);
                    g.bezierCurveTo(92,143,8,96,23,133);g.lineWidth=3;g.strokeStyle=ink;g.stroke();
                    foil(110,40,10);foil(14,92,7);break;
                case 2:
                    // A closing clock tunnel around the last train.
                    for(let j=0;j<8;j++){
                        const r=62-j*7;
                        dot(64,78,r,[ink,'#604692','#cd659d',rose,'#eec07e',lemon,ice,violet][j]);
                    }
                    dial(64,78,57,silver);
                    floor(103,'#906cc2');
                    for(const d of [-1,1])L([[64,93],[64+d*45,155]],ice,4);
                    turn(62,65,-.096,()=>train(-5,0,.8));
                    for(const x of [25,50])L([[x,103],[x-17,147]],'#ffe8aa',2);
                    foil(89,44,11);foil(18,72,5);foil(111,102,6,lemon);break;
                case 3:
                    mono('00:00',64,53,36,ice,'center');
                    for(let j=0;j<6;j++)L([[0,79+j*10],[128,42+j*10]],j%2?'#438eaa':ice,1);
                    dot(72,94,40,'#ee987f');dot(72,94,32,'#ffcd88');dot(72,94,22,lemon);
                    turn(64,86,-.19,()=>{
                        F([[-51,5],[54,-26],[-10,12],[-18,38]],ink);
                        F([[-51,5],[54,-26],[-16,11]],silver);
                        F([[-16,11],[54,-26],[-10,15],[-19,35]],'#6976ac');
                        F([[-10,15],[54,-26],[17,32]],ice);
                    });
                    foil(107,79,8);foil(23,63,6);foil(36,116,8);break;
                case 4:
                    for(let j=0;j<5;j++){
                        const x=26+j*12,y=60+j*8,r=27+j*4;
                        dot(x,y,r,ink);dial(x,y,r,j===4?lemon:'#819bd6');
                    }
                    L([[112,62],[111,42],[85,24],[51,25]],ice,4);
                    F([[39,26],[58,15],[58,35]],ice);foil(110,110,8);break;
                case 5:
                    floor(103,'#ff888e');
                    for(let j=0;j<5;j++){
                        const x=9+13*j,y=24+10*j,w=86-j*18,h=113-j*21;
                        R(x,y,w,h,j%2?ice:lemon);R(x+4,y+4,w-8,h-8,j%2?'#715493':ink);
                        F([[x+w,y],[x+w+21-j*4,y+8],[x+w+21-j*4,y+h-8],[x+w,y+h]],j%2?violet:'#b75378');
                    }
                    dot(68,74,5,lemon);foil(104,40,9);break;
                case 6:
                    // Two skylines reflected through the neck of an hourglass.
                    for(const d of [-1,1])turn(64,80,d>0?0:P,()=>{
                        F([[-42,-46],[42,-46],[36,-21],[1,0],[-36,-21]],ice);
                        F([[-38,-43],[38,-43],[32,-23],[0,-3],[-32,-23]],ink);
                        for(let j=-3;j<=3;j++)R(j*9-4,-42,8,10+random()*13,d>0?rose:'#8594d4');
                        F([[-26,-20],[26,-20],[0,0]],lemon);
                        R(-47,-52,94,6,silver);
                    });
                    foil(21,82,8);foil(110,57,5);break;
                case 7:
                    orbit(63,75,37);
                    for(let j=0;j<6;j++)L([[14+18*j,162],[76+j*12,103]],j%2?ice:lemon,2);
                    foil(110,44,9);foil(26,39,7);foil(81,106,8);break;
                case 8:
                    for(let j=0;j<11;j++)turn(64,82,j*.137,()=>{
                        const s=55-j*4.7;
                        R(-s,-s,2*s,2*s,j%2?rose:ice);R(-s+3,-s+3,2*s-6,2*s-6,ink);
                    });
                    foil(64,82,12);break;
                case 9:
                    for(let j=0;j<30;j++){
                        const y=24+random()*119;
                        L([[27,82],[134,y]],j%3?rose:lemon,j%3?1:3);
                    }
                    turn(68,67,-.18,()=>{g.scale(-1,1);train(0,0,.98)});
                    for(const d of [2,9,16])L([[11,134+d],[114,100+d]],ice,2);
                    foil(103,44,9);break;
                }
                g.restore();
                R(0,0,w,18,ink);R(0,18,w,1,ice);
                mono('0'+id,9,14,11,lemon);mono(names[id-1],118,14,12,silver,'right');
                R(0,133,w,51,ink);R(7,134,114,1,rose);
                caption(title,159,title.length===3?26:24,id%3===0?lemon:silver);
                mono(['23:58','23:59','00:00','00:01','00:02','00:03','00:04','00:16','00:17'][id-1],9,176,11,ice);
                for(let x=51;x<92;x+=4)R(x,169,random()>.55?2:1,7,'#c1adcd');
                for(let x=94;x<114;x+=8)F([[x,168],[x+6,172],[x,176]],id%2?rose:lemon);
            }
            const kind=scenes[place]?.[i];
            if(photo)landscape(i+(place==='sample'?15:0));
            else if(banner)advert();
            else if(['south','north','platform'].includes(place))timePrint(kind);
            else switch(kind){
            case '茶水':
                B('#416757');dot(65,82,49,'#dbc490');
                R(39,73,51,35,paper);dot(91,88,13,milk);dot(92,88,8,'#dbc490');
                R(32,108,65,5,milk);R(43,74,43,4,'#946044');
                for(let n=0;n<3;n++)L([[49+15*n,66],[45+15*n,55],[52+15*n,43]],milk,3);
                center('热 茶',150,24,paper);small('WARM TEA  0.50',168,paper);break;
            case '纸鸢':
                sky('#6e97ad',paper);
                L([[53,61],[69,96],[41,113],[50,151]],milk,2);
                F([[18,43],[47,18],[91,37],[53,76]],red);F([[18,43],[53,76],[47,41]],paper);
                F([[47,18],[91,37],[47,41]],'#dd8157');
                text('春日',66,145,23,navy);text('风筝会',61,165,16,navy);break;
            case '远足':
                B('#488b9a');
                dot(74,86,51,'#e3bb77');hills(98,'#6a8069',40);hills(122,'#335a51',28);
                R(0,125,w,65,dark);
                F([[11,152],[73,53],[124,152]],'#294c64');F([[45,98],[73,53],[93,91],[68,81]],milk);
                center('周末远足',32,23,milk);small('RAILWAY  /  TOUR',47,paper);break;
            case '天文':
                sky('#384b69','#957588');stars(140);
                dot(86,47,21,paper);dot(94,40,20,'#4a526f');
                L([[18,45],[39,72],[48,69],[70,87],[91,78],[101,98],[95,120]],'#9acac6');
                for(const [x,y] of [[18,45],[39,72],[48,69],[70,87],[91,78],[101,98],[95,120]])dot(x,y,2.5,milk);
                hills(160,navy,26);hills(177,dark,27);center('星 夜',167,26,paper);break;
            case '科学':
                B('#317f81');R(0,0,w,43,paper);center('科学世界',32,24,dark);
                for(let j=0;j<3;j++){
                    turn(64,103,j*P/3+.16,()=>{
                        g.beginPath();g.ellipse(0,0,52,21,0,0,P*2);g.strokeStyle=milk;g.lineWidth=2;g.stroke();
                        dot(-52,0,6,'#ffbe60');
                    });
                }
                dot(64,103,11,'#fa9167');small('NO.12   VOL.3',174,paper);break;
            case '拨号':
                B('#e4e3c9');R(0,0,w,45,'#314d77');
                text('连上世界',6,28,24,milk);mono('DIAL-UP    56K',9,41,10,'#96cdd4');
                R(13,56,100,77,'#a2a69a');R(19,61,87,62,dark);
                mono('C:> MAIL',25,82,12,'#83d5a2');mono('1 NEW _',25,102,12,'#83d5a2');
                R(46,132,36,8,'#9da698');R(22,140,84,5,navy);small('BLUE PORT NET',167,navy);break;
            case '光盘':
                sky('#26346a','#668ba7');
                for(let j=0;j<11;j++)L([[0,62+j*8],[128,104+j*8]],'#a8daef',1);
                dot(72,102,49,'#cdb4e1');dot(72,102,46,'#9dd0ce');
                F([[72,102],[40,69],[56,59]],milk);F([[72,102],[98,139],[111,126]],'#e9a2b2');
                dot(72,102,15,milk);dot(72,102,8,'#293766');
                mono('CD-ROM',7,32,29,milk);text('多媒体时代',9,53,16,paper);break;
            case '电波':
                B('#262d41');dot(93,77,24,'#ec9871');blocks(149,'#435268','#f2c57e');
                F([[15,159],[37,47],[59,159]],paper);F([[26,157],[37,80],[47,157]],dark);
                for(let j=0;j<6;j++)R(25-j*2,87+j*12,23+j*4,2,paper);
                R(36,35,2,35,paper);dot(37,38,3,red);R(0,149,w,36,red);center('城市电波',175,23,milk);break;
            case '黑胶':
                B('#b64335');R(0,0,22,h,'#d97a4d');dot(73,77,59,dark);
                for(let r=23;r<55;r+=5){g.beginPath();g.arc(73,77,r,2.8,5.1);g.strokeStyle='#516069';g.stroke()}
                dot(73,77,19,'#d19c4b');dot(73,77,3,paper);
                mono('JAZZ',6,158,42,milk);mono('STEREO   33 RPM',10,175,10,paper);break;
            case '卡带':
                B('#dfc48c');R(0,0,128,42,'#385957');center('夏日精选',30,23,milk);
                for(let j=0;j<3;j++)turn(64,73+j*38,(j-1)*.17,()=>{
                    R(-40,-23,80,48,dark);R(-36,-19,72,32,[red,'#4f8b87','#b9773c'][j]);
                    R(-32,-15,64,7,paper);R(-25,-6,50,14,dark);for(const d of [-1,1])dot(d*15,1,5,paper);
                });break;
            case '琴键':
                B('#284653');dot(98,37,15,'#e5925e');mono('BLUE',10,40,27,milk);mono('NIGHT',10,66,26,'#b1cfbd');
                turn(-17,131,-.32,()=>{
                    for(let j=0;j<11;j++)R(j*15,0,14,95,paper);
                    for(let j=1;j<11;j++)if(j%4!==0)R(j*15-5,0,10,43,dark);
                });break;
            case '巡演':
                B('#513457');stars(42);
                for(let j=0;j<20;j++)R(6+j*6,95-43*Math.sin(j*.71)**2,4,52+43*Math.sin(j*.71)**2,j%2?'#c58aac':'#eabb75');
                R(0,107,w,77,'#202238');text('现场',10,142,27,milk);mono('LIVE  TOUR',10,163,16,'#e59f76');break;
            case '像素':
                B('#182a3c');stars(39);mono('1UP',9,31,24,'#eebf61');
                for(const [j,row] of ['001000100','000101000','001111100','011010110','111111111','101111101','101000101','000101000'].entries())
                    for(let x=0;x<9;x++)if(row[x]==='1')R(14+11*x,51+11*j,10,10,j%3?'#89cfa0':'#b5da80');
                center('挑战赛',166,20,milk);break;
            case '赛车':
                sky('#955767','#fdba61');dot(63,73,38,'#f8da91');blocks(102,navy,paper);
                F([[0,184],[55,99],[74,99],[128,184]],dark);
                L([[10,184],[59,101]],milk,3);L([[118,184],[70,101]],milk,3);
                R(24,137,81,26,red);F([[33,138],[42,122],[86,122],[96,138]],'#912928');
                R(43,125,42,10,navy);for(const x of [29,78])R(x,144,22,7,milk);mono('TURBO',6,34,32,milk);break;
            case '足球':
                B('#265343');for(let j=0;j<7;j++)R(j*20,0,8,h,'#32614a');
                dot(74,101,49,milk);
                for(let j=0;j<5;j++)turn(74,101,j*P*.4,()=>{
                    F([[0,0],[13,-11],[0,-21],[-13,-11]],dark);F([[0,-30],[16,-36],[8,-48],[-9,-48],[-14,-36]],dark);
                    R(0,-39,2,27,dark);
                });
                center('足球周刊',34,25,paper);small('CUP  /  FINAL',171,paper);break;
            case '胶卷':
                B('#e2ae46');R(0,0,w,48,red);center('彩色胶卷',32,24,milk);
                R(50,77,70,65,'#64322a');for(let j=0;j<6;j++)for(const y of [81,133])R(67+9*j,y,6,5,paper);
                R(14,62,58,87,dark);R(19,70,47,71,'#e9d18d');R(19,85,47,19,red);
                mono('400',23,100,19,milk);mono('36',24,127,21,dark);
                small('COLOUR  NEGATIVE',169,dark);break;
            case '电影':
                B('#60324a');
                turn(61,100,-.41,()=>{
                    R(-82,-39,164,78,dark);
                    for(let j=-5;j<=5;j++){
                        for(const d of [-1,1])R(j*15,31*d,8,5,milk);
                        R(j*43-16,-23,38,47,j%2?'#88b4a9':'#e4b56f');
                        dot(j*43+3,0,12,j%2?navy:red);
                    }
                });text('电影画刊',5,33,23,paper);
                mono('CINEMA  12',12,170,17,milk);break;
            case '暗房':
                B('#75282b');dot(64,94,51,'#b34132');R(61,0,5,38,dark);
                F([[40,38],[86,38],[99,70],[26,70]],dark);R(32,70,61,6,'#ffb070');
                R(29,101,71,25,'#9c3126');R(37,106,55,12,'#eca466');
                center('夜间冲印',166,22,paper);break;
            case '快照':case '相册':
                B(kind==='快照'?'#428280':'#a75e69');
                for(let n=0;n<2;n++)turn(47+n*27,70+n*33,n?.24:-.28,()=>{
                    R(-36,-45,72,90,milk);R(-31,-40,62,66,'#7296a3');
                    if(kind==='快照'){dot(8,-17,13,paper);F([[-31,26],[-15,-9],[0,10],[18,-14],[31,26]],'#39564f')}
                    else blossom(1,-6,27,'#edac9a');
                });center(kind==='快照'?'立等可取':'珍藏相册',165,22,milk);break;
            case '相机':case '放大':
                B(kind==='相机'?'#e0ae4f':'#334453');
                if(kind==='相机'){R(0,0,w,46,red);center('春光摄影',32,23,milk);camera(63,101,1.17);small('35 MM   /   36',168,dark)}
                else{
                    for(let j=0;j<5;j++)dot(65,95,58-j*11,[navy,paper,'#53696f','#243743',dark][j]);
                    dot(59,89,6,milk);center('精细放大',30,23,paper);small('8 x 10   PRINT',172,paper);
                }break;
            default:throw Error('Unknown print '+key);
            }
            for(let j=0;j<w*h*.086;j++)R(random()*w,random()*h,1.5,1,random()<.5?'#1a15332a':'#fff0dc24');
            if(!photo&&!banner){
                g.strokeStyle=paper;g.lineWidth=3;g.strokeRect(1,1,w-2,h-2);
                for(let j=2;j<h;j+=4)R(2,j,w-4,1,'#3529400b');
            }
        });
        texture.name='print-'+key;
        cache.set(key,texture);
        return texture;
    }
    // A winter neighbourhood display. Bake the paper edges, pins and
    // glass reflections into one print so the layers stay stable at 320 x 240.
    function eastBoard(){
        let seed=19991231;
        const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        return A.textured(384,360,(g,w,h)=>{
            const cream='#ffebba',red='#ad392b',ink='#273541',song='SimSun, serif';
            const r=(...args)=>A.rect(g,...args);
            const poly=(pts,c)=>A.path(g,pts,c,true);
            const stroke=(pts,c,d=1)=>A.path(g,pts,c,false,d);
            const word=(s,x,y,n,c,font=song)=>{g.textAlign='center';A.text(g,s,x,y,n,c,true,font)};
            const dot=(x,y,a,c)=>{g.beginPath();g.arc(x,y,a,0,2*P);g.fillStyle=c;g.fill()};
            const star=(x,y,a,c)=>poly(Array.from({length:10},(_,i)=>{
                const t=P*i/5,b=a*(i%2?.44:1);return [x+Math.sin(t)*b,y-Math.cos(t)*b];
            }),c);
            function sheet(x,y,b,d,angle,paper,draw){
                g.save();g.translate(x+b/2,y+d/2);g.rotate(angle);g.translate(-b/2,-d/2);
                r(3,5,b,d,'#081b1d88');r(1,2,b,d,'#081b1d8c');
                r(0,0,b,d,paper);r(0,d-2,b,2,'#67351e33');
                draw();
                r(1,d*.5,b-2,1,'#3d2f2520');r(1,d*.5+1,b-2,1,'#ffffef27');
                g.restore();
            }
            function pin(x,y,c){
                dot(x+1,y+2,3,'#24191399');dot(x,y,3,c);dot(x-1,y-1,1,'#fff7ce');
            }
            r(0,0,w,h,'#25534d');
            for(let i=0;i<2400;i++)r(noise()*w,noise()*h,1+noise()*5,1,noise()<.5?'#112e3525':'#bdc99115');
            // Enamel masthead with cream lettering and gold flourishes.
            r(0,0,w,65,'#983429');
            for(const y of [5,57])r(6,y,w-12,2,'#e8b56d');
            for(const x of [6,376])r(x,6,2,52,'#e8b56d');
            for(const x of [39,345]){
                star(x,31,10,'#ffcf74');
                for(const d of [-1,1])r(x-17,31+d*11,34,1,'#ffcf74');
            }
            Array.from('东街宣传栏').forEach((s,i)=>{
                word(s,90+i*52,49,38,'#542624');word(s,88+i*52,47,38,cream);
            });
            // Open-air concert broadside. Fireworks, radio tower and river lights.
            sheet(16,90,160,240,-.037,'#f3dab0',()=>{
                const sky=g.createLinearGradient(0,0,0,193);
                sky.addColorStop(0,'#192d57');sky.addColorStop(.56,'#345989');sky.addColorStop(1,'#eb886b');
                r(5,5,150,186,sky);
                for(let i=0;i<80;i++)r(8+noise()*144,9+noise()*144,1,1,cream);
                for(const [x,y,a,c] of [[115,40,35,'#ffb16b'],[37,116,28,'#ffda86'],[72,103,17,'#f68f8b']]){
                    for(let i=0;i<25;i++){
                        const t=P*i/12.5,dx=Math.cos(t)*a,dy=Math.sin(t)*a,b=.58+.39*noise();
                        stroke([[x+dx*.15,y+dy*.15],[x+dx*b,y+dy*b+3]],c,1);
                        r(x+dx*b,y+dy*b+4,2,2,cream);
                    }
                    dot(x,y,3,cream);
                }
                word('你好，',50,38,24,cream,'KaiTi, SimSun, serif');
                g.save();g.translate(77,83);g.transform(.88,-.09,-.17,1,0,0);
                for(let i=5;i>=0;i--)word('新年',i,i,58,i?'#ae402c':'#ffdb72','STXingkai, KaiTi, serif');
                g.restore();
                for(let x=5;x<147;x+=10){
                    const d=12+Math.floor(noise()*27);
                    r(x,165-d,10,d,'#273960');
                    for(let j=3;j<d;j+=5)if(noise()<.7)r(x+2,165-d+j,5,2,'#ffd483');
                }
                poly([[84,164],[100,125],[104,94],[108,125],[125,164]],ink);
                r(103,84,2,41,ink);dot(104,119,8,ink);dot(104,117,6,'#dc6954');dot(104,143,11,ink);dot(104,140,8,'#e6b453');
                r(5,163,150,27,'#253655');
                for(let i=0;i<95;i++)r(6+noise()*140,164+noise()*23,1+noise()*7,1,['#ffa34f','#cd7469','#6491a9'][i%3]);
                word('跨年音乐会',80,214,23,red);
                word('今夜   街心花园',80,231,13,ink);
            });
            pin(29,93,'#cc4b32');pin(165,88,'#edae4d');pin(168,320,'#c2412b');
            // Typed notice with the neighbourhood committee's faded rubber stamp.
            sheet(210,85,157,111,.022,'#f1e4c6',()=>{
                word('元 旦 通 知',78,29,19,red);
                r(10,35,137,2,red);r(10,39,137,1,red);
                word('元旦当天，街心花园',78,58,13,ink);
                word('举办新年游园会。',76,75,13,ink);
                word('东街居委会',108,97,11,ink);
                g.strokeStyle='#c44233b0';g.lineWidth=2;
                g.beginPath();g.arc(126,87,17,0,P*2);g.stroke();star(126,87,9,'#c44233bb');
            });
            pin(288,90,'#d84830');
            // The aquarium next door has put up a night-show handbill.
            sheet(206,211,89,125,-.052,'#f7eaca',()=>{
                r(3,3,83,95,'#389caa');dot(57,49,23,'#ffdb7d');
                word('海底世界',44,23,17,'#fff6cc');
                poly([[3,74],[22,68],[54,77],[86,63],[86,99],[3,99]],'#175182');
                poly([[11,62],[23,49],[39,43],[51,42],[64,35],[59,45],[70,53],[77,66],[83,63],[76,74],[65,70],[71,67],[54,56],[48,57],[44,66],[39,58],[23,58]],'#123b5b');
                poly([[11,62],[27,54],[43,54],[38,59],[24,59]],'#d3f0d8');dot(29,52,1.4,cream);
                for(let i=0;i<24;i++)r(5+noise()*67,78+noise()*18,3+noise()*10,1,'#83e6dc');
                word('元旦特展',44,116,15,'#19405e');
            });
            pin(246,215,'#edae4d');
            sheet(304,220,69,107,.066,'#e8c983',()=>{
                word('寻猫启事',34,21,14,ink);
                poly([[14,30],[27,38],[43,38],[55,29],[54,54],[47,62],[22,62],[15,55]],ink);
                for(const x of [26,44]){dot(x,48,4,'#f3dc76');r(x,45,1,6,ink)}
                poly([[32,54],[38,54],[35,57]],'#ffa588');
                word('小黑，白尾尖',34,77,10,ink);
                r(0,83,69,1,'#88683c');
                for(let x=5;x<69;x+=10){r(x,87,2,16,'#715d40');r(x+4,87,1,20,'#234e46')}
            });
            r(321,215,35,10,'#dfcc9dbb');
            // A warm strip light above the case falls off towards the pavement.
            const falloff=g.createLinearGradient(0,0,0,h);
            falloff.addColorStop(0,'#fff3bb27');falloff.addColorStop(.36,'#0d213515');falloff.addColorStop(1,'#09142e50');
            r(0,0,w,h,falloff);
            for(const [x,b] of [[76,10],[90,38],[341,25],[372,5],[424,55]])
                poly([[x,68],[x+b,68],[x+b-128,h],[x-128,h]],'#abdbff14');
            for(let j=0;j<9;j++){
                r(0,68+j,w,1,'#04182016');r(j,68,1,h,'#04182010');r(w-1-j,68,1,h,'#04182010');
            }
            for(let i=0;i<9200;i++)r(noise()*w,noise()*h,1.4,1,noise()<.5?'#19243d1d':'#fffaca1c');
        });
    }
    return {get,eastBoard};
})();
