(() => {
    'use strict';
    const $=id=>document.getElementById(id),T=THREE,V=T.Vector3;
    const icons={
        folder:'M3 6h7l2 2h9v12H3z M3 11h18',save:'M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6',download:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
        undo:'M9 5 3 11l6 6M4 11h11q6 0 6 8',redo:'M15 5l6 6-6 6m5-6H9q-6 0-6 8',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3v2m0 3v.1',
        play:'M6 4v16l13-8z',export:'M12 16V3M7 8l5-5 5 5M4 13v8h16v-8',layers:'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
        plus:'M12 4v16M4 12h16',move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',rotate:'M4 6v6h6M5 11a8 8 0 1 1 2 7',
        magnet:'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0zM4 9h5m6 0h5',grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
        cut:'M2 12h20M5 9V7l7-4 7 4v2M5 15v5h14v-5',top:'M4 4h16v16H4zM12 1v7M12 16v7M1 12h7M16 12h7',
        home:'M2 11 12 3l10 8M5 9v11h5v-6h4v6h5V9',focus:'M3 9V3h6m6 0h6m0 6v6h-6M9 21H3v-6M8 12h8M12 8v8',
        copy:'M8 8h12v13H8zM15 5V3H3v13h2',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
        link:'M9 11l5-6a4 4 0 0 1 6 6l-3 3M15 13l-5 6a4 4 0 0 1-6-6l3-3M9 15l6-6',import:'M4 3h10l6 6v12H4zM14 3v6h6M8 15h8m-4-4v8',
        cube:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',wall:'M2 4h20v16H2zM2 10h20M2 15h20M9 4v6m6 0v5m-6 0v5',
        pillar:'M6 5q6-5 12 0v14q-6 4-12 0zM6 5q6 4 12 0',tree:'M12 22v-9M8 16a5 5 0 0 1-2-9 6 6 0 0 1 12 0 5 5 0 0 1-2 9',
        lamp:'M7 21V6q4-6 9-1l4 5h-9l4-5M4 21h6m5-8h1',bench:'M3 5h18v7H3zM2 15h20M5 12v8m14-8v8',
        board:'M2 4h20v12H2zM6 16v5m12-5v5M6 8h11m-11 4h6',crate:'M3 3h18v18H3zM3 3l18 18M21 3 3 21',floor:'M2 12l10-6 10 6-10 6z'
    };
    icons.room=icons.home;
    const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+(icons[id]||icons.cube)+'"/></svg>';
    document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
    const canvas=$('editorCanvas'),renderer=new T.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.045,220),world=Station.make(scene);
    world.shadow.visible=false;
    const grid=new T.GridHelper(96,96,'#c5f9ec','#b9dde9');
    grid.position.y=.036;grid.material.transparent=true;grid.material.opacity=.28;grid.material.depthWrite=false;grid.visible=false;
    scene.add(grid);
    const box=new T.Box3(),helper=new T.Box3Helper(box,0xffca78);
    helper.material.transparent=true;helper.material.opacity=.95;helper.material.depthTest=false;helper.renderOrder=999;scene.add(helper);
    const target=new V(),ray=new T.Raycaster(),axes=['#ff998c','#b9ec99','#87caff'];
    const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n)),round=n=>Math.round(n*1000)/1000;
    let yaw,pitch,distance,level,entries,records,floor,selected,drag,dirty=false,rotating=false,snap=false,lock=false;
    let project=Layout.read(structuredClone(Layout.config)),handle=null,undo=[],redo=[],timer;
    let rendered=false,windTimer;
    function draw(){
        if(rendered)return;
        rendered=true;
        requestAnimationFrame(time=>{
            rendered=false;
            clearTimeout(windTimer);
            if(level.wind&&!document.hidden){
                level.wind(time*.001);
                if(selected&&(active().source||selected).startsWith('turbine'))
                    box.setFromObject(entries.get(selected).node).expandByScalar(.04);
                windTimer=setTimeout(draw,50);
            }
            level.sky?.position.copy(camera.position);
            if(floor==='harbor'||floor==='river')level.reflect?.(renderer,scene,camera);
            renderer.render(scene,camera);
        });
    }
    T.DefaultLoadingManager.onLoad=draw;
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&level?.wind)draw()});
    function positionCamera(){
        const r=distance*Math.cos(pitch);
        camera.position.set(r*Math.sin(yaw),distance*Math.sin(pitch),r*Math.cos(yaw)).add(target);
        camera.lookAt(target);camera.updateMatrixWorld();
        $('axis').querySelector('g').innerHTML=axes.map((col,i)=>{
            const d=new V().setComponent(i,1).transformDirection(camera.matrixWorldInverse);
            return '<path stroke-width="2" stroke="'+col+'" d="M36 36l'+d.x*21+' '+(-d.y*21)+'"/><text text-anchor="middle" font-family="Consolas" font-size="11" fill="'+col+'" x="'+(36+d.x*29)+'" y="'+(40-d.y*29)+'">'+'XYZ'[i]+'</text>';
        }).join('');
        $('viewname').querySelector('em').textContent=distance.toFixed(1)+' m';
        draw();
    }
    function resize(){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();
    }
    function cut(enabled){
        $('cut').classList.toggle('active',enabled);
        renderer.clippingPlanes=enabled?[new T.Plane(new V(0,-1,0),floor==='station'||floor==='flat'?2.6:3.25)]:[];
        draw();
    }
    function resetView(){
        const [x,z,dist,h,v]={
            roof:[11.15,.44,28,.53,.64],street:[0,-1.75,Math.min(120,109/camera.aspect+6),0,.99],
            station:[0,1.5,19,.33,.89],river:[-10,-4,37,.55,.69],ocean:[.5,.5,52,.12,1.12],
            flat:[0,-.9,clamp(17/camera.aspect,15,24),.18,1.19],
            aero:[0,-5,clamp(72/camera.aspect,72,118),-.21,.67],
            harbor:[0,-4,clamp(64/camera.aspect,56,100),-.23,.62]
        }[floor];
        target.set(x,1,z);yaw=h;pitch=v;distance=dist;
        cut(floor==='station'||floor==='ocean'||floor==='flat');positionCamera();
    }
    function focus(){
        if(!selected)return;
        box.getCenter(target);
        distance=clamp(box.getSize(new V()).length()*1.65,2.4,48);
        if(floor==='aero'&&selected==='conservatory'){
            yaw=-.28;pitch=.35;distance=clamp(71/camera.aspect,66,122);cut(false);
        }
        if(floor==='roof'&&target.x<5&&target.z>-5&&target.z<4&&selected!=='ceiling')cut(true);
        const source=active().source||selected;
        const turn=THREE.MathUtils.degToRad(active().angle);
        if(floor==='roof'&&['wardrobe','blanketChest','insideDoor','studyStand','postcards','desk'].includes(source)){
            yaw=turn+({wardrobe:Math.PI,blanketChest:Math.PI,postcards:Math.PI/2,studyStand:1,insideDoor:-Math.PI/2}[source]||0);
            pitch=.24;distance=Math.min(distance,source==='desk'?6:4.74);
        }
        if(floor==='river'&&['studioBackdrop','portraitSeat','portraitFlash','counter','studioGallery','prints'].includes(source)){
            yaw=turn+(source==='studioGallery'?Math.PI/2:source.startsWith('portrait')||source==='studioBackdrop'?-Math.PI/2:0);
            distance=Math.min(distance,6.05);pitch=.39;cut(true);
        }
        if(floor==='roof'&&(source.startsWith('paper-')||source==='calendar')){
            yaw=(source==='calendar'?Math.PI:Math.PI/2)+THREE.MathUtils.degToRad(active().angle);pitch=0;
        }
        if(floor==='river'&&target.z<-10&&target.x< -10&&selected!=='schoolRoof')cut(true);
        if(floor==='street'&&target.z<-3)cut(target.x<20&&selected!=='department');
        if(floor==='street'&&selected==='oceanGate'){
            yaw=-Math.PI/2+THREE.MathUtils.degToRad(active().angle);pitch=.19;distance=16;cut(false);
        }
        if(floor==='street'&&selected==='eastBoard'){
            yaw=THREE.MathUtils.degToRad(active().angle);pitch=.04;cut(false);
        }
        if(floor==='street'&&selected.startsWith('bus')){
            yaw=-1.78;pitch=.39;cut(false);
        }
        if(floor==='river'&&selected==='riverStop'){yaw=Math.PI+.32;pitch=.24;cut(false)}
        if(floor==='harbor'){
            cut(Harbor.indoors(target.x,target.z)&&selected!=='laundryHall');
            if(selected==='moonWheel'){yaw=-.88;pitch=.14;distance=clamp(31/camera.aspect,29,64)}
        }
        if(floor==='ocean'){
            yaw=selected==='jellyChart'||selected==='reefSign'?Math.PI/2:0;
            pitch=selected==='moonTank'?.115:.28;
            distance=Math.min(6.22,distance);cut(selected!=='moonTank');
        }
        positionCamera();
    }
    function message(str){
        $('toast').textContent=str;clearTimeout(timer);
        timer=setTimeout(()=>$('toast').textContent='',3600);
    }
    const current=id=>records[id]||entries.get(id)?.home;
    const active=()=>current(selected);
    function status(){
        $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
        $('status').textContent=(dirty?'●  ':'')+(handle?.name||'scene.json');
        $('edits').textContent='工程改动　'+Object.values(project.levels).reduce((a,b)=>a+Object.keys(b).length,0)+' 件';
    }
    function refreshBox(){
        helper.visible=!!selected;
        if(selected?.startsWith('post'))level.linkPoles?.(entries,selected);
        if(selected)box.setFromObject(entries.get(selected).node).expandByScalar(.04);
        draw();
    }
    function fields(){
        $('empty').hidden=!!selected;$('fields').hidden=!selected;
        if(!selected)return;
        const s=active(),addition=s.id.startsWith('add-');
        $('kind').textContent=s.asset?project.assets[s.asset].triangles+' 个三角面':s.source?'场景副本':addition?'新建物件':'场景原件';
        $('name').value=s.name;
        $('solid').checked=s.solid;
        $('solid').disabled=!entries.get(selected).walls.length;
        $('appearance').hidden=!s.type;
        $('material').value=s.material||'none';$('color').value=s.color||'#ffffff';
        $('textureRow').hidden=s.type!=='model'&&s.type!=='board';
        $('clearTexture').disabled=!s.texture;
        $('hint').textContent=['returnBoard','ferryBoard'].includes(s.id)?
            '这是渡船指路牌。移动牌子不会改变栈桥上的登船位置。':
            [LaneSwing.treeId,'oceanGate','reefSign','moonTank','souvenirs','oceanCola','busStop','busShelter','riverStop','news','counter','radio','chess','desk','mail','vendor2.04-2.43','vendor3.55-2.62',...Layout.pins.harbor,...Layout.pins.street].includes(s.id)?
            '此物件关联游戏互动。删除会同时移除对应的互动，请留意任务路线。':s.source?'副本保留外观和碰撞，原件的游戏互动不随副本复制。':'';
        for(const key of numeric)$(key).value=round(s[key]);
    }
    function list(){
        const ids=[...entries.keys()].filter(id=>!current(id).deleted);
        const container=$('list'),q=$('query').value.trim().toLowerCase();
        const names=new Map();
        $('count').textContent=ids.length;
        container.replaceChildren();
        for(const id of ids){
            const s=current(id),num=(names.get(s.name)||0)+1;
            names.set(s.name,num);
            if(q&&!s.name.toLowerCase().includes(q)&&!id.toLowerCase().includes(q))continue;
            const b=document.createElement('button');b.dataset.item=id;
            b.classList.toggle('active',id===selected);b.classList.toggle('changed',!!records[id]);
            b.innerHTML=icon(s.type||(/^(room|house|shop|studio|school)/.test(id)?'home':'cube'))+'<span></span><strong></strong>';
            b.querySelector('span').textContent=s.name;b.title=s.name;
            if(num>1)b.lastChild.textContent=String(num).padStart(2,'0');
            container.append(b);
        }
        if(!container.childElementCount)container.textContent='　没有找到物件';
        status();
    }
    function select(id,scroll=false){
        selected=id&&entries.has(id)&&!current(id).deleted?id:null;
        for(const b of $('list').children){
            b.classList.toggle('active',b.dataset.item===selected);
            if(scroll&&b.dataset.item===selected)b.scrollIntoView({block:'nearest'});
        }
        fields();refreshBox();
    }
    function tab(add){
        $('catalog').hidden=add;$('add').hidden=!add;
        $('objects').classList.toggle('active',!add);$('new').classList.toggle('active',add);
    }
    function install(spec){
        const item=Layout.addition(spec,level.entries,project.assets);
        if(!item)throw Error('未找到可复制的场景原件');
        item.ownsMesh=!spec.source;
        Layout.set(item.node,spec);level.group.add(item.node);entries.set(spec.id,item);
        level.wind?.refresh();
    }
    function discard(id){
        const item=entries.get(id);
        if(!item||!id.startsWith('add-'))return;
        item.node.removeFromParent();
        if(item.ownsMesh)item.node.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose()}});
        entries.delete(id);
        level.wind?.refresh();
    }
    function changeScene(name,reset=true,id=null){
        if(entries)for(const key of entries.keys())discard(key);
        floor=name;$('floor').value=name;
        level=world.activate(name);entries=new Map(level.entries);records=project.levels[name]??={};
        level.update?.(1.5,{weather:'clear',clues:[0,1,2],photos:[],tuned:false,harbor:[false,false,false],washing:false},0);
        for(const pin of [...level.pins||[],...level.markers||[]])pin.visible=false;
        if(level.train){
            level.train.position.z=Station.platform.stop;
            level.train.indicators(9,Station.platform.stop);
        }
        for(const [key,item] of entries)Layout.set(item.node,records[key]||item.home);
        for(const spec of Object.values(records))if(spec.id.startsWith('add-')&&!spec.deleted)install(spec);
        level.linkPoles?.(entries);
        $('viewname').querySelector('span').textContent=District.floors[name].id;
        $('viewname').querySelector('b').textContent=District.floors[name].name;
        clearTimeout(timer);$('toast').textContent='';
        $('query').value='';tab(false);list();select(id,true);
        if(reset)resetView();
    }
    function record(id,before,after){
        if(before===after)return;
        undo.push({floor,id,before,after});
        if(undo.length>150)undo.shift();
        redo=[];dirty=true;list();
    }
    function history(back){
        const item=(back?undo:redo).pop();
        if(!item)return;
        (back?redo:undo).push(item);
        const dest=project.levels[item.floor],spec=back?item.before:item.after;
        if(spec)dest[item.id]=spec;else delete dest[item.id];
        dirty=true;
        changeScene(item.floor,floor!==item.floor,item.id);
        if(!selected)message(back?'已撤销':'已重做');
    }
    function modify(change,rebuild=false){
        if(!selected)return;
        const id=selected,before=records[id],spec={...active(),...change};
        if(rebuild){discard(id);install(spec)}
        records[id]=spec;Layout.set(entries.get(id).node,spec);record(id,before,spec);select(id);
    }
    function add(spec){
        install(spec);
        records[spec.id]=spec;record(spec.id,undefined,spec);
        $('query').value='';tab(false);list();select(spec.id,true);
        message('已添加 '+spec.name+'　·　按 F 聚焦');
    }
    function fresh(type){return Layout.fresh(type,round(target.x),round(target.z))}
    function duplicate(){
        if(!selected)return;
        const s=active();
        add({...s,id:'add-'+crypto.randomUUID(),source:s.source||(!s.type?s.id:undefined),name:s.name+' 副本',x:round(s.x+.85),z:round(s.z+.85)});
    }
    function remove(){
        if(!selected)return;
        const id=selected,before=records[id];
        if(id.startsWith('add-')){discard(id);delete records[id]}
        else{records[id]={...active(),deleted:true};entries.get(id).node.visible=false}
        level.linkPoles?.(entries,id);
        record(id,before,records[id]);select(null);message('已删除　·　Ctrl Z 撤销');
    }
    const numeric=['x','y','z','angle','sx','sy','sz'];
    for(const key of numeric){
        const scale=key.startsWith('s'),axis=key==='angle'?'y':key.at(-1);
        const label=document.createElement('label');
        label.className='number';
        label.innerHTML='<span style="color:'+axes['xyz'.indexOf(axis)]+'">'+axis.toUpperCase()+'</span><input type="number" id="'+key+'" aria-label="'+key+'" step="'+(scale?.05:key==='angle'?5:.1)+'">';
        $(scale?'scale':key==='angle'?'rotation':'position').append(label);
        $(key).onchange=e=>{
            const n=e.target.valueAsNumber;
            if(!selected||!Number.isFinite(n))return fields();
            const s=active(),value=scale?clamp(n,.01,100):clamp(n,-9999,9999);
            const changes={[key]:round(value)};
            if(scale&&lock)for(const k of ['sx','sy','sz'])changes[k]=clamp(round(s[k]*value/s[key]),.01,100);
            modify(changes);
        };
    }
    for(const [type,title] of Object.entries(Layout.props)){
        const b=document.createElement('button');
        b.dataset.type=type;b.innerHTML=icon(type)+title;
        b.onclick=()=>add(fresh(type));$('palette').append(b);
    }
    for(const [key,label] of Object.entries(Layout.materials))$('material').add(new Option(label,key));
    $('material').onchange=e=>modify({material:e.target.value},true);
    $('color').onchange=e=>modify({color:e.target.value},true);
    $('solid').onchange=e=>modify({solid:e.target.checked});
    $('name').onchange=e=>modify({name:e.target.value.trim()||active().name});
    $('turnL').onclick=()=>modify({angle:active().angle-90});
    $('turnR').onclick=()=>modify({angle:active().angle+90});
    $('link').onclick=()=>lock=$('link').classList.toggle('active');
    $('reset').onclick=()=>{
        if(selected.startsWith('add-'))return modify({y:0,angle:0,sx:1,sy:1,sz:1});
        const old=records[selected];delete records[selected];
        Layout.set(entries.get(selected).node,active());
        record(selected,old,undefined);select(selected);
    };
    $('objects').onclick=()=>tab(false);
    $('startadd').onclick=$('new').onclick=()=>tab(true);
    $('query').oninput=list;
    $('list').onclick=e=>select(e.target.closest('button')?.dataset.item);
    $('list').ondblclick=focus;
    $('floor').onchange=e=>changeScene(e.target.value);
    $('undo').onclick=()=>history(true);$('redo').onclick=()=>history(false);
    $('duplicate').onclick=duplicate;$('delete').onclick=remove;
    $('focus').onclick=focus;
    $('snap').onclick=()=>snap=$('snap').classList.toggle('active');
    $('grid').onclick=()=>{grid.visible=$('grid').classList.toggle('active');draw()};
    $('home').onclick=resetView;
    $('cut').onclick=()=>cut(!renderer.clippingPlanes.length);
    $('top').onclick=()=>{yaw=0;pitch=Math.PI/2-.001;positionCamera()};
    for(const mode of ['move','rotate'])$(mode).onclick=()=>{
        rotating=mode==='rotate';$('move').classList.toggle('active',!rotating);$('rotate').classList.toggle('active',rotating);
    };
    $('help').onclick=()=>$('guide').showModal();
    function ground(e,height=0){
        const rect=canvas.getBoundingClientRect();
        ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
        return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-height),new V());
    }
    function pick(){
        const roots=Array.from(entries.values(),item=>item.node).filter(n=>n.visible);
        for(const hit of ray.intersectObjects(roots,true)){
            if(!hit.object.isMesh||!hit.object.visible||renderer.clippingPlanes.some(p=>p.distanceToPoint(hit.point)<0))continue;
            let node=hit.object;
            while(node&&!node.userData.pick)node=node.parent;
            if(node)return {id:node.userData.pick,point:hit.point};
        }
    }
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onwheel=e=>{
        e.preventDefault();distance=clamp(distance*Math.exp(.0012*e.deltaY),1,128);positionCamera();
    };
    canvas.onpointerdown=e=>{
        if(drag||e.button>2)return;
        canvas.focus();canvas.setPointerCapture(e.pointerId);
        const base=ground(e),hit=e.button===0&&!e.altKey&&pick();
        if(hit){tab(false);select(hit.id,true)}
        drag={mode:e.button===2?'orbit':!hit?'pan':e.shiftKey?'raise':rotating?'rotate':'move',
            x:e.clientX,y:e.clientY,yaw,pitch,target:target.clone(),base:hit?hit.point:base,
            height:hit?hit.point.y:0,id:hit?.id,spec:active(),old:records[selected]};
        canvas.style.cursor='grabbing';
    };
    canvas.onpointermove=e=>{
        const p=ground(e,drag?.height);
        if(p)$('pointer').textContent='X  '+p.x.toFixed(2)+'   Z  '+p.z.toFixed(2);
        if(!drag)return;
        const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
        if(!d.moved&&Math.hypot(dx,dy)<4)return;
        d.moved=true;
        if(d.mode==='orbit'){
            yaw=d.yaw-dx*.007;pitch=clamp(d.pitch+dy*.006,.055,Math.PI*.5-.001);
            return positionCamera();
        }
        if(d.mode==='pan'){
            if(p&&d.base){target.add(d.base.clone().sub(p));positionCamera()}
            return;
        }
        const spec={...d.spec};
        const quant=(value,step=.25)=>snap?Math.round(value/step)*step:round(value);
        if(d.mode==='rotate')spec.angle=quant(d.spec.angle-dx*.6,15);
        if(d.mode==='raise')spec.y=quant(d.spec.y-dy*distance*.9/canvas.clientHeight);
        if(d.mode==='move'&&p){
            spec.x=quant(d.spec.x+p.x-d.base.x);
            spec.z=quant(d.spec.z+p.z-d.base.z);
        }
        records[d.id]=spec;
        Layout.set(entries.get(d.id).node,spec);
        fields();refreshBox();
    };
    function endDrag(){
        if(!drag)return;
        if(drag.id&&drag.moved)record(drag.id,drag.old,records[drag.id]);
        if(!drag.moved&&drag.mode==='pan')select(null);
        drag=null;canvas.style.cursor='';
    }
    canvas.onpointerup=canvas.onlostpointercapture=endDrag;
    canvas.ondblclick=focus;
    document.addEventListener('keydown',e=>{
        if(drag||$('guide').open)return;
        if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){
            e.preventDefault();document.activeElement.blur();$('save').click();return;
        }
        if(e.target.matches('input,select')){
            if(e.code==='Enter')e.target.blur();
            return;
        }
        const key=(e.ctrlKey||e.metaKey)?({KeyD:'duplicate',KeyZ:e.shiftKey?'redo':'undo',KeyY:'redo'})[e.code]:
            ({Delete:'delete',KeyF:'focus',KeyW:'move',KeyR:'rotate'})[e.code];
        if(key){e.preventDefault();$(key).click()}
        if(e.code==='Escape')select(null);
    });
    function assetShelf(){
        $('assets').replaceChildren();
        for(const [id,asset] of Object.entries(project.assets)){
            const b=document.createElement('button');
            b.className='wide';b.textContent=asset.name;b.onclick=()=>addModel(id);
            $('assets').append(b);
        }
    }
    function addModel(id){
        add({...fresh('model'),asset:id,color:'#ffffff',name:project.assets[id].name});
    }
    function fileInput(id,callback){
        $(id).onchange=async e=>{
            const file=e.target.files?.[0];e.target.value='';
            if(!file)return;
            try{await callback(file)}catch(err){message('读取失败 · '+err.message)}
        };
    }
    $('import').onclick=()=>$('meshFile').click();
    fileInput('meshFile',async file=>{
        const asset=await MeshImport.load(file),id=crypto.randomUUID();
        project.assets[id]=asset;
        assetShelf();addModel(id);focus();
    });
    $('texture').onclick=()=>$('textureFile').click();
    $('clearTexture').onclick=()=>modify({texture:undefined},true);
    fileInput('textureFile',async file=>{
        if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error('请选择 PNG、JPEG、WebP 或 GIF');
        const reader=new FileReader(),src=await new Promise((resolve,reject)=>{
            reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);
        });
        const img=new Image();img.src=src;await img.decode();
        modify({texture:src},true);
    });
    function download(blob,name){
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);a.download=name;a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }
    const options={types:[{description:'午夜频段场景',accept:{'application/json':['.json']}}]};
    async function readProject(file,fileHandle=null){
        const data=Layout.read(JSON.parse(await file.text()));
        if(dirty&&!confirm('打开工程会替换尚未保存的改动。继续打开吗？'))return;
        const old=project;
        try{
            project=data;
            changeScene(floor);
        }catch(err){
            project=old;changeScene(floor);throw err;
        }
        undo=[];redo=[];handle=fileHandle;dirty=false;
        assetShelf();status();message('已打开 '+file.name);
    }
    $('open').onclick=async()=>{
        if(!window.showOpenFilePicker)return $('projectFile').click();
        try{
            const [fileHandle]=await showOpenFilePicker(options);
            await readProject(await fileHandle.getFile(),fileHandle);
        }catch(e){
            if(e.name==='SecurityError')$('projectFile').click();
            else if(e.name!=='AbortError')message(e.message);
        }
    };
    fileInput('projectFile',readProject);
    function saveCopy(){
        download(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}),'scene.json');
        message('已请求下载 scene.json 副本');
    }
    $('download').onclick=saveCopy;
    $('save').onclick=async()=>{
        if(!window.showSaveFilePicker)return saveCopy();
        try{
            const dest=handle||await showSaveFilePicker({...options,suggestedName:'scene.json'});
            const file=await dest.createWritable(),data=JSON.stringify(project,null,2);
            await file.write(data);await file.close();
            handle=dest;dirty=data!==JSON.stringify(project,null,2);status();
            message('已保存 '+dest.name);
        }catch(e){
            if(e.name==='SecurityError')saveCopy();
            else if(e.name!=='AbortError')message('保存失败，可点击下载副本 · '+e.message);
        }
    };
    function gameBlob(preview=false){
        const template=$('game-template').textContent.trim();
        if(!template||template.startsWith('<'))throw Error('请打开打包好的 AFTERHOURS-Editor.html');
        // Keep the embedded soundtrack out of intermediate arrays of characters.
        let bytes;
        if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(template);
        else{
            const binary=atob(template);
            bytes=new Uint8Array(binary.length);
            for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
        }
        const html=new TextDecoder().decode(bytes);
        const data={version:1,levels:project.levels,assets:project.assets,custom:true};
        if(preview)data.preview=floor;
        const payload=JSON.stringify(data).replaceAll('<','\\u003c');
        const game=html.replace(/(<script type="application\/json" id="layout-data">)[^<]*/,(_,a)=>a+payload);
        return new Blob([game],{type:'text/html;charset=utf-8'});
    }
    $('preview').onclick=()=>{
        try{
            const url=URL.createObjectURL(gameBlob(true));
            const win=window.open(url,'_blank');
            if(!win)message('请允许打开试玩窗口，也可直接导出游戏');
            else win.opener=null;
            setTimeout(()=>URL.revokeObjectURL(url),120000);
        }catch(e){message(e.message)}
    };
    $('export').onclick=()=>{
        try{download(gameBlob(),'AFTERHOURS-custom.html');message('已请求下载独立游戏')}
        catch(e){message(e.message)}
    };
    window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
    new ResizeObserver(resize).observe(canvas);
    resize();assetShelf();changeScene('roof');select('tank',true);
})();
