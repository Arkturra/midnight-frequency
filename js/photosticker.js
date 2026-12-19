// The shop sign, sample prints, and take-home sheet share one set of printed inks.
const PhotoSticker=(()=>{
    const A=Art,T=THREE,P=Math.PI,{text:txt,rect:r,path:line,textured:paint}=A;
    const x=-22.978,z=-11.18,front=x-.767;
    const pink='#d04467',cherry='#9f304f',aqua='#3b9e9d',milk='#fff2c7',pen='KaiTi, STKaiti, serif';
    const frames=[
        {name:'晴空汽水',en:'SEA BREEZE',ink:'#146888',paper:'#d9f0e7',accent:'#40a5c9',sky:'#68c7e0',base:'#84dbdf'},
        {name:'草莓牛奶',en:'SWEET MILK',ink:'#9f3051',paper:'#ffedcb',accent:'#e95372',sky:'#f7acb3',base:'#fff0d8'},
        {name:'星夜漫游',en:'MOON WALK',ink:'#413880',paper:'#e9e1f8',accent:'#7962ae',sky:'#453d79',base:'#eee0ff'},
        {name:'春游手记',en:'PICNIC DAY',ink:'#286551',paper:'#f2efc0',accent:'#579969',sky:'#b4d88c',base:'#f7efb3'}
    ];
    function oval(g,u,v,rx,ry,col,a=0){
        g.beginPath();g.ellipse(u,v,rx,ry,a,0,2*P);g.fillStyle=col;g.fill();
    }
    function star(g,x,y,w,ink){
        const path=[];
        for(let j=0;j<10;j++){
            const a=P*.2*j,l=w*(j%2?.455:1);
            path.push([x+l*Math.sin(a),y-l*Math.cos(a)]);
        }
        line(g,path,ink,true);
    }
    function sprig(g,x,y,size){
        for(let n=0;n<6;n++)oval(g,x+size*.69*Math.cos(n*P/3),y+size*.69*Math.sin(n*P/3),size*.45,size*.45,'#fffcec');
        oval(g,x,y,size*.46,size*.46,'#f4bb40');
    }
    function heart(g,u,v,k,c){
        g.save();g.translate(u,v);g.scale(k,k);
        g.beginPath();g.moveTo(0,.92);g.bezierCurveTo(-1.79,-.49,-.56,-1.51,0,-.69);
        g.bezierCurveTo(.56,-1.51,1.79,-.49,0,.92);g.fillStyle=c;g.fill();g.restore();
    }
    function strawberry(g,u,v,size){
        g.save();g.translate(u,v);g.scale(size/20,size/20);g.rotate(.31);
        oval(g,0,2,17,17,'#fff3cf');
        g.fillStyle='#e3424d';g.beginPath();g.moveTo(-14,-4);g.bezierCurveTo(-13,-15,15,-14,14,-4);
        g.bezierCurveTo(13,7,6,17,0,18);g.bezierCurveTo(-6,17,-13,7,-14,-4);g.fill();
        for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)oval(g,-7+3*j+i*7,-3+j*6,1.37,1.9,'#ffecaf');
        line(g,[[-14,-8],[-5,-14],[-8,-20],[-1,-16],[6,-21],[6,-14],[14,-11],[8,-7],[2,-8],[-3,-4],[-7,-8]],'#449577',true);
        g.restore();
    }
    function whale(g,u,v,k){
        g.save();g.translate(u,v);g.scale(k,k);g.rotate(-.128);
        line(g,[[-12,1],[-20,-4],[-21,-14],[-31,-20],[-29,-6],[-38,-6],[-33,3],[-23,4],[-10,12]],'#1d6b99',true);
        oval(g,2,2,23,14,'#236e9f');oval(g,8,7,16,9,'#f1fff0');
        oval(g,14,-1,2,2,'#223358');oval(g,-8,8,9,4,'#4b9cc7',-.51);
        line(g,[[4,-14],[3,-18],[-1,-23],[-6,-22]],'#fff9d8',false,3);
        line(g,[[4,-14],[8,-21],[12,-20]],'#fff9d8',false,2);
        g.restore();
    }
    function sticker(g,j,u,v,k){
        if(j===0)whale(g,u,v,k*.84);
        if(j===1)strawberry(g,u,v,21*k);
        if(j===2)star(g,u,v,22*k,'#ffda67');
        if(j===3)sprig(g,u,v,17*k);
        if(j<5)return;
        g.save();g.translate(u,v);g.rotate(j===6?.22:-.14);g.scale(k,k);
        const bone='#fff6d8',outline='#48395b',coral='#df5168';
        if(j===5){
            r(g,-20,-19,40,35,bone);r(g,-13,12,26,7,bone);r(g,-17,16,34,5,bone);
            r(g,-17,-16,34,26,outline);r(g,-15,-14,30,22,'#4eb9b7');
            r(g,-15,-14,30,3,'#9dded7');r(g,-8,-6,4,5,outline);r(g,5,-6,4,5,outline);
            line(g,[[-4,1],[-2,4],[2,4],[4,1]],outline,false,2);
            r(g,8,11,6,3,coral);r(g,-11,16,22,2,'#ac8793');
        }else if(j===6){
            r(g,-21,-15,42,30,bone);r(g,-19,-13,38,26,outline);
            r(g,-17,-11,34,17,'#f19782');r(g,-17,-11,34,4,'#ffcd7a');
            r(g,-12,-4,24,8,outline);
            for(const d of [-1,1]){
                oval(g,d*9,0,5,5,outline);oval(g,d*9,0,3,3,bone);
                oval(g,d*9,0,1,1,outline);r(g,d*13,8,3,2,'#e2d6ba');
            }
            r(g,-8,8,16,4,'#7daeb5');
        }else if(j===7){
            for(const d of [-1,1]){
                oval(g,d*8,-12,6,13,bone,d*.24);
                oval(g,d*8,-12,3,10,'#f699a2',d*.24);
            }
            oval(g,0,4,17,14,bone);
            for(const d of [-1,1]){
                oval(g,d*7,3,2,2.6,outline);oval(g,d*11,6,3,1.7,'#faabab');
                oval(g,d*5,16,7,4,'#30999a',d*-.28);
            }
            oval(g,0,16,3,3,'#f6cb66');oval(g,0,6,2,1.55,coral);
        }
        g.restore();
    }
    // One frame is laid out in a 192-pixel square. The preview and downloads use the same geometry.
    function border(g,n,id){
        const f=frames[n];
        r(g,0,0,192,192,f.sky);
        if(n===0){
            oval(g,153,37,24,24,'#fff3ab');
            for(const [x,y] of [[32,49],[183,73],[4,98]]){
                for(const dx of [-21,-7,9,22])oval(g,x+dx,y,.8*(25-Math.abs(dx)*.5),23-Math.abs(dx)*.57,'#e6fff1');
                r(g,x-35,y,72,16,f.sky);
            }
            r(g,0,117,192,75,'#328eae');
            for(let j=0;j<39;j++)r(g,(j*91+id*7)%192,120+j*11%72,7+j%16,2,j%2?'#ffcfa2':'#74cdca');
        }else if(n===1){
            for(let i=0;i<192;i+=24){r(g,0,i,192,12,'#fff6d880');r(g,i,0,12,192,'#fff6d880')}
            for(const x of [18,172])for(let j=0;j<5;j++)heart(g,x,25+j*36,6,'#dc617f');
        }else if(n===2){
            for(let j=0;j<68;j++){
                const u=(j*113+id*21)%192,v=(j*j*9+7*j+id)%192;
                r(g,u,v,2+j%2,2,j%3?'#98a6e1':'#fffdd1');
            }
            oval(g,34,34,21,21,'#ffe294');oval(g,44,28,21,21,f.sky);
            for(const [x,y] of [[155,38],[19,75],[170,113],[58,16]]){
                r(g,x-5,y-1,11,2,'#ddd8ff');r(g,x-1,y-7,2,15,'#fff4cf');
            }
        }else{
            r(g,0,0,192,101,'#bce3dc');
            oval(g,33,101,81,39,'#8dc86b');oval(g,133,108,87,48,'#61aa70');
            for(let a=0;a<4;a++)for(let j=0;j<10;j++)sprig(g,9+21*j+(a%2)*13,108+a*21,5);
            for(const y of [14,32,50,68])r(g,0,y,192,1,'#81b9ae60');
            line(g,[[121,20],[179,14],[152,39],[139,29]],'#fff6ca',true);
            line(g,[[139,29],[179,14],[142,37]],'#589b9b',true);
        }
    }
    function tile(g,n,id,figure,decal=n){
        const f=frames[n],mirror=id%2===0;
        g.save();g.beginPath();g.rect(0,0,192,192);g.clip();border(g,n,id);
        if(figure)g.drawImage(figure,0,0,192,192);
        else{
            // Display model on the cabinet in the editor.
            for(const d of [-1,1]){
                oval(g,96+d*25,64,16,44,'#fff5dc',d*.18);oval(g,96+d*25,64,9,35,'#f6b09e',d*.18);
            }
            oval(g,96,116,59,53,'#fff5dc');
            for(const d of [-1,1]){
                oval(g,96+d*22,113,5,7,'#523348');oval(g,96+d*39,129,10,5,'#ee9999');
            }
            oval(g,96,125,6,4,'#8a3b49');
        }
        for(let i=0;i<192;i+=12){
            oval(g,i,192,7,7,'#fff7dc');oval(g,i,0,7,6,'#fff7dc');
        }
        const p=mirror?27:165;
        sticker(g,decal,decal===0&&mirror?33:p,162,1.03);
        star(g,192-p,91,7,'#ffdf69');
        r(g,mirror?123:8,166,61,15,'#fffbe4');
        txt(g,['HELLO!','SMILE','LUCKY','DREAM'][id],mirror?153:38,178,12,f.ink,true,'Consolas');
        g.strokeStyle=f.ink;g.lineWidth=3;g.strokeRect(1.5,1.5,189,189);
        g.restore();
    }
    function sheet(recipe,portrait){
        const {theme,moods,poses,marks}=recipe,f=frames[theme];
        return A.canvas(428,498,(g,w,h)=>{
            r(g,0,0,w,h,'#fff8e4');r(g,6,6,w-12,h-12,f.paper);
            for(let i=0;i<40;i++)for(const x of [10,415])r(g,x,10+i*12,3,5,f.accent);
            g.textAlign='center';
            txt(g,'小 鱼　★　'+f.name,w/2,37,23,f.ink,true,pen);
            for(const n of [0,1,2,3]){
                g.save();g.translate(18+n%2*201,53+Math.floor(n/2)*201);
                tile(g,theme,n,portrait?.(moods[n],poses[n]),marks[n]);g.restore();
            }
            line(g,[[18,450],[410,450]],f.accent,false,2);
            for(const d of [-1,1])star(g,214+d*170,470,10,f.accent);
            txt(g,'南 方 百 货　/　'+f.en+'　/　2F',214,476,14,f.ink,true,'Consolas, SimSun, monospace');
        });
    }
    const sample=()=>({theme:1,moods:[0,1,3,2],poses:[0,1,2,3],marks:[1,3,0,2]});
    const boothPrint='大头贴机 · 取片口',clipPrint='床尾 · 四格大头贴';
    function mount(k,name,cx,cy,cz,angle,tilt,width){
        const img=sheet(sample()),map=A.tex(img);
        const mesh=new T.Mesh(new T.PlaneGeometry(width,width*498/428).rotateZ(tilt),new T.MeshBasicMaterial({map}));
        mesh.name=name;mesh.rotation.y=angle;mesh.position.set(cx,cy,cz);mesh.visible=false;
        k.scene.add(mesh);return mesh;
    }
    function clip(k){
        mount(k,clipPrint,-4.748,2.391,-3.366,P/2,.064,.485);
    }
    function build(k){
        const S=Surfaces,{box,add,plane,cylinder,solid,glow}=k,y=Department.floorY;
        let paper;
        k.part('stickerBooth','二楼 · 星光大头贴机',x,z,()=>{
            const topper=paint(422,92,(g,w,h)=>{
                r(g,0,0,w,h,'#75354e');r(g,3,3,w-6,h-6,'#ffd792');r(g,6,6,w-12,h-12,pink);
                g.textAlign='center';
                for(let j=0;j<22;j++)for(const v of [10,81])r(g,18+j*18,v,9,3,'#ffe48b');
                for(const d of [-1,1]){star(g,211+174*d,44,20,'#ffec8c');star(g,211+161*d,32,7,milk)}
                for(const [dx,c] of [[3,'#9f3259'],[0,'#fff7cd']])txt(g,'星光大头贴',211+dx,57+dx,45,c,true,pen);
                txt(g,'S T A R    P H O T O　 ·　 即 拍 即 取',211,75,12,'#fff5d7',true,'Consolas, SimSun');
                A.grain(g,w,h,3300,.19);
            });
            const curtain=paint(160,192,(g,w,h)=>{
                for(let i=0;i<w;i++){
                    const l=38+10*Math.cos(i*.361)+3*Math.sin(i*.715);
                    r(g,i,0,1,h,'hsl(344,45%,'+l+'%)');
                }
                for(let i=0;i<5;i++)for(let j=0;j<8;j++)
                    star(g,i*34+(j%2)*14,j*26+10,4,'#f3b28c83');
                for(const v of [5,182,186])r(g,0,v,w,1,'#deb982');
                A.grain(g,w,h,3100,.12);
            });
            const sky=paint(224,158,(g,w,h)=>{
                r(g,0,0,w,h,'#8ad8d9');
                for(let i=0;i<11;i++)for(let j=0;j<6;j++)oval(g,2+i*24,9+j*24,2,2,'#d6ffed');
                g.textAlign='center';
                for(let j=0;j<2;j++){
                    g.save();g.translate(12+104*j,15);g.scale(.5,.5);tile(g,1+j,j,null,j+1);g.restore();
                }
                txt(g,'四 格　·　彩 色　·　贴 纸',w/2,140,15,'#1a565a',true,'SimSun');
            });
            const coin=paint(111,146,(g,w,h)=>{
                r(g,0,0,w,h,'#faeec2');r(g,5,5,w-10,32,cherry);g.textAlign='center';txt(g,'超 值',55,30,21,milk,true,'SimSun');
                txt(g,'5 元',55,87,39,cherry,true,pen);r(g,12,95,87,2,cherry);txt(g,'一 版 四 张',55,124,16,cherry,true,'SimSun');
                A.grain(g,w,h,900,.17);
            });
            const slip=paint(162,43,(g,w,h)=>{
                r(g,0,0,w,h,'#275761');g.textAlign='center';txt(g,'↓　取 片 口',81,31,24,milk,true,'SimSun');
            });
            k.local(x,z,-P/2,()=>{
                const metal='#c4a978',shell='#f6dca7',edge='#cc5767',trim='#297f7b';
                box(0,y+.122,0,3.25,.228,1.478,S.patina,'#623c46');
                box(0,y+1.524,-.515,3.162,2.85,.388,S.ivory,shell);
                box(0,y+2.866,.043,3.247,.229,1.636,S.ivory,edge);
                box(0,y+2.826,.744,3.355,.706,.279,S.satin,metal);
                plane(0,y+2.826,.896,3.287,.635,topper);
                for(const d of [-1,1]){
                    box(d*1.525,y+1.41,0,.172,2.62,1.41,S.ivory,edge);
                    box(d*1.33,y+1.39,-.056,.34,2.63,.745,S.ivory,shell);
                    box(d*1.175,y+1.363,.39,.062,2.34,.649,S.satin,metal);
                    box(d*1.517,y+1.405,.722,.112,2.38,.059,S.ivory,shell);
                    for(let j=0;j<8;j++)add(new T.SphereGeometry(.046,8,6),d*1.518,y+.415+j*.27,.772,0,null,j%2?'#ffde95':'#fffdde',true);
                    box(d*.884,y+1.461,-.087,.436,2.229,.491,S.ivory,trim);
                    // Gathered curtains open onto the backlit glass and lens.
                    const pleats=new T.PlaneGeometry(.889,2.152,28,14),p=pleats.attributes.position;
                    for(let j=0;j<p.count;j++){
                        const u=p.getX(j),v=p.getY(j),t=(u+.445)/.89,shape=.447+.461*v*v;
                        p.setXYZ(j,d*(1.434-t*shape),v+.013*Math.sin(25*u),.698+.047*Math.sin(t*P*9));
                    }
                    if(d===1){const a=pleats.index.array;for(let j=0;j<a.length;j+=3)[a[j],a[j+1]]=[a[j+1],a[j]]}
                    pleats.computeVertexNormals();add(pleats,0,y+1.423,0,0,curtain,'#fff4df',false,false,true);
                    box(d*1.204,y+1.41,.767,.492,.087,.081,S.satin,metal);
                    const end=new T.SphereGeometry(.083,10,8);
                    add(end,d*1.023,y+1.39,.805,0,S.satin,'#d4ac65');
                    cylinder(d*1.011,y+1.196,.814,.022,.06,.222,'#e8b45f','y',null,7);
                }
                box(0,y+1.375,-.088,1.95,2.509,.721,S.ivory,'#f1dcad');
                box(0,y+1.466,.303,1.268,.938,.127,S.steel,'#433442');
                plane(0,y+1.474,.374,1.156,.833,sky);
                for(const [a,b,c] of [[.177,.337,metal],[.139,.386,'#2a3442'],[.083,.44,'#263c57']])
                    cylinder(0,y+2.187,b,a,a,.075,c,'z',null,18);
                add(new T.SphereGeometry(.024,8,5),-.031,y+2.205,.473,0,null,'#bbf6fd',true);
                for(const d of [-1,1]){
                    box(.504*d,y+2.18,.295,.442,.185,.128,S.satin,metal);
                    box(.504*d,y+2.18,.362,.371,.132,.023,null,'#fff4d5',0,true);
                }
                box(0,y+.958,.462,1.794,.136,.614,S.patina,trim);
                cylinder(.517,y+1.046,.565,.105,.116,.081,edge,'y',S.ivory,12);
                for(let j=0;j<4;j++)box(-.563+j*.165,y+1.043,.571,.123,.067,.115,S.ivory,j%2?shell:'#8ac7b7');
                box(0,y+.571,.383,1.826,.7,.32,S.patina,aqua);
                plane(0,y+.772,.554,.582,.162,slip);
                box(0,y+.63,.553,.599,.091,.069,S.steel,'#221d27');
                box(0,y+.277,.591,.623,.046,.145,S.satin,metal);
                for(const s of [-1,1]){
                    box(s*.606,y+.576,.562,.203,.317,.065,S.steel,'#b2ac91');
                    box(s*.606,y+.627,.601,.033,.13,.021,null,'#302e2c');
                    box(s*.606,y+.469,.61,.104,.04,.033,null,'#e4794b',0,true);
                }
                // The original hand-priced card is held to one jamb with tape.
                plane(-1.271,y+1.879,.812,.39,.537,coin);
                box(-1.28,y+2.141,.825,.204,.06,.017,S.paper,'#c69e7e');
            });
            solid(x-.046,z,1.58,3.29,y+3.206,y);
            k.surfaceShadow(x-.21,z,3.84,5.28,.53).position.y=y+.022;
            glow(front-.14,y+2.784,z,3.19,1.063,'#efac88',.22);
            paper=mount(k,boothPrint,x-.608,y+.488,z,-P/2,.03,.251);
        });
        return time=>{
            if(!paper.visible)return;
            // Feed the bottom edge first. Clip the unprinted part inside the case.
            const drop=Math.max(.001,T.MathUtils.smoothstep(time-(paper.userData.start??-99),.12,.87));
            paper.scale.y=drop;
            paper.material.map.repeat.y=drop;
            paper.position.y=y+.632-.5*paper.geometry.parameters.height*drop;
        };
    }
    return {build,x,z,front,clip,clipPrint,boothPrint,frames,sample,sheet,sticker};
})();
