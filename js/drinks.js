// The shelf, dispensing tray and hand use the same local grip and can geometry.
const DrinkCans=(()=>{
    const A=Art,T=THREE,P=Math.PI,R=A.rect,L=A.path;
    function ink(g,str,x,y,size,c,font='SimSun,serif'){
        g.save();g.textAlign='center';A.text(g,str,x,y,size,c,true,font);g.restore();
    }
    function oval(g,x,y,w,h,c){
        g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,P*2);g.fill();
    }
    function roundel(g,x,y,r){
        g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,P*2);g.clip();
        R(g,-r,-r,r*2,r*2,'#ffffff');
        for(const c of ['#ef2335','#123697']){
            g.beginPath();g.moveTo(-r,0);g.bezierCurveTo(-r*.25,-r*.71,r*.13,r*.45,r,0);
            g.lineTo(r,-r);g.lineTo(-r,-r);g.fillStyle=c;g.fill();g.rotate(P);
        }
        g.restore();
    }
    function colaLabel(g){
        for(let j=0;j<6;j++){
            g.strokeStyle=j%2?'#92dafe':'#1a8ee9';g.lineWidth=j%2?2:5;
            g.beginPath();g.moveTo(-129,192+9*j);
            g.bezierCurveTo(-59,253+8*j,50,182+10*j,129,173+6*j);g.stroke();
        }
        oval(g,2,93,62,62,'#002268');oval(g,0,90,62,62,'#e5fbff');roundel(g,0,90,57);
        g.save();g.transform(1,-.067,-.18,1,34,0);
        ink(g,'PEPSI',2,198,41,'#04226a','Arial Black, Arial');
        ink(g,'PEPSI',0,194,41,'#ffffff','Arial Black, Arial');g.restore();
        ink(g,'百事可乐',1,246,28,'#0e2666','SimHei,sans-serif');ink(g,'百事可乐',0,244,28,'#f4fdff','SimHei,sans-serif');
    }
    function stationLabel(g,pixel,name){
        const light=pixel?'#a5faff':'#fff0d3',dark=pixel?'#1e3a73':'#78254b';
        for(let j=0;j<3;j++){
            g.strokeStyle=light;g.lineWidth=5-j;
            g.beginPath();g.moveTo(-130,117-10*j);
            g.bezierCurveTo(-96,142-12*j,82,59-11*j,132,95-10*j);g.stroke();
        }
        oval(g,0,96,68,65,light);oval(g,0,96,59,57,dark);
        if(pixel){
            // Test colour bars in a rounded CRT bezel.
            R(g,-43,67,86,55,light);R(g,-39,71,78,44,'#152e52');
            ['#fff7d9','#ffd46c','#7ae7f4','#72dba5','#ec80ba','#fc796f','#6d86e0']
                .forEach((c,i)=>R(g,-35+i*10,74,10,34,c));
            R(g,-20,126,40,4,light);
        }else{
            for(let i=0;i<3;i++)oval(g,0,96,52-i*5,50-i*5,i%2?'#af5474':dark);
            L(g,[[-19,115],[-19,79],[24,68],[24,107]],light,false,7);
            L(g,[[-18,87],[23,76]],light,false,6);
            oval(g,-30,116,14,10,light);oval(g,14,108,14,10,light);
        }
        g.save();g.translate(0,182);g.rotate(-.107);
        R(g,-128,-29,256,60,light);R(g,-128,-35,256,3,light);
        g.transform(1,0,-.09,1,0,0);ink(g,name,0,16,44,dark,'SimHei,sans-serif');
        g.restore();
        ink(g,pixel?'AQUA   /   02':'PINK  SIGNAL',0,239,21,light,'Arial');
    }
    const drinkTemplates=new Map();
    function make(index){
        if(drinkTemplates.has(index))return drinkTemplates.get(index).clone();
        const can=new T.Group(),tea=index===1,cola=index==='cola';
        const station=index==='signal'||index==='aqua',pixel=index==='aqua';
        can.name=station?(pixel?'像素汽水':'音乐汽水'):cola?'冰可乐':tea?'旭日升':'健力宝';
        if(station)can.userData.stationDrink=index;
        can.userData.vended=cola;
        const wrap=A.textured(512,300,(g,w,h)=>{
            const base=g.createLinearGradient(0,0,0,h);
            (pixel?['#1a547c','#36badb','#1675ac','#173c70']:station?['#bf3060','#f888a9','#d85683','#8c274d']:
                cola?['#065abd','#1187dd','#0639a2','#011c63']:tea?['#102b65','#1b64b2','#003c8c','#12265d']:['#d23313','#ff9f11','#fa5a0a','#db2c12'])
                .forEach((c,i)=>base.addColorStop(i/3,c));
            R(g,0,0,w,h,base);
            for(const x of [128,384]){
                g.save();g.translate(x,0);
                if(station)stationLabel(g,pixel,can.name);
                else if(cola)colaLabel(g);
                else if(tea){
                    for(let i=0;i<21;i++){
                        const a=i*P/20;
                        L(g,[[0,115],[-Math.cos(a)*99,115-Math.sin(a)*91]],'#a0e6ff75',false,2);
                    }
                    oval(g,0,106,59,59,'#fff6ab');oval(g,0,106,55,55,'#ffbf1d');
                    for(let y=81;y<109;y+=7)R(g,-52,y,104,3,'#fb6b15');
                    L(g,[[-124,105],[124,79],[124,157],[-124,183]],'#ffe58a',true);
                    L(g,[[-124,110],[124,84],[124,152],[-124,178]],'#c7251e',true);
                    for(let i=0;i<3;i++)L(g,[[-123,190+8*i],[-72,205+8*i],[71,226+8*i],[123,218+8*i]],'#70cde4',false,3);
                    ink(g,'冰 茶',0,224,40,'#ffdb52','KaiTi,serif');
                    ink(g,'I C E   T E A',0,246,16,'#fff4c8','Arial');
                }else{
                    // Ribbon and leaping figure on the tangerine label.
                    L(g,[[-126,184],[-21,180],[124,109],[126,157],[4,216],[-126,221]],'#ffce43',true);
                    oval(g,20,56,13,13,'#fff9d8');
                    L(g,[[-72,76],[-18,78],[11,71],[70,46],[17,86],[-30,114],[-10,88]],'#fff9de',true);
                    L(g,[[-38,109],[7,91],[34,91],[47,103],[10,98]],'#207349',true);
                    L(g,[[-101,215],[-73,198],[72,183],[102,194],[68,204],[-70,218]],'#11654e',true);
                    g.save();g.rotate(-.092);ink(g,'JIANLIBAO',-18,211,19,'#fff8cc','Arial');g.restore();
                    ink(g,'橙 蜜 味',0,246,20,'#fff3c7');
                }
                if(!cola&&!station){
                    g.save();g.translate(0,tea?131:151);g.rotate(-.11);g.transform(1,0,-.13,1,0,0);
                    g.font='bold 52px KaiTi,STKaiti,SimHei,sans-serif';g.textAlign='center';g.lineJoin='round';
                    g.strokeStyle=tea?'#892425':'#b3230e';g.lineWidth=7;g.strokeText(can.name,1,21);
                    g.fillStyle='#fffbe9';g.fillText(can.name,0,18);g.restore();
                }
                ink(g,'净含量 330 毫升',0,269,12,'#fff1cc');
                g.restore();
            }
            for(const x of [0,256,512]){
                R(g,x-19,116,39,100,'#efe8ce');
                for(let i=0;i<24;i++)R(g,x-15,121+i*3.6,i%5?28:32,i%3?1:2,'#333532');
            }
            for(const [y,d,c] of [[0,22,'#bdc6c7'],[1,3,'#ffffff'],[6,4,'#657986'],[12,3,'#e4eeea'],
                [20,2,'#87949d'],[280,20,'#aeb8bd'],[286,3,'#edf8fa'],[290,4,'#657583'],[296,3,'#fffef0']])R(g,0,y,w,d,c);
            for(let i=0;i<128;i++){
                const x=i*139%w,y=26+i*73%249,r=1+(i%5)*.38;
                if(Math.abs(x%256-128)<78&&y>104&&y<181)continue;
                oval(g,x,y,r,r*1.21,'#10304645');oval(g,x-.6,y-.9,r*.53,r*.53,'#fffad5be');
            }
            for(const x of [0,256]){
                const shine=g.createLinearGradient(x,0,x+256,0);
                for(const [p,c] of [[0,'#14193c93'],[.16,'#13213942'],[.27,'#fff8e54f'],[.32,'#fff8e512'],[.42,'#fff8e500'],
                    [.62,'#19213b09'],[.85,'#181e3563'],[.93,'#def4ff38'],[1,'#14193c93']])shine.addColorStop(p,c);
                R(g,x,0,256,h,shine);
            }
        });
        // Roll the rims into the same shell. UV height follows the profile
        // instead of stretching the print across the narrow neck and foot.
        const shell=new T.LatheGeometry([[0,.004],[.055,.004],[.061,0],[.066,0],[.068,.009],[.08,.020],
            [.08,.278],[.069,.290],[.069,.294],[.071,.296],[.071,.299],[.066,.30],[.063,.293],[0,.293]]
            .map(([r,y])=>new T.Vector2(r,y)),32,-P/2);
        const {uv,position}=shell.attributes;
        for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/.30);
        can.add(new T.Mesh(shell,new T.MeshBasicMaterial({map:wrap})));
        const lid=A.textured(128,128,g=>{
            R(g,0,0,128,128,'#899397');
            for(const [r,c] of [[62,'#f4f1df'],[60,'#7c8c98'],[57,'#b5bfc0'],[53,'#d4d8d2']])oval(g,64,64,r,r,c);
            oval(g,64,91,28,22,'#65747c');oval(g,64,92,26,20,'#e6e7d9');oval(g,64,91,25,18,'#a4afb2');
            oval(g,65,47,16,21,'#526573');oval(g,65,46,11,16,'#b6c0c3');
            oval(g,64,65,12,13,'#889492');oval(g,63,64,11,12,'#fffbe2');oval(g,63,63,5,5,'#8e9598');
        });
        can.add(new T.Mesh(new T.CircleGeometry(.063,32).rotateX(-P/2).translate(0,.2935,0),new T.MeshBasicMaterial({map:lid})));
        const tab=new T.TorusGeometry(.013,.0025,6,18).scale(1,1.45,1).rotateX(-P/2).translate(0,0,-.018);
        const ring=new T.Mesh(tab,new T.MeshBasicMaterial({color:'#fffbea'}));
        ring.name='pull-tab';ring.position.y=.296;
        const hole=new T.Mesh(new T.CircleGeometry(.019,16).rotateX(-P/2),new T.MeshBasicMaterial({color:'#2a2631'}));
        hole.name='opening';hole.position.set(0,.294,.027);hole.scale.z=.87;hole.visible=false;
        can.add(ring,hole);
        drinkTemplates.set(index,can);
        return can.clone();
    }
    function open(can,t){
        const age=t-(can.userData.vended?.89:.116);
        can.getObjectByName('opening').visible=age>=0;
        can.getObjectByName('pull-tab').rotation.x=1.24*T.MathUtils.smoothstep(age,-.105,.012)
            -.95*T.MathUtils.smoothstep(age,.012,.14);
    }
    return {make,roundel,open};
})();
