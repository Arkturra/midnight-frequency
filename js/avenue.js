// The street, shop and garden share the same pavement and camera space.
const Avenue=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI,V=T.Vector3;
    const {rect:R,path:L,text:write,textured:paint,rand}=A;
    const road=[-46,46,-3,13.5],store=[-42,-22,-17,-3],garden=[21,43,-17,-3];
    // Keep the existing layout IDs when setting the last lamp back from the entrance.
    const curbLamps=[-42,-35.9,-23.7,22,28.1,42].map(n=>({id:'curbLamp'+n,x:n===42?36.5:n}));
    function outside(x,z){
        if(z>=8.88&&z<11.15&&x>6.26&&x<12.93)return false;
        if(x>21&&x<43)return true;
        return z>=(x<=-22&&x>=-42?-1.28:-1.96);
    }
    function backdrop(k,blocks){
        const {box}=k;
        for(let i=0;i<11;i++){
            const x=(i-5)*10,h=15+((i*7)%13);
            if(x<20)box(x,h/2-1,-23,10,h+2,9,blocks[i%5],'#c0c3d6',0,true);
            else if(i!==8)box(x,h*.36-1,-41,10,h*.72+2,9,blocks[i%5],'#c0c3d6',0,true);
            if(!Layout.editor&&i%3!==1)box(x+1,h/2,28,9,h+6,9,blocks[(i+2)%5],'#c6bec6',0,true);
        }
        // Low tiled roofs behind the garden leave a gap in the skyline.
        box(32,-.21,-24,25,.4,14,null,'#2c3738',0,true);
        for(let i=0;i<5;i++){
            const x=19.66+6.2*i,h=i%2?4.05:4.79;
            box(x,h/2,-23.3,6.18,h,6.57,S.plaster,'#788080');
            for(const d of [-1,1]){
                const roof=new T.BoxGeometry(6.4,.2,3.97);
                roof.rotateX(d*.32);k.add(roof,x,h+.42,-23.3+d*1.838,0,S.roof,'#3b4855');
                box(x+d*1.42,2.16,-19.93,1.91,1.89,.23,S.upright,'#786e61');
                box(x+d*1.42,2.16,-19.806,1.72,1.74,.035,null,(i*2+d)%3?'#b59669':'#293443',0,true);
                for(const dx of [-.32,.32])box(x+d*1.42+dx,2.16,-19.766,.072,1.77,.054,S.upright);
                box(x+d*1.42,2.52,-19.766,1.73,.071,.054,S.upright);
            }
        }
        // Beyond the accessible blocks the carriageway continues to the fog line.
        for(const d of [-1,1]){
            for(let i=0;i<7;i++){
                const x=d*(51+10*i);
                for(const z of [-8,18.5]){
                    if(z>0&&Layout.editor)continue;
                    const h=10+((i*5+(z>0?8:0))%14);
                    box(x,h/2-.1,z,10,h+.2,10,blocks[(i+(z>0?1:2))%5],'#bfc5da',0,true);
                    // Keep the first distant grille behind the brick return at the east corner.
                    const grilleZ=z>0?14.3:(x===51?-3.92:-3.79);
                    box(x,1.73,grilleZ,10,3.52,1.69,S.vent,'#53596b');
                }
                if(i<5)for(const z of [2,9.63]){
                    box(x,2.66,z,.107,5.32,.107,null,'#585e6d');
                    box(x,5.2,z,.33,.12,.65,null,'#ffe7ad',0,true);
                }
            }
        }
    }
    function lights(k){
        const [gx,gz]=Ocean.gate;
        k.light(gx-1.54,2.48,gz,5.67,'#59cffa',2.85);
        for(const d of [-1,1])k.light(gx-1.09,2.13,gz+d*5.68,3.8,'#79baff',1.75);
        for(const {x} of curbLamps)k.light(x,4,3.05,5.1,'#ffdc9b',2.2);
        for(const x of [-39,-32,-25]){
            for(const z of [-6,-11,-15])k.light(x,3.56,z,4.6,z===-15?'#a1dbeb':'#ffedc5',1.74);
            k.light(x,2.4,-2.6,4.1,'#ffcb81',2.88);
            k.light(x,.55,.34,3.5,'#fac388',.81);
        }
        Department.lighting(k);
        for(const x of [23,41])for(const z of [-4,-14])k.light(x,2.33,z,4.4,'#ffca8b',2.6);
        k.light(32,1.24,-9.6,6.2,'#81d5e4',2.2);
        for(const x of [-40,-20,0,20,40])k.light(x,2.52,12.63,3.38,'#fdc18b',1.76);
    }
    function crosswalk(k,x){
        // Independent wear per crossing, with bare asphalt showing through the paint.
        let seed=Math.round(42120+x*10);
        const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const stripes=paint(144,384,(g,w)=>{
            for(let row=0;row<8;row++){
                const y=11+48*row;
                // Thinner paint in the wheel paths lets the road grain show through.
                R(g,0,y,w,26,row%3?'#dce1e4d6':'#d7dee1d4');
                for(let i=0;i<380;i++){
                    R(g,noise()*w,y+noise()*25,1+noise(),1,noise()<.5?'#ffffff55':'#40455726');
                }
                for(const side of [0,1]){
                    for(let i=0;i<12;i++)g.clearRect(noise()*w,y+side*25,1+noise()*3,1);
                    for(let i=0;i<5;i++)g.clearRect(side*(w-2),y+noise()*26,2,1+noise()*2);
                }
                for(let i=0;i<14;i++){
                    const u=noise()*w,v=y+noise()*26;
                    g.clearRect(u,v,1+noise()*1.3,1+noise()*.5);
                    R(g,u-1,v,1,1,'#5558648c');
                }
                // Paired tyre tracks follow the street across the white bands.
                for(const offset of [1,5]){
                    const gap=row-offset;
                    if(gap===0||gap===1){
                        const v=y+(gap===0?14:3);
                        for(let i=0;i<7;i++)R(g,noise()*28,v+noise()*8,72+noise()*51,1,'#474e5b16');
                    }
                }
            }
        });
        const surface=new T.PlaneGeometry(2.17,8*.73).rotateX(-P/2);
        k.add(surface,x,.009,5.76,0,stripes,'#ffffff',true,true,true);
    }
    function paving(k){
        const {box,cylinder,solid,glow}=k;
        box(0,-.12,-.14,92,.24,5.72,S.paving,'#b3b4c8');
        box(0,-.12,11.16,92,.24,4.72,S.paving,'#b3b4c8');
        // The last four metres of East Street are the aquarium forecourt.
        box(-2,-.06,5.76,88,.12,6.08,S.asphalt,'#92909d');
        box(44,-.12,5.76,4,.24,6.08,S.paving,'#b3b4c8');
        box(41.85,.01,5.76,.136,.014,5.87,A.concrete,'#e6d5ad');
        box(-85,-.14,5.25,78,.23,16.5,null,'#27293a',0,true);
        box(-85,-.06,5.76,78,.12,6.08,null,'#171927',0,true);
        for(const x of [-42,-26,-15,-3,8.5,16.55,25.1,40.8]){
            box(x,.009,3.12,.83,.015,.365,S.steel,'#8b8a8c');
            for(let j=0;j<10;j++)box(x-.35+j*.078,.019,3.12,.043,.007,.295,null,'#141b29');
        }
        for(const z of [2.62,8.87]){
            box(-24.5,.013,z,133,.019,.108,null,'#c4b895');
            for(let x=-45.5;x<42;x+=1.4)box(x,.025,z+.107,1.35,.045,.177,A.concrete,'#bcb6b5');
        }
        const crossings=[-32,-7.1,32];
        for(let x=-92;x<=41;x+=3)if(!crossings.some(a=>Math.abs(x-a)<1.95))
            box(x,.012,5.91,1.58,.015,.114,null,'#e6d5ad');
        for(const x of crossings)crosswalk(k,x);
        for(const {x,id} of curbLamps){
            k.part(id,'延街路灯',x,1.87,()=>{
                cylinder(x,2.64,1.87,.063,.097,5.28,'#899491');
                cylinder(x,.43,1.87,.13,.16,.86,'#4a5b5b','y',S.patina);
                box(x,5.21,2.44,.097,.11,1.27,S.satin);
                box(x,5.16,3.05,.5,.16,.93,S.patina);
                box(x,5.06,3.05,.42,.08,.81,null,'#ffe6b1',0,true);
                glow(x,4.93,3.05,2.41,1.76,'#ffd090',.46);
                k.surfaceShadow(x,1.87,.98,.81,.54);
                solid(x,1.87,.26,.26);
            });
        }
        // Keep the night works at the west end only.
        {
            const x=-45.95;
            for(let i=0;i<8;i++){
                const z=-1.95+i*2.04;
                for(const dz of [-.79,.79]){
                    box(x,.37,z+dz,.074,.74,.065,S.steel);
                    box(x,.043,z+dz,.64,.086,.12,S.patina);
                }
                box(x,.6,z,.075,.202,1.97,A.hazard,'#ccb696');
                box(x,.28,z,.057,.044,1.83,S.patina);
                if(i===2||i===5){
                    box(x,.79,z+.79,.135,.156,.135,null,'#f7af56',0,true);
                    glow(x+.14,.83,z+.79,1.19,1.12,'#ff8b31',.48);
                }
            }
            for(const z of [3.29,8.3]){
                cylinder(x-1.3,.257,z,.052,.187,.51,'#d57839','y',null);
                cylinder(x-1.3,.3,z,.098,.127,.11,'#e6dec7','y',null);
            }
        }
    }

    // Hand-painted curtains and window guards sit on actual foundations, at street scale.
    function tenements(k){
        const {box,cylinder,plane,glow,solid}=k;
        const skins=['#414954','#4d4d57','#384453','#504e4c'].map((color,n)=>paint(256,288,(g,w,h)=>{
            R(g,0,0,w,h,color);
            for(let i=1;i<h;i+=3)R(g,0,i,w,1,'#1d253139');
            for(let j=0;j<4;j++){
                R(g,0,j*72+70,w,2,'#a6a1a345');
                for(let f=0;f<4;f++){
                    const x=f*64+10,y=j*72+17,lit=rand()<.32;
                    R(g,x-3,y-4,50,43,'#242832');R(g,x-1,y-1,46,39,'#777572');
                    R(g,x,y,44,37,lit?['#e8bb80','#d79a69','#92b4c4','#baad8a'][(j+n+f)%4]:'#202b3a');
                    R(g,x+1,y+1,41,5,'#35353a71');
                    const c=lit?'#5139466f':'#384250';
                    for(let m=0;m<3;m++)R(g,x+3*m,y+10,2,27,c);
                    R(g,x+32,y+9,11,28,c);R(g,x,y+8,44,2,'#353641');
                    for(const dx of [13,29])R(g,x+dx,y,2,37,'#323240');
                    R(g,x-5,y+39,54,5,'#242c3a');R(g,x-5,y+37,54,3,'#88827a');
                    if(rand()>.55)for(let t=0;t<6;t++)R(g,x+1+t*8,y+1,1,36,'#4c4e5480');
                }
            }
            A.grain(g,w,h,11046,.18);
        }));
        const fan=paint(56,34,(g,w,h)=>{
            R(g,0,0,w,h,'#8e8e84');R(g,36,10,15,5,'#585b5d');
            g.fillStyle='#313c44';g.beginPath();g.arc(18,17,14,0,P*2);g.fill();
            for(let i=4;i<32;i+=3)R(g,4,i,28,1,'#979584');
        });
        for(let i=-4;i<=4;i++){
            const x=i*10,idx=(i+5)%4,lit=i%2===0;
            const w=Math.abs(i)===4?12:10,cx=x+Math.sign(i)*(w-10)/2;
            box(cx,1.69,17.5,w,3.42,8,i%3?S.brick:A.tiles,i%3?'#938c8d':'#839297');
            box(cx,.269,13.48,w,.562,.239,A.concrete,'#626667');
            box(cx,3.33,13.39,w,.19,.45,S.plaster,'#a4a29b');
            if(!Layout.editor){
                box(cx,9.37,17.51,w,12,8,null,'#373d47',0,true);
                plane(cx,9.37,13.494,w,12,skins[idx],P);
                box(cx,15.45,17.5,w+.12,.27,8.32,A.concrete,'#7b8088');
                box(cx-1,16.03,18,3.4,1.1,2.76,null,'#363842',0,true);
                for(let j=0;j<2;j++){
                    const px=x+(j?1.58:-3.41),y=4.05+3*((i+j+5)%3);
                    box(px,y,13.27,.95,.63,.48,S.ivory,'#aeb9b4');
                    plane(px,y,13.015,.9,.53,fan,P,true);
                    box(px,y-.347,13.27,1.063,.07,.58,S.patina);
                }
                cylinder(x+4.81,7.62,13.29,.073,.073,15.24,'#9d9e9a','y',S.satin);
            }
            for(const d of [-1,1]){
                const a=x+d*3.13;
                box(a,1.67,13.415,2.51,1.77,.184,S.patina,'#63635e');
                box(a,1.67,13.303,2.35,1.62,.044,null,((d+i+6)%4===0)?'#b99772':'#283441',0,true);
                for(const off of [-.56,.56])box(a+off,1.66,13.265,.057,1.65,.064,S.satin);
                for(let j=0;j<9;j++)box(a-1.14+j*.285,1.66,13.19,.028,1.7,.048,S.patina);
                for(const y of [.85,1.22,2.13,2.49])box(a,y,13.191,2.49,.046,.071,S.patina);
                box(a,.777,13.31,2.67,.11,.49,A.concrete);
            }
            box(x,1.25,13.415,2.064,2.5,.21,S.patina,'#47484a');
            for(const d of [-1,1]){
                box(x+d*.455,1.24,13.29,.871,2.38,.079,S.steel,'#586861');
                box(x+d*.455,1.75,13.236,.65,.79,.029,null,lit?'#b28962':'#24313b',0,true);
                box(x+d*.086,1.04,13.18,.038,.386,.086,S.satin);
            }
            box(x,.075,13.08,2.42,.15,.84,A.concrete);
            box(x,2.68,13.036,2.87,.174,1.2,A.concrete);
            if(lit){
                box(x,2.57,12.92,.67,.057,.18,null,'#ffe6a7',0,true);
                glow(x,2.49,12.93,1.76,1.41,'#ffbd75',.43);
            }
            solid(x,13.11,2.38,.8,.2);
        }
        for(const [x,w] of [[-44,4],[-20.5,3],[20,2]]){
            box(x,5.35,-9,w,10.7,12,S.brick,'#8b817a');
            box(x,1.59,-3,w-.26,3.17,.151,S.vent);
            box(x,3.3,-2.91,w,.26,.37,S.patina);
        }
        // Close the corner up to the aquarium and clear the garden wall's front face.
        box(44.62,2.24,-9,3.24,4.48,12.04,S.brick,'#8b817a');
        eastBoard(k,44.5,-2.98);
        for(const x of [-36,-24.63,-15.28,-3.95,17.74,24.27,36.02]){
            tree(k,x,9.96,4.05+rand()*.48);
        }
    }
    // Wall cabinet in the short brick bay between the garden and the aquarium.
    function eastBoard(k,x,z){
        const {box,plane,cylinder}=k;
        k.part('eastBoard','东街宣传栏',x,z,()=>{
            k.local(x,z,0,()=>{
                box(0,3.3,.17,2.98,.23,.49,S.patina,'#ddd6bd');
                box(0,3.183,.379,2.98,.036,.08,S.satin,'#87978f');
                box(0,3.15,.264,2.31,.073,.156,S.patina);
                box(0,3.13,.27,2.12,.057,.137,null,'#ffedba',0,true);
                box(0,1.85,.071,2.76,2.594,.15,S.patina,'#364243');
                plane(0,1.85,.151,2.6,2.4375,Prints.eastBoard());
                // Tarnished outer rails, sliding glass tracks and a small cam lock.
                for(const d of [-1,1]){
                    box(d*1.333,1.85,.159,.078,2.581,.076,S.satin,'#c5c2ab');
                    box(d*1.302,1.85,.199,.013,2.498,.014,S.patina,'#484e52');
                    box(0,1.85+d*1.249,.168,2.767,.079,.084,S.satin,'#d1d0b9');
                    for(const y of [.6,2.63,3.096])
                        cylinder(d*1.336,y,.207,.015,.015,.017,'#5c5952','z',null);
                }
                box(0,1.619,.17,.039,1.98,.06,S.satin,'#b2b4a3');
                box(-.014,1.619,.203,.008,1.98,.008,null,'#b4b495',0,true);
                box(.017,1.619,.203,.009,1.98,.008,null,'#333c44');
                box(0,2.635,.171,2.66,.056,.072,S.satin,'#cbc9b4');
                box(0,.557,.152,2.844,.047,.301,S.patina,'#bcb8aa');
                cylinder(0,1.49,.204,.046,.046,.047,'#c7a66e','z',S.satin);
                box(0,1.49,.229,.011,.037,.006,null,'#292630');
            });
            k.solid(x,z+.107,2.77,.214,3.19);
        });
    }
    function tree(k,x,z,h){
        k.part('avenueTree'+x+'-'+z,'街口香樟树',x,z,()=>{
            const group=Trees.create(Math.round(x*567+z*481),h);
            group.position.set(x,0,z);
            k.scene.add(group);
            k.surfaceShadow(x,z,4.7,4.52,.52);
            k.solid(x,z,.59,.59);
        });
    }

    function label(title,sub,bg='#6e3632',fg='#f8deab',w=256){
        return paint(w,72,(g)=>{
            R(g,0,0,w,72,bg);R(g,3,3,w-6,1,fg);R(g,3,68,w-6,1,fg);
            g.textAlign='center';
            write(g,title,w/2,sub?40:49,Math.min(34,(w-14)/title.length),fg,true,'SimSun, serif');
            if(sub)write(g,sub,w/2,60,Math.min(13,(w-12)*1.55/sub.length),fg,true,'Consolas');
            A.grain(g,w,72,720,.15);
        });
    }
    function clockFace(){
        return paint(128,128,(g,w,h)=>{
            g.translate(64,64);
            g.fillStyle='#ffedba';g.beginPath();g.arc(0,0,63,0,2*P);g.fill();
            for(let i=0;i<60;i++){
                R(g,-1,-60,i%5?1:3,i%5?4:9,'#583936');g.rotate(P/30);
            }
            g.textAlign='center';
            for(let i=1;i<=12;i++)write(g,''+i,40*Math.sin(i*P/6),5-40*Math.cos(i*P/6),15,'#4c3130');
            L(g,[[6,-29],[0,0],[44,9]],'#493637',false,4);
            L(g,[[-36,32],[6,-6]],'#ac422e',false,2);
            R(g,-3,-3,7,7,'#6f3527');
        });
    }
    function emporium(k){
        const {box,cylinder,plane,solid,glow}=k;
        const stone='#cfbe9e',trim='#9e7149';
        const floor=paint(96,96,(g,w,h)=>{
            R(g,0,0,w,h,'#877b6c');
            for(let i=0;i<4;i++)for(let j=0;j<4;j++)R(g,i*24,j*24,23,23,(i+j)%2?'#d0c3a8':'#c0b599');
            for(let i=0;i<2900;i++)R(g,rand()*w,rand()*h,1,1,i%2?'#54483b34':'#f9f9eb56');
            for(let i=0;i<=w;i+=48)for(let j=0;j<=h;j+=48)L(g,[[i-6,j],[i,j-6],[i+6,j],[i,j+6]],'#4d615b',true);
        },true);floor.userData.scale=2.46;
        const crest=paint(624,112,(g,w,h)=>{
            R(g,0,0,w,h,'#752b26');
            for(let i=0;i<w;i+=5)R(g,i,0,2,h,'#572321');
            for(const y of [3,9,101,107])R(g,0,y,w,2,'#d9aa65');
            g.textAlign='center';
            for(let i=0;i<4;i++){
                const x=134+119*i,t='南方百货'[i];
                write(g,t,x+3,78,68,'#2e1316',true,'SimSun, serif');
                write(g,t,x,75,68,'#ffe5a1',true,'SimSun, serif');
            }
            write(g,'N A N F A N G      D E P A R T M E N T      S T O R E',312,95,13,'#ffd497',true,'Consolas');
            for(const x of [56,566]){
                g.save();g.translate(x,55);
                for(let i=0;i<8;i++){
                    L(g,[[1,0],[9,10],[5,27],[-4,11]],'#efb55d',true);g.rotate(P/4);
                }
                g.restore();
            }
            A.grain(g,w,h,5200,.18);
        });
        k.part('department','南方百货 · 楼体和橱窗',-32,-10,()=>{
            box(-32,-.11,-10,20,.22,14,floor);
            box(-32,2.3,-17,20,4.6,.18,S.plaster,stone);
            Department.structure(k,floor,label);
            const glass=paint(96,76,(g,w,h)=>{
                R(g,0,0,w,h,'#90b3ae1c');
                for(const dx of [26,36,94])L(g,[[dx,0],[dx+6,0],[dx-29,h],[dx-36,h]],'#cffffd18',true);
            });
            for(const d of [-1,1]){
                const cx=-32+6*d;
                box(-32+9.96*d,2.3,-10,.17,4.6,14,S.plaster,'#cdbd98');
                box(cx,.26,-3.07,8,.52,.26,S.patina,'#598b82');
                solid(cx,-3.08,8,.26,4.4);
                box(cx,1.27,-2.916,8,.093,.05,S.satin,trim);
                plane(cx,1.84,-3.025,7.89,2.64,glass,0,false,true);
                for(let j=0;j<=4;j++){
                    const xx=-32+(2+j*1.936)*d;
                    box(xx,1.71,-3,.111,3.42,.221,S.satin,trim);
                }
                box(cx,2.83,-3,.086+7.89,.082,.16,S.satin,trim);
                box(-32+1.87*d,1.57,-3,.178,3.14,.31,S.satin,trim);
                // Bronze sliding doors parked open, rubber stops and vertical pull bars.
                box(-32+2.11*d,1.3,-2.816,.063,.68,.076,S.satin,'#f0b956');
                for(const y of [1,1.6])box(-32+2.11*d,y,-2.921,.06,.06,.18,S.satin,trim);
                box(-32+8.87*d,6.53,-3.04,2.13,13.06,.88,A.tiles,stone);
                box(-32+8.87*d,.61,-2.541,2.16,1.22,.24,S.patina,'#427070');
                for(const dx of [-.73,-.38,0,.38,.73])box(-32+8.87*d+dx,7.44,-2.53,.12,11,.195,S.plaster,stone);
                for(const z of [-6,-11,-15]){
                    const x=-32+d*6.66;
                    const cx=d<0?x+.95:x;
                    box(cx,4.28,z,3.27,.21,.74,S.ivory);
                    for(const offset of [-.2,.002,.2])box(cx,4.151,z+offset,3.12,.07,.107,null,'#fff8cd',0,true);
                }
                for(const z of [-8.99,-13.28]){
                    const x=-32+d*5.99;
                    box(x,2.19,z,.57,4.38,.57,A.tiles,stone);
                    box(x,.52,z,.63,1.04,.63,S.patina,'#56807e');
                    box(x,3.89,z,.91,.123,.91,S.satin,trim);
                    solid(x,z,.62,.62);
                }
            }
            box(-32,3.418,-3.06,16.82,.43,1.13,S.patina,'#35746e');
            box(-32,3.42,-1.98,16.69,.33,1.43,A.tiles,stone);
            box(-32,3.425,-1.242,16.78,.21,.08,S.satin,trim);
            for(let i=-7;i<=7;i++){
                const x=-32+i*1.018;
                box(x,3.218,-1.63,.281,.091,.281,null,'#ffe2a0',0,true);
                if(i%3===0)glow(x,3.13,-1.59,1.492,.985,'#ffce7b',.41);
            }
            box(-32,4.719,-3.072,16,2.22,.32,S.patina,'#752921');
            plane(-32,4.714,-2.898,15.7,2.19,crest);
            box(-32,10.76,-10.23,20,3.77,13.54,A.tiles,stone);
            for(const y of [5.955,8.935,11.915,12.614])box(-32,y,-3.167,16,.21,.79,A.tiles,stone);
            for(const y of [10.42])for(let i=-5;i<=5;i++){
                const x=-32+i*1.39;
                box(x,y,-3.429,1.185,2.05,.18,null,'#263644',0,true);
                box(x,y+.42,-3.314,1.215,.077,.07,S.satin);
                box(x,y,-3.312,.078,2.05,.08,S.satin);
                box(x+.699,y,-3.177,.167,2.94,.767,S.plaster,stone);
            }
            box(-32,10.796,-3.149,3.56,6.68,1.49,A.tiles,stone);
            box(-32,13.81,-3.19,2.9,1.53,1.39,A.tiles,stone);
            box(-32,14.55,-3.19,2.11,.75,1.27,A.tiles,stone);
            for(let j=-3;j<=3;j++)box(-32+j*.43,8.48,-2.357,.16,2.45,.214,S.plaster,'#ffe1ae');
            cylinder(-32,11.56,-2.334,1.412,1.412,.347,trim,'z',S.satin,32);
            plane(-32,11.56,-2.143,2.49,2.49,clockFace(),0,false,true);
            box(-32,.012,-3.89,3.8,.021,1.62,S.carpet,'#9c4328');
            for(const z of [-3.22,-4.57])box(-32,.03,z,3.78,.012,.051,null,'#bd975e');
            for(let i=-1;i<=1;i++){
                const z=-6.6+i*3.5;
                if(i===1)continue;
                box(-32,4.258,z,3.54,.21,.73,S.ivory);
                box(-32,4.132,z,3.36,.073,.355,null,'#ffe9c3',0,true);
            }
        });
        const sale=paint(132,174,(g,w,h)=>{
            R(g,0,0,w,h,'#fae5b9');R(g,4,4,124,166,'#ae3423');R(g,10,10,112,154,'#e8c685');
            L(g,[[11,10],[122,10],[122,98],[11,136]],'#c84224',true);
            g.textAlign='center';write(g,'迎 新 年',66,42,23,'#ffe7a2');write(g,'纳福',66,88,43,'#fff2b3',true,'STXingkai, KaiTi, serif');
            write(g,'岁末酬宾',66,144,21,'#8f3025');A.grain(g,w,h,2000,.21);
        });
        for(const x of [-39,-25]){
            plane(x,1.998,-2.848,1.194,1.567,sale);
            k.surfaceShadow(x,-4,4.6,1.9,.42);
        }
    }

    function television(){
        const map=paint(128,96,()=>{}),g=map.image.getContext('2d');
        let last=-1,station=-1;
        function tune(t,ch){
            const frame=Math.floor(t*8);
            if(frame===last&&ch===station)return;
            last=frame;station=ch;
            const blue=ch===1;
            if(ch===2){
                ['#ddd6ba','#e4c95d','#60b3ad','#89b864','#bb7193','#cf5949','#485b94','#252334'].forEach((col,i)=>R(g,i*16,0,16,96,col));
                R(g,0,61,128,35,'#222633');R(g,23,33,82,30,'#343342');
                write(g,'晚 安',38,54,16,'#f6e5c1');write(g,'00 : 17',38,81,11,'#ecd4a5');
            }else{
                const grad=g.createLinearGradient(0,0,0,65);
                grad.addColorStop(0,blue?'#142644':'#745581');grad.addColorStop(1,blue?'#64acc5':'#ffbd79');
                g.fillStyle=grad;g.fillRect(0,0,128,68);
                g.fillStyle=blue?'#b5eeef':'#ffe99b';g.beginPath();g.arc(87,34,14,0,P*2);g.fill();
                if(blue)for(let i=0;i<28;i++)R(g,i*23%126,(31*i+frame/2)%76,2,2,'#edfaf4');
                for(let i=0;i<128;i++){
                    let dh=13+10*Math.sin(i*.054)+3*Math.sin(i*.19);
                    if(blue)dh=(i>>3)*241%23+6;
                    R(g,i,64-dh,1,dh+1,blue?'#1a3150':'#714b69');
                    if(blue&&i%4===0)for(let j=0;j<dh/4;j+=2)R(g,i,61-j*4,2,1,'#e9b57d');
                }
                R(g,0,64,128,32,blue?'#346684':'#b87178');
                for(let j=0;j<39;j++)R(g,86+Math.sin(j*2+frame*.2)*(j*.36+6),64+j*.81,2+j%9,1,blue?'#89bccd':'#ffd989');
                const a=(frame*.28)%165-21;
                L(g,[[a,72],[a+13,72],[a+13,47]],'#fff1cc',true);
                L(g,[[a-1,74],[a+22,74],[a+17,78],[a+3,78]],'#312d4a',true);
            }
            write(g,'0'+(ch+1),7,16,13,'#bae7ca',true,'Consolas');
            for(let i=0;i<96;i+=3)R(g,0,i,128,1,'#14193056');
            map.needsUpdate=true;
        }
        tune(0,0);
        return {map,tune};
    }
    function goods(k){
        const {box,cylinder,plane,solid,glow}=k;
        let change;
        const tv=television(),cream='#dac89d',green='#4f7675',red='#974334';
        const tags=[
            label('家 用 电 器','COLOUR TV   /   21 INCH',green),
            label('床 上 用 品','COTTON   /   100 %',red),
            label('搪 瓷 暖 壶','HOUSEHOLD',green),
            label('钟 表 专 柜','QUARTZ',green),
            label('收 款 处','CASHIER   /   01',red)
        ];
        function hang(x,z,n,w=2.47){
            box(x,3.165,z,w,.667,.103,S.satin,'#845e35');
            plane(x,3.165,z+.061,w-.06,.607,tags[n]);
            for(const d of [-1,1])box(x+d*w*.38,3.95,z,.026,.95,.026,S.satin);
        }
        function counter(x,z,w,d,h){
            box(x,h/2,z,w,h,d,S.upright,'#bf9577');
            box(x,h*.5,z+d*.5,w-.13,h*.79,.037,S.patina,green);
            box(x,.088,z,w+.02,.176,d+.04,S.steel,'#63493a');
            box(x,h,z,w+.11,.08,d+.11,S.ivory,cream);
            for(let j=-1;j<=1;j++)box(x+w*j/3,h*.5,z+d*.5+.024,.036,h*.84,.032,S.satin,'#c79a67');
            k.surfaceShadow(x,z,w*1.42,d*2.16,.53);
            solid(x,z,w+.1,d+.11,h+.43);
        }
        function set(x,y,z,size,body){
            box(x,y,z,1.42*size,1.04*size,.98*size,S.ivory,body);
            box(x,y+.035*size,z+.491*size,1.32*size,.94*size,.087*size,null,'#252330');
            plane(x-.071*size,y+.034*size,z+.541*size,1.058*size,.814*size,tv.map);
            box(x+.575*size,y+.113*size,z+.543*size,.123*size,.49*size,.024,S.vent);
            for(const dy of [-.15,-.27])cylinder(x+.57*size,y+dy*size,z+.553*size,.046*size,.046*size,.05,'#999895','z',S.satin);
            box(x+.56*size,y-.381*size,z+.547*size,.063,.021,.02,null,'#9dde8b',0,true);
        }
        k.part('tvWall','南方百货 · 彩电展台',-32,-16.13,()=>{
            counter(-32,-16.13,7.94,1.43,.486);
            box(-32,1.937,-16.815,8.1,2.95,.136,S.upright,'#69392b');
            box(-32,1.648,-16.16,7.82,.106,1.304,S.oak);
            for(let i=0;i<10;i++)set(-35.06+i%5*1.53,1.07+Math.floor(i/5)*1.16,-16.09,1,i%3===0?'#564747':'#838080');
            solid(-32,-16.14,7.9,1.31,2.82);
            hang(-32,-15.63,0);
            glow(-32,1.85,-15.39,7,2.57,'#ffc3a3',.21);
        });
        const palette=['#ae4940','#eece89','#80aaaa','#8a9791','#c98574','#d69f4d'];
        const saleCards=['棉布　5.60 / 米','礼盒　12.80','保温瓶　16.50','印花被面　24.00','彩电　1380.00'].map((t,i)=>paint(168,56,(g,w,h)=>{
            R(g,0,0,w,h,'#f4ddb0');R(g,3,3,w-6,h-6,'#a13d29');R(g,5,5,w-10,h-10,'#f6e2b4');
            g.textAlign='center';write(g,'南 方 百 货　·　零 售 价',84,18,10,'#99432c',true,'SimSun');
            write(g,t,84,42,18,'#8f3526',true,'KaiTi');A.grain(g,w,h,320,.24);
        }));
        const sprig=paint(62,86,(g,w,h)=>{
            L(g,[[30,80],[39,54],[27,25]],'#486342',false,3);
            for(const [x,y,d] of [[38,58,-1],[35,49,1],[34,69,1]]){
                L(g,[[x,y],[x+23*d,y-17],[x+16*d,y-3]],'#588553',true);
            }
            for(let i=0;i<6;i++){
                g.fillStyle=i%2?'#ffdad2':'#f68875';g.beginPath();g.arc(26+12*Math.sin(i*P/3),25+12*Math.cos(i*P/3),10,0,2*P);g.fill();
            }
            R(g,20,20,13,11,'#ffce58');
        });
        const floral=paint(64,64,(g,w,h)=>{
            R(g,0,0,w,h,'#e4dbba');
            for(let i=0;i<5;i++)for(let j=0;j<5;j++){
                const x=i*15+3,y=j*14+1;
                R(g,x,y,6,5,'#a44947');R(g,x+2,y-1,2,7,'#c2646c');
                R(g,x+6,y+4,4,2,'#71845a');
            }
        });
        function flask(x,y,z,col){
            cylinder(x,y+.299,z,.115,.134,.51,col,'y',S.ivory,10);
            for(const dy of [.061,.534])cylinder(x,y+dy,z,.133,.134,.045,cream,'y',S.satin,10);
            cylinder(x,y+.592,z,.079,.09,.103,col,'y',S.patina);
            plane(x,y+.318,z+.132,.144,.221,sprig,0,true,true);
            box(x+.152,y+.317,z,.031,.262,.058,S.ivory,cream);
            for(const dy of [.195,.44])box(x+.132,y+dy,z,.072,.031,.058,S.ivory,cream);
        }
        for(let i=0;i<2;i++){
            const x=i?-25:-39,z=-16.234;
            k.part('linens'+i,i?'百货 · 保温瓶货架':'百货 · 花布被面货架',x,z,()=>{
                box(x,1.52,z-.54,4.82,3.04,.12,S.upright,'#814f37');
                for(const dx of [-2.38,0,2.38])box(x+dx,1.46,z,.118,2.92,1,S.planks);
                for(let j=0;j<4;j++){
                    const y=.24+j*.79;
                    box(x,y,z,4.83,.087,1.179,S.oak);
                    for(let l=0;l<(i?10:6);l++){
                        const px=x+(l-(i?4.5:2.5))*(i?.45:.75);
                        if(i)flask(px,y+.032,z+.19,palette[(j+l)%6]);
                        else for(let m=0;m<4;m++)box(px,y+.125+m*.147,z,.655,.144,.888,m===3?floral:S.linen,m===3?'#fff0d8':palette[(m+l+j)%6]);
                    }
                }
                hang(x,z+1,i+1);
                for(const d of [-1,1])plane(x+1.11*d,1.016,z+.617,.673,.223,saleCards[i?2:3]);
                solid(x,z,4.8,1.2,3);
            });
        }
        const dial=clockFace(),price=label('￥ 28.00','','#e5c583','#873930',142);
        k.part('clocks','百货 · 闹钟柜台',-36.59,-7.17,()=>{
            counter(-36.59,-7.17,5.23,1.25,.764);hang(-36.59,-7.17,3);
            for(let j=-4;j<=4;j++){
                const x=-36.59+j*.546;
                cylinder(x,1.106,-7,.24,.24,.218,palette[j+4<6?j+4:j-2],'z',S.ivory,14);
                plane(x,1.106,-6.877,.389,.389,dial,0,false,true);
                for(const d of [-1,1]){
                    cylinder(x+d*.136,1.33,-7,.078,.097,.081,cream,'y',S.satin);
                    box(x+d*.129,.884,-7,.054,.15,.08,S.satin);
                }
            }
            plane(-36.59,.97,-6.517,.529,.218,price);
        });
        k.part('till','百货 · 收银机和购物小票',-27.56,-7.17,()=>{
            counter(-27.56,-7.17,4.93,1.25,.914);hang(-27.56,-7.17,4);
            box(-27.85,1.068,-7.27,1.02,.229,.714,S.ivory,cream);
            box(-27.85,1.36,-7.464,.935,.393,.347,S.ivory);
            box(-27.86,1.423,-7.273,.768,.174,.041,null,'#1a3738');
            plane(-27.85,1.417,-7.244,.682,.141,label('01.00','','#173632','#9ef4ca',164));
            for(let i=0;i<24;i++)box(-28.194+i%8*.098,1.2,-7.21+Math.floor(i/8)*.109,.086,.056,.09,null,i%8===7?red:'#767573');
            box(-27.1,.962,-6.919,.365,.014,.625,S.paper,'#fff6db',.07);
            for(let i=0;i<8;i++)box(-27.1,.972,-6.76-.042*i,.239,.005,.012,null,'#71544b');
            change=new T.Mesh(new T.CylinderGeometry(.073,.073,.022,12),new T.MeshBasicMaterial({color:'#edbf75'}));
            change.position.set(-27.19,.989,-6.76);k.scene.add(change);
            for(let j=0;j<3;j++){
                const x=-26.12+j*.37;
                box(x,1.18,-7.23,.326,.457,.35,S.kraft,'#ffeed4');
                plane(x,1.21,-7.049,.236,.13,label('南方','','#d4ac6b','#8a3927',84));
                k.add(new T.TorusGeometry(.098,.009,4,10,Math.PI),x,1.393,-7.23,0,null,'#523b2b');
            }
        });
        for(const d of [-1,1]){
            // Set the TV plinth in from the left jamb for a full-width turn onto the stairs.
            const x=d<0?-36.23:-26.77;
            k.part('display'+d,d<0?'百货 · 橱窗彩电':'百货 · 橱窗暖壶',x,-3.9,()=>{
                counter(x,-3.9,d<0?4.24:4.77,1.05,.64);
                if(d<0){
                    for(let j=-1;j<=1;j++)set(x+j*1.398,1.173,-3.87,.936,j?'#51403c':'#b6aa96');
                    set(x,2.101,-3.87,.83,'#86756c');
                    solid(x,-3.9,4.35,1.06,1.82);
                    plane(x,.572,-3.282,.982,.334,saleCards[4]);
                }else{
                    for(let j=-2;j<=2;j++){
                        const y=1.74-Math.abs(j)*.389;
                        box(x+j*.721,(y+.64)/2,-3.96,.71,y-.64,.82,S.linen,'#b06052');
                        flask(x+j*.721,y,-3.86,palette[j+2]);
                    }
                }
            });
            const a=-32+5.12*d;
            k.part('island'+d,d<0?'百货 · 布匹展台':'百货 · 礼盒展台',a,-11.16,()=>{
                counter(a,-11.16,5.61,1.36,.73);
                for(const offset of [-1.81,0,1.81]){
                    box(a+offset,.723,-10.378,.785,.302,.046,S.satin,'#a96943');
                    plane(a+offset,.723,-10.349,.752,.25,saleCards[d<0?0:1]);
                }
                for(let j=0;j<11;j++){
                    const x=a-2.38+j*.478;
                    for(let i=0;i<2+(j%3);i++)
                        if(d<0)box(x,.86+i*.2,-11.11,.435,.189,.811,i%2?floral:S.linen,palette[(i+j)%6]);
                        else {
                            box(x,.86+i*.2,-11.11,.435,.189,.811,S.kraft,palette[(i+j)%6]);
                            box(x,.931+i*.2,-11.11,.451,.062,.832,S.paper,palette[(i+j+1)%6]);
                            box(x,.86+i*.2,-11.11,.065,.211,.839,S.satin,'#ffe5ab');
                        }
                }
            });
        }
        return (time,state)=>{
            change.visible=!state.wish;
            tv.tune(time,state.channel||0);
        };
    }

    function fountain(k){
        const {cylinder,solid,glow}=k,x=32,z=-9.65;
        let water,jets,ripple,drop,lamp;
        const count=12,r=2.48;
        k.part('wishingPool','街心花园 · 许愿喷泉',x,z,()=>{
            const pool=paint(96,96,(g,w,h)=>{
                R(g,0,0,w,h,'#326776');
                for(let j=0;j<w;j+=6)for(let i=0;i<w;i+=6)R(g,i,j,5,5,'#3b7784');
                for(let i=0;i<141;i++)R(g,rand()*w,rand()*h,1+rand()*4,1,i%4?'#c1efe999':'#285463');
            },true);
            water=pool;
            k.surfaceShadow(x,z,7.03,7.12,.65);
            cylinder(x,.233,z,r,r+.039,.47,'#77918c','y',S.slip,24);
            cylinder(x,.087,z,r+.054,r+.06,.171,'#979e8a','y',S.plaster,24);
            cylinder(x,.436,z,r+.04,r+.04,.157,'#d1bd99','y',S.plaster,24);
            const disk=new T.CircleGeometry(r-.223,48);disk.rotateX(-P/2);
            k.add(disk,x,.523,z,0,pool,'#b7e0e0',true);
            for(let i=0;i<24;i++){
                const a=i*P/12;
                k.box(x+Math.sin(a)*(r-.09),.527,z+Math.cos(a)*(r-.09),.618,.143,.264,S.plaster,'#daced3',a);
            }
            for(const [y,top,base,h,col] of [[.684,.57,.82,.317,'#8f9d91'],[1.03,.234,.364,.564,'#a7aca0'],
                [1.386,1.04,.312,.374,'#7c948c'],[1.594,1.07,1.07,.104,'#c6bb9c'],[1.961,.136,.241,.646,'#a7a790'],
                [2.36,.659,.187,.216,'#9e9e7e'],[2.511,.683,.69,.09,'#d8be91'],[2.62,.083,.175,.211,'#947443']])
                cylinder(x,y,z,top,base,h,col,'y',S.plaster,16);
            for(let i=0;i<count;i++){
                const a=i*2*P/count;
                const arc=new T.QuadraticBezierCurve3(new V(.16,2.68,0),new V(1.01,3.6,0),new V(1.69,.54,0));
                k.add(new T.TubeGeometry(arc,15,.013,4,false),x,0,z,a,null,'#80bac2',true);
            }
            for(let j=-3;j<=3;j++){
                const w=2*Math.sqrt(r*r-Math.pow(Math.max(Math.abs(j)-.35,0)*.69,2));
                solid(x,z+j*.69,w,.706,.61);
            }
            solid(x,z,.86,.86,2.73);
            lamp=glow(x,1.51,z+.26,4.61,3.44,'#81eeed',.28);
            const g=new T.BufferGeometry();
            g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*18*3),3));
            jets=new T.Points(g,new T.PointsMaterial({color:'#cbffff',size:.042,transparent:true,opacity:.85}));
            jets.position.set(x,0,z);jets.frustumCulled=false;k.scene.add(jets);
            ripple=new T.Mesh(new T.RingGeometry(.964,1,40),new T.MeshBasicMaterial({color:'#ffebb0',transparent:true,depthWrite:false}));
            ripple.rotation.x=-P/2;ripple.position.set(x,.538,z);ripple.visible=false;k.scene.add(ripple);
            drop=new T.Mesh(new T.CylinderGeometry(.068,.068,.019,12),new T.MeshBasicMaterial({color:'#ffe3a2'}));
            drop.position.set(x,.578,z);drop.visible=false;k.scene.add(drop);
        });
        let last,when=-100,angle=0,range=0;
        return (time,state)=>{
            if(last===1&&state.wish===2){
                when=time;
                const pos=Layout.config.levels.street?.wishingPool;
                const dx=state.x-(pos?.x??x),dz=state.z-(pos?.z??z);
                angle=Math.atan2(dx,dz)-(pos?.angle||0)*P/180;range=Math.hypot(dx,dz)-.39;
            }
            last=state.wish;
            const t=time-when,bang=t>.67&&t<6;
            const u=t/.67,d=range+(1.33-range)*u;
            drop.visible=u<1;
            if(drop.visible){
                drop.position.set(x+d*Math.sin(angle),1.12-.58*u+3.91*u*(1-u),z+d*Math.cos(angle));
                drop.rotation.x=u*19;
            }
            ripple.visible=t>.67&&t<2.62;
            if(ripple.visible){
                ripple.position.set(x+1.33*Math.sin(angle),.538,z+1.33*Math.cos(angle));
                const p=((t-.67)*1.54)%1;
                ripple.scale.setScalar(.12+.73*p);
                ripple.material.opacity=.81*(1-p);
            }
            water.offset.set(Math.cos(time)*.016,Math.sin(time*1.63)*.019);
            lamp.material.color.set(bang?'#ffca72':'#96edee');
            lamp.material.opacity=bang?.75:.28;
            jets.material.color.set(bang?'#ffe990':'#c9f4ff');
            const pos=jets.geometry.attributes.position;
            for(let i=0;i<pos.count;i++){
                const f=(time*1.12+i*.61803)%1,a=(i%count)*2*P/count;
                const d=.16+1.7*f-.17*f*f+.036*Math.sin(i);
                const h=2.68+1.84*f-3.98*f*f+(bang?5.2*f*(1-f)*Math.sin((t-.67)*P/5.33):0);
                pos.setXYZ(i,d*Math.cos(a),h,d*Math.sin(a));
            }
            pos.needsUpdate=true;
        };
    }
    function park(k){
        const {box,plane,solid,cylinder,glow}=k;
        box(32,-.117,-10,22,.234,14,S.paving,'#b6ab94');
        const mosaic=new T.RingGeometry(3.81,4.048,40);mosaic.rotateX(-P/2);
        k.add(mosaic,32,.01,-9.65,0,S.slip,'#e0c398');
        // A low brick perimeter, open on the street side.
        for(const [x,z,w,d] of [[32,-17,22,.32],[21,-10,.31,14],[43,-10,.31,14]]){
            box(x,.51,z,w,1.031,d,S.brick,'#d0a091');
            box(x,1.02,z,w+.11,.17,d+.11,A.concrete);
            for(const y of [1.24,1.855])box(x,y,z,w>1?w:.039,.05,d>1?d:.039,S.patina);
            const n=w>1?w:d;
            for(let i=0;i<n;i++){
                const px=x+(w>1?i-w*.5:0),pz=z+(d>1?i-d*.5:0);
                if(i%4===0){
                    box(px,.98,pz,.392,2,.39,S.brick);
                    box(px,2.017,pz,.53,.12,.53,S.plaster);
                }else box(px,1.438,pz,.055,.859,.055,S.patina);
            }
        }
        for(const [x,z] of [[23,-4],[41,-4],[23,-14],[41,-14]]){
            k.part('gardenLamp'+x+'-'+z,'花园 · 乳白球灯',x,z,()=>{
                cylinder(x,1.236,z,.055,.115,2.477,'#447169','y',S.patina);
                cylinder(x,.26,z,.158,.19,.542,'#4b625b','y',S.patina);
                cylinder(x,2.464,z,.223,.081,.19,'#7b8172','y',S.patina);
                k.add(new T.SphereGeometry(.331,10,7),x,2.781,z,0,null,'#ffe2a7',true);
                glow(x,2.781,z,3.86,3.86,'#ffd197',.49);
                solid(x,z,.26,.26,2.92);
            });
        }
        for(const [x,z] of [[25,-4.9],[25,-10.1],[26,-15.1],[30,-15],[36,-15.4],[39.3,-11.22],[39.84,-5.62]])
            tree(k,x,z,4.36+rand()*.79);
        for(const x of [27.56,36.44]){
            k.bench(x,-9.66,x<32?P/2:-P/2);
            const a=x+(x<32?-1.52:1.52);
            k.part('flowerBox'+a,'花园 · 砖砌花坛',a,-3.64,()=>{
                box(a,.27,-3.64,5.23,.543,1.12,S.brick,'#d8ab88');
                box(a,.567,-3.64,5.36,.1,1.27,S.plaster);
                box(a,.624,-3.64,5.07,.031,1.016,S.kraft,'#584c2c');
                if(a>32)plane(a,.311,-3.063,2.58,.395,label('街 心 花 园','','#385751','#f7dcad',306));
                solid(a,-3.64,5.37,1.24,.81);
                for(let i=0;i<35;i++){
                    const p=a-2.32+rand()*4.64,z=-3.98+rand()*.65;
                    const bud=new T.IcosahedronGeometry(.18+.19*rand());
                    bud.scale(1.37,.81,.84);
                    k.add(bud,p,.774,z,rand(),null,i%2?'#5f7d50':'#4c6d45');
                    k.add(new T.IcosahedronGeometry(.086),p,.98,z,rand(),null,i%2?'#f6bd67':'#e79d89');
                }
            });
        }
        return fountain(k);
    }
    function build(k){
        lights(k);
        paving(k);Ocean.entrance(k);tenements(k);emporium(k);
        const tune=goods(k),spray=park(k),toys=Department.counters(k,label),booth=PhotoSticker.build(k);
        return (time,state)=>{
            tune(time,state);
            spray(time,state);
            toys(time,state);
            booth(time);
        };
    }
    return {road,store,garden,build,outside,backdrop};
})();
