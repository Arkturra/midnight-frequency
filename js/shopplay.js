// Counter activities use the existing dialog so mouse lock, Escape and touch behave like the rest of the game.
const ShopPlay=(()=>{
    function listen(open,played){
        const tapes=Score.songs.map((song,i)=>song.id?i:null).filter(i=>i!==null);
        open('星河音像　/　磁带试听架',
            '<div class="tapeCase">'+tapes.map((id,i)=>{
                const track=Score.songs[id];
                return '<button class="demoTape" style="--strip:'+track.ink+'"><span class="tapeLabel"><b>'+track.cn+'</b><small>STEREO　0'+(i+1)+'</small></span>'+
                    '<span class="reels" aria-hidden="true"><i></i><i></i></span><span class="tapeLip"></span></button>';
            }).join('')+'</div><div class="listenStatus" aria-live="polite"></div>','demo');
        const slots=[...document.querySelectorAll('.demoTape')],status=document.querySelector('.listenStatus');
        const draw=()=>{
            const song=Radio.tape();
            slots.forEach((slot,i)=>{
                const active=song.index===tapes[i]&&song.playing;
                slot.setAttribute('aria-pressed',active);
                slot.setAttribute('aria-label',(active?'暂停':'播放')+Score.songs[tapes[i]].cn);
            });
            status.textContent=(song.playing?'▶　':'Ⅱ　')+song.cn+'　·　'+(song.playing?'播放中':'暂停');
        };
        slots.forEach((b,i)=>b.onclick=()=>{
            Radio.audition(tapes[i]);draw();
            if(Radio.tape().playing)played();
        });
        draw();
        const timer=setInterval(()=>{
            if(!status.isConnected){clearInterval(timer);return}
            draw();
        },1000);
        document.getElementById('modal').addEventListener('close',()=>clearInterval(timer),{once:true});
    }
    function mines(open,played){
        const count=8,side=8,total=side*side;
        open('蓝港网吧　/　05 号机',
            '<div class="deskGame"><div class="mineTitle">扫雷　·　初级</div><div class="minePanel"><div class="mineTools">'+
            '<output id="mineCount"></output><button aria-label="重新开始" id="mineFace"></button><output id="mineTime"></output></div>'+
            '<div class="mineGrid" aria-label="扫雷区"></div></div><div class="mineFooter"><button id="mineMarker">插旗</button><span id="mineInfo" aria-live="polite"></span></div></div>','mines');
        const $=id=>document.getElementById(id),grid=document.querySelector('.mineGrid'),info=$('mineInfo'),flag=$('mineMarker'),face=$('mineFace');
        const cells=[],around=[],values=new Int8Array(total),flags=new Set(),shown=new Set();
        let ended,marking,started;
        const digits=n=>String(Math.min(999,n)).padStart(3,'0');
        function draw(){
            $('mineCount').textContent=digits(count-flags.size);
            flag.setAttribute('aria-pressed',marking);
            for(let i=0;i<total;i++){
                const b=cells[i],v=values[i],known=shown.has(i),marker=flags.has(i);
                b.dataset.view=known?(v===-1?'bomb':'open'):marker?'flag':'covered';
                b.textContent=known?(v===-1?'✹':v||''):marker?'⚑':'';
                b.style.color=known?['#222','#152b93','#1b742f','#bc3627','#462571','#68241b','#208585'][v]||'#191e21':'#ab251a';
                b.setAttribute('aria-label',(1+Math.floor(i/side))+'行'+(1+i%side)+'列 '+(known?(v<0?'地雷':v):marker?'已标记':'未翻开'));
            }
        }
        function reset(){
            ended=marking=false;started=0;shown.clear();flags.clear();values.fill(0);
            $('mineTime').textContent='000';face.textContent='☺';info.textContent='还剩八颗雷';draw();
        }
        function place(first){
            const choices=cells.map((_,i)=>i).filter(i=>i!==first&&!around[first].includes(i));
            for(let j=0;j<count;j++)values[choices.splice(Math.floor(Math.random()*choices.length),1)[0]]=-1;
            for(let i=0;i<total;i++)if(values[i]!==-1)values[i]=around[i].filter(n=>values[n]===-1).length;
            started=performance.now();
        }
        function pick(i,mark){
            if(ended||shown.has(i))return;
            if(mark){
                if(flags.has(i))flags.delete(i);else if(flags.size<count)flags.add(i);
            }else{
                if(flags.has(i))return;
                if(!started){place(i);played()}
                if(values[i]===-1){
                    ended=true;
                    for(let j=0;j<total;j++)if(values[j]===-1)shown.add(j);
                    face.textContent='☹';info.textContent='踩到雷了';Radio.pad(0);
                }else{
                    const queue=[i];
                    while(queue.length){
                        const j=queue.pop();
                        if(flags.has(j)||shown.has(j))continue;
                        shown.add(j);
                        if(!values[j])queue.push(...around[j]);
                    }
                    if(shown.size===total-count){
                        ended=true;
                        for(let j=0;j<total;j++)if(values[j]===-1)flags.add(j);
                        face.textContent='★';info.textContent='全部排除！';Radio.chime();
                    }
                }
            }
            if(!ended)info.textContent='已翻开 '+shown.size+' ／ '+(total-count);
            draw();
        }
        for(let i=0;i<total;i++){
            const b=document.createElement('button');
            b.onclick=()=>pick(i,marking);
            b.oncontextmenu=e=>{e.preventDefault();pick(i,true)};
            cells.push(b);grid.appendChild(b);
            const x=i%side,y=Math.floor(i/side);
            around.push([]);
            for(let a=x-1;a<=x+1;a++)for(let d=y-1;d<=y+1;d++)
                if(a>=0&&a<side&&d>=0&&d<side&&(a!==x||d!==y))around[i].push(a+d*side);
        }
        flag.onclick=()=>{marking=!marking;draw()};
        face.onclick=reset;reset();
        const timer=setInterval(()=>{
            if(!grid.isConnected){clearInterval(timer);return}
            if(started&&!ended)$('mineTime').textContent=digits(Math.floor((performance.now()-started)/1000));
        },250);
        $('modal').addEventListener('close',()=>clearInterval(timer),{once:true});
    }
    return {listen,mines};
})();
