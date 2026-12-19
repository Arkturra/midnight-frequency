// An original 4:3 evening newscast for the tube set in 301. Only the glass is dynamic.
const EveningNews=(()=>{
    const W=192,H=144,A=Art,R=A.rect,pi=Math.PI;
    function type(g,msg,x,y,px,ink,font='SimHei, sans-serif'){
        g.textAlign='center';
        A.text(g,msg,x,y,px,ink,true,font);
    }
    function wash(g,y,h,...colors){
        const fill=g.createLinearGradient(0,y,0,y+h);
        colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
        R(g,0,y,W,h,fill);
    }
    function world(g){
        // The same coastline is wrapped on the opening globe and printed on the set.
        for(const shore of [
            [[1,13],[24,4],[40,7],[45,12],[61,14],[51,21],[38,27],[30,35],[32,40],[16,33],[8,18],[0,16]],
            [[29,37],[40,35],[46,42],[59,48],[50,62],[38,75],[38,58],[29,45]],
            [[47,6],[71,3],[61,14],[53,17]],
            [[70,20],[87,8],[99,12],[129,4],[158,11],[137,18],[128,30],[117,36],[113,44],[107,34],[99,41],[89,31],[83,28],[77,25],[69,27]],
            [[68,28],[82,26],[98,42],[92,46],[84,60],[79,62],[76,46],[64,41],[63,34]],
            [[122,57],[138,50],[145,61],[140,66],[134,62],[122,64]],
            [[113,45],[127,46],[137,50],[119,48]]
        ])A.path(g,shore,'#65d9fb',true);
        for(const [x,y] of [[68,18],[133,29],[131,32],[154,65],[151,69],[94,53]])R(g,x,y,2,3,'#7bdefd');
    }
    // The CRT take has 350 ms of extra lead-in and a full concluding brass phrase.
    const introSeconds=15.65,introFPS=24,leadIn=.35;
    const part=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
    const ease=(t,a,b)=>{const f=part(t,a,b);return f*f*(3-2*f)};
    function globe(){
        // Project the printed map once. During the shot, shift the longitudes
        // beneath the terminator and the sunlit rim of the moving sphere.
        const earth=A.canvas(108,108,()=>{}),ctx=earth.getContext('2d');
        const atlas=A.canvas(160,80,world).getContext('2d').getImageData(0,0,160,80).data;
        const pixels=ctx.createImageData(108,108),colors=pixels.data,points=[];
        for(let i=0;i<108*108;i++){
            const x=(i%108-53.5)/54,y=((i/108|0)-53.5)/54,r=1-x*x-y*y;
            if(r<0)continue;
            const z=Math.sqrt(r),u=Math.atan2(x,z)*80/pi+108,v=Math.asin(y)*80/pi+40;
            const sun=Math.max(0,.63*z-.51*x-.59*y),rim=(1-z)**3;
            const grid=Math.max(Math.abs(v%10-5),Math.abs(u%10-5))>4.71?1:0;
            const shade=(red,green,blue)=>[red+rim*167+grid*19,green+rim*146+grid*29,blue+rim*118+grid*26];
            points.push([4*i,Math.floor(u),Math.floor(v)*160,
                shade(5+sun*9,17+sun*57,63+sun*122),shade(9+sun*65,55+sun*126,109+sun*111)]);
            colors[4*i+3]=255;
        }
        let longitude=-1;
        return (g,t)=>{
            const shift=Math.floor(t*3.5);
            if(shift!==longitude){
                longitude=shift;
                for(const [i,x,y,sea,land] of points){
                    const c=atlas[4*(y+(x+shift)%160)+3]>110?land:sea;
                    colors[i]=c[0];colors[i+1]=c[1];colors[i+2]=c[2];
                }
                ctx.putImageData(pixels,0,0);
            }
            const y=204-133*ease(t,.44,4.86);
            g.drawImage(earth,42,Math.round(y)-54);
        };
    }
    function flare(g,x,y,r){
        const halo=g.createRadialGradient(x,y,0,x,y,r);
        halo.addColorStop(0,'#ffffff');halo.addColorStop(.14,'#bdedffc9');halo.addColorStop(1,'#439aff00');
        R(g,x-r,y-r,r*2,r*2,halo);
        R(g,x-r*.73,y,1.45*r,1,'#d8faff');R(g,x,y-r*.48,1,r*.96,'#f9feff');
    }
    function comet(g,t){
        const u=(t-.31)/1.62;
        if(u<0||u>1.37)return;
        g.save();
        g.globalAlpha=1-ease(u,1,1.37);
        g.translate(-12+221*u,147-156*u);g.rotate(-.614);
        const tail=g.createLinearGradient(-86,0,0,0);
        tail.addColorStop(0,'#ffad0a00');tail.addColorStop(.55,'#ffbd2196');
        tail.addColorStop(.94,'#fff580');tail.addColorStop(1,'#fffef0');
        A.path(g,[[0,-3],[-86,-10],[-86,10],[0,3]],tail,true);
        A.path(g,[[0,-2],[-81,-1],[-81,1],[0,2]],tail,true);
        for(let i=1;i<=27;i++)R(g,-3*i,((i*17)%13-6)*i*.09,1.6,1,i%3?'#ffe667':'#fffce4');
        const halo=g.createRadialGradient(0,0,1,0,0,20);
        halo.addColorStop(0,'#ffffff');halo.addColorStop(.16,'#ffffca');
        halo.addColorStop(.32,'#ffeb5ad6');halo.addColorStop(1,'#ffa30900');
        R(g,-20,-20,40,40,halo);
        g.rotate(.614);
        R(g,-12,0,24,1,'#fff7a5');R(g,0,-9,1,18,'#fffad2');R(g,-2,-2,5,5,'#fffef5');
        g.restore();
    }
    // The middle of each pass lands on a brass accent. Leave clear sky between passes.
    const sweeps=[
        [3.07, .81,-.586,-6,'#ff1532','#ffb68f'],
        [4.44, .81, .586, 7,'#145dff','#8decff'],
        [5.78,-.81, .586, 3,'#04f776','#acffcb']
    ];
    const section=[[-.84,-1],[.84,-1],[1,-.84],[1,.84],[.84,1],[-.84,1],[-1,.84],[-1,-.84]];
    function lightBeam(g,t){
        const pass=sweeps.find(([beat])=>Math.abs(t-beat)<.59);
        if(!pass)return;
        const [beat,dx,dy,offset,light,edge]=pass;
        const u=(t-beat)/1.18+.5,head=528*u-220,tail=head-180;
        // A bevelled square prism flying obliquely towards the camera.
        // Project both ends in 3D so every edge stays straight, even near the lens.
        function project(s,x=0,y=0){
            const v=5*x+8.66*y,cross=8.66*x-5*y+offset;
            const along=-.86*s+.51*v,scale=268/(268-.51*s-.86*v);
            return [96+(dx*along-dy*cross)*scale,72+(dy*along+dx*cross)*scale];
        }
        const a=project(tail),b=project(head);
        const back=section.map(([x,y])=>project(tail,x,y)),front=section.map(([x,y])=>project(head,x,y));
        g.save();
        g.globalAlpha=ease(u,0,.13)*(1-ease(u,.87,1));
        g.save();
        g.globalCompositeOperation='lighter';g.shadowColor=light;g.shadowBlur=15;
        A.path(g,[a,b],light+'4a',false,22);
        // Let the glow spill past the silhouette without covering the globe.
        g.shadowBlur=8;
        for(const i of [2,6])A.path(g,[back[i],front[i]],light+'c8',false,3.5);
        g.restore();
        const glow=g.createLinearGradient(...a,...b);
        glow.addColorStop(0,light+'21');glow.addColorStop(.64,light+'49');
        glow.addColorStop(.93,light+'77');glow.addColorStop(1,edge+'be');
        // Glints on the rear edges show through the tinted glass.
        for(const i of [0,1,7])A.path(g,[back[i],front[i]],edge+'76',false,.85);
        for(const i of [0,1,6,7,2,3,4,5]){
            const j=(i+1)%8;
            const face=[back[i],back[j],front[j],front[i]];
            A.path(g,face,i===4?glow:i===2?light+'88':i===3?edge+'8a':light+'2c',true);
        }
        g.globalCompositeOperation='screen';
        for(const i of [2,4,6])A.path(g,[back[i],front[i]],i===4?'#fffcec':edge,false,i===4?1.6:1);
        A.path(g,front,light+'78',true);
        A.path(g,[...front,front[0]],edge,false,1.35);
        const [x,y]=front[4],tip=g.createRadialGradient(x,y,0,x,y,14);
        tip.addColorStop(0,'#ffffff');tip.addColorStop(.32,edge+'bc');tip.addColorStop(1,light+'00');
        R(g,x-14,y-14,28,28,tip);
        g.restore();
    }
    function lettering(g,word,x,y,px,gold,latin=false){
        const face=g.createLinearGradient(0,y-px,0,y);
        const colors=gold?['#fffcd6','#fff57c','#ffb518','#ffdf56']:['#e8fcff','#ffffff','#7cb3ef','#f5fcff'];
        colors.forEach((c,i)=>face.addColorStop(i/3,c));
        for(let i=4;i>=0;i--)type(g,word,x+i*.62,y+i,px,i>=3?'#060e37':i?(gold?'#95340b':'#184481'):face,
            latin?'Arial Black,Arial,sans-serif':'SimHei,Microsoft YaHei,sans-serif');
    }
    function opening(){
        const earth=globe();
        const stars=A.canvas(W,H,g=>{
            wash(g,0,H,'#010821','#061c52','#0b3280','#091545');
            for(let i=0;i<216;i++){
                const x=97+95*Math.sin(i*41.24),y=72+73*Math.sin(i*i*.0437+.47);
                R(g,x,y,1,1,['#c6efff','#4879bd','#668cd9','#365496','#8aa7dd'][i%5]);
            }
        });
        return (g,t)=>{
            g.drawImage(stars,0,0);
            for(const [x,y] of [[33,18],[157,45],[16,115],[129,126],[69,39],[171,102]])
                flare(g,x,y,2.8+2*Math.sin(t*3+x));
            comet(g,t);earth(g,t);
            lightBeam(g,t);
            if(t>=6.45&&t<10.2){
                const inX=200*(1-part(t,6.45,7.65))**3;
                const out=part(t,9.55,10.2)**2;
                const flip=pi*ease(t,8.18,8.81);
                g.save();g.translate(96+inX-221*out,70-54*out);
                g.scale(1-.55*out,Math.max(.032,Math.abs(Math.cos(flip))));
                if(flip<pi/2)lettering(g,'中央电视台',0,11,30,false);
                else{
                    g.transform(1,0,-.13,1,0,0);
                    lettering(g,'CCTV',0,16,46,false,true);
                }
                g.restore();
                if(t>8.33&&t<8.66)flare(g,96,70,16*Math.sin(pi*part(t,8.33,8.66)));
            }
            if(t<10.1)return;
            for(let i=0;i<4;i++){
                const a=10.1+.16*i,s=ease(t,a,a+.54);
                if(!s)continue;
                g.save();g.globalAlpha=s;g.translate(40+37*i,69-38*(1-s));
                g.scale(1.52-.52*s,1.52-.52*s);
                lettering(g,'新闻联播'[i],0,12,36,true);g.restore();
            }
            const rule=ease(t,11.06,11.65);
            R(g,96-65*rule,91,130*rule,1,'#ffdf77');
            for(let i=0;i<4;i++){
                const a=11.2+i*.11;
                g.save();g.globalAlpha=ease(t,a,a+.4);
                const word=['XIN','WEN','LIAN','BO'][i],x=[46,78,115,147][i];
                type(g,word,x+1,108,12,'#080d36','Arial');type(g,word,x,107,12,'#fff4bd','Arial');g.restore();
            }
            if(t>13.36&&t<14.5)flare(g,32+128*part(t,13.36,14.5),91,7);
        };
    }
    function presenter(g,x,lady,frame){
        const hair=lady?'#2f1c29':'#131429',coat=lady?'#af1a39':'#13254b',light=lady?'#ed4456':'#385685';
        const blink=frame%(lady?41:53)<2,speak=(frame%178<91)!==lady;
        g.save();g.translate(x,43);
        const b=(u,v,w,h,c)=>R(g,u,v,w,h,c);
        const line=(v,w,h,c)=>b(-w,v,w*2,h,c);
        if(lady){line(6,13,20,hair);line(10,15,15,hair);line(16,14,13,hair)}
        // Slightly asymmetric stepped hairline, side light and collar.
        line(1,9,16,hair);line(4,12,14,hair);b(-7,0,13,2,hair);
        b(-9,4,11,2,'#51343a');b(-7,2,6,2,'#67444b');
        line(23,5,15,'#c47c66');line(15,11,6,'#eea17e');
        line(8,9,15,'#f1ae87');line(10,8,13,'#ffc699');line(22,7,4,'#f7b387');line(26,4,2,'#e4987c');
        b(-8,9,2,12,'#e09a7e');b(-9,7,9,3,hair);b(4,7,6,4,hair);
        if(lady){b(-10,5,7,8,hair);b(7,9,3,5,hair);b(-11,20,2,3,'#fff8ce');b(9,20,2,3,'#fff8ce')}
        for(const u of [-6,2]){
            b(u,14,5,1,'#80483b');b(u,16,4,1,'#2b2030');
            if(!blink){b(u+1,17,2,1,'#371f2a');b(u,17,1,1,'#fff4e8')}
        }
        b(-1,17,1,3,'#e09c77');b(-1,20,3,1,'#bf775d');
        b(-3,23,6,1,lady?'#bf2a3a':'#8e4235');
        if(speak&&frame%5<2)b(-2,24,4,1,'#742e34');
        line(31,14,27,coat);line(34,21,27,coat);line(37,25,24,coat);line(47,27,14,coat);
        for(let i=0;i<22;i++){
            const w=Math.floor((22-i)*.38);
            line(30+i,w+5,1,light);line(30+i,w,1,'#fef5e9');
        }
        if(lady){b(-12,41,3,3,'#ffe19b');b(-1,54,2,2,'#e5a76e')}
        else{line(35,2,4,'#cb2834');line(39,1,11,'#a6112f');b(-20,45,7,2,'#b1d2ee')}
        b(-23,58,46,6,'#a5c6db');b(-20,57,40,5,'#fbf3db');
        b(-22,56,10,5,'#edaf82');b(12,56,10,5,'#edaf82');b(-20,56,7,2,'#ffc797');
        b(17,47,1,12,'#18243b');b(16,45,3,4,'#29354f');b(14,59,7,2,'#223a5d');
        g.restore();
    }
    function channel(){
        // Render only the TV signal at 144 × 108, even on a native-resolution display.
        const map=A.textured(144,108,()=>{}),g=map.image.getContext('2d'),intro=opening();
        map.generateMipmaps=false;map.minFilter=THREE.LinearFilter;
        g.scale(map.image.width/W,map.image.height/H);
        const set=A.canvas(W,H,b=>{
            wash(b,0,108,'#041b5a','#1464bf','#66cdfb','#0e4896');
            b.save();b.translate(3,8);b.scale(1.16,.9);world(b);b.restore();
            for(let i=0;i<13;i++)R(b,8+16*i,0,1,96,'#14275a51');
            for(let i=0;i<8;i++)R(b,0,i*12,192,1,'#112e7444');
            for(const y of [74,79,83,88])R(b,0,y,192,2,'#bbf7ff94');
            wash(b,96,48,'#477eb7','#203b7e','#051548');
            R(b,0,106,192,2,'#88dcfc');R(b,0,109,192,2,'#efb644');
        });
        const lines=A.canvas(144,108,b=>{
            for(let y=1;y<108;y+=2)R(b,0,y,144,1,'#05163332');
            const glass=b.createRadialGradient(72,54,39,72,54,87);
            glass.addColorStop(0,'#00102800');glass.addColorStop(1,'#00092e65');R(b,0,0,144,108,glass);
        });
        let last=-1,start=null;
        function update(time,on){
            if(!on){
                if(last===-2)return;
                last=-2;start=null;R(g,0,0,W,H,'#151d29');
                A.path(g,[[0,0],[136,0],[20,H],[0,H]],'#92c2d419',true);
            }else{
                if(start===null)start=time;
                const age=Math.max(0,time-start),ident=age<introSeconds;
                const frame=ident?Math.floor(age*introFPS+1e-6):Math.floor((age-introSeconds)*10);
                const key=ident?frame:1000+frame;
                if(key===last)return;
                last=key;
                if(ident)intro(g,Math.max(0,frame/introFPS-leadIn));
                else{
                    g.drawImage(set,0,0);
                    presenter(g,55,false,frame);presenter(g,136,true,frame);
                    type(g,'新闻联播',97,131,18,'#0e1444');type(g,'新闻联播',96,130,18,'#ffe48a');
                    type(g,'CCTV 1',36,24,13,'#08183e','Arial');
                    type(g,'CCTV 1',35,23,13,'#fffeea','Arial');
                }
                // Ease back the CRT colour control, preserving signal luminance.
                g.save();
                g.globalCompositeOperation='saturation';
                R(g,0,0,W,H,'rgba(128,128,128,.17)');
                g.restore();
                g.drawImage(lines,0,0,W,H);
                if(ident&&frame<2)R(g,0,0,W,H,'#ecffff45');
            }
            map.needsUpdate=true;
        }
        return {map,update};
    }
    return {channel};
})();
