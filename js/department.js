// Nan Fang's two sales floors share the street level and the same collision space.
const Department=(()=>{
    const T=THREE, A=Art, P=Math.PI, {rect:r,path:line,text:write,textured:paint}=A;
    const floorY=4.65, stairX=-40.7, stairWidth=2.4, run=3.52, entry=-5.77, turn=-10.27;
    const end=turn-run, edge=stairX+stairWidth/2, lip=-8.46;
    const dark='#385854',brass='#bd915d',wine='#913e35',cream='#fff0cc';
    function lighting(k){
        for(const x of [-38.4,-32,-25.6])for(const z of [-5.78,-10.33,-14.88])
            k.light(x,7.41,z,4.7,z<-13?'#ffdfae':z>-7?'#c9ebfc':'#ffedcb',1.64);
        k.light(stairX,4.12,-8.82,3,'#ffe4ab',1.32);
        k.light(-32,6.1,-10,2.94,'#ffc96d',1.14);
        k.light(-24.66,6.65,-11.01,2.46,'#ffd4b9',1.28);
    }
    function structure(k,floor,label){
        const S=Surfaces,{box,add,flight,solid,plane}=k;
        const deck=(x0,x1,z0,z1)=>{
            const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0;
            box(x,4.487,z,w,.204,d,A.ceiling,'#c9bc98');
            box(x,4.619,z,w,.062,d,floor,'#dfede2');
            flight(x,w,z0,z1,floorY,floorY,.265);
        };
        deck(edge,-22,-17,-3);
        deck(-42,edge,-17,end);deck(-42,edge,lip,-3);
        box(-32,8.804,-10,20,.22,14,A.ceiling,'#ccc1a9');
        solid(-32,-10,20,14,9,8.694);
        box(-32,6.685,-17,20,4.17,.2,S.plaster,'#e8dcb9');
        box(-32,5.33,-3.42,20,1.42,.15,S.plaster,'#c3b99e');
        box(-32,8.58,-3.42,20,.23,.15,S.plaster,'#c3b99e');
        for(const x of [-41,-23])box(x,7.25,-3.43,2.27,2.58,.22,S.plaster,'#e4dcb8');
        // The street side of the upper shop is open above the old fascia.
        for(const d of [-1,1]){
            const x=-32+d*9.96;
            box(x,6.67,-10,.17,4.17,14,S.plaster,'#e4dcb8');
            box(x-d*.1,5.23,-10,.09,1.16,14,S.patina,'#649088');
            box(x-d*.145,5.85,-10,.067,.07,14,S.satin,brass);
        }
        solid(-32,-3.43,20,.2,8.81,floorY);
        const pane=paint(96,128,(g,w,h)=>{
            r(g,0,0,w,h,'#608aaf24');
            for(const x of [53,65,114])line(g,[[x,0],[x+8,0],[x-48,h],[x-56,h]],'#ccf1ff1d',true);
        });
        for(let j=-5;j<=5;j++){
            const x=-32+j*1.39;
            for(const d of [-1,1])plane(x,7.28,-3.415,1.38,2.45,pane,d<0?P:0,false,true);
            box(x+.695,7.3,-3.42,.108,2.54,.27,S.satin,brass);
            box(x,7.3,-3.42,.055,2.54,.14,S.satin,dark);
        }
        for(const y of [6.05,7.89,8.48])box(-32,y,-3.41,15.76,.092,.25,S.satin,brass);
        box(-32,6.02,-3.59,16,.11,.34,S.oak);
        for(const z of [-16.837,-3.56]){
            box(-32,5.23,z,19.8,1.16,.1,S.patina,'#517970');
            box(-32,5.84,z,19.8,.075,.16,S.satin,brass);
            box(-32,4.76,z,19.8,.22,.19,S.upright,dark);
        }
        for(const x of [-38.4,-32,-25.6])for(const z of [-5.78,-10.33,-14.88]){
            box(x,8.61,z,3.06,.19,.59,S.ivory);
            for(const d of [-1,1])box(x,8.5,z+d*.155,2.86,.044,.085,null,z>-7?'#edfff9':'#fff6d1',0,true);
        }
        // Two straight runs with a rest landing, terrazzo nosing and a continuous oak rail.
        const steps=13,depth=run/steps,rise=floorY/(2*steps),rail=edge-.077;
        flight(stairX,stairWidth,entry,-3.13,0,0);
        function slant(x,z,y,len,dy,w,h,mat,col){
            const geo=new T.BoxGeometry(w,h,Math.hypot(len,dy),1,1,7);
            geo.rotateX(Math.atan2(dy,len));add(geo,x,y,z,0,mat,col);
        }
        const terrazzo=paint(96,96,(g,w,h)=>{
            r(g,0,0,w,h,'#baad95');
            for(let i=0;i<1500;i++)r(g,A.rand()*w,A.rand()*h,1+A.rand(),1,['#44483d90','#eee5c699','#84765f9e'][i%3]);
        },true);terrazzo.userData.scale=1.35;
        const flat=(x,z,y,len,dy)=>{
            for(const d of [-1,1]){
                const xx=d>0?rail:stairX-1.034;
                slant(xx,z,y+.993,len+.04,dy,.107,.095,S.oak,'#9b5f38');
                slant(xx,z,y+.925,len,dy,.076,.042,S.satin,brass);
                if(d>0)slant(xx,z,y+.151,len,dy,.126,.118,S.patina,dark);
            }
        };
        for(const [z0,y0] of [[entry,0],[turn,floorY/2]]){
            // The boxed-in timber skirt leaves no usable space below the stairs.
            flight(stairX,stairWidth,z0,z0-run,y0,y0+floorY/2,y0+floorY/2+.05);
            slant(stairX,z0-run/2,y0+floorY/4-.14,run,floorY/2,stairWidth,.226,S.plaster,'#c0bc9f');
            flat(stairX,z0-run/2,y0+floorY/4,run,floorY/2);
            for(let i=0;i<steps;i++){
                const z=z0-(i+.5)*depth,y=y0+(i+.5)*rise;
                box(stairX,y-.115,z,stairWidth,.224,depth+.01,terrazzo);
                box(stairX,y,z+.019,stairWidth,.033,depth+.038,terrazzo,'#efe2c3');
                box(stairX,y+.019,z+.105,stairWidth,.011,.032,S.steel,dark);
                box(rail,y+.535,z,.043,.89,.043,S.satin,brass);
            }
        }
        const mid=(entry-run+turn)/2;
        flight(stairX,stairWidth,entry-run,turn,floorY/2,floorY/2,floorY/2+.05);
        box(stairX,floorY/2-.12,mid,stairWidth,.24,entry-run-turn,terrazzo);
        flat(stairX,mid,floorY/2,entry-run-turn,0);
        for(const [z,y] of [[entry,0],[entry-run,floorY/2],[turn,floorY/2],[end,floorY]]){
            box(rail,y+.498,z,.128,1.042,.128,S.upright,'#894630');
            box(rail,y+1.035,z,.164,.054,.164,S.satin,brass);
        }
        const railing=(x,z,len,angle)=>{
            k.local(x,z,angle,()=>{
                box(0,5.64,0,len,.109,.127,S.oak,'#935136');
                box(0,4.75,0,len,.116,.145,S.patina,dark);
                for(let j=0;j<=Math.round(len/.23);j++)box(j/Math.round(len/.23)*len-len*.5,5.19,0,.041,.87,.041,S.satin,brass);
            });
        };
        railing(stairX,lip+.055,stairWidth,0);
        railing(edge+.085,(lip+end)/2,lip-end,P/2);
        solid(stairX,lip+.055,stairWidth,.132,5.73,floorY);
        solid(edge+.085,(lip+end)/2,.17,lip-end,5.73,floorY);
        // Keep the side of the stair out of the downstairs aisle and the two floors independent.
        solid(rail,(entry+end)/2,.12,entry-end,4.53);
        solid(stairX,end,stairWidth,.083,floorY-.48);
        box(stairX,2.178,end,stairWidth,4.37,.1,S.plaster,'#b8ae96');
        for(let i=0;i<steps*2;i++){
            const z=entry-(i+.5)*depth-(i>=steps?entry-run-turn:0),h=(i+.5)*rise;
            box(rail,h*.5,z,.103,h,depth+.004,S.upright,'#80563f');
        }
        box(rail,floorY/4,mid,.103,floorY/2,entry-run-turn,S.upright,'#80563f');
        for(const [z,y] of [[-4.4,3.91],[-14.67,7.63]]){
            box(stairX,y,z,2.22,.71,.115,S.satin,brass);
            plane(stairX,y,z+.065,2.15,.64,label(y<4?'二楼　文体玩具':'玩具　文具　运动 →',y<4?'2F     ↑     儿 童 世 界':'2F    /    南 方 百 货',wine,cream));
            const cap=y<4?4.38:8.69;
            for(const d of [-1,1])box(stairX+d*.82,(y+.31+cap)*.5,z,.023,cap-y-.31,.023,S.satin);
        }
        // Red silk lamps hang from the central aisle in pairs, below the fluorescent tubes.
        const paper=paint(128,118,(g,w,h)=>{
            r(g,0,0,w,h,'#a52e1c');
            for(let i=0;i<w;i+=8)r(g,i,0,2,h,'#fca75148');
            for(const yy of [8,13,102,107])r(g,0,yy,128,2,'#f5c559');
            for(const u of [32,96]){
                line(g,[[u,23],[u+30,59],[u,95],[u-30,59]],'#edc263',true);
                line(g,[[u,25],[u+28,59],[u,92],[u-28,59]],'#c73a1c',true);
                g.textAlign='center';write(g,'福',u,71,33,'#ffe3a3',true,'KaiTi, serif');
            }
            A.grain(g,w,h,990,.16);
        });
        for(const x of [-34.46,-29.54])for(const z of [-5.28,-12.88]){
            const y=3.278;
            box(x,3.974,z,.029,.829,.029,null,'#643229');
            const globe=new T.SphereGeometry(.434,20,10).scale(1,.846,1).rotateY(P*.5);
            add(globe,x,y,z,0,paper,'#ffe8c8',true,false,true);
            for(const d of [-1,1])k.cylinder(x,y+d*.346,z,.146,.151,.083,brass,'y',S.satin,12);
            k.cylinder(x,2.77,z,.031,.051,.261,wine,'y',null,7);
            k.cylinder(x,2.843,z,.057,.057,.056,brass,'y',null,7);
            k.glow(x,y+.012,z,1.79,1.48,'#f47e32',.143);
        }
        // Walnut dado, direction boards on the two entrance piers.
        for(const d of [-1,1]){
            const x=-32+d*5.99;
            box(x,2.16,-8.66,.47,1.56,.084,S.satin,brass);
            plane(x,2.16,-8.614,.423,1.506,paint(66,230,g=>{
                r(g,0,0,66,230,wine);g.textAlign='center';
                write(g,'2F',33,33,22,cream);
                for(let i=0;i<4;i++)write(g,'文体玩具'[i],33,72+i*36,29,cream,true,'SimSun');
                write(g,'↖',33,216,28,cream);
            }));
        }
    }
    // Tinplate locomotives move as one wheel around the model village.
    function railway(k,label){
        const S=Surfaces,{box,plane,solid,cylinder,add,local}=k,x=-32,z=-10.32,y=floorY;
        const island=2.16,rail=1.724;
        const pivot=new T.Group(),colors=new Map();
        function piece(geo,x,y,z,color,angle=0){
            if(!colors.has(color))colors.set(color,new T.MeshBasicMaterial({color}));
            const m=new T.Mesh(geo,colors.get(color));m.position.set(x,y,z);m.rotation.y=angle;pivot.add(m);
        }
        k.part('tinTrain','二楼 · 铁皮小火车沙盘',x,z,()=>{
            pivot.position.set(x,y+.86,z);k.scene.add(pivot);
            const ring=(rad,h,tint,dy,taper=rad)=>add(new T.CylinderGeometry(rad,taper,h,44),x,y+dy,z,0,null,tint);
            ring(1.83,.74,'#337570',.4,1.95);
            ring(1.97,.12,'#583732',.072);
            ring(island,.13,'#a0653c',.771);
            ring(island+.02,.048,brass,.822);
            ring(island-.025,.02,'#81aa68',.855);
            k.surfaceShadow(x,z,6.22,6.22,.57).position.y=y+.02;
            // Approximate the round table rim without blocking the diagonal aisles.
            for(let j=-4;j<=4;j++){
                const half=Math.sqrt(island*island-(j*.474)**2);
                solid(x,z+j*.474,half*2,.474,y+1.46,y);
            }
            solid(x,z,1.58,1.95,y+1.99,y);
            const plate=label('发 条 火 车','样 品　／　欢 迎 试 玩',wine);
            for(let j=0;j<4;j++)local(x,z,j*P/2,()=>{
                box(0,y+.44,1.876,1.31,.406,.132,S.satin,brass);
                plane(0,y+.44,1.951,1.25,.359,plate);
            });
            for(let j=0;j<54;j++)local(x,z,j*P/27,()=>box(0,y+.872,rail,.056,.027,.308,null,'#745641'));
            for(const d of [-1,1])add(new T.TorusGeometry(rail+d*.091,.019,4,56).rotateX(P/2),x,y+.899,z,0,S.satin,'#c6bb9e');
            // Pond, hills, conifers, clock hut and a striped crossing arm.
            add(new T.CylinderGeometry(.569,.58,.02,16).scale(1,.8,.67),x-.427,y+.878,z+.62,0,null,'#63b8b3');
            for(let j=0;j<3;j++){
                const px=x-.5+j*.43,pz=z-.675-(j%2)*.19,h=[.677,1.064,.83][j];
                cylinder(px,y+.866+h/2,pz,.045,.65,h,'#519578','y',null,8);
                cylinder(px,y+.86+h*.902,pz,.02,.177,h*.212,'#fff4df','y',null,8);
            }
            for(const [xx,zz] of [[-1,.23],[-.79,-.45],[.66,-.43],[1,-.13],[.47,1.08],[-.92,.68]]){
                cylinder(x+xx,y+1.04,z+zz,.04,.04,.31,'#845431','y',null,6);
                for(const i of [0,1])cylinder(x+xx,y+1.23+i*.19,z+zz,.005,.231-i*.06,.43,i?'#549569':'#357254','y',null,7);
            }
            box(x+.337,y+1.14,z+.336,.947,.55,.514,S.plaster,cream);
            for(const d of [-1,1]){
                add(new T.BoxGeometry(1.089,.064,.402).rotateX(d*.549),x+.337,y+1.494,z+.336+d*.163,0,null,'#be4c35');
                box(x+.337+.315*d,y+1.184,z+.6,.178,.181,.025,null,'#ffdc87',0,true);
            }
            box(x+.337,y+1.076,z+.604,.184,.392,.032,S.oak);
            plane(x+.337,y+1.343,z+.624,.342,.106,label('南 塘 站','',dark,cream,132));
            for(let i=0;i<4;i++){
                const a=-i*.369,col=['#b53129','#e9ac4b','#357781','#b84533'][i];
                function unit(g,u,v,w,c){piece(g,Math.sin(a)*w+Math.cos(a)*u,v,Math.cos(a)*w-Math.sin(a)*u,c,a)}
                unit(new T.BoxGeometry(.585,.07,.258),0,.136,rail,'#292935');
                for(const side of [-1,1]){
                    unit(new T.CylinderGeometry(.089,.089,.292,10).rotateX(P/2),side*.164,.106,rail,'#442e31');
                    unit(new T.CylinderGeometry(.049,.049,.301,10).rotateX(P/2),side*.164,.106,rail,'#c89658');
                }
                unit(new T.BoxGeometry(.557,.032,.274),0,.19,rail,'#c79e56');
                unit(new T.BoxGeometry(.524,.024,.265),0,.355,rail,i?'#75403a':'#f39e35');
                if(!i){
                    unit(new T.CylinderGeometry(.124,.124,.36,10).rotateZ(P/2),.096,.28,rail,col);
                    unit(new T.CylinderGeometry(.082,.045,.213,9),.16,.474,rail,'#2f363b');
                    unit(new T.BoxGeometry(.206,.274,.28),-.17,.305,rail,col);
                    unit(new T.BoxGeometry(.27,.043,.33),-.17,.462,rail,'#264249');
                    unit(new T.SphereGeometry(.045,8,5),.284,.29,rail,'#fff69e');
                }else{
                    unit(new T.BoxGeometry(.534,.268,.241),0,.298,rail,col);
                    unit(new T.BoxGeometry(.569,.053,.302),0,.445,rail,'#fbe3bc');
                }
                for(let j=-1;j<=(i?1:-1);j++)unit(new T.BoxGeometry(.111,.107,.289),j*.169,.34,rail,'#ffe699');
            }
        });
        let last=0,speed=0;
        return (time,state)=>{
            const dt=Math.min(.082,time-last);last=time;
            speed=T.MathUtils.damp(speed,state.trainRunning ? .82 : 0,2.4,dt);
            if(speed>.001)pivot.rotation.y+=speed*dt;
        };
    }
    function counters(k,label){
        const S=Surfaces,{box,plane,cylinder,solid,add}=k,y=floorY;
        const runTrain=railway(k,label),inks=['#a23c2c','#367e7c','#e7ac43','#3b557d','#d98979','#78834c'];
        const prices=['1.50','9.80','36.00','12.50','28.80','6.50'].map(n=>label('￥'+n,'','#f6e6bb','#ac3a2b',143));
        const cloth=paint(120,160,(g,w,h)=>{
            r(g,0,0,w,h,'#925849');
            for(let j=0;j<h;j+=4)r(g,0,j,w,1,'#e1ca9533');
            for(let j=0;j<w;j+=7)r(g,j,0,1,h,'#150e261d');
        },true);cloth.userData.scale=1.18;
        // Illustrated advertising card for the school-supplies counter.
        const mural=paint(448,144,(g,w,h)=>{
            r(g,0,0,w,h,'#ede0b2');
            for(let i=0;i<11;i++)line(g,[[170+i*28,0],[182+i*28,0],[367,134]],'#f6cf77',true);
            line(g,[[0,127],[276,117],[367,88],[448,123],[448,144],[0,144]],'#97ad73',true);
            line(g,[[0,144],[0,131],[224,119],[355,133],[448,106],[448,144]],'#517977',true);
            const ellipse=(x,y,a,b,c,t=0)=>{g.beginPath();g.ellipse(x,y,a,b,t,0,2*P);g.fillStyle=c;g.fill()};
            for(const d of [-1,1]){
                ellipse(362+d*24,38,15,34,'#9c5938',d*.41);ellipse(362+d*24,38,13,32,cream,d*.41);
                ellipse(362+d*24,38,6,23,'#efa38d',d*.41);
            }
            ellipse(362,81,49,41,'#a15f3f');ellipse(362,81,47,39,cream);
            for(const d of [-1,1]){
                ellipse(362+18*d,78,4,7,'#47322b');ellipse(362+18*d,75,1.6,2,'#fff');
                ellipse(362+31*d,90,7,4,'#f2aa8b');
            }
            ellipse(362,86,4,3,'#b54d39');line(g,[[354,92],[362,96],[370,92]],'#853827',false,2);
            line(g,[[302,112],[350,119],[363,134],[379,119],[420,112],[408,144],[313,144]],'#ac3935',true);
            line(g,[[209,20],[290,11],[252,38],[229,28]],'#fffbee',true);
            line(g,[[229,28],[290,11],[236,40]],'#639393',true);
            write(g,'小 白 兔　文 具',19,30,19,dark,true,'SimSun');
            write(g,'开 学 啦',23,94,59,'#c14829',true,'KaiTi');
            write(g,'新 书 包  ·  新 学 期',35,114,14,dark,true,'SimSun');A.grain(g,w,h,6000,.22);
        });
        const stand=(x,z,w,d,h)=>{
            box(x,y+h/2,z,w,h,d,S.upright,'#ab7b4f');
            box(x,y+.095,z,w+.035,.19,d+.04,S.oak,'#594130');
            box(x,y+h-.042,z,w+.06,.095,d+.057,S.satin,brass);
            box(x,y+h+.02,z,w+.1,.065,d+.092,S.ivory,cream);
            for(let j=0;j<3;j++){
                const u=x+(j-1)*w/3;
                box(u,y+h*.57,z+d/2,w/3-.08,h-.351,.045,S.patina,dark);
                box(u,y+h-.236,z+d/2+.043,.246,.033,.038,S.satin,brass);
            }
            solid(x,z,w+.05,d+.06,y+h+.82,y);
            k.surfaceShadow(x,z,w*1.43,d*2.28,.53).position.y=y+.021;
        };
        // School bags, enamel pencil boxes and coloured pencils in cups.
        const satchel=(x,v,z,i)=>{
            const col=inks[i%inks.length];
            box(x,v+.278,z,.54,.55,.22,S.linen,col);
            box(x,v+.195,z+.144,.44,.259,.118,S.linen,col);
            box(x,v+.321,z+.204,.45,.042,.032,S.satin,'#dabe82');
            box(x,v+.465,z+.117,.213,.091,.038,S.paper,'#fff0ce');
            add(new T.TorusGeometry(.082,.02,4,10,P),x,v+.551,z,0,null,'#543839');
        };
        k.part('stationery','二楼 · 开学文具柜',-32,-15.06,()=>{
            box(-32,y+2.49,-16.77,6.28,2.07,.127,S.oak,'#8f5331');
            plane(-32,y+2.49,-16.695,6.128,1.924,mural);
            box(-32,y+.36,-16.2,7.36,.72,.952,S.oak);
            for(let j=-5;j<=5;j++)satchel(-32+j*.627,y+.726,-15.98,j+6);
            solid(-32,-16.19,7.36,.97,y+1.32,y);
            stand(-32,-14.17,6.06,1.16,.872);
            for(let i=0;i<7;i++){
                const x=-33.69+i*.552,col=inks[i%6];
                for(let j=0;j<3;j++){
                    box(x,y+.956+j*.069,-14.2,.491,.066,.672,S.paper,cream);
                    box(x,y+.981+j*.069,-14.2,.505,.022,.688,S.linen,col);
                }
                box(x,y+1.129,-14.28,.32,.006,.123,S.paper,cream);
                for(let j=0;j<3;j++)box(x-.112,y+1.137,-14.313+j*.032,.018,.007,.021,null,dark);
            }
            for(const x of [-34.44,-29.63]){
                cylinder(x,y+1.125,-14.14,.167,.146,.382,'#8e4332','y',S.patina,12);
                for(let j=0;j<9;j++){
                    const u=x+Math.cos(j*2.4)*.113,v=y+1.371+Math.sin(j*8)*.066,w=-14.14+Math.sin(j*2.4)*.118;
                    cylinder(u,v,w,.02,.024,.4,inks[j%6],'y',null,6);
                    cylinder(u,v+.245,w,.002,.02,.095,cream,'y',null,6);
                }
            }
            for(const d of [-1,1])plane(-32+1.21*d,y+.783,-13.549,.443,.189,prices[d+1]);
        });
        function plush(x,v,z,kind){
            const bunny=kind===0,base=bunny?'#ffe5cb':kind===1?'#da9464':'#f8edd5',ear=kind===2?'#3f3937':base;
            const puff=(u,b,w,s,t,d,col)=>add(new T.SphereGeometry(1,8,6).scale(s,t,d),x+u,v+b,z+w,0,S.linen,col);
            for(const side of [-1,1]){
                puff(side*.124,.559,0,.081,bunny?.212:.088,.079,ear);
                puff(side*.124,.579,.042,.044,bunny?.152:.052,.049,'#dd8876');
                puff(side*.159,.178,.05,.071,.083,.102,ear);
            }
            puff(0,.196,0,.168,.184,.138,base);
            puff(0,.298,0,.166,.049,.163,kind?'#b3372a':'#4d97a3');
            puff(0,.452,0,.221,.182,.177,base);
            for(const d of [-1,1]){
                puff(.096*d,.084,.106,.084,.084,.091,ear);
                puff(.088*d,.473,.166,kind===2?.051:.02,kind===2?.058:.026,.019,'#342c27');
            }
            puff(0,.414,.178,.027,.019,.019,bunny?'#c76563':'#563633');
        }
        const jersey=n=>paint(123,145,(g,w,h)=>{
            r(g,0,0,w,h,n===10?'#9e3c2c':'#31546e');
            for(let i=0;i<w;i+=8)r(g,i,0,4,h,'#ffe68315');
            for(const d of [0,1]){
                const u=d?w-5:0;r(g,u,0,5,h,cream);
                line(g,[[d*w,0],[w/2,26],[w-d*w,0]],cream,false,4);
            }
            g.textAlign='center';write(g,'南 方 队',61,58,17,cream,true,'SimSun');
            write(g,n,61,119,59,'#ffe2a0',true,'Arial');
        });
        const racket=paint(80,98,(g,w,h)=>{
            g.beginPath();g.ellipse(40,49,39,47,0,0,2*P);g.clip();
            for(let i=0;i<h;i+=5){r(g,i,0,1,h,'#fce8c2aa');r(g,0,i,w,1,'#fce8c2aa')}
        });
        for(const d of [-1,1]){
            const toys=d<0,x=-32+6*d,z=toys?-3.93:-16.56;
            const poster=label(toys?'益 智 玩 具':'体 育 用 品',toys?'铁皮玩具  ·  毛绒动物':'球类  ·  运动服装',toys?wine:dark,cream);
            k.part(toys?'bunnies':'jerseys',toys?'二楼 · 毛绒玩具':'二楼 · 体育用品',x,z,()=>{
                solid(x,z+(toys?-.31:.31),6.19,1,y+3.13,y);
                k.local(x,z,toys?P:0,()=>k.local(-x,-z,0,()=>{
                box(x,y+1.56,z,6.09,3.12,.136,cloth,toys?'#dcbe89':'#679e99');
                box(x,y+2.935,z+.31,6.21,.367,.841,S.oak);
                box(x,y+2.732,z+.48,5.91,.042,.136,null,'#fff2b8',0,true);
                plane(x,y+2.973,z+.738,1.98,.374,poster);
                for(const j of [-1,0,1])box(x+3*j,y+1.405,z+.29,.083,2.809,.854,S.upright,'#874b38');
                for(let l=0;l<(toys?3:2);l++){
                    const v=y+.223+l*.858;
                    box(x,v,z+.328,6.061,.081,.878,S.planks,'#a86842');
                    for(let n=-4;n<=4;n++){
                        const u=x+.638*n;
                        if(toys)plush(u,v+.047,z+.447+.051*Math.sin(n*21+l),(n+5+l)%3);
                        else if(l===0){
                            const ball=inks[(n+6)%3];
                            add(new T.SphereGeometry(.258,12,8),u,v+.307,z+.439,0,null,ball);
                            for(let j=0;j<3;j++)add(new T.TorusGeometry(.26,.009,4,16).rotateX(j===2?P/2:0),u,v+.307,z+.439,j===2?0:j*P/2+.37,null,'#533b34');
                        }
                    }
                    for(const side of [-1,1])plane(x+side*1.48,v-.018,z+.782,.402,.159,prices[l+2]);
                }
                if(!toys)for(const side of [-1,1]){
                    const xx=x+side*1.94;
                    box(xx,y+1.968,z+.18,.908,1.052,.08,S.linen);
                    plane(xx,y+1.968,z+.224,.915,1.056,jersey(side<0?10:7));
                    for(const e of [-1,1]){
                        add(new T.BoxGeometry(.331,.472,.124).rotateZ(.38*e),xx+.507*e,y+2.2,z+.147,0,S.linen,side<0?'#9e3c2c':'#31546e');
                        const u=x+side*(.674+e*.258);
                        cylinder(u,y+1.66,z+.31,.029,.03,1.06,cream,'y',S.steel);
                        cylinder(u,y+1.432,z+.31,.063,.063,.491,side>0?wine:dark,'y',S.patina);
                        add(new T.TorusGeometry(.223,.024,5,16).scale(1,1.26,1),u,y+2.242,z+.31,0,null,cream);
                        plane(u,y+2.242,z+.31,.45,.57,racket,0,false,true);
                    }
                }
                }));
            });
        }
        // Bags and stacked tin boxes line the low display facing the apartment windows.
        const school=-25.46;
        k.part('schoolbags','二楼 · 书包和铅笔盒',school,-6.64,()=>{
            stand(school,-6.64,4.52,1.46,.775);
            for(let i=0;i<6;i++){
                const x=school+(i-2.5)*.698;
                satchel(x,y+.828,-6.32,i);
                for(let j=0;j<3;j++){
                    box(x,y+.887+j*.114,-7.023,.541,.106,.312,S.patina,inks[(i+j)%6]);
                    box(x,y+.939+j*.114,-7.023,.562,.02,.33,S.satin,brass);
                }
            }
        });
        // Short strings of paper pennants, tucked clear of the heads of the stairs.
        for(const z of [-7.33,-12.71]){
            const curve=[];
            for(let j=0;j<29;j++){
                const x=-39+j*.578,v=y+3.795-.472*Math.abs(Math.sin(j*P/14));
                curve.push(new T.Vector3(x,v,z));
                const geo=new T.ConeGeometry(.301,.47,4,1,true).rotateZ(P).rotateY(.13);
                geo.scale(1,1,.075);
                add(geo,x,v-.23,z,0,null,inks[(j+(z<-10?2:0))%6]);
            }
            add(new T.TubeGeometry(new T.CatmullRomCurve3(curve),40,.014,4),0,0,0,0,null,'#5f473a');
        }
        // Windows have paired columns matching the ground floor's square capitals.
        for(const x of [-37.99,-26.01]){
            for(const z of [-8.99,-13.28]){
                if(x> -30&&z< -12)continue;
                box(x,y+2.029,z,.485,4.059,.485,A.tiles,'#cdbd9a');
                box(x,y+.552,z,.571,1.104,.571,S.patina,dark);
                box(x,y+1.115,z,.588,.057,.588,S.satin,brass);
                box(x,y+3.873,z,.726,.287,.726,S.ivory,cream);
                solid(x,z,.58,.58,y+4.055,y);
                k.surfaceShadow(x,z,1.72,1.36,.47).position.y=y+.017;
            }
        }
        const direction=label('一楼　↓','家 电 · 日 用',dark,cream,191);
        box(stairX,7.67,-14.67,2.22,.71,.115,S.satin,brass);
        plane(stairX,7.67,-14.74,2.15,.64,direction,P);
        return runTrain;
    }
    return {floorY,run,lighting,structure,counters};
})();
