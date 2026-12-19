// Notes are MIDI pitches. Each pair in a phrase is [sixteenth, pitch].
const Score=(()=>{
    const songs=[
        {cn:'末班之后',en:'After the Last Train',bpm:72,steps:16,bars:48,ink:'#efadcb',gain:1.14,delay:.28,
            chords:[[38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[45,55,60,64,67],
                [41,52,57,60,67],[40,50,55,59,62],[38,53,57,60,64],[43,53,57,60,62]],
            line:[[2,69,5,72,7,76,13,74],[2,71,7,67,14,69],[0,67,6,64,10,62],[3,60,10,64,14,67],
                [2,72,5,76,7,79,12,76],[0,74,9,71,14,67],[0,69,3,65,7,64,10,62],[6,59,10,62,15,67]]},
        {id:'rainWindow',cn:'雨窗回声',en:'Rain on the Receiver',ink:'#8cd6e7',gain:.50},
        {id:'blueHour',cn:'黎明前的频率',en:'Before the Blue Hour',ink:'#ffc580',gain:.54},
        {id:'midnight',cn:'深夜台灯',en:'A面 · Midnight Lamp',ink:'#fac27a',gain:.50},
        {id:'hydro',cn:'天台晚风',en:'FM 99.4 · Roof Breeze',ink:'#83e1cf',gain:.64},
        {cn:'屋顶的烟火',en:'Fireworks on FM 83.6',bpm:84,steps:12,bars:72,ink:'#cbacf9',gain:1.47,delay:.32,bonus:true,
            chords:[[46,53,58,62,65],[41,53,57,60,65],[43,50,55,58,62],[38,50,53,57,62],
                [39,51,55,58,62],[46,53,58,62,65],[36,51,55,58,63],[41,53,57,60,63]],
            line:[[0,70,4,77,8,82],[0,81,6,77,8,72],[0,74,4,77,8,79],[0,77,8,74],
                [0,75,4,82,8,87],[0,86,4,82,6,81,8,77],[0,79,4,75,8,72],[0,69,6,70,8,72,10,77]]},
        {cn:'视窗彼岸',en:'Nocturne · Liquid Sky',meadow:true,bpm:160,steps:16,bars:96,gain:1,ink:'#87fbe0',delay:.5625}
    ];
    function play(index,step,t,instruments){
        const {tone,kick,hiss}=instruments;
        const song=songs[index],q=60/song.bpm;
        const b=step%song.steps,bar=Math.floor(step/song.steps),i=bar%8,section=Math.floor(bar/8);
        const ch=song.chords[i],mel=song.line[i];
        const breakBar=section===3&&i<4 || bar>=song.bars-2;
        const bridge=section%3===2;
        const pos=mel.findIndex((v,j)=>!(j%2)&&v===b);
        const m=mel[pos+1];
        const lead=pos>=0 && (!breakBar || i===0);
        const bass=(note,len,level=.2)=>{
            tone(note,t,q*len,level);
            tone(note+12,t,q*.54,level*.14,'triangle');
        };
        if(index===0){
            // Behind-the-beat Rhodes, brushed backbeat, walking pickups.
            t+=b%4===2?.045:b%4===3?.019:0;
            if(!breakBar){
                if(b===0 || b===10 || (i%2 && b===7))kick(t);
                if(b===4 || b===12){hiss(t+.02,.18,.175,1710,true);tone(49,t+.02,.18,.073)}
                if(b%2===0)hiss(t,b===14?.15:.06,b%4?.044:.075,5700);
            }
            if(b===0||b===10||bridge&&b===7)ch.slice(1).forEach((v,k)=>{
                tone(v,t+k*.016,b===0?1.75:.69,.076,'sine',true);
                tone(v+12,t+k*.016,.41,.014,'triangle',false,k-1);
            });
            if(b===0||b===7||b===10)bass(ch[0]+(b===7?7:0),b===0?1.48:.68,b===7?.105:.23);
            if(lead){
                tone(m,t+.04,q*.88,.103,'sine',true,-4);
                tone(m+12,t+.04,.24,.019,'triangle',true);
                if(bridge)tone(m-12,t+.062,q*1.1,.052,'sine',true,7);
            }
        }else{
            // Three-beat music box and plucked strings.
            if(!b)bass(ch[0],1.35,.19);
            if(b===4||b===8)ch.slice(1).forEach((v,k)=>{
                tone(v,t+k*.029,.55,.063,'triangle',true);
                tone(v+12,t+k*.029,.21,.017,'sine');
            });
            if(lead){
                tone(m,t,1.25,.095,'bell',true);
                tone(m+12,t,.53,.034,'bell',true,5);
                tone(m+19,t,.31,.024,'bell',true,28);
                tone(m+24,t,.17,.008,'sine');
            }
            if(section%2&&b%4===2)tone(ch[1+Math.floor(b/4)]+12,t,.51,.049,'sine',true);
            if(!breakBar&&b===8)hiss(t,.12,.042,2700,true);
            if(bridge&&!b)tone(ch[3],t,2.2,.091,'triangle',true,5);
        }
    }
    function cover(canvas,index){
        const g=canvas.getContext('2d'),ink=songs[index].ink;
        const rect=(x,y,w,h,color)=>Art.rect(g,x,y,w,h,color);
        const line=(a,b,c)=>Art.path(g,[a,b],c);
        const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
        const sky=g.createLinearGradient(0,0,0,64);
        sky.addColorStop(0,['#462c58','#133454','#35356e','#201c38','#204375','#241747','#061b62'][index]);sky.addColorStop(1,ink);
        g.fillStyle=sky;g.fillRect(0,0,64,64);
        if(songs[index].meadow){
            dot(15,15,7,'#e9ffff');
            for(let i=0;i<35;i++)rect(i*37%63,i*5%27,1,1,'#eeffff');
            Art.path(g,[[0,32],[17,29],[32,32],[49,40],[64,43],[64,64],[0,64]],'#008964',true);
            Art.path(g,[[0,56],[30,49],[54,38],[64,37],[64,64],[0,64]],'#125871',true);
            Desktop.drop(g,40,29,13);
        }else if(index===0){
            dot(44,18,12,'#ffdbbb');
            line([0,23],[64,7],'#24152c');
            for(let i=0;i<2;i++){
                const x=i*35-16;
                rect(x,26,34,24,'#422d50');rect(x,28,33,20,'#ffbdca');
                for(let j=0;j<3;j++)rect(x+3+j*10,31,8,10,'#714665');
                rect(x,44,34,2,'#a64979');
            }
            rect(0,50,64,14,'#2b1d38');rect(0,53,64,1,ink);
        }else if(index===1){
            dot(42,19,9,'#b8efe3');
            for(let j=0;j<8;j++){
                const y=32+Math.sin(j*4)*9;
                rect(j*9,y,10,40,'#1e3853');
                for(let i=0;i<3;i++)rect(j*9+2,y+4+i*7,4,3,i%2?'#ffdc8c':'#3f8097');
            }
            for(let j=0;j<46;j++){
                const x=j*17%65,y=j*31%59;
                line([x,y],[x-2,y+5],'#bffaffaf');
            }
            rect(0,51,64,13,'#0d253d');rect(16,0,4,52,'#132c3b');
        }else if(index===2){
            dot(32,26,17,'#ffdf8d');
            for(let i=0;i<6;i++)rect(0,21+i*4,64,i*.45+1,'#de7b71');
            Art.path(g,[[0,26],[14,36],[25,44],[46,34],[56,35],[64,24],[64,64],[0,64]],'#372958',true);
            for(let i=-5;i<=5;i++)line([32,42],[32+16*i,64],'#eb87b4');
            for(const y of [45,49,55,63])rect(0,y,64,1,'#ff996c');
        }else if(songs[index].id==='midnight'){
            // An amber pool of light on a notebook, framed by the night window.
            rect(0,0,64,64,'#201c38');
            rect(5,4,54,35,'#353058');
            for(let j=0;j<7;j++){
                const y=17+j*13%12;
                rect(5+8*j,y,7,39-y,'#181a35');
                rect(7+8*j,y+2,2,3,j%3?'#59668a':'#e19576');
            }
            rect(30,4,3,36,'#201c38');rect(0,42,64,22,'#704044');
            Art.path(g,[[29,20],[44,20],[63,50],[12,50]],'#ffad4e50',true);
            rect(9,20,3,26,'#dc7056');rect(10,15,20,3,ink);
            rect(12,17,3,5,ink);rect(6,44,14,3,'#fa8b57');
            dot(36,24,5,'#fff9c0');
            Art.path(g,[[28,11],[41,11],[48,23],[23,23]],'#ff9850',true);
            rect(24,22,24,2,'#fff6b0');rect(30,13,3,7,'#ffd681');
            Art.path(g,[[26,43],[39,45],[52,43],[59,54],[39,56],[20,53]],'#ffe8ae',true);
            rect(39,45,1,11,'#c18a67');
            for(let y=46;y<53;y+=3)rect(43,y,9,1,'#b38972');
        }else if(songs[index].id==='hydro'){
            dot(47,15,9,'#ffefbe');
            for(let j=0;j<9;j++){
                const x=8*j,y=31+(j*5)%11;
                rect(x,y,7,25,'#41798a');rect(x+2,y+3,2,2,'#ffd491');
            }
            rect(0,47,64,17,'#142d46');rect(0,47,64,2,'#235064');
            rect(10,6,2,43,'#172943');line([2,14],[23,6],'#172943');
            for(let j=0;j<3;j++)line([4+j*6,9-j*2],[8+j*6,16-j*2],'#172943');
            line([0,15],[35,24],'#203456');line([35,24],[64,21],'#203456');
            Art.path(g,[[20,20],[35,24],[30,40],[12,34],[17,29]],'#c0fff1',true);
            Art.path(g,[[38,24],[47,23],[43,34],[33,31]],'#f8b59f',true);
            rect(20,18,2,5,'#755951');rect(33,21,2,5,'#755951');
            rect(0,50,64,1,'#79adc1');rect(46,37,2,10,'#19304a');
            rect(46,37,18,2,'#19304a');rect(55,37,2,10,'#19304a');
        }else{
            for(const [x,y,r,c] of [[23,24,20,'#ffabc9'],[48,14,10,'#b7ffe8'],[47,37,14,'#ffd59d']]){
                for(let a=0;a<6.2;a+=.4){
                    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
                    line([x+dx*.33,y+dy*.33],[x+dx*.8,y+dy*.8],c);
                    rect(x+dx,y+dy,1,2,c);
                }
            }
            rect(0,50,64,14,'#2c2146');rect(11,26,2,24,'#231638');
            for(let j=0;j<3;j++)rect(4,28+j*5,16,1,'#24173f');
        }
        for(let y=0;y<64;y+=2)rect(0,y,64,1,'#21112025');
        rect(0,54,23,10,'#151825');
        Art.text(g,'0'+(index+1),5,62,9,ink,true,'Consolas');
        canvas.setAttribute('aria-label',songs[index].cn+' · 像素封面');
    }
    return {songs,play,cover};
})();
