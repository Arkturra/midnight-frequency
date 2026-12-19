// The parked 07 and the moving cabin share their painted metal and trim.
const NightBus=(()=>{
    const T=THREE,A=Art,S=Surfaces,P=Math.PI;
    const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
    const duration=8.65;
    // Smooth rolled enamel. Wear is aligned with individual panels below.
    const enamel=A.textured(8,64,(g,w,h)=>{
        const tone=g.createLinearGradient(0,0,0,h);
        for(const [y,c] of [[0,'#fffefb'],[.22,'#e8e9eb'],[.57,'#f7f6f2'],[1,'#c4cbd0']])tone.addColorStop(y,c);
        g.fillStyle=tone;g.fillRect(0,0,w,h);
    });
    enamel.userData.finish=.048;
    const alloy=A.textured(8,32,(g,w,h)=>{
        const band=g.createLinearGradient(0,0,0,h);
        for(const [y,c] of [[0,'#838f99'],[.14,'#edf1eb'],[.36,'#c2cace'],[.6,'#838f99'],[1,'#afb6b6']])band.addColorStop(y,c);
        g.fillStyle=band;g.fillRect(0,0,w,h);
    });
    alloy.userData.finish=.105;
    // The body is one editable prop. Coordinates below are relative to its centre,
    // with the nose facing -X and the boarding side facing +Z.
    function exterior(k){
        const {rect:R,text:write,path:line,textured:paint}=A;
        const cream='#c8bda2',jade='#50877e',edge='#223437',seal='#192328',metal='#9da5a1';
        const part=(x,y,z,w,h,d,color,map=null)=>k.box(x,y,z,w,h,d,map,color,0,true);
        const band=(y,h,color,map=enamel,l=9.76,w=2.35)=>part(0,y,0,l,h,w,color,map);
        const pane=(x,y,z,w,h,map,angle=0)=>k.plane(x,y,z,w,h,map,angle);
        const side=(d,x,y,z,w,h,map)=>pane(x,y,z*d,w,h,map,d>0?0:P);
        const end=(d,x,y,z,w,h,map)=>pane(x*d,y,z,w,h,map,d*P/2);
        const decal=(w,h,draw,finish=0)=>{
            const t=paint(w,h,draw);
            if(finish)t.userData.finish=finish;
            return t;
        };
        // A private sequence keeps the marks fixed without changing nearby scenery.
        let seed=7099;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        function wear(w,h,{axles=[],seams=[],sill=false}={}){
            return paint(w,h,g=>{
                const film=g.createLinearGradient(0,0,0,h);
                film.addColorStop(0,'#3f342c38');film.addColorStop(.13,'#64524104');
                film.addColorStop(.62,'#ae906e07');film.addColorStop(1,sill?'#755f4864':'#67534016');
                R(g,0,0,w,h,film);
                // Short rain trails from the window seals, rubbed edges at the joins.
                for(const x of [2,...seams,w-3]){
                    const length=h*(.23+rand()*.39);
                    const stain=g.createLinearGradient(0,0,0,length);
                    stain.addColorStop(0,'#69432a38');stain.addColorStop(1,'#87654900');
                    for(let i=0;i<3;i++)R(g,x+rand()*9-4,0,1+rand()*2,length,stain);
                    R(g,x-2,0,4,1,'#80533672');
                    if(sill){
                        R(g,x,h-10,1,9,'#4b352c55');
                        R(g,x-1,h-5,3,3,'#99684989');
                    }
                }
                // Dust thrown up by tyres is concentrated just outside each wheel arch.
                for(const x of axles){
                    const dirt=g.createRadialGradient(x,55,45,x,55,68);
                    dirt.addColorStop(0,'#61453486');dirt.addColorStop(.31,'#96704c47');dirt.addColorStop(1,'#a07b5400');
                    R(g,x-68,0,136,h,dirt);
                    for(let i=0;i<35;i++){
                        const a=rand()*P,r=48+rand()*8;
                        R(g,x+Math.cos(a)*r,55-Math.sin(a)*r,1+rand()*2,1,'#754c356b');
                    }
                }
                for(let i=0;i<w/31;i++){
                    const x=rand()*w,y=rand()<.5?1+rand()*2:h-2-rand()*3;
                    R(g,x,y,2+rand()*5,1,'#70463088');R(g,x+1,y-1,2+rand()*3,1,'#d9c5a26d');
                }
                if(sill)for(let i=0;i<w/58;i++){
                    const x=rand()*w,y=h*(.49+.43*rand()),b=4+rand()*13;
                    line(g,[[x,y],[x+b,y-1]],'#5137275c');
                    R(g,x+1,y+1,b*.67,1,'#cebf9f91');
                }
            });
        }
        const skirt=wear(768,70,{axles:[162,604],seams:[99,195,289,384,479,575,669],sill:true});
        const brow=wear(768,26,{seams:[99,284,473,675]});
        const ends=wear(184,70,{seams:[48,90,137],sill:true});
        const kickPlates=[0,1].map(()=>wear(40,56,{sill:true}));
        const tread=paint(96,10,g=>{
            R(g,0,0,96,10,'#777971');R(g,0,1,96,2,'#a2a49a');R(g,0,8,96,2,'#505757');
            for(let j=0;j<35;j++)R(g,16+rand()*58,1+rand()*6,1+rand()*7,1,'#eee5cf4d');
            for(const x of [3,91])R(g,x,4,2,2,'#4b4640');
        });
        function windowBase(g,w,h){
            const sky=g.createLinearGradient(0,0,0,h);
            sky.addColorStop(0,'#142330');sky.addColorStop(.6,'#495d69');sky.addColorStop(1,'#263743');
            g.fillStyle=sky;g.fillRect(0,0,w,h);
            R(g,0,0,w,6,'#101d25');R(g,0,h-6,w,6,'#16252b');
        }
        function glint(g,w,h){
            for(const [x,b] of [[.16,.032],[.225,.11],[.83,.061]]){
                line(g,[[x*w,0],[(x+b)*w,0],[(x+b-.21)*w,h],[(x-.21)*w,h]],'#bcdeec10',true);
            }
            const haze=g.createLinearGradient(0,h*.66,0,h);
            haze.addColorStop(0,'#aa9b8200');haze.addColorStop(1,'#95826843');
            R(g,0,h*.66,w,h*.34,haze);
            for(const x of [1,w-4])R(g,x,0,3,h,'#b09e8122');
        }
        const windows=[0,1,2].map(n=>decal(72,84,(g,w,h)=>{
            windowBase(g,w,h);
            R(g,6,7,60,4,'#fed69a');R(g,9,7,54,2,'#ffedbf');
            R(g,0,16,w,2,'#7f7358');
            const post=n===1?16:49;
            R(g,post,12,2,56,'#c89b62');
            for(const x of [[12,40],[20,52],[28,58]][n]){
                R(g,x,17,1,9,'#d2b380');
                line(g,[[x,26],[x-3,30],[x+3,30],[x,26]],'#bca889',false,1);
            }
            for(const x of [-14+n*5,19+n*5,52+n*5]){
                R(g,x,56,30,24,'#192e37');R(g,x+2,54,26,20,'#2e4950');
                R(g,x+4,53,22,2,'#92856a');R(g,x+5,58,20,13,'#385860');
            }
            glint(g,w,h);
        },.148));
        const windshield=decal(176,104,(g,w,h)=>{
            windowBase(g,w,h);
            for(const x of [5,94]){
                R(g,x,6,77,5,'#726859');R(g,x+4,6,69,3,'#ffe3ab');
                R(g,x+12,11,2,57,'#b49a70');R(g,x+52,11,2,64,'#786c57');
                R(g,x+17,51,32,30,'#283d46');R(g,x+20,48,26,3,'#b59e74');
            }
            R(g,0,79,w,25,'#1b2a30');
            R(g,74,62,18,20,'#42655f');R(g,73,60,20,5,'#758481');
            R(g,12,62,43,18,'#dec99c');write(g,'末 班',16,76,14,'#863d30',true,'SimSun');
            g.strokeStyle='#111e27';g.lineWidth=3;g.beginPath();g.arc(129,82,15,P,2*P);g.stroke();
            glint(g,w,h);
            for(const x of [7,94]){
                line(g,[[x+50,98],[x+32,84]],'#0c1821',false,3);
                line(g,[[x+4,86],[x+64,81]],'#111d27',false,3);
            }
        },.16);
        const rear=decal(144,70,(g,w,h)=>{
            windowBase(g,w,h);
            for(let x=5;x<w;x+=36){
                R(g,x,43,31,25,'#21353e');R(g,x+5,42,20,2,'#968971');
            }
            for(let y=9;y<63;y+=7)R(g,0,y,w,1,'#bca99448');
            R(g,8,7,28,20,'#152a2d');write(g,'07',11,23,18,'#ffd48d',true,'Consolas');
            glint(g,w,h);
        },.16);
        const route=paint(224,40,(g,w,h)=>{
            R(g,0,0,w,h,'#172e2e');R(g,0,0,56,h,'#25463e');
            R(g,55,4,1,32,'#c79759');g.textAlign='center';
            write(g,'07',27,32,34,'#ffce74',true,'Consolas');
            write(g,'南 塘 里',140,32,30,'#ffe5a9',true,'SimSun');
        });
        const fleet=paint(208,32,g=>{
            for(let j=0;j<3;j++)R(g,4+j*4,7+j*7,33-j*4,4,'#e2ca90');
            write(g,'城市公交',44,25,23,'#f6eccb',true,'SimSun');
            R(g,147,5,1,22,'#aec9b4');write(g,'07',161,26,26,'#ffe3a1',true,'Consolas');
            for(let j=0;j<23;j++)g.clearRect(Math.floor(rand()*132),Math.floor(rand()*30),1+Math.floor(rand()*3),1);
        });
        const plate=paint(96,28,(g,w,h)=>{
            R(g,0,0,w,h,'#3e361e');R(g,2,2,w-4,h-4,'#e3a44d');g.textAlign='center';
            write(g,'A·09907',48,21,20,'#342b21',true,'Consolas');
        });
        const wheel=decal(64,64,g=>{
            function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,P*2);g.fill()}
            disk(32,32,33,'#40484e');disk(32,32,30,'#b1b6af');disk(32,33,27,'#646d70');
            disk(32,32,18,'#abb0a6');
            for(let j=0;j<8;j++){
                const x=Math.sin(j*P/4),y=Math.cos(j*P/4);
                disk(32+x*22,32+y*22,4,'#253039');disk(32+x*13,32+y*13,2,'#4e5653');
            }
            disk(32,32,9,'#4c5555');disk(32,31,8,'#979e98');
            g.strokeStyle='#81654c81';g.lineWidth=2;g.beginPath();g.arc(32,32,29,.36,4.35);g.stroke();
            for(let j=0;j<8;j++){
                const a=P*j/4;
                disk(32+Math.sin(a)*13,33+Math.cos(a)*13,2.5,'#79472559');
            }
        },.083);
        function doors(x){
            part(x,1.484,1.195,1.191,2.368,.039,seal);
            for(const d of [-1,1]){
                const cx=x+d*.286;
                part(cx,1.5,1.221,.524,2.24,.027,metal,alloy);
                part(cx,1.923,1.239,.467,1.33,.018,seal);
                pane(cx,1.923,1.253,.409,1.235,windows[d+1]);
                part(cx,.811,1.237,.456,.787,.015,jade,enamel);
                k.plane(cx,.745,1.251,.451,.645,kickPlates[d>0?1:0],0,false,true);
                part(cx,1.132,1.249,.456,.128,.012,cream,enamel);
                part(cx,1.537,1.261,.46,.04,.024,'#d6a969',alloy);
            }
            part(x,.324,1.22,1.154,.087,.092,metal,alloy);
            pane(x,.324,1.27,1.144,.08,tread);
        }
        function flanks(d){
            k.plane(0,.761,d*1.186,9.752,.888,skirt,d>0?0:P,false,true);
            k.plane(0,2.822,d*1.18,9.752,.335,brow,d>0?0:P,false,true);
            for(let i=0;i<8;i++){
                const x=-4.2+i*1.2;
                if(d===1&&(i===0||i===4)){doors(x);continue}
                part(x,1.963,d*1.193,1.144,1.329,.036,seal);
                side(d,x,1.963,1.218,1.066,1.232,windows[i%3]);
                part(x,2.248,d*1.222,1.093,.046,.023,metal,alloy);
                part(x,2.214,d*1.221,1.093,.022,.021,seal);
            }
            k.plane(-1.1,.816,1.191*d,1.989,.306,fleet,d>0?0:P,false,true);
            // Motor access grilles and the pressed seams of the luggage panels.
            for(const x of [1.35,1.91,3.59,4.69])part(x,.786,d*1.192,.019,.453,.01,edge);
            for(let j=0;j<6;j++)part(4.14,.66+.057*j,d*1.197,.868,.029,.018,edge);
            for(const x of [-3.512,1.56,4.55])part(x,.562,d*1.199,.13,.052,.025,'#eea354');
            for(const x of [-2.817,2.795]){
                const disc=(r,z,col,map=null)=>k.add(new T.CircleGeometry(r,20),x,.515,z*d,d<0?P:0,map,col,true);
                // Clip the arch at the skirt, leaving just the tyre against the street.
                const arch=(inner,outer,z,col)=>k.add(new T.RingGeometry(inner,outer,14,1,-.34,P+.68),
                    x,.515,z*d,d<0?P:0,null,col,true);
                arch(0,.598,1.204,seal);
                arch(.565,.599,1.211,'#51514a');
                k.add(new T.CylinderGeometry(.513,.513,.279,20).rotateX(P/2),x,.515,d*1.122,0,null,'#151b23',true);
                disc(.44,1.266,'#20262b');disc(.371,1.27,'#10181e');disc(.319,1.275,'#ccdad9',wheel);
            }
        }
        k.local(10,7.18,0,()=>{
            // Thin wraparound lines follow the panels through the front and rear corners.
            band(.68,.71,jade);
            band(.389,.159,'#234849',enamel,9.77,2.364);
            band(.489,.041,'#e1cd96',enamel,9.772,2.364);
            band(1.153,.236,cream);
            band(1.06,.04,'#e1b375',enamel,9.772,2.364);
            band(1.238,.068,seal,null,9.788,2.392);
            band(1.259,.021,metal,alloy,9.795,2.399);
            band(1.964,1.394,'#27363c',null,9.728,2.378);
            band(2.837,.377,cream);
            band(3.02,.056,metal,alloy,9.79,2.402);
            band(3.084,.088,'#afa996',enamel,9.69,2.303);
            band(3.144,.061,'#b6b09f',enamel,9.49,2.109);
            for(const x of [-1.9,1.67]){
                part(x,3.206,0,1.234,.088,1.203,metal,alloy);
                part(x,3.26,0,1.106,.049,1.109,'#9fa49c',enamel);
            }
            flanks(1);flanks(-1);
            // Split windscreen, gasket, roll sign, rear window and engine hatch.
            part(-4.878,1.957,0,.067,1.378,2.289,seal);
            end(-1,4.919,1.957,0,2.197,1.301,windshield);
            part(-4.933,1.947,0,.028,1.346,.052,seal);
            part(-4.89,2.827,0,.056,.365,2.096,edge);
            end(-1,4.924,2.827,0,1.998,.333,route);
            part(4.869,1.946,0,.076,1.406,2.332,cream,enamel);
            part(4.91,2.043,0,.038,1.082,2.177,seal);
            end(1,4.936,2.043,0,2.096,.992,rear);
            part(4.899,.866,0,.041,.592,1.624,edge);
            for(let j=0;j<7;j++)part(4.926,.665+j*.071,0,.026,.039,1.534,jade,enamel);
            part(-4.887,.762,0,.048,.391,1.03,edge);
            for(let i=0;i<5;i++)part(-4.916,.621+.068*i,0,.023,.021,.987,metal,alloy);
            for(const d of [-1,1]){
                k.plane(4.895*d,.761,0,2.341,.888,ends,d*P/2,false,true);
                part(4.913*d,.359,0,.156,.172,2.324,seal);
                part(4.959*d,.414,0,.081,.046,2.315,metal,alloy);
                part(4.958*d,.498,0,.098,.193,.569,seal);
                end(d,5.016,.499,0,.512,.149,plate);
                part(-4.866,2.553,d*1.254,.084,.056,.495,edge);
                part(-4.928,2.36,d*1.456,.149,.419,.184,seal);
                part(-4.847,2.36,d*1.456,.016,.353,.149,metal,alloy);
                part(-4.893,.767,d*.835,.07,.364,.576,seal);
                part(-4.932,.778,d*.835,.023,.288,.53,metal,alloy);
                part(-4.955,.788,d*.78,.035,.208,.369,'#ffe5ad');
                part(-4.955,.788,d*1.037,.035,.208,.083,'#ed923e');
                part(4.904,.806,d*.994,.092,.611,.234,seal);
                ['#ab3431','#f4d9a4','#e04938','#e89844'].forEach((c,i)=>
                    part(4.963,.598+.136*i,d*.994,.034,.113,.18,c));
            }
        });
        for(const d of [-1,1]){
            k.glow(4.95,.79,7.18+d*.78,1.55,1.13,'#ffc892',.56);
            for(const axle of [7.183,12.795])k.surfaceShadow(axle,7.18+d*1.151,1.63,.79,.89);
        }
        k.solid(10,7.18,9.86,2.5);
        k.surfaceShadow(10,7.18,13.7,4.45,.83);
    }
    function create(){
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,4/3,.032,104);
        scene.background=new T.Color('#314657');
        scene.fog=new T.FogExp2('#324959',.029);
        const city=new T.Group(),cabin=new T.Group();
        scene.add(city,cabin,new T.HemisphereLight('#d4e4eb','#9a8471',1.33));
        const lamp=new T.PointLight('#ffd098',10,6.8,1.74);
        lamp.position.set(.45,2.63,-.3);scene.add(lamp);
        const passing=new T.PointLight('#ffae58',4,5,1.8);
        scene.add(passing);
        const materials=new Map();
        function mesh(parent,geo,x,y,z,col,tex,glow=false){
            const unlit=parent===city||glow;
            const key=[col,tex?.uuid,unlit].join('-');
            if(!materials.has(key)){
                const settings={color:col,map:tex||null};
                materials.set(key,unlit?new T.MeshBasicMaterial(settings):new T.MeshLambertMaterial(settings));
            }
            const m=new T.Mesh(geo,materials.get(key));
            m.position.set(x,y,z);parent.add(m);
            return m;
        }
        const box=(x,y,z,w,h,d,c,tex,bright=false,group=cabin)=>mesh(group,new T.BoxGeometry(w,h,d),x,y,z,c,tex,bright);
        const street=(x,y,z,w,h,d,c,tex)=>box(x,y,z,w,h,d,c,tex,true,city);
        const pane=(x,y,z,w,h,tex,rot=0,group=cabin)=>{
            const p=mesh(group,new T.PlaneGeometry(w,h),x,y,z,'#ffffff',tex,true);
            p.rotation.y=rot;return p;
        };
        const pole=(x,y,z,r,h,c,axis='y')=>{
            const post=mesh(cabin,new T.CylinderGeometry(r,r,h,9),x,y,z,c);
            if(axis==='x')post.rotation.z=P/2;
            if(axis==='z')post.rotation.x=P/2;
            return post;
        };
        const label=(title,sub,bg,fg,wd=240)=>A.textured(wd,64,(g,w,h)=>{
            A.rect(g,0,0,w,h,bg);g.textAlign='center';
            A.text(g,title,w/2,sub?37:44,Math.min(33,(w-11)/title.length),fg,true,'SimSun');
            if(sub)A.text(g,sub,w/2,56,14,fg,true,'Consolas');
        });
        const fabric=[0,1].map(i=>A.textured(64,64,(g,w,h)=>{
            A.rect(g,0,0,w,h,i?'#538885':'#538c89');
            for(let j=0;j<8;j++)for(let i=0;i<8;i++){
                const x=i*8+4*(j%2),y=j*8;
                A.path(g,[[x,y+4],[x+3,y],[x+5,y+2]],j%3?'#a6b9a4':'#d5ab74',false,1);
            }
            // The nap has flattened in the middle, while the darker piping survives.
            const x=i?35:29,fade=g.createRadialGradient(x,35,2,x,35,30);
            fade.addColorStop(0,'#b3b59b78');fade.addColorStop(1,'#b3b59b00');
            A.rect(g,0,0,w,h,fade);
            g.lineWidth=2;g.strokeStyle='#1f433e8a';g.strokeRect(1,1,62,62);
            for(let j=3;j<60;j+=4){
                A.rect(g,j,2,2,1,'#eee3c262');A.rect(g,j,61,2,1,'#eee3c262');
            }
            for(let i=1;i<h;i+=2)A.rect(g,0,i,w,1,'#18394b19');
        }));
        const route=A.textured(320,60,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#d2c79e');A.rect(g,0,0,53,h,'#30645b');
            A.text(g,'07',7,43,34,'#ffefc0',true,'Consolas');
            A.rect(g,68,42,237,3,'#80402a');
            ['千禧街口','石桥','沿河路','南塘里'].forEach((s,i)=>{
                const x=86+i*67;g.textAlign='center';
                A.text(g,s,x,28,14,'#2d5045',true,'SimSun');
                A.rect(g,x-4,39,9,9,'#af5235');A.rect(g,x-2,41,5,5,'#f6e9c8');
            });
        });
        const destination=label('07　南 塘 里','NANTANG   /   00:17','#26332c','#ffcb79');
        const returning=label('07　千 禧 街 口','QIANXI   /   00:17','#26332c','#ffcb79');
        const iron='#697271',cream='#d9c59f',gold='#d99f50',trim='#293a39';
        const rubber=S.rubber.clone();rubber.wrapT=rubber.wrapS=T.RepeatWrapping;rubber.repeat.set(2,6);
        box(0,-.086,0,3.16,.172,6,'#6b706a',rubber);
        box(0,2.724,0,3.21,.16,6.09,cream,enamel);
        box(0,2.393,-2.929,3.18,.52,.174,cream,enamel);
        box(0,.408,-2.927,3.19,.83,.181,'#49645e',enamel);
        box(0,.852,-2.775,3.17,.098,.424,trim,alloy);
        box(0,2.123,-2.91,3.17,.069,.117,trim);
        box(-.19,1.503,-2.923,.049,1.3,.081,trim);
        const board=pane(-.13,2.369,-2.818,1.46,.377,destination);
        box(-.13,2.368,-2.841,1.532,.433,.042,trim);
        pane(1.025,2.366,-2.821,.724,.302,label('禁　烟','','#ece0bf','#8c3828',108));
        for(let j=0;j<6;j++)box(-1.14,2.247+.049*j,-2.816,.449,.022,.052,'#4b534f');
        for(const d of [-1,1]){
            const left=d<0;
            box(d*1.563,2.387,0,.126,.556,6,cream,enamel);
            box(d*1.563,.411,left?0:.68,.126,.838,left?6:4.66,'#53887c',enamel);
            box(d*1.496,.768,left?0:.68,.015,.032,left?6:4.66,iron,alloy);
            for(const y of [.841,2.105])box(d*1.52,y,left?0:.68,.099,.084,left?6:4.66,trim);
            for(const z of [-2.922,-1.658,-.223,1.209,2.746]){
                box(d*1.53,1.483,z,.142,1.34,.106,iron,alloy);
                box(d*1.452,1.48,z,.023,1.33,.053,trim);
            }
            box(d*1.512,1.837,left?0:.68,.078,.054,left?6:4.66,iron);
            box(d*1.067,2.625,0,.201,.065,5.96,iron);
            for(let j=0;j<3;j++){
                const z=-1.98+j*1.91;
                box(d*1.067,2.579,z,.106,.037,1.61,'#ffefc3',null,true);
                pane(d*1.494,2.34,z,1.27,.31,j===0?route:Prints.get('bus',j-1+(d>0?2:0)),-d*P/2);
            }
            pole(d*.627,2.357,.311,.029,4.735,gold,'z');
            for(const z of [-1.657,1.207]){
                pole(d*.621,1.317,z,.03,2.624,gold);
                for(const y of [.16,1.114,2.34])pole(d*.621,y,z,.042,.102,trim);
            }
            for(const [j,z] of [-.537,.895,2.326].entries()){
                const x=d*1.093;
                box(x,.24,z,.61,.472,.47,iron,enamel);
                const cloth=fabric[(j+Number(left))%2];
                box(x,.518,z,.866,.123,.646,'#a7b1a1',cloth);
                box(x,.969,z+.284,.875,.982,.149,'#497a76',S.seatMetal[j]).rotation.x=.095;
                box(x,1.024,z+.352,.766,.708,.108,'#b0c5bb',cloth).rotation.x=.095;
                for(const side of [-1,1])pole(x+side*.253,1.49,z+.35,.022,.208,iron);
                pole(x,1.589,z+.35,.034,.54,gold,'x');
            }
            box(d*.537,.007,0,.046,.012,5.92,'#d49b4f');
        }
        // Driver's seat, wheel, fare box and the paper slip clipped over the dash.
        box(-1.007,.55,-2.29,1,.703,.69,'#333f42',enamel);
        box(-.978,1.033,-2.486,.413,.224,.11,'#1f2f33');
        for(let n=0;n<5;n++)box(-1.118+.071*n,1.058,-2.423,.038,.033,.023,n===1?'#ffb050':'#a0e0aa',null,true);
        const wheel=mesh(cabin,new T.TorusGeometry(.29,.029,6,20),-.966,1.084,-2.175,'#1d2d30');
        wheel.rotation.x=1.02;
        pole(-.966,.896,-2.296,.052,.395,trim).rotation.x=.52;
        box(-1.01,.931,-1.644,.739,1.031,.172,'#5a4438',S.linen);
        box(-1.01,1.43,-1.64,.644,.237,.182,'#cbc3ac',S.linen);
        box(.368,.629,-2.06,.499,1.259,.411,'#45796e',enamel);
        box(.368,1.211,-2.06,.54,.2,.439,'#677e7b',alloy);
        box(.368,1.109,-2.06,.514,.026,.425,trim);
        box(.368,1.211,-1.836,.331,.043,.015,trim);
        pane(.368,.949,-1.849,.424,.247,label('投币 壹元','NO CHANGE','#d4b575','#7f392b',110));
        pane(-.442,.992,-2.62,.338,.179,label('00:17','','#142727','#f4a462',96));
        box(-.442,.966,-2.658,.373,.228,.059,trim);
        const straps=[];
        for(const d of [-1,1])for(const z of [-1.061,-.351,.46,1.12]){
            const hook=new T.Group();cabin.add(hook);hook.position.set(d*.627,2.344,z);
            box(0,-.135,0,.045,.27,.041,'#806147',null,false,hook);
            mesh(hook,new T.TorusGeometry(.093,.023,6,10),0,-.345,0,'#e4bb79');
            straps.push(hook);
        }
        // Doors slide apart along the side of the vehicle when it reaches the kerb.
        const doors=[];
        for(const d of [-1,1]){
            const panel=new T.Group();panel.position.x=1.515;cabin.add(panel);
            box(0,.385,0,.085,.77,.615,'#45655c',enamel,false,panel);
            box(-.045,.672,0,.014,.026,.594,iron,alloy,false,panel);
            box(-.045,.053,0,.014,.106,.594,trim,null,false,panel);
            for(const sign of [-1,1])box(0,1.426,.282*sign,.072,1.363,.051,trim,null,false,panel);
            box(0,1.407,0,.072,.066,.581,gold,null,false,panel);
            doors.push({panel,d});
        }
        const blades=[];
        for(const x of [-.9,.656]){
            const wiper=new T.Group();wiper.position.set(x,.896,-2.94);cabin.add(wiper);
            box(.088,.394,0,.024,.822,.025,'#101818',null,false,wiper).rotation.z=-.223;
            box(.18,.715,0,.031,.725,.021,'#101818',null,false,wiper).rotation.z=.13;
            blades.push(wiper);
        }
        // Shop fronts are spaced in world units. The river and tower blocks drift more slowly in perspective.
        const blacktop=S.asphalt.clone();blacktop.wrapS=blacktop.wrapT=T.RepeatWrapping;blacktop.repeat.set(3,21);
        street(0,-.912,-52,12,.211,149,'#53626a',blacktop);
        for(let i=0;i<24;i++)street(-1.846,-.801,10-i*5.33,.106,.018,2.63,'#b1aa86');
        street(21,-1.59,-50,30,.2,145,'#1a3548');
        for(const d of [-1,1]){
            street(d*5.836,-.798,-52,2.11,.31,149,'#646b6c',S.paving);
            for(let j=0;j<43;j++)street(d*4.813,-.681,9-j*3,.151,.119,2.965,j%2?'#afa282':'#414b4c');
        }
        for(const y of [-.19,.29])street(6.37,y,-54,.081,.066,144,'#9ca59a');
        for(let j=0;j<42;j++)street(6.37,-.172,9-j*3.24,.111,.97,.101,'#889589');
        const towers=Array.from({length:4},(_,k)=>A.textured(96,160,(g,w,h)=>{
            A.rect(g,0,0,w,h,['#273241','#253542','#323a41','#2a3346'][k]);
            for(let i=0;i<7;i++)for(let j=0;j<12;j++){
                const c=A.rand()>.53?['#dec48d','#9eb9bb','#d88a59'][j%3]:'#121f2f';
                A.rect(g,4+13*i,4+13*j,7,7,c);A.rect(g,7+13*i,4+13*j,1,7,'#334352');
            }
        }));
        const ads=['录像出租','工人影院','东风招待所','文具百货','新华照相','沿河路','大众理发','红星小卖部'];
        for(let j=0;j<18;j++){
            const z=10-j*7.29;
            street(-10,4,z,6,12,7.21,'white',towers[j%4]);
            street(-7.03,.46,z,.312,2.253,6.87,'#58666b',S.vent);
            pane(-6.862,1.911,z,5.87,.791,label(ads[j%8],'',j%2?'#82513c':'#366863','#eedcb5'),P/2,city);
            const h=6+A.rand()*16;
            street(26+A.rand()*7,h/2-2,z,8,h,7.25,'#c0d8ed',towers[j%4]);
            for(let i=0;i<4;i++)street(11+i*2,-1.475,z,.48+A.rand()*2,.026,.073,j%2?'#9f8564':'#6999ac');
        }
        const reflection=A.textured(256,128,(g,w,h)=>{
            A.rect(g,0,0,w,h,'#1a3441');
            for(let i=0;i<28;i++){
                const x=A.rand()*w;
                const c=['#d4935e','#a9cae7','#edc599'][i%3];
                g.globalAlpha=.11+A.rand()*.31;
                for(let k=0;k<34;k++){
                    const y=A.rand()**2*h;
                    A.rect(g,x+A.rand()*5-3,y,1+A.rand()*4,.77+A.rand()*.67,c);
                }
            }
            g.globalAlpha=1;
        },true);
        reflection.repeat.set(1,9);
        const water=mesh(city,new T.PlaneGeometry(18,140),15,-1.427,-50,'#ffffff',reflection);
        water.rotation.x=-P/2;
        const halo=A.textured(64,64,g=>{
            const fall=g.createRadialGradient(32,32,0,32,32,32);
            fall.addColorStop(0,'#ffc977bb');fall.addColorStop(.24,'#ffb66746');fall.addColorStop(1,'#eb974800');
            g.fillStyle=fall;g.fillRect(0,0,64,64);
        });
        for(let i=0;i<12;i++){
            const z=8-i*10.6;
            street(4.98,2.14,z,.129,5.85,.129,'#464d4e');
            street(4.323,5.054,z,1.44,.133,.135,'#69757b');
            street(3.839,4.94,z,.613,.158,.283,'#ffdfab');
            const light=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
            light.position.set(3.839,4.91,z);light.scale.set(4.8,4.8,1);city.add(light);
            const pool=mesh(city,new T.PlaneGeometry(6,10),3.7,-.788,z,'#f0c489',halo);
            pool.material.transparent=true;pool.material.depthWrite=false;pool.rotation.x=-P/2;
        }
        const shelter=new T.Group();city.add(shelter);shelter.position.set(5.46,0,-60.6);
        for(const d of [-1,1])box(0,1,d*1.84,.092,3.33,.092,'#7b8377',null,true,shelter);
        box(0,1.782,0,.185,.795,3.88,'#45605f',null,true,shelter);
        box(0,2.64,0,1.27,.106,4.25,'#405050',null,true,shelter);
        const arrival=pane(-.107,1.782,0,3.74,.736,destination,-P/2,shelter);
        const rainTex=A.textured(256,128,(g,w,h)=>{
            for(let i=0;i<410;i++){
                const x=A.rand()*w,y=A.rand()*h;
                A.rect(g,x,y,1,1+A.rand()*4,'#aac1cf66');A.rect(g,x,y,1,1,'#f8e5b880');
            }
        });
        const wet=new T.Mesh(new T.PlaneGeometry(3.11,1.29),new T.MeshBasicMaterial({map:rainTex,transparent:true,depthWrite:false}));
        wet.position.set(0,1.489,-2.979);cabin.add(wet);
        const rightWindow=wet.clone();rightWindow.position.set(1.573,1.482,-.24);rightWindow.rotation.y=-P/2;
        cabin.add(rightWindow);
        const flecks=[];
        for(let i=0;i<350;i++)flecks.push(A.rand()*19-8,A.rand()*8-1,1-A.rand()*19);
        const snowGeo=new T.BufferGeometry();
        snowGeo.setAttribute('position',new T.Float32BufferAttribute(flecks,3));
        const snow=new T.Points(snowGeo,new T.PointsMaterial({size:.044,color:'#dbebed',transparent:true,opacity:.73}));
        scene.add(snow);
        // The asphalt and both raised pavements travel together past the bus.
        const verge=new T.PlaneGeometry(13.78,128,5,1).rotateX(-P/2);
        const edges=[-6.89,-4.84,-4.78,4.78,4.84,6.89];
        for(let i=0;i<verge.attributes.position.count;i++){
            const x=edges[i%edges.length];
            verge.attributes.position.setX(i,x).setY(i,Math.abs(x)>4.8?-.635:-.795);
            verge.attributes.uv.setX(i,x/13.78+.5);
        }
        const drifts=new T.Mesh(verge,new T.MeshBasicMaterial({
            transparent:true,depthWrite:false,alphaTest:.045,color:'#a5b7cd'
        }));
        drifts.position.z=-54;drifts.renderOrder=-1;
        city.add(drifts);
        function update(t,to,weather){
            const progress=T.MathUtils.clamp((t-.54)/7.13,0,1);
            const speed=Math.sin(progress*P),distance=58.55*(1-Math.cos(progress*P))*.5;
            const outbound=to==='river';
            board.material.map=arrival.material.map=outbound?destination:returning;
            city.position.z=distance;
            passing.position.set(2.47,2.1,((distance+8)%10.6)-5.3);
            passing.intensity=4.2+5*speed;
            const door=1-ease(t,.025,.64)+ease(t,7.82,8.45);
            for(const {panel,d} of doors)panel.position.z=-2.298+d*(.313+.476*door);
            const sway=.025*Math.sin(t*3.3)*speed+.031*Math.sin(progress*2*P);
            cabin.rotation.z=sway*.32;cabin.position.y=.008*Math.sin(t*13)*speed;
            straps.forEach((hook,i)=>{hook.rotation.z=sway*2.26;hook.rotation.x=.193*Math.cos(progress*P)*speed+.047*Math.sin(5*t+i*.74)});
            wheel.rotation.z=.29*Math.sin(t*1.59)*speed;
            wet.visible=rightWindow.visible=weather==='rain';
            reflection.offset.x=.002*Math.sin(4*t);
            for(const wiper of blades)wiper.rotation.z=wet.visible?-.27-.846*Math.cos(3.62*t):-.99;
            drifts.visible=snow.visible=weather==='snow';
            if(snow.visible){
                if(!drifts.material.map)drifts.material.map=S.snowMap(-6.89,-118,13.78,128,(x,z)=>{
                    if(x>4.8&&Math.abs(z+60.6)<2.1)return 1;
                    const curb=Math.abs(Math.abs(x)-4.81);
                    return (Math.abs(x)<4.8?.73:.59)-.29*Math.max(0,1-curb/1.46);
                });
                const v=snowGeo.attributes.position;
                for(let i=0;i<v.count;i++)v.setXYZ(i,flecks[3*i]+.36*Math.sin(t+i),7-(8-flecks[3*i+1]+1.43*t)%8,1-(1-flecks[3*i+2]+190-distance)%19);
                v.needsUpdate=true;
            }
            const glance=ease(t,1.26,3.49)-ease(t,4.27,6.59),stop=ease(t,6.92,8.39);
            camera.position.set(.044+sway+.323*glance,1.574+.011*speed*Math.sin(12*t),1.198-.634*ease(t,0,6.9)-.93*stop);
            camera.rotation.order='YXZ';
            camera.rotation.set(.032-.063*glance+.063*stop,-.052-1.088*glance-.97*stop,.009*Math.sin(t*4)*speed);
            return speed;
        }
        return {scene,camera,update};
    }
    return {create,exterior,duration};
})();
