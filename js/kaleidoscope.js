// 梧桐巷四楼 · three mirrors around a triangular chamber of coloured beads.
const Kaleidoscope=(()=>{
    const PI=Math.PI,TAU=2*PI,size=448,side=224;
    let reflection,angle=0;

    function surface(n,read=false){
        const c=document.createElement('canvas');
        c.width=c.height=n;
        return c.getContext('2d',{willReadFrequently:read});
    }
    function circle(g,x,y,r,color){
        g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    }
    function glow(g,x,y,r,color){
        const grad=g.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
        circle(g,x,y,r,grad);
    }
    // Colour each vertex of the triangular lattice A, B or C. Interpolating the
    // three weights folds each adjoining triangle back across the common mirror.
    // The map never changes as the loose pieces tumble inside the chamber.
    function mirrors(){
        const indices=new Uint16Array(size*size);
        const weights=[0,0,0],root=Math.sqrt(3);
        for(let j=0;j<size;j++)for(let i=0;i<size;i++){
            const x=(2*i+1)/size-1,y=(2*j+1)/size-1,r2=x*x+y*y;
            if(r2>1)continue;
            const scale=1.67+.19*r2*r2;
            const u=scale*(x-y/root),v=scale*2*y/root;
            const a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b;
            const k=((a-b)%3+3)%3;
            weights[k]=Math.abs(1-s-t);
            weights[(k+1)%3]=s+t<=1?s:1-t;
            weights[(k+2)%3]=s+t<=1?t:1-s;
            const px=Math.round((side-1)*(weights[1]+weights[2]*.5));
            const py=Math.round((side-1)*weights[2]*root*.5);
            indices[j*size+i]=px+py*side;
        }
        return indices;
    }

    // Each fragment has a dark cut edge, two bright facets and a translucent core.
    const colors=[
        ['#0743a6','#00bced','#d1fffd'],['#612394','#cb6ee8','#ffe1ff'],
        ['#a51f54','#ff587b','#ffded1'],['#bd4c1d','#ffb832','#fff8a9'],
        ['#016366','#19dbb4','#dbffbe'],['#20236c','#5f71ef','#bfe7ff']
    ];
    function chip(g,kind,r,h,palette){
        const [deep,mid,light]=colors[palette];
        if(kind==='bead'){
            const bead=g.createRadialGradient(-r*.34,-r*.45,0,0,0,r);
            for(const [at,c] of [[0,light],[.32,mid],[.7,deep],[.94,mid],[1,light]])bead.addColorStop(at,c);
            circle(g,0,0,r+1.4,'#0f142db8');circle(g,0,0,r,bead);
            circle(g,-.33*r,-.43*r,.21*r,'#ffffffd4');
            circle(g,.24*r,.65*r,.125*r,light);return;
        }
        let points;
        if(kind==='star'){
            points=Array.from({length:10},(_,i)=>{
                const a=i*PI/5,d=i%2?.46:1;
                return [Math.sin(a)*d*r,Math.cos(a)*d*h];
            });
        }else if(kind==='leaf')points=[[-r,0],[-r*.52,-h],[.28*r,-h*.83],[r,0],[.33*r,h],[-.47*r,.78*h]];
        else points=[[-r,-.36*h],[-.02*r,-h],[r,-.22*h],[r*.68,h],[-.72*r,.69*h]];
        const gradient=g.createLinearGradient(0,-h,0,h);
        gradient.addColorStop(0,light);gradient.addColorStop(.3,mid);
        gradient.addColorStop(.8,deep);gradient.addColorStop(1,mid);
        Art.path(g,points,gradient,true);
        g.strokeStyle='#161033a8';g.lineWidth=1.8;g.stroke();
        for(let i=0;i<points.length;i++){
            const a=points[i],b=points[(i+1)%points.length];
            Art.path(g,[a,b,[r*.08,-h*.05]],(i%3===1?deep:light)+(i%2?'51':'21'),true);
            Art.path(g,[a,b],light+(i%3?'b5':'65'),false,i===1?2:1);
        }
        circle(g,points[1][0],points[1][1],1.6,'#fffff2');
    }

    // A few large panes carry the pattern. Small, lighter beads spill between them.
    const pieces=[
        ['leaf',45,0,39,19,2,-.06],['glass',91,41,38,27,0,.79],
        ['leaf',136,4,49,14,4,-.31],['glass',158,79,32,34,1,.22],
        ['leaf',49,76,51,17,5,.82],['glass',203,2,29,16,3,.3],
        ['star',111,108,26,26,3,.52],['leaf',110,168,25,46,0,-.16],
        ['glass',77,134,22,12,2,.67],['leaf',176,27,24,9,2,1.2],
        ['bead',49,42,10,10,3,0],['bead',127,70,12,12,2,0],
        ['bead',78,5,8,8,4,0],['bead',142,136,10,10,0,0],
        ['star',32,27,9,9,4,.4],['glass',140,34,12,13,3,.89],
        ['bead',110,196,9,9,3,0],['leaf',217,44,31,10,1,.5],
        ['glass',54,161,24,26,3,-.3],['star',94,-33,19,19,1,.31],
        ['bead',189,100,11,11,5,0],['glass',10,110,29,31,4,-.3]
    ];
    function chamber(g,turn){
        const origin=side/2;
        g.fillStyle='#0b1441';g.fillRect(0,0,side,side);
        glow(g,0,0,147,'#541f75');glow(g,138,68,108,'#1e6ba597');
        glow(g,97,168,75,'#74245c');glow(g,208,0,89,'#175886');
        g.save();g.translate(origin,70);g.rotate(turn*.69);g.translate(-origin,-70);
        for(let i=0;i<139;i++){
            const x=(i*127)%298-34,y=(i*i*39+17*i)%293-43;
            circle(g,x,y,i%7===0?1.7:.8,i%2?'#fecc95c7':'#a0faffaa');
        }
        pieces.forEach(([kind,u,v,r,h,color,a],i)=>{
            const light=kind==='bead'||kind==='star',d=light?34:17;
            const tilt=turn*(1.48+.09*(i%7));
            const x=u+d*(Math.sin(tilt+i)-Math.sin(i));
            const y=v+d*(Math.cos(tilt+.5*i)-Math.cos(.5*i));
            g.save();g.translate(x,y);
            g.rotate(a+tilt*(i%2?-.69:.32));
            glow(g,0,0,r*1.55,colors[color][1]+'5c');
            g.globalAlpha=light?.98:.87;chip(g,kind,r,h,color);
            g.restore();
        });
        g.restore();
    }

    function optics(canvas){
        reflection??=mirrors();
        const g=canvas.getContext('2d'),glass=surface(side,true),tile=surface(size);
        const frame=tile.createImageData(size,size),pixels=new Uint32Array(frame.data.buffer);
        const radius=size/2;
        const shade=g.createRadialGradient(0,0,0,0,0,radius);
        for(const [at,c] of [[0,'#e8faff10'],[.6,'#01123602'],[.88,'#08102645'],[.96,'#01051690'],[1,'#010517dd']])
            shade.addColorStop(at,c);
        return turn=>{
            chamber(glass,turn);
            const src=new Uint32Array(glass.getImageData(0,0,side,side).data.buffer);
            for(let i=0;i<pixels.length;i++)pixels[i]=src[reflection[i]];
            tile.putImageData(frame,0,0);
            g.clearRect(0,0,size,size);
            g.save();g.translate(radius,radius);
            g.beginPath();g.arc(0,0,radius-.6,0,TAU);g.clip();
            g.save();g.rotate(PI/6-turn*.23);
            g.drawImage(tile.canvas,-radius,-radius);g.restore();
            g.globalCompositeOperation='screen';g.globalAlpha=.32;
            g.filter='blur(5px)';g.drawImage(canvas,-radius,-radius);g.filter='none';
            g.globalCompositeOperation='source-over';g.globalAlpha=1;
            circle(g,0,0,radius,shade);
            glow(g,-92,-134,94,'#d7fdff23');glow(g,115,132,62,'#ffe2a620');
            g.restore();
        };
    }
    function open(modal,display,close){
        display('万花筒',`<h2>万花筒</h2>
            <div class="prismShell">
                <canvas width="${size}" height="${size}" id="prism" aria-label="万花筒里的彩色玻璃花纹。拖动或滚动滚轮转动镜筒。"></canvas>
            </div>
            <div class="prismActions">
                <button id="prismBack" aria-label="向左转动" aria-keyshortcuts="ArrowLeft A">←</button>
                <span>转动镜筒</span>
                <button id="prismNext" aria-label="向右转动" aria-keyshortcuts="ArrowRight D">→</button>
                <button id="prismDown" aria-keyshortcuts="E Escape">放下 <kbd>E</kbd></button>
            </div>`,'scope');
        const canvas=modal.querySelector('#prism'),draw=optics(canvas);
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        let desired=angle,drag=null,frame=0,last=0,travel=0;
        const held=new Set();
        function advance(t){
            frame=0;
            if(!modal.open||!canvas.isConnected)return;
            const dt=last?Math.min(.062,(t-last)*.001):.016;
            last=t;
            const d=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'));
            desired+=d*dt*1.38;
            const prev=angle;
            angle+=(desired-angle)*(reduced?1:1-Math.exp(-dt*(drag?24:10)));
            if(Math.abs(angle-desired)<.001)angle=desired;
            travel+=Math.abs(angle-prev);
            if(travel>.46){Radio.rattle();travel=0}
            draw(angle);
            if(angle!==desired||d)frame=requestAnimationFrame(advance);
            else last=0;
        }
        function twist(delta){
            desired+=delta;
            if(!frame)frame=requestAnimationFrame(advance);
        }
        function keydown(e){
            if(!modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
            if(e.code==='KeyE'||e.code==='Escape'){
                e.preventDefault();e.stopPropagation();
                if(!e.repeat)close();
                return;
            }
            if(!['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))return;
            e.preventDefault();
            if(e.repeat)return;
            held.add(e.code);
            twist(e.code==='KeyA'||e.code==='ArrowLeft'?-.42:.42);
        }
        function keyup(e){held.delete(e.code)}
        function release(){held.clear();drag=null}
        canvas.onpointerdown=e=>{
            if(e.button!==0||drag)return;
            canvas.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
        };
        canvas.onpointermove=e=>{
            if(drag?.id!==e.pointerId)return;
            const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
            drag.moved+=Math.abs(dx)+Math.abs(dy);
            twist((dx-dy*.42)*3.6/canvas.clientWidth);
            drag.x=e.clientX;drag.y=e.clientY;
        };
        canvas.onpointerup=e=>{
            if(drag?.id!==e.pointerId)return;
            if(drag.moved<5)twist(.66);
            drag=null;
        };
        canvas.onlostpointercapture=()=>{drag=null};
        canvas.onwheel=e=>{
            if(e.ctrlKey||e.metaKey)return;
            e.preventDefault();
            const delta=(e.deltaY||e.deltaX)*(e.deltaMode===0?.0035:.12);
            twist(Math.max(-.61,Math.min(.61,delta)));
        };
        modal.querySelector('#prismNext').onclick=()=>twist(.66);
        modal.querySelector('#prismBack').onclick=()=>twist(-.66);
        modal.querySelector('#prismDown').onclick=close;
        // The opening keydown is still bubbling on window, so listen on the dialog.
        modal.addEventListener('keydown',keydown);
        window.addEventListener('keyup',keyup);
        window.addEventListener('blur',release);
        modal.addEventListener('close',()=>{
            cancelAnimationFrame(frame);
            modal.removeEventListener('keydown',keydown);
            window.removeEventListener('keyup',keyup);
            window.removeEventListener('blur',release);
            if(canvas.isConnected)modal.querySelector('#modalBody').replaceChildren();
        },{once:true});
        draw(angle);
        Radio.rattle();
    }
    return {open};
})();
