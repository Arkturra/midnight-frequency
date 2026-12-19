// The desktop is a static illustration. No wallpaper work runs in the game's render loop.
const GameUI=(()=>{
    const $=id=>document.getElementById(id);
    const nightWidth=()=>Math.min(3400,Math.max(420,Math.round(1080*innerWidth/Math.max(1,innerHeight))));
    function wallpaper(name){
        const c=$('wallpaper'),g=c.getContext('2d'),H=c.height;
        // Keep the crescent and stars in proportion as the viewport changes shape.
        const W=c.width=name==='nocturne'?nightWidth():1800;
        let seed=2000;
        const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        function ramp(grad,colors){
            colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
            return grad;
        }
        const vertical=(y,h,...colors)=>ramp(g.createLinearGradient(0,y,0,y+h),colors);
        function fill(c){g.fillStyle=c;g.fill()}
        function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
        function circle(x,y,r,c){
            g.beginPath();g.arc(x,y,r,0,Math.PI*2);fill(c);
        }
        function glow(x,y,r,...colors){
            circle(x,y,r,ramp(g.createRadialGradient(x,y,0,x,y,r),colors));
        }
        function star(x,y,s,color){
            g.beginPath();g.moveTo(x,y-s);
            for(let i=0;i<4;i++){
                const a=i*Math.PI/2;
                g.quadraticCurveTo(x,y,x+Math.cos(a)*s,y+Math.sin(a)*s);
            }
            fill(color);
        }
        function sky(...stops){
            g.fillStyle=vertical(0,H,...stops);g.fillRect(0,0,W,H);
        }
        if(name==='nocturne'){
            // A flat, full-bleed desktop print. All paths share the same 2D coordinate space.
            sky('#020d36','#062270','#0555b7','#0c86c5','#063c95','#071747');
            glow(W*.1,596,620,'#0bedec80','#02c4eb32','#0ba6ff00');
            glow(W,378,660,'#6156ff9e','#423df440','#2548df00');
            const margin=document.querySelector('.brand').getBoundingClientRect().left*W/innerWidth;
            const edge=Math.max(46,Math.min(204,margin*.54));
            for(let i=0;i<W*.18;i++){
                const x=rnd()*W,y=H*rnd(),r=.35+1.24*rnd()**4;
                circle(x,y,r,i%3?'#efffffa8':'#65ebffc7');
                if(i%18===0)star(x,y,r*5.4,'#efffffd6');
            }
            // Overlapping swashes, in the style of a turn-of-the-century vector wallpaper.
            const span=Math.min(1.3,W/1310);
            function ribbon(a,b,colors,line){
                const point=(y,i)=>[W*[-.04,.3,.7,1.04][i],y[i]];
                const grad=g.createLinearGradient(0,a[0],W,a[3]);
                ramp(grad,colors);
                g.beginPath();g.moveTo(...point(a,0));
                g.bezierCurveTo(...point(a,1),...point(a,2),...point(a,3));
                g.lineTo(...point(b,3));
                g.bezierCurveTo(...point(b,2),...point(b,1),...point(b,0));g.closePath();
                fill(grad);
                if(line)stroke(line,1.35);
            }
            ribbon([103,690,160,474],[261,633,205,309],
                ['#0955e800','#4d94f283','#2df6ff17','#75d8ff5b'],'#b5e6ff49');
            ribbon([476,8,945,83],[560,8,1085,192],
                ['#25eeff78','#015ed02b','#265cff6a','#5365ff45'],'#97dbff7d');
            ribbon([590,1056,104,487],[759,937,-30,631],
                ['#6af9edb3','#05b6dc35','#2ba8f456','#50e4ff63'],'#a2fcffa2');
            ribbon([793,356,1191,612],[932,383,1374,483],
                ['#0038b0a6','#08266f59','#004cd8b8','#2ae4ff97'],'#adffffff');
            ribbon([648,1136,522,818],[833,1043,350,939],
                ['#06a4a3','#00dcba58','#03b3de2e','#007ba8ad'],'#66e8ffaf');
            ribbon([685,1106,523,827],[775,1067,420,900],
                ['#8ee85b','#71ffc45c','#00ffd01e','#65eaa99e'],'#ccffa7d4');
            ribbon([1265,697,1133,877],[1487,581,1268,720],
                ['#257aff','#1243b495','#006fd5a4','#77e5ff7a'],'#90d6ffc1');
            // Fine hairlines fan out at the ends of the wave.
            for(let i=0;i<8;i++){
                g.beginPath();g.moveTo(-4,579+i*9);
                g.bezierCurveTo(.33*W,928-i*22,.76*W,44+i*24,W+4,492-i*16);
                stroke(i?'#b8ffff54':'#e3ffffe0',i?1:2);
            }
            for(const flip of [false,true]){
                g.save();
                if(flip){g.translate(W,0);g.scale(-1,1)}
                g.translate(0,flip?964:878);
                g.scale(span,span);
                // Two-colour leaf silhouettes grow straight out of the curves.
                for(const [x,y,len,theta,col] of [[-12,54,205,-.82,'#70e4df80'],[37,14,135,-1.25,'#89f9c5a1'],
                    [62,4,164,-.37,'#93dcb87a'],[99,-22,82,-1.32,'#81e8caa1'],[153,-39,104,-.12,'#7fcbe887']]){
                    g.save();g.translate(x,y);g.rotate(theta);g.scale(len,len);
                    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.35,-.41,1,0);g.quadraticCurveTo(.44,.32,0,0);
                    fill(col);
                    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.35,-.15,.88,0);g.quadraticCurveTo(.37,-.05,0,0);fill('#e0ffef82');
                    g.restore();
                }
                g.restore();
            }
            // A crescent and the same four-point glint as the tab icon.
            const r=Math.min(39,edge*.49),y=259;
            glow(edge,y,r*4.5,'#6edcff85','#2994f900');
            g.beginPath();g.arc(edge,y,r,.52,4.85);
            g.bezierCurveTo(edge-r*.83,y-r*.37,edge-.05*r,y+r*.94,edge+Math.cos(.52)*r,y+Math.sin(.52)*r);
            fill('#ebfff8');
            for(const [x,cy,s] of [[edge+.61*r,y-.57*r,12],[edge*1.48,443,8],[edge*.68,609,14],
                [W-edge*.8,355,16],[W-edge*1.59,272,7],[W-edge*.9,755,9]]){
                glow(x,cy,s*2.7,'#72f8ffab','#48fffd00');star(x,cy,s,'white');
            }
            return;
        }
        if(name==='midnight'){
            sky('#101b27','#223447','#534156','#241f32');
            glow(170,718,528,'#ffbd7f53','#ffa68900');
            glow(1590,540,556,'#64bac936','#6faeb900');
            for(let i=0;i<295;i++){
                const x=rnd()*W,y=80+rnd()*672;
                circle(x,y,.35+rnd(),i%5?'#f6e2d47c':'#b9f5ff9e');
                if(i%23===0)star(x,y,4+rnd()*4,'#bbf5ffbd');
            }
            glow(89,255,121,'#ffd58c54','#ffe29200');
            circle(89,255,27,'#ffedbf');
            for(let k=0;k<3;k++){
                for(let x=-10;x<W;){
                    const w=46+Math.floor(92*rnd()),y=Math.round(765+k*109-187*rnd());
                    g.fillStyle=['#222c3d','#192538','#0e1824'][k];
                    g.fillRect(x,y,w,H-y);
                    if(rnd()<.48){
                        g.fillRect(x+10,y-12,18,12);
                        g.fillRect(x+22,y-50,2,42);
                        g.fillRect(x+12,y-47,23,2);
                        circle(x+23,y-50,1.75,'#e67b61');
                    }
                    for(let j=x+9;j<x+w-8;j+=14)for(let h=y+11;h<H;h+=20){
                        g.fillStyle=rnd()<.25?(rnd()<.56?'#eac18cba':'#9acedc78'):'#8fa2bf19';
                        g.fillRect(j,h,7,11);
                    }
                    x+=w-1;
                }
            }
            for(let y=0;y<H;y+=4){g.fillStyle='#0b0d191c';g.fillRect(0,y,W,1)}
            return;
        }
        sky('#0560bd','#079eea','#68dbfa','#cbf8ff','#88dab1','#21b893');
        glow(210,136,724,'#f1ffffb8','#96ffff40','#88ffff00');
        glow(1610,752,700,'#ffffffcf','#ddffff00');
        for(let i=0;i<21;i++){
            const a=.05+1.58*rnd();
            g.beginPath();g.moveTo(192,143);g.arc(192,143,1089,a,a+.04*rnd());fill('#ffffff0d');
        }
        // Clouds have a cool translucent underside and sunlit upper lobes.
        for(const [px,py,size] of [[74,377,1.25],[1793,220,.9],[1520,484,1.27],[317,543,.72],[890,261,.9]]){
            g.save();g.translate(px,py);g.scale(size,size*.66);
            for(let i=0;i<68;i++){
                const x=rnd()*520-260,r=(25+68*rnd())*(1-.0024*Math.abs(x)),y=-r*(1.27*rnd());
                glow(x,y,r,'#ffffff69','#f9ffff55','#faffff00');
            }
            g.restore();
        }
        // Long arcs of light wrap behind the panels.
        for(let i=0;i<9;i++){
            g.beginPath();g.moveTo(-60,226+i*14);
            g.bezierCurveTo(504,640-i*42,1158,-212+i*22,1908,736-i*10);
            stroke(i===0||i===8?'#ffffff78':'#dcffff32',i===4?18:1.8);
        }
        for(let k=0;k<3;k++){
            const edge=x=>753+k*143+Math.sin(x*.0047+k*1.7+.9)*62+Math.sin(x*.008+1.3+k)*19;
            g.beginPath();g.moveTo(0,H);
            for(let x=0;x<=W;x+=2)g.lineTo(x,edge(x));
            g.lineTo(W,H);g.closePath();
            fill(vertical(671+k*143,264,...[
                ['#d2ff6a','#69c947','#159978'],['#bcf824','#4bc02b','#099179'],['#91df24','#12aa46','#058e71']
            ][k]));
            g.save();g.clip();
            glow(1738,789+116*k,344,'#efff6bd2','#97ff5f00');
            glow(62,857+121*k,325,'#1bb755ab','#1dac5300');
            g.restore();
            for(let j=0;j<29000;j++){
                const x=rnd()*W,y=edge(x)+rnd()*201;
                if(y>H+8)continue;
                const h=(1+k)*(.8+3*rnd());
                g.beginPath();g.moveTo(x,y);g.lineTo(x+h*.47,y-h);
                stroke(rnd()<.55?'#ffffb147':'#107c3633',.4+rnd());
            }
        }
        for(let i=0;i<104;i++){
            const x=rnd()*W,y=562+rnd()*548,r=2+rnd()**2*22;
            glow(x,y,r,'#ffffffb0','#fffffb00');
            if(i%5===0)star(x,y,r*.82,'#ffffffd4');
        }
        for(const [x,y,r] of [[48,557,93],[173,464,24],[210,376,13],[95,846,15],[1633,355,52],[1790,539,25],[1720,777,106],[1588,876,32],[1650,84,20],[92,261,37],[149,933,44]]){
            g.save();g.translate(x,y);g.scale(r,r);
            glow(0,0,1,'#bfefff02','#d2ffff02','#76d5ef0a','#0973b649','#fbffffd6');
            stroke('#f2ffffc2',.016);
            g.rotate(-.47);
            for(const [a,b,col,w] of [[3.82,5.26,'#ffffffdb',.066],[.5,1.91,'#aefffec9',.055],[1.6,2.83,'#ffcfedb0',.022]]){
                g.beginPath();g.arc(0,0,.92,a,b);stroke(col,w);
            }
            g.beginPath();g.ellipse(-.19,-.67,.47,.158,0,0,Math.PI*2);
            fill(vertical(-.83,.32,'#ffffff','#ffffff08'));
            glow(.26,.69,.27,'#ffffffed','#ffffff00');
            star(-.42,-.83,.29,'#ffffffef');g.restore();
        }
    }
    const art={
        brand:'<circle cx="23" cy="25" r="21" fill="url(#sea)" stroke="#bffcff"/><path fill="url(#leaf)" d="M5 32Q15 19 43 24A21 21 0 0 1 5 32"/><path d="M8 31Q12 44 35 36" fill="none" stroke="#cbfffb" stroke-width="1.4"/><ellipse cx="22" cy="15" rx="16" ry="10" fill="url(#shine)"/><path d="M12 22v6m6-11v14m6-10v7m6-15v18m6-11v7" stroke="white" stroke-width="3.6" transform="skewX(-10) translate(4)"/>',
        map:'<path d="M3 13l14-5 13 6 14-5-2 29-12 5-14-6-14 5z" fill="url(#leaf)" stroke="#28778d"/><path d="M17 9 16 37l14 6V14" fill="#fff9c6" opacity=".75"/><path d="M5 20 27 30 43 20M10 40l8-22" stroke="white" stroke-width="3" fill="none"/><path d="M31 32C29 28 20 20 20 13a11 11 0 0 1 22 0c0 7-8 15-11 19" fill="url(#red)" stroke="#be392c"/><circle cx="31" cy="13" r="5" fill="#fff"/>',
        list:'<rect x="8" y="4" width="32" height="40" rx="4" fill="url(#gold)" stroke="#a97220"/><rect x="13" y="7" width="24" height="33" fill="#fffef3"/><path d="M4 12h8m-8 8h8m-8 8h8m-8 8h8" stroke="#457493" stroke-width="4"/><path d="M17 14h15m-15 6h15m-15 6h12" stroke="#66aace" stroke-width="2"/><path d="m22 40 2-9 16-18 6 6-17 18z" fill="url(#blue)" stroke="#145292"/>',
        user:'<path d="M5 39Q5 24 24 24T43 39Q24 49 5 39" fill="url(#blue)" stroke="#086aa0"/><circle cx="24" cy="15" r="12" fill="url(#gold)" stroke="#b77b1e"/><ellipse cx="22" cy="10" rx="8" ry="5" fill="url(#shine)"/>',
        mail:'<rect x="3" y="9" width="42" height="31" rx="4" fill="url(#gold)" stroke="#ae6415"/><path d="M5 39 24 20l19 19" fill="#fff1b2"/><path d="M4 11 24 28 44 11" fill="url(#paper)" stroke="#c78220" stroke-width="2"/>',
        key:'<rect x="1" y="9" width="46" height="30" rx="5" fill="url(#blue)" stroke="#05619b"/><path d="M7 17h34M7 24h34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="butt" stroke-dasharray="4 3.5"/><path d="M13 31h22" stroke="white" stroke-width="4"/>',
        music:'<circle cx="24" cy="24" r="21" fill="url(#sea)" stroke="#a7eaff"/><path d="M20 32V15l15-4v17" stroke="white" stroke-width="3.5" fill="none"/><path d="m20 20 15-4" stroke="white" stroke-width="3"/><g fill="white"><ellipse cx="15.5" cy="32" rx="6" ry="4.5"/><ellipse cx="30.3" cy="28" rx="6" ry="4.5"/></g>',
        travel:'<circle cx="24" cy="24" r="21" fill="url(#sea)" stroke="#acf5ff"/><ellipse cx="24" cy="24" rx="11" ry="20" fill="none" stroke="white" opacity=".6"/><path d="M5 18h38M4 29h39" stroke="white" opacity=".6"/><path d="M7 20 41 7 28 41 22 26Z" fill="#ffffff" stroke="#126395"/><path d="M22 26 41 7 28 41" fill="url(#leaf)"/>',
        photo:'<path d="M4 13h10l3-6h15l3 6h9v27H4z" fill="url(#paper)" stroke="#215986" stroke-width="2"/><path d="M4 19h40v15H4z" fill="url(#blue)"/><circle cx="24" cy="26" r="12" fill="url(#sea)" stroke="white" stroke-width="3"/><circle cx="38" cy="16" r="2" fill="#ff6d29"/>',
        tune:'<circle cx="24" cy="24" r="21" fill="url(#blue)" stroke="#b9f5ff"/><path d="M10 18h28M10 30h28" stroke="#fff" stroke-width="3"/><g fill="url(#gold)" stroke="white"><circle cx="18" cy="18" r="5"/><circle cx="31" cy="30" r="5"/></g>'
    };
    const colors={blue:['#9dfaff','#117fdf','#184b9c'],leaf:['#eeff8e','#96d81b','#289f27'],gold:['#ffef9d','#ffb536','#e47c13'],red:['#ffb697','#ff5332','#bd1c12'],paper:['#fff','#e4f9ff','#6ea8d3']};
    document.querySelector('.symbols').insertAdjacentHTML('afterbegin','<defs>'+
        Object.entries(colors).map(([id,p])=>'<linearGradient id="'+id+'" x2="0" y2="1">'+p.map((col,i)=>'<stop offset="'+i/2+'" stop-color="'+col+'"/>').join('')+'</linearGradient>').join('')+
        '<linearGradient id="shine" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>'+
        '<radialGradient id="sea" cx=".46" cy=".8" r=".75"><stop stop-color="#5bffff"/><stop offset=".45" stop-color="#06bbf5"/><stop offset=".82" stop-color="#0255b1"/><stop offset="1" stop-color="#2acdfb"/></radialGradient></defs>'+
        Object.entries(art).map(([id,d])=>'<symbol id="art-'+id+'" viewBox="0 0 48 48">'+d+'</symbol>').join(''));
    const icon=id=>'<svg aria-hidden="true" class="glassIcon"><use href="#art-'+id+'"/></svg>';
    for(const el of document.querySelectorAll('.panel h3')){
        el.insertAdjacentHTML('afterbegin',icon(el.querySelector('use').getAttribute('href').slice(3)));
    }
    const picker=document.querySelector('.themePick');
    // Mirror physical key presses on the small keycaps without capturing keyboard input.
    const caps=new Map();
    for(const cap of document.querySelectorAll('kbd')){
        const code=cap.textContent==='Space'?'Space':'Key'+cap.textContent;
        if(!caps.has(code))caps.set(code,[]);
        caps.get(code).push(cap);
    }
    window.addEventListener('keydown',e=>{
        if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('modal').open)return;
        for(const cap of caps.get(e.code)||[])cap.classList.add('pressed');
    });
    window.addEventListener('keyup',e=>{
        for(const cap of caps.get(e.code)||[])cap.classList.remove('pressed');
    });
    window.addEventListener('blur',()=>document.querySelectorAll('kbd.pressed').forEach(n=>n.classList.remove('pressed')));
    function apply(name){
        document.documentElement.dataset.theme=name;
        document.querySelector('meta[name="theme-color"]').content=({aero:'#158ccd',midnight:'#151f2b',nocturne:'#031744'})[name];
        for(const b of document.querySelectorAll('[data-skin]'))b.setAttribute('aria-pressed',b.dataset.skin===name);
        wallpaper(name);
    }
    let resizeTimer;
    // Repaint on rotation, including when the wallpaper was hidden by clean view.
    new ResizeObserver(()=>{
        clearTimeout(resizeTimer);
        if(document.documentElement.dataset.theme==='nocturne'&&$('wallpaper').clientWidth&&$('wallpaper').width!==nightWidth())
            resizeTimer=setTimeout(()=>{
                if(document.documentElement.dataset.theme==='nocturne')wallpaper('nocturne');
            },140);
    }).observe($('wallpaper'));
    function decorate(label,kind){
        const modal=$('modal'),heading=modal.querySelector('h2');
        modal.dataset.kind=kind;
        modal.scrollTop=0;
        if(!heading)return;
        heading.id='modalTitle';
        const glyph=({guide:'key',travel:'travel',settings:'tune',harbor:'travel'})[kind]||
            (/35 mm|相册/.test(label)?'photo':/MAIL|南塘新村|南塘里|晚 报/.test(label)?'mail':
            /FM|PHONE|TAPE|AIR|TRANSMITTER|PULSE|NIGHT SERVICE/.test(label)?'music':
            /BUS|夜行线|RELAY/.test(label)?'travel':/DOCUMENTS|OCEAN/.test(label)?'brand':'list');
        heading.insertAdjacentHTML('beforebegin',icon(glyph));
        if(kind==='settings')heading.after(picker.cloneNode(true));
    }
    return {apply,decorate};
})();
