// The paper keepsakes in room 701 and the passenger terminal share a livery.
// Paint at print resolution, using a separate ink seed so the level stays deterministic.
const WallPrints=(()=>{
    const A=Art, PI=Math.PI, cache=new Map();
    const brush='"STXingkai","华文行楷","KaiTi","Kaiti SC",serif';
    const title='"STXinwei","华文新魏","KaiTi","SimSun",serif';
    const block='"SimHei","Microsoft YaHei",sans-serif',song='"SimSun","Songti SC",serif';
    const ink='#19364b',cream='#ffefc7',red='#b93026';
    function sheet(key,w,h,seed,draw,outdoor=false){
        if(cache.has(key))return cache.get(key);
        const tex=A.textured(w,h,g=>{
            const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
            const box=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
            const dot=(x,y,r,c,ry=r,a=0)=>{
                g.beginPath();g.ellipse(x,y,r,ry,a,0,2*PI);g.fillStyle=c;g.fill();
            };
            function path(d,c,line,width=1){
                const p=new Path2D(d);
                if(c){g.fillStyle=c;g.fill(p)}
                if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(p)}
            }
            function gradient(y,to,...colors){
                const c=g.createLinearGradient(0,y,0,to);
                colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));
                return c;
            }
            function place(x,y,angle,paint){
                g.save();g.translate(x,y);g.rotate(angle);paint();g.restore();
            }
            function type(str,x,y,size,col,font=block,align='left',weight=true){
                g.textAlign=align;
                A.text(g,str,x,y,size,col,weight,font);
            }
            g.lineJoin='round';g.lineCap='round';
            draw({g,rand,box,dot,path,gradient,place,type});
            // Very slight dot gain and worn paper. Preserve the white edges of small type.
            const img=g.getImageData(0,0,w,h),px=img.data;
            for(let y=0;y<h;y++)for(let x=0;x<w;x++){
                const i=(y*w+x)*4,edge=Math.min(x,w-1-x,y,h-1-y);
                const tooth=(rand()+rand()-1)*19+(((x+2*y)%4===0)?-6:2);
                const wear=Math.max(0,1-edge/8)*rand()*(outdoor?34:19);
                const chip=rand()<(outdoor?.004:.001)?rand()*.51:0;
                for(let j=0;j<3;j++){
                    const paper=242-j*21;
                    px[i+j]=px[i+j]*(.96-chip)+paper*(.04+chip)+tooth-wear*(.48+j*.47);
                }
            }
            g.putImageData(img,0,0);
        });
        cache.set(key,tex);
        return tex;
    }
    // Keep the paper-jump slot for layouts saved before the magazine changed.
    function jump(){
        return sheet('jump',200,278,140,({g,box,dot,path,gradient,place,type,rand})=>{
            const navy='#132e4c',blue='#195e82',sea='#218b9a',foam='#a6e0d0';
            const ivory='#fff2cc',gold='#ffbf50';
            box(0,0,200,278,cream);
            g.save();g.beginPath();g.rect(5,5,190,267);g.clip();
            box(5,5,190,244,gradient(5,204,'#ab2b26','#e94e2d','#f99442','#ffe19a'));
            dot(124,129,63,'#ffda76');
            for(let y=69;y<195;y+=4)for(let x=7;x<195;x+=4){
                const r=1.35-Math.abs(y-126)/47;
                if(r>0&&Math.hypot(x-124,y-129)>64)dot(x+y%8/2,y,r,'#b529223e');
            }
            path('M4 119L25 116Q34 108 44 113Q50 102 62 112L91 115 46 119ZM137 139L171 136Q182 126 195 131V140Z',cream);
            for(let j=0;j<23;j++)box(rand()*200,108+rand()*88,7+rand()*37,.65+rand(),j%3?'#fff4c65c':'#e46b3657');
            place(15,72,-.16,()=>{
                g.transform(1,0,-.15,1,0,0);
                type('鲸跃',2,4,56,'#a43521',title);type('鲸跃',0,0,56,ivory,title);
                type('H U M P B A C K',5,14,9,ivory,'Arial');
            });
            for(const [x,y,s] of [[155,32,.9],[177,46,.51],[144,55,.39]]){
                place(x,y,-.13,()=>{g.scale(s,s);path('M-18 -5Q-8 -7 0 1Q9 -7 20 -3Q7 -3 0 7Q-6 -2 -18 -5Z',ivory)});
            }
            // The far flipper is foreshortened behind the barrel of the chest.
            path('M141 134C135 155 125 172 100 181C111 169 114 156 116 143Z',blue,navy,2.3);
            path('M118 156Q114 168 105 178Q121 167 126 151Z',foam);
            // An uninterrupted sweep from the submerged tail stock to the crown.
            path('M35 210C46 186 35 170 44 149Q43 143 33 141Q39 137 50 138C72 101 100 90 126 87C145 83 160 79 175 81Q189 82 183 100C176 126 146 151 113 158C77 165 66 170 52 211Z',navy,navy,2.4);
            path('M42 192C44 167 43 143 68 119Q85 99 126 89Q105 99 101 104L112 102Q74 119 57 153L61 139Q49 155 42 192Z',blue);
            path('M55 136Q77 99 125 89C93 100 77 113 55 136Z',sea);
            path('M82 106Q101 92 132 87L159 83Q108 95 82 106Z',foam);
            path('M51 163Q58 138 86 121L71 135 76 134Q59 146 51 163Z',blue);
            // The lower jaw rolls into the belly. Pleats converge towards the tail.
            path('M181 92C174 110 146 121 122 124Q118 124 110 133C100 143 88 151 72 166C96 155 113 157 133 150C161 137 181 113 181 92Z',ivory);
            path('M120 124C146 120 173 107 181 91C174 112 144 124 120 127Z',foam);
            path('M178 103Q162 126 121 134M172 116Q152 136 116 143M155 135Q138 146 113 151',null,blue,1.45);
            path('M117 114Q125 109 131 112L120 115Z',blue);
            dot(123,117,3.1,ivory,2.7);dot(123.8,117,2.1,navy);dot(124,116,.75,ivory);
            for(const [x,y,s] of [[172,85,1.6],[163,86,1.7],[156,89,1.2],[168,91,1],[159,93,1.3],[151,96,1.6],[142,97,1.2],[137,101,1]])dot(x,y,s,foam,.76*s,-.32);
            // Both fins sweep down. The nearer one shows its scalloped ivory underside.
            path('M114 128C109 152 90 175 65 189C79 166 78 141 96 131Q105 125 114 128Z',navy,navy,2.2);
            path('M112 128C93 131 92 156 73 175C82 156 82 129 112 128Z',sea);
            path('M112 131Q102 164 69 185Q79 170 82 160L87 158 89 151 94 149 97 142 101 141 105 135Z',ivory);
            path('M74 151Q71 162 65 170M134 163Q126 175 114 180',null,'#fff5cbab',1.1);
            for(const [x,y] of [[60,165],[74,158],[81,147],[93,131],[96,157],[106,144],[122,164],[115,171]])dot(x,y,1.45,ivory,.96,.5);
            // The wake breaks around the tail, with spray tangential to the arch.
            box(0,202,200,47,blue);
            path('M0 200Q39 209 86 200T200 201V214H0Z',sea);
            path('M0 187Q16 200 29 198Q13 188 9 177Q24 192 33 188Q16 169 22 156Q23 171 38 184L34 166Q44 188 51 186Q55 180 49 171Q59 176 58 191Q64 179 70 178L64 194 83 186Q77 195 68 204Q108 217 157 190L145 202Q173 196 200 177V215L0 221Z',ivory);
            path('M0 198Q36 215 43 204L22 192Q44 197 51 202L46 188 55 202 72 193 63 208Q100 222 149 205L131 214Q167 203 198 188L200 231 30 242Z',foam);
            path('M0 212Q24 230 69 221L47 230Q108 229 151 214L138 221 200 208V250H0Z',blue);
            path('M0 219L61 238 47 232Q113 238 200 215V250H0Z',navy);
            for(let i=0;i<38;i++)box(6+rand()*174,227+rand()*20,3+rand()*18,1,i%2?sea:blue);
            for(const [x,y,a] of [[13,166,-.63],[31,165,-.22],[26,147,-.3],[37,170,-.33],[60,174,.51],[88,181,.32],[107,190,.61],[145,166,.34],[149,181,.63],[167,191,.75],[179,181,.9]]){
                dot(x,y,1.35,ivory,3.2,a);dot(x+Math.sin(a)*9,y-7,1,ivory);
            }
            box(5,247,190,1,cream);box(5,248,190,24,navy);
            type('海 洋 画 报',14,266,16,cream);type('NO. 07',185,266,14,gold,'Arial','right');
            box(5,139,190,1,'#63272823');box(5,140,190,1,'#ffeed23a');
            g.restore();
        });
    }
    // A cassette insert in cool blue ink with a second, tangerine colour pass.
    function summer(){
        return sheet('summer',242,320,217,({g,box,dot,path,gradient,place,type,rand})=>{
            const hair='#112c49',blue='#23577b',skin='#ffd7a4',coral='#ed9367',white='#fff8da';
            box(0,0,242,320,cream);g.save();g.beginPath();g.rect(4,4,234,312);g.clip();
            box(0,0,242,320,gradient(0,220,'#1076af','#51bfc5','#ffedbf'));
            path('M-5 133Q6 117 21 119Q15 97 38 102Q43 77 60 86Q73 92 73 103Q87 94 96 105L95 139H0ZM171 62Q178 37 194 45Q195 20 220 28Q218 16 242 9V81Z',white);
            path('M0 143Q23 126 38 130Q49 111 57 122L76 110 96 139 90 146H0ZM181 63L200 52 213 54 229 27 242 24V94Z','#a7ded7');
            for(let i=0;i<54;i++)box(rand()*242,114+rand()*89,rand()*36,.6+rand(),'#fffde891');
            box(0,205,242,115,gradient(205,315,'#226992','#19aeb5','#63ad98'));
            for(let i=0;i<125;i++)box(rand()*242,205+rand()*118,rand()*27,.6+rand()*1.6,i%3?'#fff3cdad':blue);
            path('M14 231H46L41 235 19 235ZM17 228L34 194V228ZM37 207L46 228H37Z',white);
            // A short bob, blown offshore. The gaps in the silhouette let the sky show through.
            path('M72 136C40 94 98 53 134 57C174 52 204 79 207 121Q211 145 235 135Q229 146 217 147Q228 154 246 151Q228 165 213 160Q218 179 247 177Q229 197 198 182Q214 201 239 200Q204 215 178 198L147 210 111 162Z',hair);
            path('M185 95Q204 107 204 133Q190 121 185 95M180 139Q199 177 233 183Q196 189 180 139M165 147Q175 174 194 193Q176 189 165 147Z',blue);
            path('M189 89Q206 98 212 124Q219 137 234 126M196 162Q208 187 238 189M173 198Q200 216 220 212',null,hair,1.6);
            // A small upturn at the nose, relaxed jaw, and one closed eyelid.
            path('M114 172L155 156Q146 200 180 225L122 271 94 252Q121 214 114 172Z',skin,hair,2.3);
            path('M113 184L154 163 155 189 110 224Q118 204 113 184Z',coral);
            path('M79 99Q71 116 77 136Q78 141 66 152Q60 158 73 161L75 168 80 172 78 176 83 180Q83 195 92 197Q109 200 129 181L147 164 158 106 126 83Z',skin,hair,2.2);
            path('M76 112L80 127 96 110 91 126 120 104 114 130 124 122 129 157 141 166 161 110 130 85Z',coral);
            path('M78 126Q90 116 106 122Q91 120 82 128Z',hair);
            path('M79 138Q93 145 108 133Q99 145 85 144L77 140 82 141Z',hair);
            path('M80 136L85 141M85 138L89 142',null,hair,1.6);
            path('M66 157L77 156 73 161Z',coral);
            path('M75 168Q82 169 92 165Q87 171 78 172Z','#ba523e');
            path('M80 176L88 174 83 178Z',coral);
            dot(108,153,13,'#ed856954',6,-.25);
            for(let i=0;i<4;i++)path('M'+(102+i*5)+' 148l-4 9',null,'#cc7659',1);
            // Overlapping black locks and two broken bands of blue reflection.
            path('M163 80C127 51 95 73 77 91Q63 106 41 104Q51 110 68 107Q57 116 43 120Q80 118 97 99L87 118Q108 113 119 98L116 130 127 117Q121 153 121 168Q135 154 138 137L154 157Z',hair);
            path('M65 101Q92 62 140 72Q121 73 102 82L122 79Q96 89 84 96L91 88Z',blue);
            path('M125 116Q127 93 116 90Q136 95 134 119ZM72 94L84 77 93 74 82 82Z',blue);
            path('M88 96Q72 123 43 125M112 98Q107 121 99 124M131 131Q136 161 113 175',null,hair,1.5);
            // Thin steel band, warm foam ear pads, slotted speaker and two-tone cord.
            path('M99 65C119 47 149 51 165 77Q177 99 172 131',null,hair,12);
            path('M99 63C119 46 150 51 166 76Q179 100 172 128',null,'#b8dfda',6);
            path('M98 61C117 45 150 49 167 75Q179 96 175 120',null,white,1.6);
            place(162,139,.14,()=>{
                dot(-4,1,28,hair,35);dot(0,1,26,'#cc4c26',32);
                dot(4,-1,23,'#f6942c',30);dot(8,-1,18,'#ffd269',26);
                dot(10,-1,14,blue,21);dot(11,-2,11,hair,18);
                for(let y=-13;y<12;y+=5)path('M6 '+y+'h10',null,'#6c9fae',1.6);
                box(-2,30,5,7,hair);
            });
            path('M91 243L145 218 161 198Q202 212 224 253Q236 277 246 312V325H32Q67 269 91 243Z',white,hair,2.3);
            path('M62 311Q83 259 142 241L111 270 119 266 86 310ZM185 233L222 256 239 311 202 265 180 255 197 253Z','#89c7cf');
            path('M101 243L158 196 186 209 164 211 155 239 117 246Z',white,hair,2);
            path('M109 239L149 208 165 205 132 233 149 225 127 242Z','#78b3c6');
            path('M157 171C146 218 31 212 51 276Q58 293 47 317',null,hair,3.3);
            path('M156 170C145 217 30 212 50 276Q57 293 46 317',null,white,1.35);
            place(10,53,-.118,()=>{
                type('夏日来信',2,2,40,'#15648f',brush);
                type('夏日来信',0,0,40,white,brush);
            });
            box(12,62,48,13,'#d64631');type('立体声',36,72,10,white,block,'center');
            place(99,294,-.061,()=>{
                type('Summer',0,0,35,red,'"Mistral","Brush Script MT",cursive','left',false);
                type('南 塘 音 像 出 版',1,13,10,hair,song);
            });
            box(4,211,234,1,'#5234521a');box(4,212,234,1,'#fffbdd36');
            g.restore();
        });
    }
    function rocket(){
        return sheet('rocket',222,216,721,({g,box,dot,path,place,type,gradient,rand})=>{
            box(0,0,222,216,gradient(0,216,'#17163d','#37256c','#9f4671'));
            for(let i=0;i<205;i++)dot(rand()*222,rand()*212,rand()*1.1,'#ffdcca');
            for(const [x,y] of [[149,19],[63,126],[211,139],[189,99],[124,75]]){
                place(x,y,.2,()=>path('M-8 0L-1 -1 0 -9 1 -1 8 0 1 1 0 9 -1 1Z',cream));
            }
            // Sunlit arc of the Pacific and cloud bands.
            dot(184,366,232,'#d2ffff');dot(184,366,228,'#82ebe8');
            dot(184,366,222,gradient(143,207,'#458dbb','#264576','#192b55'));
            for(let i=0;i<95;i++){
                const x=rand()*214+5,y=150+rand()*63;
                if(Math.hypot(x-184,y-366)<211)dot(x,y,rand()*24,i%4?'#bfdddd4c':'#c1fbde97',.7+rand()*1.8,(x-184)/246);
            }
            place(152,95,.82,()=>{
                path('M-16 40L-24 194 0 163 16 171 15 38Z','#d35436');
                path('M-12 40L-20 165 8 139 10 36Z','#fbb643');
                path('M-5 40L-1 179 6 42Z','#fff7c5');
                function stage(x,y,s){
                    g.save();g.translate(x,y);g.scale(s,s);
                    path('M-10 11L-10 -47 -6 -59 0 -76 6 -59 10 -47V45H-10Z','#ffefd7',ink,1.7);
                    path('M2 -70L9 -47V44H2Z','#8db4cc');
                    path('M0 -76L7 -57H-7ZM-10 -41H10V-36H-10ZM-10 24H10V33H-10Z','#df3929');
                    box(-10,41,20,6,'#303953');
                    g.restore();
                }
                stage(0,0,1);
                box(-6,-25,11,8,red);dot(-3,-23,1.5,'#ffda46');
                type('中',0,-1,10,ink,block,'center');type('国',0,11,10,ink,block,'center');
                stage(-13,24,.47);stage(13,24,.47);
                for(const x of [-13,13])dot(x,58,3,'#ffea8d',13);
            });
            place(13,53,-.16,()=>{
                type('飞向',0,0,44,'#ffe787',brush);
                g.transform(1,0,-.16,1,0,0);
                type('星空',5,51,54,'#b11d42',title);
                type('星空',2,48,54,cream,title);
            });
            box(129,184,87,24,'#9f2d39');type('少年科学',173,202,19,cream,title,'center');
            g.strokeStyle='#f4e0ac';g.lineWidth=4;g.strokeRect(2,2,218,212);
        });
    }
    function ticket(){
        return sheet('ticket',204,80,617,({g,box,dot,path,type,place})=>{
            box(0,0,204,80,'#efc795');
            for(let i=0;i<20;i++)path('M0 '+(i*4)+'q40 -19 86 1t120 0',null,'#bd674136');
            g.strokeStyle='#ae5234';g.lineWidth=1.5;g.strokeRect(4,4,196,72);
            type('南塘里',13,46,21,ink,song);type('月湾',111,46,21,ink,song);
            path('M79 38H105M99 34L105 38 99 42',null,ink,2);
            type('月 湾 港 客 运 站',14,20,12,'#9e3a29',song);
            type('夜班客轮    22:30 开',13,66,12,ink,song);
            for(let i=0;i<12;i++)dot(158,6*i+7,1.1,'#8b5040');
            type('副',179,31,18,ink,song,'center');type('券',179,56,18,ink,song,'center');
            place(136,29,-.37,()=>{
                g.strokeStyle='#a02422b0';g.lineWidth=2.6;g.strokeRect(-20,-13,40,26);
                type('已检',0,6,16,'#a02422c9',block,'center');
            });
        });
    }
    // Flush paper, two pieces of yellowed tape and a slight turn at a loose corner.
    function bedroom(k){
        const tape=sheet('tape',32,10,99,({box})=>{
            box(0,0,32,10,'#eed391a8');box(2,1,27,1,'#fff5c588');
            for(let x=0;x<32;x+=3)box(x,0,1,10,'#af804826');
        });
        for(const [paint,name,z,y,w,h,tilt] of [
            [jump,'鲸跃',1.22,2.27,1.01,1.405,.041],
            [summer,'夏日来信',-.11,2.23,1.355,1.79,-.018],
            [rocket,'飞向星空',-1.47,2.525,1.09,1.06,-.048],
            [ticket,'月湾旧船票',-1.4,1.675,.92,.36,.101]
        ]){
            const x=-4.893,c=Math.cos(tilt),s=Math.sin(tilt);
            k.part('paper-'+paint.name,'床头 · '+name,x,z,()=>k.local(x,z,PI/2,()=>{
                const paper=new THREE.PlaneGeometry(w,h,6,6);
                const p=paper.attributes.position;
                for(let i=0;i<p.count;i++){
                    const loose=Math.max(0,Math.abs(p.getX(i)/w)-p.getY(i)/h-.72);
                    p.setZ(i,.29*loose*loose);
                }
                const plane=(b,d,a)=>new THREE.PlaneGeometry(b,d).rotateZ(a);
                k.add(plane(w+.006,h+.01,tilt),.008,y-.014,-.005,0,null,'#4b3a31',false,false,true);
                const stock=new THREE.Color('#fffef9');
                if(paint===jump||paint===summer)stock.multiplyScalar(1.18);
                k.add(paper.rotateZ(tilt),0,y,0,0,paint(),stock,false,false,true);
                for(const side of paint===ticket?[0]:[-1,1]){
                    const u=side*(w*.5-.056),v=h*.5-.016;
                    k.add(plane(.225,.062,tilt-(side||1)*.47),c*u-s*v,y+s*u+c*v,.004,0,tape,'#fff8de',false,true,true);
                }
            }));
        }
    }
    // A tear-off wall calendar. Only the season remains legible on the faded leaf.
    function calendar(k){
        const page=sheet('winter',156,214,304,({g,box,path,dot,place,type,gradient,rand})=>{
            box(0,0,156,214,'#f3e5be');
            box(5,6,146,98,gradient(6,104,'#a8c7bb','#f8e5b5','#f8efce'));
            dot(104,46,24,'#ed9b63');
            path('M5 88L40 73 56 76 84 63 108 59 140 45 151 54V104H5Z','#93a9a0');
            path('M5 98L17 84 52 95 97 73 119 77 151 61V104H5Z','#637f7a');
            path('M5 91Q27 97 48 93L151 85V104H5Z','#d0d9be');
            path('M151 16Q134 21 127 38L109 46 88 47 71 62 93 51 111 52 134 42 151 26Z','#4c4038');
            path('M124 42L122 29 108 23M98 49L91 33 80 29M112 48L104 62 91 69M145 36L138 57 121 68',null,'#52433b',2.2);
            for(const [x,y,r] of [[77,28,5],[88,31,3],[89,41,6],[112,24,5],[120,31,4],[130,37,7],[140,24,4],[84,53,3],[95,65,5],[109,57,4],[127,64,6],[138,54,4]]){
                for(let j=0;j<5;j++){
                    const ang=2*PI*j/5;
                    dot(x+r*.74*Math.sin(ang),y+r*.74*Math.cos(ang),r*.68,j%2?'#b13526':'#cf453b');
                }
                dot(x,y,r*.35,'#ffcd6f');
            }
            place(11,66,-.1,()=>type('冬',0,0,46,'#473a30',brush));
            box(54,52,12,23,'#b4422f');
            type('岁',60,62,9,cream,song,'center');type('末',60,72,9,cream,song,'center');
            // The ink has bled into short strokes, with no actual day numbers underneath.
            box(6,104,144,6,'#a9442e');box(6,112,144,1,'#c98262');
            for(let j=0;j<5;j++)box(7,130+j*16,141,1,'#b7a47a80');
            const marks=A.canvas(156,84,p=>{
                for(let j=0;j<5;j++)for(let i=0;i<7;i++){
                    if((!j&&i<2)||(j===4&&i>3))continue;
                    const x=17+i*20,y=9+j*16,count=j*7+i<11?1:2;
                    p.fillStyle=i===0||i===6?'#a63324':'#564133';
                    p.globalAlpha=.56+rand()*.31;
                    for(let n=0;n<count;n++){
                        const u=x+(n-(count-1)/2)*5.5;
                        for(let line=0;line<4;line++){
                            const len=1.5+rand()*3.4;
                            p.fillRect(u-len/2+rand()*2-1,y-4+line*2,len,1.9);
                        }
                    }
                    p.globalAlpha=.24;
                    p.fillRect(x-4,y+5,5+rand()*4,1.1);
                }
            });
            g.save();g.filter='blur(1.1px)';g.drawImage(marks,0,114);g.restore();
            path('M129 213L155 188V213Z','#c2ad86');
            path('M128 213Q136 202 134 192L155 188Z','#fff2ce','#cfbf9b');
            for(let x=11;x<151;x+=11)dot(x,5,2.1,'#573f2c');
        });
        k.part('calendar','梅花挂历',2.67,3.885,()=>k.local(2.67,3.885,PI,()=>{
            k.box(0,2.013,0,1.013,1.386,.032,null,'#bca57c');
            k.plane(0,2.02,.019,.994,1.365,page,0,true);
            k.box(0,2.71,.022,1.026,.042,.042,null,'#9b3f2c');
            for(let i=-6;i<=6;i++)k.box(i*.07,2.706,.039,.012,.068,.024,null,'#c0b498');
            for(const side of [-1,1]){
                const cord=new THREE.BoxGeometry(.393,.011,.011).rotateZ(-side*.48);
                k.add(cord,.17*side,2.82,0,0,null,'#755b41');
            }
            k.cylinder(0,2.914,0,.023,.023,.055,'#645041','z');
        }));
    }
    // Passenger service advertisement, painted as one wide piece of enamel.
    function crossing(){
        return sheet('crossing',672,224,663,({g,box,dot,place,type,gradient,path,rand})=>{
            const blue='#155477',teal='#157e8e',white='#fff6d9',orange='#ee632c';
            box(0,0,672,224,gradient(0,141,'#4486a1','#7cc9c4','#f6dda8','#ffc17d'));
            dot(511,86,63,gradient(16,143,'#eb532d','#ff9f45','#ffc961'));
            path('M0 63Q14 48 35 54Q54 29 74 38Q93 17 121 33Q135 42 151 38Q168 23 184 27Q205 7 226 18Q248 10 264 26Q278 26 296 39L352 47 303 51 280 69Q319 65 353 77L278 88 262 115 298 128H0Z',gradient(23,136,'#e6f0d9','#ffefbf','#ffe3a7'));
            path('M274 55Q300 42 319 51Q325 28 349 36Q355 16 384 26Q398 26 405 44L475 50 377 54 358 69 285 70ZM475 72L560 65Q580 45 610 59Q625 39 642 41L672 36V76Z','#fff0cb');
            for(let j=0;j<38;j++)box(222+rand()*446,12+rand()*107,4+101*rand(),.6+rand()*1.3,'#fff5cb75');
            // Port silhouettes under a wind-streaked evening sky.
            for(let x=0;x<680;x+=9){
                const y=129-rand()*13;
                box(x,y,11,141-y,x%3?'#857d74':'#516d7a');
                if(x>264&&rand()<.27)box(x+2,y-6,3,11,blue);
            }
            for(const x of [329,356,632]){
                place(x,126,0,()=>path('M-7 6L-2 -26 7 6M-20 -19L19 -33 -3 -27 -23 -23Z M-16 -21V-8',null,'#586779',2));
            }
            // Lighthouse echoes the real tower just behind this wall.
            place(291,127,0,()=>{
                path('M-11 0L-6 -49H5L11 0Z',cream,ink,1.3);
                path('M-7 -43H6L8 -32H-8ZM-9 -20H8L10 -9H-10Z',red);
                box(-6,-60,11,12,blue);box(-4,-58,5,8,'#fbb951');
                path('M-9 -60L0 -68 9 -60ZM-11 -50H10L6 -45H-6Z',ink);
                path('M-32 3L-19 -3 -8 -6 15 -5 36 5Z',blue);
            });
            box(0,131,672,93,gradient(131,224,'#269ba3','#147493','#10456e','#122e54'));
            for(let i=0;i<310;i++){
                const x=rand()*690,y=133+rand()*88;
                box(x,y,4+rand()*33,rand()*2+.2,i%3?'#9cddcf55':'#12285762');
            }
            path('M0 161L144 158 105 173 264 160 234 181 422 173 380 190 615 178 538 200 672 185V224H0Z','#11577a');
            // Raking mast and signal flags in the lee of the wheelhouse.
            path('M505 84L490 19M476 35H511M484 51H518M491 24L602 106M492 29L403 101M596 111L591 73',null,ink,1.8);
            path('M490 21L452 17 459 25 453 31 493 32Z',red);dot(484,25,2.1,'#ffd35a');
            path('M490 28Q400 87 324 99M495 33Q537 84 592 82',null,ink,1.15);
            for(let i=0;i<16;i++){
                const t=i/16,dx=324+166*t,dy=99-24*t-47*t*t;
                path('M'+dx+' '+dy+'l7 -2 -2 10Z',[orange,blue,white,red][i%4]);
            }
            // Funnel, three rows of cabin windows and shaded bridge wings.
            path('M371 98L344 60 381 59 410 99Z',red,ink,2);
            path('M346 63L340 55 379 53 386 61Z',ink);
            path('M353 75L392 73 397 80 359 83Z',white);
            path('M309 147L303 119 344 114 344 99 397 93 397 84 457 78 452 65 519 62 548 75 545 88 566 103 562 118 605 120 578 152Z',white,blue,2);
            path('M519 63L548 75 546 88 566 103 562 119 527 127Z','#b2c7b1');
            path('M448 63L518 59 557 73 551 77 517 65 451 69ZM395 83L518 71 552 82 551 87 517 76 396 89ZM339 99L521 84 572 102 565 106 519 90 343 104Z',blue);
            for(const [x,y,n,b,h] of [[460,69,6,8,5],[404,87,10,10,7],[351,106,14,11,9],[314,124,17,10,8]]){
                for(let i=0;i<n;i++){
                    const u=i*(b+1.8);
                    box(x+u,y-u*.077,b,h,ink);
                    if(i%4===2)box(x+u+1,y-u*.077,2,h,'#f8af49');
                }
            }
            path('M526 94L562 106 561 113 528 106ZM526 78L544 84 543 90 526 85Z',ink);
            for(const x of [368,416]){
                place(x,116-(x-368)*.08,-.09,()=>{
                    path('M-17 0V-11H17V0',null,blue,1.4);
                    path('M-21 -5L21 -6 13 3 -13 3Z',orange,'#73351f',1.3);
                });
            }
            // The forward-facing prow rides up out of the foam.
            path('M300 137Q456 134 624 100L593 162 581 175 337 164Z',gradient(108,172,'#245477','#102d49','#192d4c'),ink,2);
            path('M304 135Q461 130 627 97L624 107Q438 139 308 141Z',white);
            path('M579 113L624 106 592 164 571 171Z','#0c223c');
            path('M325 155Q473 170 597 149L583 177 334 166Z',red);
            path('M335 152Q450 162 549 144',null,'#e4b753',2);
            for(let j=0;j<12;j++)dot(346+13*j,145-j*.77,2.3,cream);
            dot(596,119,4,cream);dot(596,119,2.5,ink);
            place(549,136,-.13,()=>type('南 塘 六 号',0,0,12,white,song,'center'));
            path('M201 172Q237 158 280 161L266 152Q307 154 383 169L368 160Q458 176 510 170Q593 158 611 141L598 152Q633 151 657 128L638 156 672 156 672 168Q637 166 547 190L581 174 397 192 461 178 297 178 335 171Z','#9ad8c6');
            path('M351 168L459 175 418 167Q556 180 600 146L589 157 633 149Q595 167 549 174L566 168 432 184Z',white);
            for(let j=0;j<140;j++){
                const x=229+rand()*450,y=152+rand()*47;
                if(y>167||x>580||x<319)dot(x,y,rand()*12,'#fff5caab',rand()*1.4,-.066);
            }
            for(const [x,y,s] of [[565,28,1.08],[611,44,.71],[588,54,.5],[315,27,.53]]){
                place(x,y,-.12,()=>{g.scale(s,s);path('M-21 -3Q-9 -6 0 2Q11 -9 24 -7Q10 -5 1 8Q-6 0 -21 -3Z',ink)});
            }
            place(16,107,-.106,()=>{
                g.transform(1,0,-.1,1,0,0);
                type('月湾夜航',2,4,66,'#bc7035',brush);
                type('月湾夜航',-1,2,66,'#fff4c3',brush);
                type('月湾夜航',-2,0,66,red,brush);
            });
            path('M19 133L251 116 239 150 10 166Z',blue);
            place(130,151,-.071,()=>{
                type('南塘里',-60,0,22,cream,title,'center');
                path('M-20 -6L15 -6 9 -11M18 -1H-17L-11 3',null,cream,2.2);
                type('月湾渡口',71,0,22,cream,title,'center');
            });
            type('月 湾 港 客 运 站',27,201,19,cream,song);
            type('南塘里  ·  冬季班轮',650,208,13,white,song,'right');
            for(const [edge,c,d] of [[3,cream,6],[8,blue,2]]){
                g.strokeStyle=c;g.lineWidth=d;g.strokeRect(edge,edge,672-2*edge,224-2*edge);
            }
            for(const x of [10,662])for(const y of [11,213]){
                dot(x,y,4,'#8b503a');dot(x,y-1,2.5,'#efca89');box(x-2,y-1,4,1,ink);
            }
        },true);
    }
    // A striped mariner's jersey clipped to a line, for passengers waiting between boats.
    function laundry(){
        return sheet('laundry',180,244,620,({g,box,dot,path,place,type,gradient,rand})=>{
            const blue='#134770',milk='#fff6dc';
            box(0,0,180,244,cream);
            box(6,6,168,190,gradient(6,185,'#2272a1','#74c7cb','#dfead8'));
            dot(138,68,27,'#ffcf6c');
            path('M6 102L21 97Q31 76 52 87L87 102ZM103 85L139 79Q154 50 174 57V88Z',milk);
            for(const [x,y] of [[130,106],[151,99],[158,118]]){
                place(x,y,.16,()=>path('M-10 -3Q-4 -5 0 0Q4 -5 11 -3Q4 -2 0 4Q-4 -1 -10 -3Z',blue));
            }
            box(6,161,168,35,'#26829c');
            for(let i=0;i<38;i++)box(6+rand()*157,162+rand()*32,rand()*11,1.6,'#abe7d5');
            path('M93 164H166L157 176H103Z M116 152H148V164H116Z',blue);
            path('M109 157H154V164H109ZM119 145H146V151H119Z',milk);
            box(131,137,11,8,red);
            for(let x=113;x<152;x+=6)box(x,159,3,3,blue);
            path('M6 51Q95 85 174 46',null,ink,2);
            place(70,69,.102,()=>{
                const cloth=new Path2D('M-23 -5L-11 -5Q0 3 12 -5H27L53 19 38 34 27 23Q22 51 36 75Q2 94 -30 84Q-21 52 -24 25L-35 36 -52 18Z');
                g.fillStyle=milk;g.fill(cloth);
                g.save();g.clip(cloth);
                for(let i=0;i<8;i++)place(0,i*12,0,()=>path('M-55 0Q-6 9 54 -3L54 3Q-5 15 -55 6Z',blue));
                path('M26 19L11 65 28 43 26 68 33 87H45V17ZM-24 15L-19 33 -15 18 -20 70 -46 96Z','#1b555966');
                g.restore();g.lineWidth=1.6;g.strokeStyle=blue;g.stroke(cloth);
                path('M-11 -5Q0 16 13 -5',null,'#115f7b',4);
                for(const x of [-21,22]){box(x,-16,6,20,'#995037');box(x+1,-15,3,18,'#f5b05d')}
            });
            place(20,48,-.082,()=>{
                type('海风洗衣',2,2,36,blue,brush);type('海风洗衣',0,0,36,milk,brush);
            });
            type('等船时，洗件衣裳',90,218,19,red,title,'center');
            type('月 湾 港 旅 客 服 务 部',90,235,11,ink,song,'center');
        });
    }
    return {bedroom,calendar,crossing,laundry};
})();
