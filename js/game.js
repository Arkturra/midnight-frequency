(() => {
    'use strict';
    const $ = id => document.getElementById(id), T = THREE, clamp = (n, a, b) => Math.min(b, Math.max(a, n));
    const stage = $('stage'), modal = $('modal');
    const storeKey = 'afterhours.station.07.v1'+(Layout.config.custom?'.custom.'+location.pathname:'');
    function load() {
        try {
            return JSON.parse(localStorage.getItem(storeKey) || '{}') || {};
        }
        catch {
            return {};
        }
    }
    const preview=Layout.config.preview;
    const saved = preview?{floor:preview}:load(), { floors, shops } = District;
    const initialFloor = Object.hasOwn(floors,saved.floor) ? saved.floor : 'station';
    const stairLinks={street:'roof',roof:'street'};
    const trainExit={x:16.49,z:1.03,yaw:-1.29,angle:-1.32,pitch:-.055};
    const weatherNames={rain:'小雨',snow:'飘雪',clear:'晴夜'};
    // Old saves wrote the default rain even before the player went outdoors.
    const atTrainExit=initialFloor==='street' && saved.x===trainExit.x && saved.z===trainExit.z;
    const legacyRain=saved.weather==='rain' && saved.weatherChosen!==true && (initialFloor==='station'||atTrainExit);
    const weather=!legacyRain && Object.hasOwn(weatherNames,saved.weather) ? saved.weather : 'clear';
    const coarsePointer=matchMedia('(pointer:coarse)');
    const defaultResolution=coarsePointer.matches?480:640;
    const resolution=[320,480,640,'native'].includes(saved.resolution)?saved.resolution:
        saved.quality===.54?320:saved.quality===1?640:Number.isFinite(saved.quality)?480:defaultResolution;
    $('resolution').value=String(resolution);
    const s = { ...floors[initialFloor].spawn, floor:initialFloor, first:false, mood:0, photos:[null,null,null], printed:false,
        tapes:[], finished:false, clues:[], tuned:false, perfect:false, weather, weatherChosen:saved.weatherChosen===true,
        crt:true, resolution, monitor:false, sensitivity:1 };
    let level, travelling=false, touchLook=null, hover=null, lockPending=false;
    let renderer, scene, camera, actor, geometry, costume, baseImage, faceMap, modelMat, portraitRender, portraitScene, portraitCam, portraitActor, world;
    const keys = new Set(), rigVertices = Array.from({ length: 6 }, () => []), rigRotation = new T.Matrix4(), rigEuler = new T.Euler(), rigPoint = new T.Vector3();
    const pivots = [null, new T.Vector3(.34, 1.48, 0), new T.Vector3(-.34, 1.48, 0), new T.Vector3(.37, .56, 0), new T.Vector3(-.37, .56, 0), new T.Vector3(0, .92, -.5)];
    let animateTail, animateEars, seatedArms, seatedBody, restPosition, restNormal, stepWeight = 0;
    let cameraReach = 1, trainTime = 0;
    // Transient motion stays out of saves and resets at a scene transition.
    let feet=0,ground=0,vertical=0,airborne=false,landing=0,airPose=0;
    // Save the unopened can. The speed effect lasts for this play session.
    const colaSeconds=120,colaBonus=.30,sipDuration=1.42;
    let sipping=0,colaLeft=0;
    s.drink=[0,1,'signal','aqua'].includes(saved.drink)?saved.drink:null;
    let can=null,pickupAge=0,inspectShelf=false,sale=null;
    const grip=new T.Vector3(),canTilt=new T.Euler();
    let bareView=false;
    const panel=stage.closest('.worldpanel'),mapSheet=$('mapSheet');
    const pad={x:0,z:0,pointer:null,fast:false};
    let ride=null, carriage, busInterior, ball=null, plane=null, swing=null;
    let resting=null,nearSeat=null;
    const jumpSpeed=4.56,fallAcceleration=15.6;
    let crossing=null;
    s.files=Aero.memories.map((_,i)=>saved.files?.[i]===true);
    s.paradise=initialFloor==='aero'||saved.paradise===true;
    s.deck=initialFloor==='aero'&&saved.deck===true;
    s.upper=s.deck&&['lift','terrace'].includes(saved.upper)?saved.upper:null;
    s.baskets=Number.isSafeInteger(saved.baskets)&&saved.baskets>0?saved.baskets:0;
    s.seals=Ocean.exhibits.map((_,i)=>saved.seals?.[i]===true);
    const characterFill = new T.DirectionalLight('#adcaff', .9);
    let ready = false, last = performance.now(), lastMap = 0, lastSave = 0, walk = 0, moving = false, target = null, noticeTimer, dirty = false;
    s.theme=['nocturne','aero','midnight'].includes(saved.theme)?saved.theme:'nocturne';
    s.harbor=Harbor.stops.map((_,i)=>saved.harbor?.[i]===true);
    s.washing=saved.washing===true;
    s.trainRunning=saved.trainRunning===true;
    s.bunny=[1,2,3].includes(saved.bunny)?saved.bunny:0;
    s.stickers=StickerBook.recover(saved.stickers);
    s.triedMines=saved.triedMines===true;
    s.triedTapes=saved.triedTapes===true;
    let stickerBook;
    s.hasCamera=saved.hasCamera===true;
    const flatStories=['flatPhone','flatMusic','flatTV'];
    s.flatNotes=flatStories.map((id,i)=>{
        const n=saved.flatNotes?.[i];
        return typeof n?.title==='string'&&typeof n.note==='string'?{...Apartment.stories[id]}:null;
    });
    // Older saves only recorded the current district and its keepsakes.
    const visitedBay=initialFloor==='harbor'||s.washing||s.harbor.some(Boolean);
    const visitedRiver=visitedBay||initialFloor==='river'||initialFloor==='flat'||
        s.hasCamera||s.baskets>0||s.flatNotes.some(Boolean)||(Array.isArray(saved.photos)&&saved.photos.some(Boolean));
    const riverPass=saved.routes?.river===true||saved.routes?.harbor===true||visitedRiver;
    // Saves from before the 02 line was a prerequisite already had access to the street.
    const oldPass=!!saved.routes&&!Object.hasOwn(saved.routes,'street');
    s.routes={
        street:!!preview||initialFloor!=='station'||saved.routes?.street===true||oldPass||riverPass||
            s.paradise||s.seals.some(Boolean)||!!saved.clues?.length||s.stickers.length>0,
        river:riverPass,
        harbor:saved.routes?.harbor===true||visitedBay
    };
    const lab=Darkroom.create({storeKey,preview,displayModal,notify,actionButton,
        print:url=>level.printPhoto?.(url),landmarks:album});
    $('filmTools').hidden=!s.hasCamera;
    GameUI.apply(s.theme);
    document.addEventListener('click',e=>{
        const name=e.target.closest('[data-skin]')?.dataset.skin;
        if(!name||name===s.theme)return;
        GameUI.apply(s.theme=name);
        if(ready){mapDraw();syncSave()}
    });
    function syncSave() {
        if(preview){dirty=false;$('saveState').textContent='试玩 · 不写存档';return}
        // The second half of the crossing uses the destination's scenery.
        // Until disembarkation keep the save at the departure quay.
        if(ride?.sailing&&ride.second)return;
        try {
            // Store the floor under the player on stacked flights, never jump velocity.
            const onStairs=level?.flights.length&&Station.clearance(s.x,s.z,feet).rise!==undefined;
            localStorage.setItem(storeKey,JSON.stringify(onStairs?{...s,stairY:ground}:s));
            $('saveState').textContent = '进度已保存';
        }
        catch {
            $('saveState').textContent = '本次会话存档';
        }
        dirty = false;
    }
    function notify(msg) {
        const o = $('notice');
        o.textContent = msg;
        o.classList.add('show');
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => o.classList.remove('show'), 2400);
    }
    const fixedView = Tracking.create();
    const baseFov=()=>s.first?72:resting?58:68;
    s.fovOffset=Number.isFinite(saved.fovOffset)?clamp(saved.fovOffset,-24,20):0;
    let fovTimer;
    function fovText(){
        if(swing)return Math.round(swing.lens(s))+'°';
        const n=Math.round(s.fovOffset);
        if(resting)return baseFov()+n+'°';
        return s.monitor?'自动 '+(n>0?'+':'')+n+'°':(baseFov()+n)+'°';
    }
    function adjustView(value,show=true){
        s.fovOffset=clamp(value,-24,20);
        dirty=true;
        if(!show)return;
        const hint=$('fovHint');
        hint.textContent='视野　'+fovText();
        hint.hidden=false;
        clearTimeout(fovTimer);
        fovTimer=setTimeout(()=>hint.hidden=true,1100);
    }
    const canZoom=e=>ready&&!travelling&&!ride&&!modal.open&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('button,select,input');
    stage.addEventListener('wheel',e=>{
        if(!canZoom(e)||!e.deltaY)return;
        e.preventDefault();
        const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?120:1);
        adjustView(s.fovOffset+clamp(delta*.02,-5,5));
    },{passive:false});
    stage.addEventListener('mousedown',e=>{
        if(e.button!==1||!canZoom(e))return;
        e.preventDefault();
        adjustView(0);
    });
    let moveYaw=null;
    const pitchBounds=(v,first)=>first?clamp(v,-1.26,1.21):clamp(v,-.69,.51);
    function setCamera(first,monitor=false) {
        inspectShelf=false;
        if(s.monitor&&!monitor&&!swing&&!resting)s.yaw=fixedView.yaw;
        s.first = first;
        s.pitch=pitchBounds(s.pitch,first);
        s.monitor = monitor;
        moveYaw=null;
        fixedView.reset();
        stage.classList.toggle('tracking',monitor);
        if(!monitor) stage.dataset.viewpoint=first?'first':'third';

        if(monitor && document.pointerLockElement===stage) document.exitPointerLock();
        pointerHint();
        cameraReach = 1;
        $('third').setAttribute('aria-pressed', String(!first && !monitor));
        $('first').setAttribute('aria-pressed', String(first));
        $('monitor').setAttribute('aria-pressed', String(monitor));
        camera.fov=baseFov()+s.fovOffset;
        $('fovHint').hidden=true;
        camera.updateProjectionMatrix();
        syncSave();
        updateCamera();
        faceDrink();
    }
    let blinkAt=0, blinkFrame=-1, doubleBlink=false;
    function setFace(mood, save = true) {
        s.mood=mood;
        // The smiling face already has both eyes closed. Resume on a fresh timer.
        blinkAt=mood===1?Infinity:performance.now()+2200+Math.random()*2600;
        doubleBlink=false;
        blinkFrame=-1;
        paintFace(0);
        Array.from($('moods').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mood)));
        if(save){
            syncSave();
            if(document.fullscreenElement || s.first)notify('小鱼  /  '+Fish.moods[mood]);
        }
    }
    function blink(time) {
        if(time<blinkAt)return;
        const t=time-blinkAt;
        if(t<170)paintFace(t<33 || t>123 ? 1 : 2);
        else {
            paintFace(0);
            doubleBlink=!doubleBlink && Math.random()<.16;
            blinkAt=time+(doubleBlink?145:2650+Math.random()*3050);
        }
    }
    function paintFace(frame) {
        if(frame===blinkFrame)return;
        blinkFrame=frame;
        Fish.draw(costume.getContext('2d'),baseImage,s.mood,frame);
        faceMap.needsUpdate = true;
        portraitRender.render(portraitScene, portraitCam);
    }
    function atFridge(){
        return target==='flatFridge'&&s.floor==='flat'&&level.on('flatFridge');
    }
    function freeHand(){
        return !travelling&&!ride&&!resting&&!swing&&!ball?.held&&!plane?.held;
    }
    function drinkPrompts(){
        const free=freeHand()&&!sale&&sipping<=0;
        const picking=free&&!can&&atFridge();
        $('juice').hidden=!picking||!level.hasCan(0);
        $('icedTea').hidden=!picking||!level.hasCan(1);
        $('sip').hidden=!free||!can;
        $('drinks').hidden=$('juice').hidden&&$('icedTea').hidden&&$('sip').hidden;
    }
    function carryDrink(model){
        if(sale){sale.machine.reset();sale=null}
        if(can)scene.remove(can);
        can=model;
        if(!can)return;
        scene.add(can);
        pickupAge=0;
        can.visible=false;
        $('sip').querySelector('span').textContent='喝'+can.name;
        $('sip').setAttribute('aria-label','喝'+can.name);
        $('sip').classList.toggle('tea',s.drink===1);
        $('sip').dataset.drink=can.userData.stationDrink||'';
    }
    function stationDrink(kind){
        if(!freeHand()||can||sipping>0)return;
        const machine=level.vendors[kind];
        Radio.dispense(true);
        s.drink=kind;
        carryDrink(DrinkCans.make(kind));
        sale={machine,age:0};
        syncSave();findTarget();
    }
    function takeDrink(index){
        if(!ready||modal.open||!freeHand()||can||sipping>0||!atFridge())return;
        const model=level.takeCan(index);
        if(!model)return;
        Radio.engage();Radio.foley('takeCan');
        inspectShelf=false;
        s.drink=index;carryDrink(model);
        syncSave();drinkPrompts();
    }
    function sipDrink(){
        if(!ready||modal.open||!freeHand()||!can||sale||sipping>0)return;
        Radio.engage();Radio.foley('openCan');
        sipping=sipDuration;s.drink=null;
        if(can.userData.stationDrink)faceDrink();
        syncSave();drinkPrompts();
    }
    $('juice').onclick=()=>takeDrink(0);
    $('icedTea').onclick=()=>takeDrink(1);
    $('sip').onclick=sipDrink;
    function near(x,z,d,id){
        if(id)[x,z]=level.point(id,x,z);
        return Math.hypot(s.x-x,s.z-z)<d;
    }
    function atBusStop(){
        return s.floor==='street'&&(near(4.41,9.36,2.23,'busStop')||near(9.58,9.89,1.92,'busShelter'));
    }
    function onPlatform(){
        return s.floor==='station'&&s.x>15.67&&s.z<Station.platform.south-.22&&s.z>Station.platform.north+.35;
    }
    function findTarget() {
        if (travelling || !ready) return;
        let best = 2.15, t = null,flatItem;
        if(stairLinks[s.floor]&&near(...floors[s.floor].stairs,2.24))t='stairs';
        if(s.floor==='flat'){
            flatItem=level.near(s);
            t=flatItem?.id??null;
        }else if(s.floor==='harbor'){
            t=Skiff.near(s)?'harborHome':null;
            Harbor.stops.forEach(({x,z,id},i)=>{if(near(x,z,2.42,id))t='bay'+i});
        }else if(s.floor==='aero'){
            t=near(0,32.3,2.82,'window2')?'goHome':null;
            Aero.memories.forEach(([id,x,z],i)=>{
                if(!s.upper&&s.deck===(i===2)&&near(x,z,i===0?3.33:2.49,id))t='file'+i;
            });
            if(s.upper==='terrace'){
                for(const prop of level.toys)if(near(prop.x,prop.z,2.61,prop.id))t=prop.id;
            }
        }else if(s.floor==='ocean'){
            t=near(...Ocean.floor.stairs,2.25)||near(0,18.71,2.18)?'oceanExit':null;
            Ocean.exhibits.forEach(({at,key},i)=>{
                if(near(...at,[2.63,3.98,3.09][i],key))t='exhibit'+i;
            });
            if(near(...Ocean.vend,2.49,'oceanCola'))t='cola';
        }else if(s.floor==='river'){
            if(near(...River.floor.stairs,2.44,'riverStop'))t='ride';
            if(Skiff.near(s))t='toBay';
            const [cx,cz]=level.point('counter',...River.camera);
            const [dx,dz]=level.point('counter',...River.studio);
            const pickup=Math.hypot(s.x-cx,s.z-cz),counter=Math.hypot(s.x-dx,s.z-dz);
            if(counter<2.45)t='develop';
            if(!s.hasCamera&&pickup<2.35&&pickup<=counter)t='getCamera';
            if(!airborne&&level.stairwell.atDoor(s,ground))t='flatEnter';
            if(ground<.25&&near(...River.mail,1.85,'mail'))t='mail';
            if(Math.abs(ground-level.stairwell.top)<.04&&
                near(Stairwell.scope.x,Stairwell.scope.z,2.38,'stairwell'))t='kaleidoscope';
            if(near(-17.7,6.98,1.97))t='court';
            if(ball?.held)t=null;
            else if(ball?.canTake())t='ball';
            River.spots.forEach(({at},i)=>{if(near(...at,2.25))t='snap'+i});
            if(!airborne&&!ball?.held&&level.swing?.near(level,s,ground))t='sitSwing';
            if(!ball?.held&&plane)t=plane.action()??t;
            if(swing)t=swing.stopping?null:'leaveSwing';
        }else if (s.floor === 'street') {
            for (let i=0;i<shops.length;i++)
                if (near(...shops[i].point,2.28,Layout.pins.street[i])) t='shop'+i;
            if(atBusStop())t='bus';
            if (near(-17.5,-2.12,2.12,'news')) t='news';
            if(ground<.2){
                if(near(-32,-15.34,3.72,'tvWall')) t='television';
                if(near(-27.56,-7.17,2.33,'till')) t='receipt';
                if(near(-36.59,-7.17,2.14,'clocks'))t='windClock';
                if(s.z< -3.14){
                    if(near(-8.92,-5.93,1.86,'pc-8.06--6.24'))t='sweepPC';
                    if(near(-2.98,-5.81,2.08,'cassetteDeck'))t='listenTapes';
                    if(near(Shopfront.machineX,Shopfront.machineZ+.56,2.08,'crane'))
                        t=level.retail.claw.label()?'crane':null;
                }
            }else if(ground>=Department.floorY-.02){
                if(near(-32,-10.32,3.34,'tinTrain')) t='tinTrain';
                if(near(PhotoSticker.front,PhotoSticker.z,2.42,'stickerBooth'))t='photoSticker';
            }
            if(near(32,-9.65,3.86,'wishingPool')) t='wish';
            if(near(...Ocean.gate,2.44,'oceanGate'))t='aquarium';
        } else if (s.floor==='roof') {
            if (near(-.35,-3.13,2.45,'desk')) t='desktop';
            if (near(-2.97,6.32,2.31,'chess')) t='chess';
            if (s.z< -5 && near(-1.62,-8.71,1.84)) t='garden';
            if (near(14,-7.3,2.48,'radio')) t='radio';
            if(s.stickers.length&&near(-4.83,-3.366,2.26,'postcards'))t='stickerAlbum';
        } else {
          Station.items.forEach((item, i) => {
            if (s.tapes.includes(i))
                return;
            const d = Math.hypot(s.x - item.x, s.z - item.z);
            if (d < best) {
                best = d;
                t = i;
            }
        });
        if(t===null&&!can&&freeHand()){
            const {signal,aqua}=level.vendors;
            const pink=signal.distance(s),blue=aqua.distance(s);
            if(Math.min(pink,blue)<1.85)t=pink<=blue?'signal':'aqua';
        }
        if (t === null && Math.hypot(s.x + 4.15, s.z - 5.95) < 1.65)
            t = 'map';
        if (t === null && Math.hypot(s.x + 15.46, s.z + 7.97) < 1.78)
            t = 'phone';
        if (Math.hypot(s.x - Station.endpoint.x, s.z - Station.endpoint.z) < 2.55)
            t = 'end';
        }
        if(t===null&&onPlatform())t='metro';
        // Keep the original action on E when a seat shares a stop, desk or collectible.
        nearSeat=resting||swing||airborne||ball?.held||plane?.held?null:Seating.nearest(level,s,ground);
        if(resting){
            const computer=resting.kind==='pc'&&level.point('pc-8.06--6.24',-8.92,-5.115);
            const atMines=computer&&Math.hypot(resting.seat.x-computer[0],resting.seat.z-computer[1])<.59;
            t=resting.atComputer?'desktop':atMines?'sweepPC':'stand';
        }
        else if(nearSeat&&t===null)t='sit';
        const restPrompt=$('restPrompt');
        restPrompt.hidden=!(resting&&(resting.atComputer||t==='sweepPC'))&&(!nearSeat||t==='sit');
        if(!restPrompt.hidden){
            const label=restPrompt.querySelector('span'),text=resting?'起身':'坐下';
            if(label.textContent!==text){
                label.textContent=text;
                restPrompt.querySelector('use').setAttribute('href',resting?'#i-stand':'#i-seat');
            }
            restPrompt.setAttribute('aria-label',text);
        }
        if(target==='flatFridge'&&t!==target&&s.floor==='flat'&&level.on('flatFridge')){
            inspectShelf=false;
            level.use('flatFridge');Radio.foley('flatFridge',false);
        }
        target = t;
        drinkPrompts();
        const prompt = $('interactPrompt');
        prompt.hidden = t === null;
        if (t === null)
            return;
        const labels = {
            toBay:'乘小船去月湾渡口',harborHome:'乘小船回南塘里',bay0:s.washing?'暂停洗衣机':'投币洗衣',bay1:'拉响旧船钟',bay2:'乘坐海上摩天轮',
            aquarium:'进入新世纪海底世界',oceanExit:'返回千禧东街',cola:sipping>0?'正在喝饮料…':'喝一罐冰可乐',
            ...Object.fromEntries(Ocean.exhibits.map((e,i)=>['exhibit'+i,e.label])),
            metro:trainTime>=8&&trainTime<14?'上车 · 千禧街口':'候车 · 千禧街口',
            ball:'捡起篮球',
            sitSwing:'坐上秋千',leaveSwing:'下秋千',sit:'坐下',stand:'起身',
            kaleidoscope:'拿起万花筒',
            takePlane:'拿起纸飞机',throwPlane:'扔出纸飞机',returnPlane:'把纸飞机放回桌上',
            television:'彩电换台',receipt:'看收银台的小票',wish:s.wish===1?'投一枚硬币':'看看许愿池',
            windClock:'试一试双铃闹钟',tinTrain:s.trainRunning?'停下小火车':'给小火车上发条',
            sweepPC:'05 号机 · 扫雷',listenTapes:'试听磁带',crane:level.retail?.claw.label(),
            photoSticker:'拍一版大头贴',stickerAlbum:'翻看床尾的大头贴',
            end: s.finished ? '收听播出记录' : '使用广播终端',
            signal:'投币 · 音乐汽水',aqua:'投币 · 像素汽水',
            map: '查看站内导览',
            ride:'乘 07 路回千禧街口',develop:'冲洗照片',getCamera:'拿起老式相机',flatEnter:'打开 301 室的门',mail:'读信箱里的明信片',court:'找篮板上的刻字',
            ...Object.fromEntries(River.spots.map((m,i)=>['snap'+i,'留影 · '+m.title])),
            phone: '拿起听筒', stairs: s.floor==='street'?'上楼 · 阁楼与天台':'下楼 · 千禧街口', bus:'乘 07 路去南塘里', news:'翻阅跨年特刊',
            desktop:'进入视窗彼岸', radio:'调谐天台收音机',
            file0:'播放夜风.wav',file1:'查询中庭导览',file2:'读取观景台留言',goHome:'回到卧室',
            soap:level.toys?.[0].on?'关闭泡泡机':'启动泡泡机',bells:'轻拨玻璃风铃',
            chess:'看看没下完的棋', garden:'翻看种子袋',
            shop0:shops[0].label, shop1:shops[1].label, shop2:shops[2].label
        };
        const action=labels[t] || flatItem?.label || '拾取磁带 · ' + Station.items[t].name;
        const caption=prompt.querySelector('span');
        if(caption.textContent!==action){
            caption.textContent=action;
            prompt.setAttribute('aria-label',action);
            const icon=t==='sit'?'seat':t==='stand'?'stand':
                t==='stairs'?(s.floor==='roof'?'descend':'stairs'):
                ['metro','bus','ride','toBay','harborHome'].includes(t)?'journey':'hand';
            prompt.querySelector('.touchGlyph use').setAttribute('href','#i-'+icon);
        }
    }
    function updateMission() {
        writeMission();
        if(coarsePointer.matches){
            const hint=$('missionText');
            const taps={E:'点手掌',M:'点纸飞机',R:'点「查看记录」',P:'点相机',L:'点胶卷'};
            hint.textContent=hint.textContent.replace(/按 ([EMRPL]) ?/g,(_,key)=>taps[key]);
        }
    }
    function writeMission() {
        const station=s.floor==='station';
        const river=s.floor==='river';
        const count = s.floor==='flat'?s.flatNotes.filter(Boolean).length:s.floor==='harbor'?s.harbor.filter(Boolean).length:s.floor==='aero'?s.files.filter(Boolean).length:s.floor==='ocean'?s.seals.filter(Boolean).length:station ? s.tapes.length : river?s.photos.filter(Boolean).length:s.clues.length;
        document.querySelector('.mapfloor').textContent=floors[s.floor].id;
        $('mapItem').textContent=river?'留影':station?'磁带':s.floor==='street'?'线索':'收音机';
        $('mapExit').textContent=river?'车站':station?'终端':'楼梯口';
        $('count').innerHTML = String(count).padStart(2, '0') + ' <b>/ 03</b>';
        $('fullCount').textContent = floors[s.floor].id+'   /   '+ (river?'照片 ':station?'TAPE ':'FM ') + count + ' / 3';
        $('logLabel').hidden = true;
        $('archive').hidden = false;
        document.querySelectorAll('.progress i').forEach((el, i) => el.classList.toggle('done', i < count));
        if(s.floor==='flat'){
            $('fullCount').textContent='301   /   手记 '+count+' / 3';
            $('mapItem').textContent='旧物';$('mapExit').textContent='楼道';
            $('missionTitle').textContent='三楼的夏天';
            $('missionText').textContent=count===3?'电视、电话和磁带机里的片段都记下了。按 R 翻看。':
                '听听电话、磁带机和彩电里的声音。按 R 翻看三楼手记。';
            return;
        }
        if(s.floor==='harbor'){
            $('fullCount').textContent='06   /   渡口印记 '+count+' / 3';
            $('mapItem').textContent='印记';$('mapExit').textContent='渡船';
            $('missionTitle').textContent='月湾夜游票';
            $('missionText').textContent=count===3?'三枚印记都盖好了。按 R 翻看今晚的夜游票。':
                Harbor.stops[s.harbor.indexOf(false)].hint+' 按 R 查看夜游票。';
            return;
        }
        if(s.floor==='aero'){
            $('fullCount').textContent='XP   /   桌面文件 '+count+' / 3';
            $('mapItem').textContent='文件';$('mapExit').textContent='卧室';
            $('missionTitle').textContent='视窗彼岸';
            $('missionText').textContent=!s.files[0]?'顺着草叶间的微光，找一扇漂浮的播放器窗口。':
                !s.files[1]?'走进双翼玻璃中庭，在入口右手边的白色查询台按 E。':
                !s.files[2]?'乘右侧扶梯去二层，沿着回廊走到观景台。':'三份文件已保存。还可以乘二层外侧的扶梯去三层听风。';
            return;
        }
        if(s.floor==='ocean'){
            $('fullCount').textContent='A1   /   纪念章 '+count+' / 3';
            $('mapItem').textContent='印章';$('mapExit').textContent='出口';
            $('missionTitle').textContent=count===3?'寄往新世纪':'蓝色星球纪念票';
            $('missionText').textContent=count===3?'纪念章集齐了。按 R 翻看明信片，从绿色出口回东街。':
                '靠近隧道展签、水母缸和纪念品柜，按 E 盖章。按 R 查看纪念票。';
            return;
        }
        if(river){
            $('missionTitle').textContent=s.printed?'小鱼的相册':'最后一卷胶片';
            $('missionText').textContent=!s.hasCamera?'到东边的春光照相馆，在柜台左侧按 E 拿起相机。':
                s.printed?'按 P 拍照，按 L 翻底片。梧桐巷三楼有户人家的门没锁。':
                count===3?'在照相馆冲印机前按 E，打开「地标相册」冲印三张。':'在教室、车棚和西边河堤按 E 留影。按 R 查路线。';
            return;
        }
        if (!station) {
            $('missionTitle').textContent=s.tuned?'天台的烟火':count===3?'调出隐藏频率':'藏在街角的频率';
            let hint='在三家店按 E 找线索，或按 M '+(s.routes.river?'前往南塘里。':'去 07 路车站。');
            if(s.floor==='roof') hint='往西到卧室，电脑前按 E 进入视窗彼岸，按 R 读信。';
            if(count===3) hint=s.floor==='roof'?'天台北侧有一台收音机。按 R 查阅调频提示。':'按 M 前往 7F，在天台北侧的收音机上调频。';
            if(s.tuned) hint='隐藏电台已开播。按 M 可以去 B1 寻找跨年夜的磁带。';
            $('missionText').textContent=hint;
            return;
        }
        $('missionTitle').textContent = s.finished ? '中继站已恢复播出' : count === 3 ? '重启午夜广播' : '找回遗失的频段';
        const missing = Station.items.filter((item, i) => !s.tapes.includes(i));
        let hint = '寻找三盘记忆磁带。第一盘在大厅左侧的长椅上。';
        if (s.finished)
            hint = '午夜广播已上线。前往 02 站台，听下一班列车进站。';
        else if (count === 3)
            hint = '沿主通道一直向北，在尽头的广播控制室接入三盘磁带。';
        else if (count)
            hint = '剩余磁带的位置在' + missing.map(item => item.where).join('、') + '。';
        $('missionText').textContent = hint;
        level.tapes.forEach((m, i) => m.visible = !s.tapes.includes(i));
        level.setBroadcast(s.finished);
    }
    function displayModal(label, html,kind='story') {
        releasePad();
        if(mapSheet.open)mapSheet.close();
        if(travelling)return;
        if(ball?.aiming)ball.drop();
        keys.clear();
        hover=touchLook=null;
        if(document.pointerLockElement===stage) document.exitPointerLock();
        const parent = document.fullscreenElement || document.body;
        if (modal.parentElement !== parent)
            parent.appendChild(modal);
        $('modalLabel').textContent = label;
        $('modalBody').innerHTML = html;
        GameUI.decorate(label,kind);
        if (!modal.open)
            modal.showModal();
    }
    function closeModal() { modal.close(); stage.focus({ preventScroll: true }); }
    $('closeModal').onclick = closeModal;
    modal.addEventListener('click', e => {
        if (e.target === modal) {
            const r = modal.getBoundingClientRect();
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
                closeModal();
        }
    });
    function actionButton(title, fn) {
        const b = document.createElement('button');
        b.className = 'modalbtn';
        b.textContent = title;
        b.onclick = fn;
        $('modalBody').appendChild(b);
    }
    function showWeather(mode){
        $('weatherName').textContent=weatherNames[mode];
        $('weatherBtn').querySelector('use').setAttribute('href','#i-'+mode);
        document.querySelectorAll('[data-weather]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.weather===mode));
    }
    function setWeather(mode) {
        s.weather=mode;
        s.weatherChosen=true;
        showWeather(mode);
        syncSave();
    }
    function cycleWeather() {
        setWeather({rain:'snow',snow:'clear',clear:'rain'}[s.weather]);
        notify('室外天气  /  '+weatherNames[s.weather]);
    }
    function prepareLevel(){
        stickerBook?.refresh(level);
        // The ridges on the far side of the prairie are visible from the open terrace.
        camera.far=(s.floor==='aero'||s.floor==='harbor')?155:85;
        camera.updateProjectionMatrix();
        ball=plane=null;
        if(s.floor==='river'){
            ball=level.ball??=Play.basketball(level,s,notify,syncSave);
            plane=level.paperPlane??=Play.paperPlane(level,s,camera);
        }
    }
    function enterFloor(name,arrival=false) {
        if(swing)leaveSwing();
        resting=nearSeat=null;
        ball?.reset();
        plane?.reset();
        feet=ground=vertical=landing=airPose=walk=stepWeight=0;
        airborne=moving=false;
        fixedView.reset();
        moveYaw=null;
        s.floor=name;
        s.deck=false;s.upper=null;
        if(name==='aero')s.paradise=true;
        level=world.activate(name);
        actor.material=level.projectLight?.(modelMat)??modelMat;
        prepareLevel();
        const spawn=typeof arrival==='object' ? arrival:arrival ? {
            street:{x:16.73,z:.56,yaw:-1.29,pitch:-.071,angle:-1.2},
            roof:floors.roof.spawn,
            station:arrival==='platform'?{x:16.8,z:-18.5,yaw:1.46,angle:1.68,pitch:-.045}:floors.station.spawn
        }[name]:floors[name].spawn;
        if(arrival==='flat'){
            const {stairY,...pose}=level.stairwell.returnPose;
            Object.assign(s,pose);
            feet=ground=stairY;
        }else if(arrival==='bedroom'){
            const [x,z]=level.point('desk',-.35,-.88);
            const a=THREE.MathUtils.degToRad(Layout.config.levels.roof?.desk?.angle||0);
            Object.assign(s,Station.freeSpawn(x>9999?floors.roof.spawn:{x,z,yaw:-a,angle:a+Math.PI,pitch:.06}));
        }else if(arrival==='pier'){
            const dock=Skiff.stops.river;
            Object.assign(s,Station.freeSpawn({x:dock.x,z:dock.edge-1.37,yaw:Math.PI,angle:0,pitch:-.155}));
        }else if(arrival==='busStop'){
            // The sign and shelter may have been moved independently in the editor.
            const stop=Layout.config.levels.street?.busStop?.deleted?'busShelter':'busStop';
            const [x,z]=stop==='busStop'?level.point(stop,4.41,9.36):level.point(stop,9.58,9.89);
            const yaw=Math.PI-T.MathUtils.degToRad(Layout.config.levels.street?.[stop]?.angle||0);
            const waiting={x:x-1.36*Math.sin(yaw),z:z+1.36*Math.cos(yaw),yaw,angle:Math.PI-yaw,pitch:.03};
            Object.assign(s,Station.freeSpawn(x<9999?waiting:floors.street.spawn));
        }else if(arrival==='bus'){
            const out=name==='river',key=out?'riverStop':'busStop';
            const [x,z]=level.point(key,out?-2.25:3.77,out?9.35:9.61);
            const stop=Layout.config.levels[name]?.[key];
            const a=THREE.MathUtils.degToRad(stop?.angle||0);
            const destination=out?floors.river.spawn:{yaw:-.59,angle:-1.4,pitch:-.05};
            Object.assign(s,Station.freeSpawn(x<9999?{...destination,x,z,yaw:destination.yaw-a,angle:destination.angle+a}:floors[name].spawn));
        }else Object.assign(s,Station.freeSpawn(spawn));
        if(level.ground)feet=ground=level.ground(s);
        Radio.prairie(name==='aero');
        cameraReach=1;
        if(arrival!=='platform')trainTime=0;
        target=null;
        $('interactPrompt').hidden=true;
        updateMission();
        updateZone();
        mapDraw();
    }
    function useFrontDoor(){
        const entry=s.floor==='river';
        keys.clear();travelling=true;moving=false;
        (entry?level.stairwell:level).openDoor();
        $('interactPrompt').hidden=true;
        Radio.foley('door',true,entry);
        setTimeout(()=>{
            travelling=false;
            if(entry)travel('flat');
            else travel('river','flat');
        },385);
    }
    let covering=false,revealAt=0;
    async function setCurtain(covered){
        const curtain=$('curtain');
        curtain.classList.toggle('moving',covered);
        // Wait for actual opacity, including a shortened transition or a cancelled one.
        const fade=curtain.getAnimations().find(a=>a.transitionProperty==='opacity');
        if(fade)await fade.finished.catch(()=>{});
    }
    async function travel(name,arrival,route) {
        if(travelling)return;
        closeModal();
        travelling=true;
        ball?.reset();
        releasePad();resetLook();
        keys.clear();
        $('notice').classList.remove('show');
        const curtain=$('curtain'),door=name==='flat'||arrival==='flat';
        const stop=arrival==='platform'?'02 站台':arrival==='busStop'?'07 路站台':
            arrival==='pier'?'南塘里渡埠':floors[name].name;
        $('passageCode').textContent=floors[name].id;
        $('passageName').textContent=stop;
        curtain.firstElementChild.hidden=door;
        covering=true;
        Radio.engage();
        await setCurtain(true);
        // Loading counts towards the quiet pause with the title fully legible.
        revealAt=performance.now()+(door||bareView?65:350);
        enterFloor(name,arrival);
        covering=false;
        if(route)s.routes[route]=true;
        syncSave();
        if(door)Radio.foley('latch',true,arrival==='flat');
        else Radio.chime();
    }
    function boardTrain(){
        const here=trainTime>=8&&trainTime<14;
        const wait=Math.ceil((trainTime<8?8:40)-trainTime);
        displayModal('02  /  夜行线','<h2>下一站 · 千禧街口</h2><p>'+(here?'列车已停稳，可以上车。':'距离下一班车还有约 '+wait+' 秒。可以直接等到列车进站。')+'</p>');
        actionButton(here?'上车':'等车并上车',()=>{
            closeModal();keys.clear();travelling=true;
            carriage??=Play.carriage();
            if(!here)trainTime=7.3;
            ride={time:here?-.27:-1.18};
            $('interactPrompt').hidden=true;
            stage.classList.add('on-train');
            $('skipRide').hidden=false;
            Radio.chime();
        });
        actionButton('留在站台',closeModal);
    }
    function boardBus(to){
        if(travelling)return;
        if(modal.open)closeModal();
        keys.clear();hover=touchLook=null;
        if(document.pointerLockElement===stage)document.exitPointerLock();
        busInterior??=NightBus.create();
        travelling=true;
        ride={time:0,to};
        $('interactPrompt').hidden=true;
        $('notice').classList.remove('show');
        stage.classList.add('on-train');
        $('skipRide').hidden=false;
        Radio.engage();Radio.busDoor(false);
    }
    function boardLaunch(){
        if(travelling||!level.launch||!Skiff.near(s))return;
        if(modal.open)closeModal();
        keys.clear();resetLook();
        if(document.pointerLockElement===stage)document.exitPointerLock();
        ball?.reset();plane?.reset();
        const from=s.floor,port=Skiff.stops[from];
        travelling=true;moving=false;
        ride={sailing:true,time:0,from,to:port.to,second:false,seconds:port.seconds,
            camera:new T.PerspectiveCamera(64,4/3,.05,155)};
        $('interactPrompt').hidden=true;
        $('notice').classList.remove('show');
        stage.classList.add('on-train');
        $('skipRide').firstChild.nodeValue='靠岸 · '+port.title+' ';
        $('skipRide').hidden=false;
        Radio.engage();Radio.shipBell();
    }
    function sailFrame(time,elapsed,dt){
        const curtain=$('curtain'),c=ride.camera;
        // Pass through the eastern bridge in Nantang. Swap the two live
        // districts under the brief shadow, keeping the boat and passenger.
        if(!ride.second&&ride.time>=ride.seconds){
            ride.time-=ride.seconds;
            ride.seconds=ride.to==='river'?11:8.7;
            ride.second=true;
            enterFloor(ride.to,Skiff.arrival(ride.to));
        }
        const u=Math.min(1,ride.time/ride.seconds);
        const fade=ride.second?1-T.MathUtils.smoothstep(ride.time,0,.46):
            1-T.MathUtils.smoothstep(ride.seconds-ride.time,.045,.49);
        curtain.classList.toggle('underBridge',fade>0);
        curtain.style.opacity=fade>0?String(fade):'';
        level.update(time*.001,s,elapsed);
        world.shadow.visible=false;modelMat.opacity=1;
        blink(time);poseActor(time,dt);
        characterFill.color.setRGB(.94,.76,.62);
        const throttle=level.launch.sail(c,actor,time*.001,u,ride.from==='river');
        if(level.sky)level.sky.position.copy(c.position);
        level.reflect?.(renderer,scene,c);
        renderer.render(scene,c);
        Radio.weather(s.weather,true,false,0);
        Radio.landscape(s,level,throttle);Radio.render();
        if(ride.second&&u>=1)getOff();
    }
    function getOff(){
        if(!ride)return;
        const {to,wheel,sailing,second}=ride;
        ride=null;travelling=false;
        stage.classList.remove('on-train');$('skipRide').hidden=true;
        Radio.train(0);
        if(sailing){
            $('curtain').classList.remove('underBridge');$('curtain').style.opacity='';
            $('skipRide').firstChild.nodeValue='到站下车 ';
            resetLook();keys.clear();
            Radio.landscape(s,level);
            if(!second)return travel(to,Skiff.arrival(to),'harbor');
            s.routes.harbor=true;
            syncSave();updateCamera();findTarget();
            stage.focus({preventScroll:true});return;
        }
        if(wheel){
            level.wheel.leave();
            $('skipRide').firstChild.nodeValue='到站下车 ';
            findTarget();stage.focus({preventScroll:true});
            return;
        }
        if(to)return travel(to,'bus','river');
        travel('street',trainExit,'street');
    }
    $('skipRide').onclick=getOff;
    function destinations() {
        if(!ready || travelling) return;
        displayModal('LAST SERVICE   /   00:17','<h2>夜间出行</h2>','travel');
        const street=Layout.config.levels.street;
        const atBus=atBusStop()||(s.floor==='street'&&street?.busStop?.deleted&&street?.busShelter?.deleted);
        const atDock=s.floor==='river'&&Skiff.near(s);
        const stops=['station','street','roof','river','harbor','ocean'];
        if(s.paradise)stops.push('aero');
        if(s.floor==='flat')stops.push('flat');
        for(const name of stops) {
            const floor=floors[name];
            const current=s.floor===name;
            const locked=!s.routes.street&&name!=='station'&&name!=='street';
            const train=name==='street'&&!s.routes.street;
            const bus=(name==='harbor'||name==='river')&&!s.routes.river;
            const ferry=name==='harbor'&&!s.routes.harbor;
            const detail=train?(onPlatform()?'乘 02 夜行线出发':'中继站 · 前往 02 站台'):
                bus?(name==='harbor'?'先乘 07 路到南塘里，再转乘小船':
                    atBus?'乘 07 路出发':'千禧街口 · 前往 07 路站台'):
                ferry?(atDock?'乘小船出发':'南塘里 · 前往登船处'):floor.detail;
            const b=document.createElement('button');
            b.className='destination';
            b.dataset.floor=name;
            const badge=name==='harbor'?'<svg aria-hidden="true"><use href="#i-ferry"/></svg>':floor.id;
            const icon=current?'pin':locked?'locked':'right';
            b.innerHTML='<b>'+badge+'</b><span>'+floor.name+'<small>'+(locked?floor.detail:detail)+'</small></span>'+
                '<i><svg aria-hidden="true"><use href="#i-'+icon+'"/></svg>'+(current?'当前位置':'')+'</i>';
            b.disabled=current||locked;
            if(current)b.setAttribute('aria-current','location');
            if(locked)b.title='乘 02 夜行线到达千禧街口后开放';
            b.onclick=()=>{
                if(train)return onPlatform()?boardTrain():travel('station','platform');
                if(bus)return atBus?boardBus('river'):travel('street','busStop');
                if(ferry){
                    if(atDock)return boardLaunch();
                    return travel('river','pier');
                }
                if(s.floor==='flat'&&name==='river')return travel(name,'flat');
                if(Skiff.stops[s.floor]?.to===name)return travel(name,Skiff.arrival(name));
                travel(name,s.floor==='aero'&&name==='roof'?'bedroom':false);
            };
            $('modalBody').appendChild(b);
        }
        const weather=document.createElement('div');
        weather.className='weatherOptions';
        weather.textContent='室外天气';
        for(const [key,label] of Object.entries(weatherNames)) {
            const b=document.createElement('button');
            b.dataset.weather=key;
            b.innerHTML='<svg aria-hidden="true"><use href="#i-'+key+'"/></svg>'+label;
            b.setAttribute('aria-pressed',key===s.weather);
            b.onclick=()=>setWeather(key);
            weather.appendChild(b);
        }
        $('modalBody').appendChild(weather);
    }
    $('liftBtn').onclick=()=>destinations();
    $('weatherBtn').onclick=cycleWeather;
    function clueList(){
        return '<div class="clueList">'+shops.map((shop,i)=>'<div><b>'+shop.title+'</b><span>'+
            (s.clues.includes(i)?shop.clue:'还没找到线索')+'</span></div>').join('')+'</div>';
    }
    function notes(){
        displayModal('MAIL  /  23:57','<h2>致七楼的夜猫子</h2><p>把三个数字拨进收音机。先听一张唱片，再上网留个言，最后去打一局街机。顺序藏在这句话里。</p>'+clueList());
        actionButton('收好手记',closeModal);
        if (s.tapes.length) actionButton('重听磁带',openArchive);
    }
    function tuner(){
        const digits=s.tuned?[8,3,6]:[9,0,0];
        displayModal('ROOFTOP  /  ANALOG FM','<h2>天台收音机</h2><p>唱片、上网、街机，依次拨入它们的数字。</p><div class="tuner"></div><p id="tuningResult" role="status"></p>'+clueList());
        const dial=document.querySelector('.tuner');
        digits.forEach((digit,i)=>{
            if(i===2) dial.insertAdjacentHTML('beforeend','<b>.</b>');
            const column=document.createElement('div');
            column.innerHTML='<button aria-label="第'+(i+1)+'位加一">＋</button><strong>'+digit+'</strong><button aria-label="第'+(i+1)+'位减一">−</button>';
            column.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{
                digits[i]=(digits[i]+(n?9:1))%10;
                column.querySelector('strong').textContent=digits[i];
                $('tuningResult').textContent='';
            });
            dial.appendChild(column);
        });
        dial.insertAdjacentHTML('beforeend','<small>MHz</small>');
        actionButton('接收信号',()=>{
            if(s.clues.length<3){
                $('tuningResult').textContent='还缺 '+(3-s.clues.length)+' 条线索。'+(coarsePointer.matches?'点纸飞机':'按 M ')+'可返回一楼街口。';
                return;
            }
            if(![1,0,2].every((id,i)=>digits[i]===shops[id].digit)){
                $('tuningResult').textContent='一阵杂音。再看看三家店的顺序和数字。';
                return;
            }
            s.tuned=true;
            updateMission();
            closeModal();
            s.yaw=0;
            s.pitch=.21;
            s.angle=Math.PI;
            if(s.monitor) setCamera(false);
            syncSave();
            Radio.secret();
            notify('FM 83.6   /   新年快乐');
        });
        actionButton('离开',closeModal);
    }
    function pulseGame(){
        displayModal('AURORA   /   PULSE!  EX','<h2>幻彩节拍</h2><p>记住亮灯的顺序，再点按色块或键盘上的字母。共三轮，不限时。</p><div class="pulseScreen"><div id="pulseStatus" role="status"></div><div id="pulseSteps"></div><div id="pulsePads"></div></div>');
        const pads=$('pulsePads'),status=$('pulseStatus'),steps=$('pulseSteps');
        const colors=['#a6eadd','#ffc4da','#ffe397','#a5baff'], letters='ASDF';
        let round=1, sequence=[], input=0, accepting=false, version=0;
        const keys=[...letters].map((letter,i)=>{
            const pad=document.createElement('button');
            pad.textContent=letter;
            pad.style.setProperty('--tint',colors[i]);
            pad.onclick=()=>press(i);
            pads.appendChild(pad);
            return pad;
        });
        function later(fn,delay){
            const id=version;
            setTimeout(()=>{if(id===version && modal.open && pads.isConnected)fn()},delay);
        }
        function flash(i){
            Radio.pad(i);
            keys[i].classList.add('lit');
            later(()=>keys[i].classList.remove('lit'),285);
        }
        function demo(failed=false){
            version++;
            input=0;
            accepting=false;
            keys.forEach(k=>k.classList.remove('lit'));
            steps.innerHTML='<i></i>'.repeat(sequence.length);
            status.textContent=failed?'再听一次，慢慢来':'ROUND 0'+round+' / 03   ·   请听';
            const intro=failed?920:520;
            sequence.forEach((i,j)=>later(()=>flash(i),intro+j*510));
            later(()=>{
                accepting=true;
                status.textContent='ROUND 0'+round+' / 03   ·   轮到你了';
            },intro+sequence.length*510);
        }
        function nextRound(){
            while(sequence.length<round+2){
                const index=Math.floor(Math.random()*keys.length);
                if(sequence.at(-1)!==index)sequence.push(index);
            }
            demo();
        }
        function press(i){
            if(!accepting)return;
            if(sequence[input]!==i){demo(true);return}
            flash(i);
            steps.children[input++].style.background=colors[i];
            if(input<sequence.length)return;
            accepting=false;
            if(round===3){
                s.perfect=true;
                syncSave();
                status.textContent='PERFECT   /   新纪录已上墙！';
                replay.textContent='再来一局';
                later(()=>Radio.chime(),290);
                return;
            }
            status.textContent='GOOD   /   下一轮';
            later(()=>{round++;nextRound()},740);
        }
        actionButton('重放',()=>{
            if(replay.textContent==='再来一局'){
                sequence=[]; round=1;
                replay.textContent='重放';
                nextRound();
            }else demo();
        });
        const replay=$('modalBody').lastElementChild;
        actionButton('离开街机',closeModal);
        const playKey=e=>{
            const i=letters.indexOf(e.code.slice(3));
            if(e.code.startsWith('Key') && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && i>=0 && modal.open && pads.isConnected)press(i);
        };
        window.addEventListener('keydown',playKey);
        modal.addEventListener('close',()=>window.removeEventListener('keydown',playKey),{once:true});
        nextRound();
    }
    // Render the player's actual lens without the helper sprites. The HTML HUD
    // lives outside the canvas and never enters the negative.
    function expose(){
        if(!ready||travelling||modal.open)return;
        if(!s.hasCamera)return notify('到南塘里春光照相馆，拿起柜台左侧的相机。');
        if(!lab.ready())return;
        Radio.engage();
        const mask=camera.layers.mask;
        const portrait=resting?.kind==='portrait'&&s.monitor;
        const lens=s.first?'第一人称':s.monitor?'固定跟拍':'第三人称';
        const place=s.floor==='river'?River.zone(s.x,s.z)[2]:
            s.floor==='flat'?'301 · '+Apartment.zone(s.x,s.z):
            s.floor==='roof'&&s.x<5&&s.z>-5&&s.z<4?'小鱼的卧室':floors[s.floor].name;
        try{
            camera.layers.disable(1);
            camera.layers.disable(2);
            renderer.render(scene,camera);
            lab.capture(renderer.domElement,place,lens,portrait);
            // Free shots at the three landmarks can also fill the story roll.
            if(s.floor==='river'){
                const n=River.spots.findIndex(({at})=>Math.hypot(s.x-at[0],s.z-at[1])<2.25);
                if(n>=0&&!s.photos[n]){
                    s.photos[n]=albumPhoto(renderer.domElement);
                    syncSave();updateMission();mapDraw();
                }
            }
        }catch{
            notify('没有拍成，请稍后再试。');
        }finally{
            camera.layers.mask=mask;
        }
    }
    function openRoll(){
        if(!ready||travelling||modal.open)return;
        if(!s.hasCamera)return notify('相机在南塘里的春光照相馆。');
        lab.open(false);
    }
    $('takePhoto').onclick=expose;
    $('rollBtn').onclick=openRoll;
    const photoLimit=650000;
    function albumPhoto(canvas){
        // A native frame on a high-DPI display can exceed the per-photo save limit.
        const jpeg=canvas.toDataURL('image/jpeg',.9);
        if(jpeg.length<photoLimit)return jpeg;
        const print=document.createElement('canvas');
        const scale=Math.min(1,Math.sqrt(640*480/(canvas.width*canvas.height)));
        print.width=Math.round(canvas.width*scale);print.height=Math.round(canvas.height*scale);
        print.getContext('2d').drawImage(canvas,0,0,print.width,print.height);
        return print.toDataURL('image/jpeg',.9);
    }
    function photograph(i){
        const spot=River.spots[i];
        displayModal('南塘里  /  35 mm     0'+(i+1),'<h2>'+spot.title+'</h2><p>'+spot.note+'</p>');
        if(s.photos[i]){
            if(s.printed) actionButton('翻看这张照片',()=>album(false,i));
            else actionButton('已曝光 · 查看底片袋',()=>album());
        }
        actionButton(s.photos[i]?'重新拍摄':'按下快门',()=>{
            const [x,z,tx,tz]=spot.view, lens=new T.PerspectiveCamera(62,4/3,.055,85);
            fitLens(lens);
            lens.position.set(x,i===2?1.82:1.51,z);
            lens.lookAt(tx,i===2?2.5:1.65,tz);
            const hidden=[actor,world.shadow,...level.markers];
            const restore=hidden.map(obj=>obj.visible);
            try {
                for(const obj of hidden)obj.visible=false;
                level.sky.position.copy(lens.position);
                level.reflect(renderer,scene,lens);
                renderer.render(scene,lens);
                s.photos[i]=albumPhoto(renderer.domElement);
                s.printed=false;
            } finally {
                hidden.forEach((obj,j)=>obj.visible=restore[j]);
                level.sky.position.copy(camera.position);
                level.reflect(renderer,scene,camera);
                renderer.render(scene,camera);
            }
            Radio.shutter(i);
            updateMission();syncSave();closeModal();
            stage.animate([{opacity:.2},{opacity:1}],260);
            notify(s.photos.every(Boolean)?'胶卷已满 · 去春光照相馆取相':'已留影  /  '+spot.title);
        });
        actionButton('离开',closeModal);
    }
    function album(counter=false,i=0){
        if(s.printed){
            const spot=River.spots[i];
            displayModal('小鱼的相册   /   0'+(i+1)+'  OF  03','<h2>'+spot.title+'</h2><p>'+spot.note+'</p>');
            const photo=document.createElement('a');
            photo.download='南塘里 · '+spot.title+'.jpg';
            photo.href=s.photos[i];photo.className='print';
            photo.title='保存这张照片';
            const img=document.createElement('img');
            img.src=s.photos[i];img.alt=spot.title;
            photo.append(img,'南塘里    /    '+spot.where+'    ·    点击保存');
            $('modalBody').append(photo);
            actionButton('上一张',()=>album(false,(i+2)%3));
            actionButton('下一张',()=>album(false,(i+1)%3));
            actionButton('收起',closeModal);return;
        }
        const routes=['沿操场北边的长廊，进六年二班，到最后一排。','走到照相馆右边的棚子前，找蓝格子后座。','沿河向西走，在两盏路灯之间停下。'];
        displayModal('南塘里   /   35 mm', '<h2>'+(counter?'春光照相馆':'最后一卷胶片')+'</h2><p>拍满三张，去东边照相馆的洗印台冲印。</p><div class="clueList">'+
            River.spots.map((spot,n)=>'<div><b>'+spot.where+'</b><span>'+(s.photos[n]?'已留影 · '+spot.title:routes[n])+'</span></div>').join('')+'</div>');
        if(counter&&s.photos.every(Boolean))actionButton('冲印三张照片',()=>{
            s.printed=true;syncSave();updateMission();Radio.foley('printer');level.printPhoto?.(s.photos[0]);album();
        });
        if(s.hasCamera)actionButton('随身相机底片',()=>lab.open(counter));
        actionButton('继续散步',closeModal);
    }
    function oceanTicket(i=-1){
        const exhibits=Ocean.exhibits;
        const done=s.seals.every(Boolean);
        const story=i>=0?exhibits[i].text:done?'灯都熄了，明信片上的海还亮着。':'沿着绿色灯带，找隧道左侧的展签。穿过拱门看水母，再往右去纪念品柜。';
        const seals=exhibits.map(({seal},j)=>'<b class="'+(s.seals[j]?'stamped':'')+'">'+(s.seals[j]?seal:'未盖')+'</b>').join('');
        displayModal('OCEAN WORLD   /   A1   •   000017','<h2>新世纪海底世界</h2><div class="oceanTicket"><div id="seaCard"></div><div>'+seals+'</div><small>冬季限定　·　夜场参观券　·　留作纪念</small></div><p>'+story+'</p>');
        let current=i>=0?i:done?2:0;
        const cards=[0,1,2].map(n=>Ocean.postcard(n));
        const show=()=>$('seaCard').replaceChildren(cards[current].image);
        show();
        if(done)actionButton('换一张明信片',()=>{current=(current+1)%3;show();Radio.pad(current)});
        actionButton('收好纪念票',closeModal);
    }
    function desktopFiles(i=-1){
        if(i>=0){
            s.files[i]=true;
            if(i===0)Radio.fieldRecording();else Radio.pad(i);
            syncSave();updateMission();
        }
        const files=Aero.memories.map((m,j)=>'<p class="fileEntry" data-index="0'+(j+1)+'"><b>'+(s.files[j]?m[3]:'未打开的文件')+'</b><br>'+
            (s.files[j]?m[4]:['月光草坡 · 浮窗','中庭一层 · 查询台','二层回廊 · 观景台'][j])+'</p>');
        const guide=i===1?'<p>面向中庭，右侧上行，左侧下行。二层出扶梯后往外侧转身，换乘折返扶梯去三层听风平台。泡泡机在右边，玻璃风铃在左边。</p>':'';
        displayModal('MY DOCUMENTS   /   00:17','<h2>'+(i===1?'中庭导览':'视窗彼岸')+'</h2>'+guide+(i<0?files.join(''):files[i]));
        actionButton('继续漫步',closeModal);
        actionButton('返回卧室',()=>travel('roof','bedroom'));
    }
    function bayPass(board=false){
        const lines=Harbor.stops.map(({title,hint,note},i)=>'<div><b>'+title+'</b><span>'+(s.harbor[i]?note:hint)+'</span></div>').join('');
        displayModal('MOON BAY   /   00:17','<h2>'+(board?'海上摩天轮':'月湾夜游票')+'</h2>'+
            Harbor.ticket(s.harbor,board)+(board?'<p>末班船已经靠岸。还有时间，坐一圈看看海吗？</p>':'<div class="bayNotes">'+lines+'</div>'),'harbor');
        if(board)actionButton('登上车厢',()=>{
            closeModal();
            keys.clear();hover=touchLook=null;
            s.harbor[2]=true;syncSave();updateMission();mapDraw();
            travelling=true;
            ride={time:0,wheel:true,camera:new T.PerspectiveCamera(77,4/3,.045,155)};
            actor.visible=world.shadow.visible=false;
            level.wheel.board();
            $('interactPrompt').hidden=true;
            $('notice').classList.remove('show');
            stage.classList.add('on-train');
            $('skipRide').firstChild.nodeValue='结束乘坐 ';
            $('skipRide').hidden=false;
            Radio.chime();
        });
    }
    function flatJournal(){
        displayModal('梧桐巷   /   301','<h2>三楼的夏天</h2>');
        s.flatNotes.forEach((item,i)=>{
            const title=document.createElement('strong'),note=document.createElement('p');
            title.textContent=item?.title||['电话机','磁带机','老彩电'][i];
            note.textContent=item?.note||'还没听过这件旧物的声音。';
            $('modalBody').append(title,note);
        });
        actionButton('收好手记',closeModal);
    }
    function journal(){
        if(s.floor==='flat')return flatJournal();
        if(s.floor==='harbor')return bayPass();
        if(s.floor==='aero')desktopFiles();
        else if(s.floor==='ocean')oceanTicket();
        else if(s.floor==='river') album();
        else if(s.floor==='station' && s.tapes.length) openArchive();
        else notes();
    }
    function openArchive() {
        if (!s.tapes.length) {
            notify('找到第一盘磁带后即可重听');
            return;
        }
        displayModal('TAPE ARCHIVE  /  SIDE A', '<h2>跨年夜的录音</h2>');
        Station.items.forEach((item, i) => {
            const found = s.tapes.includes(i);
            const row = document.createElement('button');
            row.className = 'tapeRow';
            row.disabled = !found;
            row.innerHTML = '<span>0' + (i + 1) + '  /  ' + item.time + '</span><strong>' +
                (found ? item.name : '尚未找到') + '</strong><b>' + (found ? '▶ 重听' : '◇') + '</b>';
            if (found) {
                const transcript = document.createElement('p');
                transcript.textContent = item.note;
                row.appendChild(transcript);
                row.onclick = () => {
                    Radio.engage();
                    Radio.signal(i);
                    document.querySelectorAll('.tapeRow').forEach(r => r.classList.remove('activeTape'));
                    row.classList.add('activeTape');
                };
            }
            $('modalBody').appendChild(row);
        });
        actionButton('返回现场', closeModal);
    }
    $('archive').onclick = journal;
    function toggleSeat(){
        if(!ready||travelling||modal.open)return;
        if(resting)resting=null;
        else{
            findTarget();
            if(!nearSeat)return;
            Radio.engage();
            // The stationary approach point remains the save and stand-up position.
            resting=Seating.sit(nearSeat,level,s);
            if(resting.kind==='portrait')notify(s.hasCamera?(coarsePointer.matches?'切到固定跟拍，点相机拍证件照。':'切到固定跟拍，按 B 换表情，按 P 拍证件照。'):'先去柜台左侧借一台相机吧。');
        }
        keys.clear();resetLook();fixedView.reset();moveYaw=null;cameraReach=1;
        moving=false;stepWeight=airPose=landing=0;
        $('fovHint').hidden=true;
        findTarget();updateCamera();stage.focus({preventScroll:true});
    }
    $('restPrompt').onclick=toggleSeat;
    function sitSwing(){
        // Keep the approach point in the save. The moving seat only drives the
        // rendered rider, so a reload or a trip never spawns 小鱼 inside the ropes.
        keys.clear();resetLook();moveYaw=null;
        moving=false;stepWeight=airPose=landing=0;
        swing=level.swing;
        swing.mount();
        $('jumpBtn').setAttribute('aria-label','借力');
        const hint=document.querySelector('.jumpHint');
        hint.lastChild.nodeValue=' 借力';
        notify(coarsePointer.matches?'摇杆上推荡高，下拉减速':'按住空格借力，按住 S 减速');
        findTarget();
        stage.focus({preventScroll:true});
    }
    function leaveSwing(){
        swing.reset();swing=null;
        keys.clear();resetLook();fixedView.reset();moveYaw=null;cameraReach=1;
        $('jumpBtn').setAttribute('aria-label','跳跃');
        document.querySelector('.jumpHint').lastChild.nodeValue=' 跳跃';
        $('notice').classList.remove('show');
        findTarget();
    }
    function interact() {
        if(travelling)return;
        if(swing){swing.stop();findTarget();return}
        findTarget();
        if(target===null)return;
        Radio.engage();
        if(target==='sit'||target==='stand')return toggleSeat();
        if(target==='flatEnter'||target==='flatExit')return useFrontDoor();
        if(s.floor==='flat'){
            const result=level.use(target);
            if(!result)return;
            if(target==='flatFridge')inspectShelf=result.on&&!s.first&&!can;
            Radio.foley(result.id,result.on);
            const i=flatStories.indexOf(result.id);
            if(i>=0&&result.note&&!s.flatNotes[i]){
                s.flatNotes[i]={title:result.title,note:result.note};
                syncSave();updateMission();mapDraw();
            }
            findTarget();return;
        }
        if(target==='sitSwing')return sitSwing();
        if(target==='toBay'||target==='harborHome')return boardLaunch();
        if(target==='bay2')return bayPass(true);
        if(target==='bay0'||target==='bay1'){
            const bell=target==='bay1';
            if(bell){level.ring();Radio.shipBell()}
            else {s.washing=!s.washing;Radio.foley('washer',s.washing)}
            s.harbor[bell?1:0]=true;
            findTarget();syncSave();updateMission();mapDraw();return;
        }
        if(target==='metro')return boardTrain();
        if(target==='aquarium')return travel('ocean');
        if(target==='oceanExit'){
            const gate=Layout.config.levels.street?.oceanGate;
            return travel('street',gate?.deleted?floors.street.spawn:Ocean.streetExit(gate));
        }
        if(target==='cola'){
            if(sipping>0)return;
            if(can)return notify('手里还有一罐'+can.name+(coarsePointer.matches?'，点饮料罐喝掉。':'，按 G 喝掉。'));
            sipping=sipDuration;
            carryDrink(level.dispense());
            faceDrink();
            Radio.dispense();
            notify('咔嗒。取物口滚出一罐冰凉的汽水。');
            return;
        }
        if(typeof target==='string'&&target.startsWith('exhibit')){
            const i=Number(target.slice(-1));
            if(!s.seals[i]){
                s.seals[i]=true;syncSave();updateMission();mapDraw();
                if(s.seals.every(Boolean))Radio.chime();else Radio.pad(i);
            }
            oceanTicket(i);return;
        }
        if(target==='ball'){ball.pickup();findTarget();return}
        if(target==='takePlane'||target==='throwPlane'||target==='returnPlane'){
            plane.interact(feet);findTarget();return;
        }
        if(target==='stairs')return travel(stairLinks[s.floor],'stairs');
        if(target==='sweepPC')return ShopPlay.mines(displayModal,()=>{
            if(!s.triedMines){s.triedMines=true;syncSave()}
        });
        if(target==='photoSticker')return stickerBook.shoot(level);
        if(target==='stickerAlbum')return stickerBook.album(level);
        if(target==='listenTapes')return ShopPlay.listen(displayModal,()=>{
            if(!s.triedTapes){s.triedTapes=true;syncSave()}
        });
        if(target==='crane'){
            level.retail.claw.trigger(s);syncSave();findTarget();return;
        }
        if(target==='tinTrain'||target==='windClock'){
            if(target==='tinTrain')s.trainRunning=!s.trainRunning;
            Radio.counter(target,s.trainRunning);syncSave();findTarget();return;
        }
        if(target==='television'){
            s.channel=(s.channel+1)%3;
            Radio.pad(s.channel);syncSave();
            return;
        }
        if(target==='receipt'){
            displayModal('南方百货　 /　 收银存根','<h2>找零一元</h2><div class="receipt"><div>石英闹钟　一只<span>¥ 28.00</span></div><div>红纸包装　一次<span>¥ 1.00</span></div><div>实收　¥ 30.00<span>找零　¥ 1.00</span></div></div><p>小票背面写着「小鱼，要是赶不上零点，就把愿望投进东边花园的水池。新年头一天都算数。」</p>');
            if(!s.wish)actionButton('收起那枚硬币',()=>{
                s.wish=1;syncSave();Radio.pad(1);closeModal();
                notify('得到一元硬币　·　沿街向东走到喷泉');
            });
            actionButton('放下小票',closeModal);return;
        }
        if(target==='wish'){
            if(s.wish===1){
                s.wish=2;syncSave();Radio.pad(2);setTimeout(()=>Radio.chime(),680);
                notify('愿明年夏天，我们还在老地方见。');findTarget();
            }else{
                displayModal('千禧东街　 /　 街心花园',s.wish===2?
                    '<h2>许愿池里的硬币</h2><p>水面静下来。那枚硬币正好落在另一枚旁边，像两只并排坐着的小鱼。</p>':
                    '<h2>池底的星光</h2><p>小鱼摸了摸空空的口袋。好像还有一枚找回来的硬币，落在西边南方百货的收银台上。</p>');
                actionButton('听一会儿水声',closeModal);
            }
            return;
        }
        if(target==='chess'||target==='garden'){
            displayModal('南塘新村   /   七楼',target==='chess'?
                '<h2>走到哪一步了</h2><p>杯底压着一张旧车票，背面记了一半棋谱。落款写着「小鱼，明天放学接着下。别趁我不在挪那只车。」</p>':
                '<h2>袋子上的铅笔字</h2><p>三月育苗，六月开花。头一个红的留给小鱼。下面还有一行歪歪扭扭的字，写着「已经吃掉啦」。</p>');
            if(target==='chess'&&s.printed)actionButton('拿出小鱼的相册',()=>album());
            actionButton('放回原处',closeModal);return;
        }
        if(target==='bus'||target==='ride')return boardBus(target==='bus'?'river':'street');
        if(target==='kaleidoscope')return Kaleidoscope.open(modal,displayModal,closeModal);
        if(target==='getCamera'){
            s.hasCamera=true;$('filmTools').hidden=false;
            Radio.foley('wind');syncSave();updateMission();findTarget();mapDraw();
            displayModal('春光照相馆  /  35 mm','<h2>借到一台胶片相机</h2><p>取景器里有一行小字，轻轻按下去，夜色就留住了。</p><div class="helpgrid bindings"><kbd>V</kbd><span>切换视角</span><kbd>P</kbd><span>拍照</span><kbd>L</kbd><span>看底片</span><kbd>E</kbd><span>柜台冲印</span></div><p>随时拍下眼前的画面。把底片带回旁边的冲印机，洗好的相片可以下载。</p>');
            actionButton('装上胶卷',closeModal);return;
        }
        if(target==='develop')return s.hasCamera?lab.open(true):album(true);
        if(target==='mail'||target==='court'){
            displayModal('南塘里   /   岁末',target==='mail'?'<h2>写给小鱼的明信片</h2><p>你上次落在教室的相机，我已经装上新电池了。胶卷还剩三张。趁春光照相馆没关门，去拍一拍你想留下的东西吧。</p>':'<h2>篮板上的刻字</h2><p>「明年夏天，老地方见。」末尾歪歪扭扭地刻着五颗星，有一颗后来又被补了一笔。</p>');
            actionButton('收好',closeModal);return;
        }
        if(typeof target==='string'&&target.startsWith('snap'))return photograph(Number(target.slice(-1)));
        if(target==='radio') return tuner();
        if(target==='news'){
            displayModal('晚 报   /   跨年特刊','<h2>千禧街的最后一份晚报</h2><p>「跨年烟火今晚取消。」有人把这行铅字划掉，旁边画了一台收音机，天线上开着一朵烟花。</p><p>报纸背面贴着三张不同的天气预报。你想把哪一张留给明天？</p>');
            for(const [id,name] of Object.entries(weatherNames)){
                actionButton(name,()=>{setWeather(id);closeModal();notify('明日预报  /  '+name);});
            }
            return;
        }
        if(target==='desktop'){
            travelling=true;keys.clear();moving=false;hover=null;
            stage.classList.add('crossing');
            $('interactPrompt').hidden=true;
            crossing={...Desktop.portal(camera,level),t:0,at:null};
            return;
        }
        if(target==='goHome')return travel('roof','bedroom');
        if(s.floor==='aero'&&(target==='soap'||target==='bells')){
            const prop=level.toys.find(p=>p.id===target);
            prop.activate();Radio.terrace(prop.id,prop.on);findTarget();return;
        }
        if(typeof target==='string'&&target.startsWith('file'))return desktopFiles(Number(target.slice(4)));
        if(typeof target==='string' && target.startsWith('shop')){
            const id=Number(target.slice(-1)), shop=shops[id];
            if(!s.clues.includes(id)) s.clues.push(id);
            syncSave();
            updateMission();
            Radio.signal(id);
            displayModal('FM  /  '+s.clues.length+' OF 3','<h2>'+shop.title+'</h2><p class="foundNote">'+shop.clue+'</p><p class="noteStatus"><svg aria-hidden="true"><use href="#i-check"/></svg>'+
                (s.clues.length===3?'三条线索已齐。走楼梯前往七楼，在天台北侧调频。':'已记入探索手记，按 <kbd>R</kbd> 随时查看。')+'</p>');
            actionButton('继续漫游',closeModal);
            if(id===2) actionButton('玩一局幻彩节拍',pulseGame);
            actionButton('查看手记',notes);
            return;
        }
        if(target==='signal'||target==='aqua')return stationDrink(target);
        if (target === 'map') {
            displayModal('RELAY NETWORK  /  B1', '<h2>站内导览</h2><p>沿盲道向北走到第一个十字路口。向西是检修间，向东是 02 站台南口。站台北口也通往大厅，主走廊尽头是广播控制室。</p><div class="helpgrid"><span>大厅 · 长椅</span><span>雨后的站台</span><span>西侧 · 工作台</span><span>无人接听</span><span>站台南端 · 行李箱</span><span>午夜呼号</span></div>');
            actionButton('收起导览', closeModal);
            return;
        }
        if (target === 'phone') {
            Radio.signal(s.finished ? 3 : 1);
            const line = s.finished
                ? '听筒里有风声，接着是熟悉的旋律。「伞我拿走了。这一次，我们一起回家吧。」'
                : '两声短促的铃响过后，听筒里只剩沙沙的雨声。机身上有人用蓝色圆珠笔写着「零点十七分，听 FM 07」。';
            displayModal('PUBLIC PHONE  /  02', '<h2>检修间的公用电话</h2><p>' + line + '</p>');
            actionButton('挂断', closeModal);
            return;
        }
        if (target === 'end') {
            if (s.tapes.length === 3) {
                s.finished = true;
                updateMission();
                syncSave();
                Radio.signal(3);
                displayModal('ON AIR  /  00:17', '<h2>午夜频段，恢复播出。</h2><p>发射灯转为绿色。三盘磁带拼成一段完整的旋律。二号站台传来列车进站的声音。</p><p>听筒里终于有人回答。「新年快乐。我到站了。」</p><div class="helpgrid"><span>ARCHIVE</span><span>03 / 03 已接入</span><span>TRANSMITTER</span><span>FM 07 · 在线</span></div>');
                actionButton('返回中继站', closeModal);
                actionButton('重听磁带', openArchive);
            }
            else {
                displayModal('TRANSMITTER  /  FM 07', '<h2>广播终端待机</h2><p>接入全部记忆磁带，即可重新开启午夜广播。</p><div class="helpgrid">' + Station.items.map((it, i) => '<span>' + (s.tapes.includes(i) ? '●' : '◇') + ' TAPE 0' + (i + 1) + '</span><span>' + it.where + '</span>').join('') + '</div>');
                actionButton('继续寻找', closeModal);
            }
            return;
        }
        const i = target;
        s.tapes.push(i);
        updateMission();
        Radio.signal(i);
        syncSave();
        const item = Station.items[i];
        notify('磁带 0' + (i + 1) + '  /  ' + item.name + '  ·  ' + item.time);
        const line = document.createElement('span');
        line.textContent = item.note;
        $('notice').appendChild(line);
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 5100);
        findTarget();
        mapDraw();
    }
    function help() {
        if(coarsePointer.matches){
            const controls=[['fast','切换快走'],['hop','跳跃'],['hand','互动'],['seat','坐下'],
                ['map','展开地图'],['lens','切换视角'],['full','全屏'],['unfull','退出全屏'],
                ['eye','纯画面'],['back','恢复操作']];
            displayModal('午夜频段  /  07','<h2>触屏操作</h2><p>左手拖动摇杆，右手滑动画面环顾。再点一次地图就能收起。</p>'+
                '<div class="helpgrid bindings touchGuide">'+controls.map(([icon,label])=>
                    '<svg aria-hidden="true"><use href="#i-'+icon+'"/></svg><span>'+label+'</span>').join('')+'</div>','guide');
            actionButton('回到现场',closeModal);
            return;
        }
        displayModal('FIELD MANUAL  /  07', `<h2>基础操作</h2>
            <div class="helpgrid bindings">
                <kbd>WASD</kbd><span>移动</span>     <kbd>Shift</kbd><span>快走</span>
                <kbd>鼠标</kbd><span>环顾</span>     <kbd>滚轮</kbd><span>缩放</span>
                <kbd>空格</kbd><span>跳跃</span>     <kbd>E</kbd><span>交互</span>
                <kbd>V</kbd><span>切换视角</span>    <kbd>M</kbd><span>出行</span>
                <kbd>F</kbd><span>切换分辨率</span>  <kbd>U</kbd><span>纯画面</span>
                <kbd>F11</kbd><span>切换全屏</span>    <kbd>H</kbd><span>操作指南</span>
                ${s.hasCamera?'<kbd>P</kbd><span>拍照</span><kbd>L</kbd><span>底片与相片</span>':''}
            </div>`,'guide');
        actionButton('回到现场', closeModal);
    }
    function settings() {
        displayModal('SYSTEM CONFIG  /  07', `<h2>系统设置</h2>
            <label class="settingrow">CRT 扫描线<input id="crtOption" type="checkbox"></label>
            <label class="settingrow">渲染分辨率<select id="qualityOption"></select></label>
            <label class="settingrow"><span>视野角度　<output id="fovValue"></output></span><input type="range" id="fovOption" min="-24" max="20" step="1"></label>
            <label class="settingrow">环顾灵敏度<input type="range" id="sensOption" min="0.45" max="1.8" step=".05"></label>
            <div class="settingrow"><span>探索进度</span><button id="resetBtn">重新开始</button></div>`,'settings');
        $('crtOption').checked = s.crt;
        $('crtOption').onchange = e => {
            s.crt = e.target.checked;
            stage.classList.toggle('clean', !s.crt);
            syncSave();
        };
        $('qualityOption').innerHTML=$('resolution').innerHTML;
        $('qualityOption').value=String(s.resolution);
        $('qualityOption').onchange=changeResolution;
        $('fovOption').value=Math.round(s.fovOffset);
        $('fovValue').textContent=fovText();
        $('fovOption').oninput=e=>{
            adjustView(Number(e.target.value),false);
            $('fovValue').textContent=fovText();
        };
        $('sensOption').value = s.sensitivity;
        $('sensOption').oninput = e => { s.sensitivity = Number(e.target.value); syncSave(); };
        $('resetBtn').onclick = () => {
            displayModal('LOCAL SAVE  /  07', '<h2>重新开始探索？</h2><p>将清除照片、桌面文件、夜游票印记等探索进度，保留已开通的交通路线。你会回到深夜中继站。</p>');
            actionButton('确认重新开始', () => {
                Object.assign(s, { tapes: [], finished: false, photos:[null,null,null], printed:false, clues:[], tuned:false, perfect:false,baskets:0,wish:0,channel:0 });
                s.hasCamera=false;$('filmTools').hidden=true;lab.reset();s.flatNotes.fill(null);
                s.stickers=[];s.triedMines=s.triedTapes=false;
                colaLeft=sipping=0;s.drink=null;carryDrink(null);
                s.harbor.fill(false);s.washing=false;s.trainRunning=false;s.bunny=0;s.seals.fill(false);s.files.fill(false);s.paradise=false;Radio.resetSecret();
                enterFloor('station');
                setCamera(false);
                setFace(0);
                updateMission();
                syncSave();
                closeModal();
                notify('新一轮探索已开始');
            });
            actionButton('取消', settings);
        };
    }
    $('helpBtn').onclick = help;
    $('settingsBtn').onclick = settings;
    s.repeatOne=saved.repeatOne===true;
    Radio.setRepeatOne(s.repeatOne);
    $('repeatOne').onclick=()=>{
        s.repeatOne=!s.repeatOne;
        Radio.setRepeatOne(s.repeatOne);
        syncSave();
    };
    $('interactPrompt').onclick = interact;
    function setBareView(value){
        if(!ready||modal.open||value===bareView)return;
        if(mapSheet.open)mapSheet.close();
        releasePad();stageResized=true;
        bareView=value;
        document.body.classList.toggle('bare-view',value);
        $('viewBtn').setAttribute('aria-pressed',String(value));
        if(value)camera.layers.disable(1);
        else camera.layers.enable(1);
        hover=touchLook=null;
        $('notice').classList.remove('show');
        $('fovHint').hidden=true;
        stage.focus({preventScroll:true});
        if(!value)mapDraw();
    }
    $('touchBare').onclick=$('viewBtn').onclick=()=>setBareView(true);
    $('restoreHud').onclick=()=>setBareView(false);
    $('touchLens').onclick=()=>{if(ready&&!travelling)setCamera(!s.first&&!s.monitor,s.first)};
    stage.addEventListener('dblclick',()=>setBareView(false));
    // Touch browsers do not always dispatch dblclick on a canvas with touch-action:none.
    let tapStart=null,lastTap=null;
    stage.addEventListener('pointerdown',e=>{
        if(bareView&&e.pointerType==='touch')tapStart={x:e.clientX,y:e.clientY,t:e.timeStamp};
    });
    stage.addEventListener('pointerup',e=>{
        if(!bareView||!tapStart||e.pointerType!=='touch')return;
        const a=tapStart;tapStart=null;
        if(e.timeStamp-a.t>300||Math.hypot(a.x-e.clientX,a.y-e.clientY)>14)return;
        if(lastTap&&a.t-lastTap.t<390&&Math.hypot(a.x-lastTap.x,a.y-lastTap.y)<44){
            lastTap=null;setBareView(false);
        }else lastTap=a;
    });
    $('jumpBtn').onpointerdown=e=>{
        e.preventDefault();
        if(!swing)return jump();
        e.currentTarget.setPointerCapture(e.pointerId);keys.add('TouchPump');
    };
    $('jumpBtn').onlostpointercapture=()=>keys.delete('TouchPump');
    // Offer an in-page fallback on touch browsers without element fullscreen.
    let pageFull=false;
    function syncFullscreen(){
        const active=document.fullscreenElement===panel||pageFull;
        document.body.classList.toggle('game-full',active);
        releasePad();resetLook();
        const label=active?'退出全屏':'全屏游戏';
        $('fullBtn').title=label+' · F11';
        $('fullBtn').setAttribute('aria-label',label);
        $('fullBtn').setAttribute('aria-pressed',String(active));
        stageResized=true;
    }
    async function toggleFullscreen(){
        if(mapSheet.open)mapSheet.close();
        if(pageFull)pageFull=false;
        else if(document.fullscreenElement){
            try{await document.exitFullscreen()}catch{}
        }else{
            try{await panel.requestFullscreen({navigationUI:'hide'})}
            catch{pageFull=!document.fullscreenElement}
        }
        syncFullscreen();stage.focus({preventScroll:true});
    }
    $('leaveFull').onclick=$('fullBtn').onclick=toggleFullscreen;
    document.addEventListener('fullscreenchange',syncFullscreen);
    function expandMap(){
        if(!ready||modal.open||travelling||bareView||mapSheet.open)return;
        if(document.pointerLockElement===stage)document.exitPointerLock();
        releasePad();resetLook();keys.clear();
        $('mapName').textContent=s.floor==='street'&&ground>=Department.floorY-.02?'南方百货 · 二楼':floors[s.floor].name;
        mapSheet.showModal();mapDraw();
    }
    $('fullMap').onclick=$('map').onclick=expandMap;
    $('map').tabIndex=0;
    $('map').setAttribute('role','button');
    $('map').setAttribute('aria-haspopup','dialog');
    $('map').onkeydown=e=>{
        if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();expandMap()}
    };
    mapSheet.onclick=()=>mapSheet.close();
    mapSheet.onclose=()=>{resetLook();mapDraw()};
    new ResizeObserver(()=>{if(mapSheet.open)mapDraw()}).observe($('fullMapCanvas'));
    function modelGeometry() {
        const p = [], n = [], uv = [], earVertices=[],body=[];
        const d = window.FYMODEL;
        function emit(f, reverse) {
            for (let k = 1; k < f.length - 1; k++)
                for (const [vi, ti, ni] of reverse ? [f[0], f[k + 1], f[k]] : [f[0], f[k], f[k + 1]]) {
                    const joint = d.joints[vi - 1];
                    if (joint)
                        rigVertices[joint].push(p.length / 3);
                    // Animated limbs plus the dress and collar islands. Leave the
                    // hair and head out of the seated first-person view.
                    if(joint||(vi>=56&&vi<=82)||(vi>=128&&vi<=143))body.push(p.length/3);
                    if ((vi>=212&&vi<=220)||(vi>=276&&vi<=284))earVertices.push(p.length/3);
                    p.push(...d.v[vi - 1]);
                    const [x, y, z] = d.vn[ni - 1];
                    if (reverse) n.push(-x, -y, -z);
                    else n.push(x, y, z);
                    uv.push(...d.vt[ti - 1]);
                }
        }
        // The original OBJ has separate, one-based vertex islands. The mirrored
        // right shoe faces inward, and the ribbon over the hair has only a back.
        for (const f of d.f) {
            const id = f[0][0];
            emit(f, id >= 144 && id <= 153);
            if (id >= 339 && id <= 354) emit(f, true);
        }
        restPosition = new Float32Array(p);
        restNormal = new Float32Array(n);
        animateTail=Fish.tail(rigVertices[5],restPosition,restNormal);
        animateEars=Fish.ears(earVertices,restPosition,restNormal);
        seatedArms=Fish.seatedArms(rigVertices,restPosition,restNormal);
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        seatedBody=new T.BufferGeometry().setIndex(body);
        for(const [name,attribute] of Object.entries(g.attributes))seatedBody.setAttribute(name,attribute);
        return g;
    }
    function faceDrink(){
        // A new camera may put the can behind Xiaoyu's head. Turn her gently
        // while reaching for the can, without steering the player's camera.
        if(!can||(!can.userData.vended&&!can.userData.stationDrink)||!sipping||s.first||!actor.visible||moving||airborne)return;
        const start=Math.max(.23,sipDuration-sipping);
        if(start>.77)return;
        const facing=Math.atan2(camera.position.x-s.x,camera.position.z-s.z);
        if(Math.cos(facing-s.angle)<.17){
            const delta=facing-1.02-s.angle;
            can.turn={start,end:Math.max(.98,start+.5),angle:s.angle,by:Math.atan2(Math.sin(delta),Math.cos(delta))};
        }
    }
    function sipLift(){
        // Keep the machine's existing pull-tab and gulp timing. A refrigerated
        // drink is already in the hand when the player presses G.
        const left=can.userData.vended?2*sipping:sipping;
        return T.MathUtils.smoothstep(sipDuration-left,.18,.61)*T.MathUtils.smoothstep(left,.12,.47);
    }
    function poseDrink(dt){
        if(!can)return;
        const inView=s.first||(!actor.visible&&!!(can.userData.vended||can.userData.stationDrink));
        can.visible=freeHand()&&(inView||actor.visible);
        if(!can.visible)return;
        if(can.userData.vended)pickupAge=sipDuration-sipping;
        else pickupAge=sale?sale.age:pickupAge+dt;
        const sip=sipLift(),release=sipping>0?T.MathUtils.smoothstep(sipping,0,.14):1;
        const raise=T.MathUtils.smoothstep(pickupAge,0,.36)*release;
        // Keep the first-person prop within the near plane's clear space.
        // The view model stays out of photographs and mirror cameras.
        if(can.userData.first!==inView){
            can.userData.first=inView;
            can.traverse(o=>o.layers.set(inView?2:0));
        }
        if(inView){
            const d=.18,h=d*Math.tan(camera.fov*Math.PI/360)/camera.zoom;
            const look=T.MathUtils.smoothstep(pickupAge,.75,1.5);
            can.scale.setScalar(h*(2.48-.69*look));
            can.position.set(h*Math.min(1,camera.aspect*.74)*(.59+.17*look-.66*sip),h*(-1.54+.83*raise-.14*look+.28*sip),-d)
                .applyQuaternion(camera.quaternion).add(camera.position);
            const label=-Math.atan((.59+.17*look)*h/d)*(1-sip);
            can.quaternion.copy(camera.quaternion).multiply(canRotation.setFromEuler(canTilt.set(.13+.87*sip,label,-.1-.11*sip)));
        }else{
            can.position.copy(grip).applyMatrix4(actor.matrixWorld);
            can.scale.setScalar(.74*release);
            can.quaternion.copy(actor.quaternion).multiply(canRotation.setFromEuler(canTilt.set(-1.17*sip,0,.14*sip)));
            can.position.addScaledVector(canAxis.set(0,1,0).applyQuaternion(can.quaternion),-.09);
        }
        if(sipping>0)DrinkCans.open(can,sipDuration-sipping);
        if(can.userData.vended)level.fromTray?.(can,pickupAge);
        if(sale)sale.machine.fromTray(can,sale.age);
    }
    const canRotation=new T.Quaternion(),canAxis=new T.Vector3();
    function poseActor(time, dt) {
        stepWeight += (Number(moving&&!airborne) - stepWeight) * Math.min(1, dt * 12);
        const step = Math.sin(walk) * stepWeight, breath = Math.sin(time * .0023);
        const reach=airPose*clamp(.5+vertical*.13,0,1);
        const pos = geometry.attributes.position, norm = geometry.attributes.normal;
        if(resting)seatedArms(resting.kind,pos,norm);
        for (let joint = resting?3:1; joint <= 4; joint++) {
            const side = joint % 2 ? 1 : -1, pivot = pivots[joint];
            if(resting){
                const kick=.067*Math.sin(time*.0031+side*.57);
                rigEuler.set((resting.desk?-.31:-.56)+kick,side*.075,0,'YXZ');
            }else if(swing){
                // Rotate the shoulders back against the body's lean to grip the ropes.
                if(joint<=2)rigEuler.set(0,side*(swing.lean*1.07-.053),side*.035,'XYZ');
                else rigEuler.set(-.46-.48*swing.kick,side*.08,0,'YXZ');
            }else if(joint===2&&(plane?.held||plane?.lift)){
                const lift=plane.lift;
                rigEuler.set(0,.18+lift*.97,-.36-lift*.53,'XYZ');
            }
            else if(joint===1&&ball?.held)
                rigEuler.set(ball.aiming?-1.18:-.53+.32*ball.hand,0,ball.aiming?-.27:-.79-.14*ball.hand,'XYZ');
            else if(joint===1&&can&&freeHand()){
                const sip=sipLift();
                const reachCan=sale?T.MathUtils.smoothstep(sale.age,.54,1.03):
                    can.userData.vended?T.MathUtils.smoothstep(sipDuration-sipping,.26,.71):1;
                const gripWeight=reachCan*(sipping>0?T.MathUtils.smoothstep(sipping,0,.14):1);
                rigEuler.set(0,(-.94-.69*sip)*gripWeight,-.71+(.30+.74*sip+.06*step)*gripWeight,'YXZ');
            }
            else if (joint <= 2)
                rigEuler.set(step*side*.64-airPose*.33*side,0,-side*(.71+.045*breath-.51*airPose-.28*reach), 'XYZ');
            else
                rigEuler.set(-step*side*.48+airPose*(.13+side*.54),0,side*.09*airPose,'XYZ');
            rigRotation.makeRotationFromEuler(rigEuler);
            if(joint===1&&can)grip.set(1.618,1.47,0).sub(pivot).applyMatrix4(rigRotation).add(pivot);
            for (const i of rigVertices[joint]) {
                rigPoint.fromArray(restPosition, i * 3).sub(pivot).applyMatrix4(rigRotation).add(pivot);
                if(resting){
                    const knee=1-T.MathUtils.smoothstep(restPosition[i*3+1],.22,.59);
                    rigPoint.z+=(resting.desk?.655:.809)*knee;
                    rigPoint.y+=.07*knee;
                }else if(swing&&joint<=2){
                    const reach=T.MathUtils.smoothstep(Math.abs(restPosition[i*3]),.34,1.38);
                    rigPoint.x+=side*(1.13-1.03*Math.cos(rigEuler.y))*reach;
                }else if(swing){
                    const knee=1-T.MathUtils.smoothstep(restPosition[i*3+1],.22,.59);
                    rigPoint.z+=.83*knee;
                    rigPoint.y+=.082*knee;
                }
                pos.setXYZ(i, rigPoint.x, rigPoint.y, rigPoint.z);
                rigPoint.fromArray(restNormal, i * 3).applyMatrix4(rigRotation);
                norm.setXYZ(i, rigPoint.x, rigPoint.y, rigPoint.z);
            }
        }
        animateTail(time,walk,stepWeight,pos,norm,!!swing,resting);
        const jumpAge=airborne?(jumpSpeed-vertical)/fallAcceleration:Infinity;
        animateEars(jumpAge,pos,norm);
        pos.needsUpdate = norm.needsUpdate = true;
    }
    function lightActor(targetScene) {
        targetScene.add(new T.HemisphereLight('#f1f3ff', '#aca2a8', 1.8));
        const l = new T.DirectionalLight('#f8e8ee', 1.32);
        l.position.set(-3, 6, 5);
        targetScene.add(l);
    }
    function buildActor(img) {
        baseImage = img;
        costume = Art.canvas(64, 64, g => g.drawImage(img, 0, 0));
        faceMap = Art.tex(costume);
        faceMap.magFilter = faceMap.minFilter = T.NearestFilter;
        faceMap.generateMipmaps = false;
        geometry = modelGeometry();
        modelMat = new T.MeshLambertMaterial({ map: faceMap, alphaHash: true });
        actor = new T.Mesh(geometry, level.projectLight?.(modelMat)??modelMat);
        actor.scale.setScalar(.384);
        scene.add(actor);
        lightActor(scene);
        characterFill.position.set(3, 1, 4);
        scene.add(characterFill);
        portraitRender = new T.WebGLRenderer({ canvas: $('portrait'), alpha: true, antialias: false, preserveDrawingBuffer: true });
        portraitRender.setSize(80, 77, false);
        portraitRender.setClearColor(0, 0);
        portraitScene = new T.Scene();
        lightActor(portraitScene);
        poseActor(0, 0);
        portraitActor = new T.Mesh(geometry.clone(), new T.MeshLambertMaterial({ map: faceMap }));
        portraitActor.rotation.y = -.28;
        portraitScene.add(portraitActor);
        portraitCam = new T.PerspectiveCamera(32, 80 / 77, .01, 40);
        portraitCam.position.set(0, 2.83, 6.7);
        portraitCam.lookAt(0, 2.44, 0);
    }
    function mapDraw() {
        if(!ready||bareView||(!mapSheet.open&&document.body.classList.contains('game-full')))return;
        const cv = $(mapSheet.open ? 'fullMapCanvas' : 'map');
        const w = Math.round(cv.clientWidth), h = Math.round(cv.clientHeight);
        if (w < 1 || h < 1)
            return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
            cv.width = Math.round(w * dpr);
            cv.height = Math.round(h * dpr);
        }
        const g = cv.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);
        const station=s.floor==='station';
        const ocean=s.floor==='ocean';
        const aero=s.floor==='aero';
        const bay=s.floor==='harbor';
        const flat=s.floor==='flat';
        const [left,right,top,bottom]=flat?[-6.4,6.4,-6.72,4.8]:bay?[-19,20,-21.5,16.1]:aero?[-44,44,-46,50]:ocean?[-7,13,-23,20]:s.floor==='river'?[-30,30,-30,20.1]:station?[-16,19.5,-32,14]:s.floor==='street'?[Avenue.road[0],Avenue.road[1],Avenue.store[2],Avenue.road[3]]:[-5,21,-10,9];
        const large=mapSheet.open,padX=large?31:15,padY=large?26:14;
        const sx=(w-padX*2)/(right-left),sz=(h-padY*2)/(bottom-top);
        const X=x=>padX+(x-left)*sx,Z=z=>padY+2+(z-top)*sz;
        g.beginPath();
        for(const [a,b,c,d] of level.rooms) g.rect(X(a),Z(c),(b-a)*sx,(d-c)*sz);
        const glass=s.theme==='aero',night=s.theme==='nocturne';
        g.fillStyle = night?'#0b375c':glass?'#134d70':'#293846';
        g.fill();
        g.strokeStyle = night?'#5d9cc5':glass?'#73b8d5':'#869093';
        g.lineWidth = 1;
        g.stroke();
        g.save();
        g.clip();
        g.strokeStyle = '#727d802b';
        g.lineWidth = .55;
        for (let x = left; x < right; x += 2) {
            g.beginPath();
            g.moveTo(X(x), 0);
            g.lineTo(X(x), h);
            g.stroke();
        }
        for (let z = top; z < bottom; z += 3) {
            g.beginPath();
            g.moveTo(0, Z(z));
            g.lineTo(w, Z(z));
            g.stroke();
        }
        for (const bounds of level.solids) {
            if(s.floor==='street'){
                const y=ground>Department.floorY*.6?Department.floorY:0;
                if(bounds[4]<=y+.02||bounds[5]>y+1.57)continue;
            }
            if(bounds.rise!==undefined||(s.floor==='roof'||flat)&&bounds[5]>=1.57||s.floor==='river'&&bounds[5]>1.6)continue;
            const [a,b,c,d]=bounds;
            g.fillStyle = night?'#3c7396':glass?'#4585a1':'#60717d';
            if(bounds.axes){
                const {cx,cz,s,c:cos,w,l}=bounds.axes;
                g.beginPath();
                for(const [u,v] of [[-w,-l],[w,-l],[w,l],[-w,l]])g.lineTo(X(cx+cos*u+s*v),Z(cz-s*u+cos*v));
                g.closePath();g.fill();continue;
            }
            g.fillRect(X(a), Z(c), Math.max(1, (b - a) * sx), Math.max(1, (d - c) * sz));
        }
        g.setLineDash([2, 3]);
        g.beginPath();
        if(station){
            g.moveTo(X(-.74), Z(13));
            g.lineTo(X(-.74), Z(-29));
            g.moveTo(X(-14), Z(-9));
            g.lineTo(X(17.5), Z(-9));
            g.moveTo(X(17.5),Z(-29));
            g.lineTo(X(17.5),Z(-7));
            g.moveTo(X(-.74),Z(-18.5));
            g.lineTo(X(17.5),Z(-18.5));
        }else if(aero){
            g.moveTo(X(0),Z(32));g.lineTo(X(0),Z(-18));
            for(const x of [-Conservatory.rampX,Conservatory.rampX]){g.moveTo(X(x),Z(-10));g.lineTo(X(x),Z(-23))}
            const lift=Conservatory.upperFlight;
            for(const x of [-lift.x,lift.x]){g.moveTo(X(x),Z(lift.start));g.lineTo(X(x),Z(lift.end))}
        }else if(s.floor==='street'){
            g.moveTo(X(left),Z(5.91));
            g.lineTo(X(right),Z(5.91));
        }
        g.strokeStyle = '#a6b29f70';
        g.lineWidth = 1;
        g.stroke();
        g.restore();
        g.font = (large?clamp(Math.round(w/35),11,15):w>245&&h>109?10:9)+'px Consolas, "Microsoft YaHei", monospace';
        const labelColor=night?'#cdf3ff':glass?'#d2f4ff':'#c3d2da';
        g.fillStyle = labelColor;
        g.textAlign = 'center';
        if(station){
            g.fillText('W-02', X(-11), Z(-13) - 4);
            g.fillText('02',X(16),Z(-24));
            g.fillStyle='#edd297';g.fillText('乘车',X(16.2),Z(-19.1));
        } else if(flat){
            for(const [title,x,z] of [['客厅',.5,-1.58],['厨房',4.7,-1.7],['卧室',-4.41,-1.13],['阳台',-.97,-5.67],['饭厅',4.63,3.45],['洗手间',-4.41,3.4],['楼道',.16,4.61]]){
                g.fillText(title,X(x),Z(z));
            }
        } else if(bay){
            g.fillText('洗衣店',X(-11),Z(1)+2);
            g.fillText('栈桥',X(0),Z(-12));
            g.fillText('摩天轮',X(15),Z(-7));
            g.fillText('南塘里',X(4),Z(13)+5);
        } else if(aero){
            g.fillStyle='#9ce8ed';
            g.fillText(s.upper==='terrace'?'听风平台':s.deck?'月光回廊':'中庭',X(0),Z(-16));
            g.fillText('草坡',X(-11),Z(16));
            g.fillText('桌面',X(0),Z(32)+11);
        } else if(ocean){
            const [mx,mz]=level.point('moonTank',...Ocean.exhibits[1].at);
            const [gx,gz]=level.point('souvenirs',...Ocean.exhibits[2].at);
            g.fillStyle='#a7efeb';
            g.fillText('海底隧道',X(0),Z(-4));
            g.fillText('纪念品',X(gx),Z(gz+5.35));
            g.fillText('入口',X(0),Z(19)+8);
            g.fillText('水母',X(mx),Z(mz-3.39)-3);
        } else if(s.floor==='river'){
            if(ball&&!ball.held){
                g.beginPath();g.arc(X(ball.position.x),Z(ball.position.z),3,0,2*Math.PI);
                g.fillStyle='#ec914d';g.fill();g.fillStyle=labelColor;
            }
            g.fillText('教室',X(-18.5),Z(-23)-4);
            g.fillText('梧桐巷',X(0),Z(-29.6)-4);
            g.fillText('照相馆',X(14),Z(-15)-3);
            g.fillText('车棚',X(25),Z(-5)-3);
            g.fillText('河堤',X(-17),Z(18)+7);
            const [sx,sz]=level.point('riverStop',1,12.34);
            g.fillText('07 路',X(sx),Z(sz)+4);
            const {x:bx,edge:bz}=Skiff.stops.river;
            g.fillStyle='#ffdf95';g.fillText('渡船',X(bx),Z(bz)-6);
            g.strokeStyle='#ffdf95';g.strokeRect(X(bx)-3,Z(bz)-3,6,6);
        } else if(s.floor==='street'){
            const small=w<206;
            const upstairs=ground>=Department.floorY-.02,id=upstairs?'2F':'1F';
            const tag=document.querySelector('.mapfloor');
            if(tag.textContent!==id)tag.textContent=id;
            if(large){
                const label=id+'   /   线索 '+s.clues.length+' / 3';
                if($('fullCount').textContent!==label)$('fullCount').textContent=label;
            }
            if(!small)shops.forEach((shop,i)=>g.fillText(['网吧','音像','街机'][i],X(shop.x),Z(-12)-4,Math.min(22,9*sx)));
            g.fillText((small?'百货':'南方百货')+(upstairs?' 2F':''),X(-32),Z(-17)-4);
            g.fillText(small?'花园':'街心花园',X(32),Z(-17)-4);
            const [ax,az]=level.point('oceanGate',...Ocean.gate);
            if(ax<1e5){
                g.fillStyle='#9de4ef';
                g.fillText('水族馆',Math.min(w-19,X(ax)),Z(az)-12);
                g.fillRect(X(ax)-2,Z(az)-4,2,8);
                g.fillStyle=labelColor;
            }
            const [px,pz]=level.point('wishingPool',32,-9.65);
            g.beginPath();g.arc(X(px),Z(pz),4,0,2*Math.PI);g.fillStyle=s.wish===1?'#f4cb85':'#70b8bb';g.fill();
            g.fillStyle=labelColor;
            const [bx,bz]=level.point('busStop',4.41,9.36);
            g.fillText('BUS',X(bx),Z(bz)+2);
        } else {
            g.fillText('卧室',X(0),Z(0));
            g.fillText('菜园',X(0),Z(-7.35)+2);
            g.fillText('葡萄架',X(0),Z(6.58)+2);
            const [rx,rz]=level.point('radio',14,-7.3);
            g.fillText('FM',X(rx),Z(rz)-5);
        }
        const markers=flat?level.objects.filter(o=>o.id!=='flatExit').map(({id,x,z})=>level.point(id,x,z)):
            bay?Harbor.stops.map(({id,x,z})=>level.point(id,x,z)):aero?Aero.memories.map(([id,x,z])=>level.point(id,x,z)):ocean?Ocean.exhibits.map(({at,key})=>level.point(key,...at)):s.floor==='river'?[...River.spots.map(p=>p.at),level.point('counter',...(s.hasCamera?River.studio:River.camera))]:station?Station.items.map(it=>[it.x,it.z]):s.floor==='street'?shops.map((shop,i)=>level.point(Layout.pins.street[i],...shop.point)):[level.point('radio',14,-7.3)];
        markers.forEach(([x,z], i) => {
            if (!flat&&(bay?s.harbor[i]:aero?s.files[i]:ocean?s.seals[i]:s.floor==='river'?(i===3?s.printed&&s.hasCamera:s.photos[i]):station?s.tapes.includes(i):s.floor==='street'?s.clues.includes(i):s.tuned)) return;
            g.save();
            g.translate(X(x), Z(z));
            g.rotate(Math.PI / 4);
            g.fillStyle = '#352d38';
            g.fillRect(-2.8, -2.8, 5.6, 5.6);
            g.strokeStyle = '#f1c080';
            g.strokeRect(-2.8, -2.8, 5.6, 5.6);
            g.restore();
        });
        g.strokeStyle = station && s.finished ? '#ccf498' : '#c8d3da';
        const [ex,ez]=bay?[Skiff.stops.harbor.x,Skiff.stops.harbor.edge]:station?[0,-29.6]:s.floor==='river'?level.point('riverStop',...River.floor.stairs):floors[s.floor].stairs;
        g.strokeRect(X(ex)-3,Z(ez)-3,6,6);
        const px = X(swing||resting?actor.position.x:s.x), pz = Z(swing||resting?actor.position.z:s.z);
        g.save();
        g.translate(px, pz);
        g.rotate(swing||resting?Math.atan2(-camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]):s.monitor?fixedView.yaw:s.yaw);
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 14, -2.16, -.98);
        g.closePath();
        g.fillStyle = '#bcff8466';
        g.fill();
        g.beginPath();
        g.arc(0, 0, 5.8, 0, 7);
        g.fillStyle = '#b6e6872b';
        g.fill();
        g.beginPath();
        g.arc(0, 0, 2.7, 0, 7);
        g.fillStyle = '#c4ff8c';
        g.fill();
        g.restore();
    }
    // One short caption per arrival. Storefronts and interior rooms share a destination.
    const locationCard=document.querySelector('.location');
    let shownFloor,locationTimer;
    function updateZone() {
        if(shownFloor===s.floor)return;
        shownFloor=s.floor;
        $('zoneTitle').textContent=floors[s.floor].name;
        locationCard.setAttribute('aria-hidden','false');
        clearTimeout(locationTimer);
        locationTimer=setTimeout(()=>locationCard.setAttribute('aria-hidden','true'),3300);
    }
    function updateCamera(dt = 0) {
        actor.geometry=resting&&s.first?seatedBody:geometry;
        if(swing||resting){
            modelMat.opacity=1;
            actor.material.opacity=1;
            characterFill.color.setRGB(.7,.72,.96);
            (swing||resting).view(camera,actor,world.shadow,s);
            return;
        }
        const fX = Math.sin(s.yaw), fZ = -Math.cos(s.yaw), rX = Math.cos(s.yaw), rZ = Math.sin(s.yaw);
        const pitch = pitchBounds(s.pitch,s.first);
        const lift=feet-landing*.064;
        let x = s.x, y = 1.32+lift, z = s.z;
        if (s.monitor) {
            fixedView.update(s,camera,dt,level,lift,ground);
            modelMat.opacity=1;
            characterFill.color.setRGB(.54,.75,1);
        } else if (!s.first) {
            // Tuck the boom in while looking up so the lens stays above ground.
            const narrow=s.floor==='street'&&x< -39&&z< -3?1:level.stairwell&&Math.abs(x)<2?T.MathUtils.smoothstep(-z,21.7,24.7):0;
            const arm=3.7-.97*T.MathUtils.smoothstep(pitch,.30,.55)-narrow*.87;
            const distance = arm * Math.cos(pitch);
            const entry=s.floor==='street'?T.MathUtils.smoothstep(-fZ,.56,.85)*
                T.MathUtils.smoothstep(-s.z,1.4,3)*T.MathUtils.smoothstep(s.z,-8,-6.7):0;
            const shoulder=Math.min(.8-.48*entry,camera.aspect*.4)-.26*narrow;
            const dx = -fX * distance + rX * shoulder, dz = -fZ * distance + rZ * shoulder;
            const rise = Math.max(.39,1.73-arm*Math.sin(pitch))+ground+(lift-ground)*.46-y;
            let limit = 1;
            // Collapse the boom before an obstruction and ease it back as space opens.
            for (let i = 1; i <= 36; i++) {
                const f = i / 36;
                if (!Station.canWalk(x + dx * f, z + dz * f, .11, y + rise * f - .09,y + rise * f - .09+.212*narrow)
                    ||level.blocked?.(x+dx*f,y+rise*f,z+dz*f)) {
                    limit = (i - 1) / 36;
                    break;
                }
            }
            cameraReach = Math.min(limit, 1 - (1 - cameraReach) * Math.exp(-8 * dt));
            x += dx * cameraReach;
            z += dz * cameraReach;
            y += rise * cameraReach;
            modelMat.opacity = T.MathUtils.smoothstep(cameraReach, .37, .47);
            const pink = Math.exp(-((s.x - 2.2) ** 2 + (s.z - 3.4) ** 2) / 9);
            characterFill.color.setRGB(.45 + pink * .78, .67 - pink * .32, 1);
        }
        else if (moving&&!airborne)
            y += Math.sin(walk * 2) * .015;
        if(s.first&&!s.monitor&&s.floor==='roof'){
            // Lean over the coping only when facing out and looking down. Keep both feet on the slab.
            const along=(dist,direction)=>T.MathUtils.smoothstep(direction,.38,.94)*(1-T.MathUtils.smoothstep(dist,.40,.98));
            const rim=Math.max(along(x+5,-fX),along(21-x,fX),along(z+10,-fZ),along(9-z,fZ));
            const lean=rim*T.MathUtils.smoothstep(-pitch,.18,.79);
            x+=fX*lean*.55;z+=fZ*lean*.55;y+=lean*.092;
        }
        if(s.floor==='aero'){
            characterFill.color.setRGB(.18,.74,1.44);
            if(!s.monitor)y=Math.max(y,Horizon.height(x,z)+.42);
        }
        if(s.floor==='ocean'){
            const purple=T.MathUtils.smoothstep(-s.z,11.7,17.5)*(1-T.MathUtils.smoothstep(s.x,1,4));
            characterFill.color.setRGB(.23+purple,.91-purple*.54,1.65);
            actor.material.opacity=modelMat.opacity;
        }
        actor.visible = world.shadow.visible = !s.first && modelMat.opacity > .01;
        if(!s.monitor){
            const lens=baseFov()+s.fovOffset;
            if(Math.abs(lens-camera.fov)>.001){
                camera.fov=T.MathUtils.damp(camera.fov,lens,15,dt);
                camera.updateProjectionMatrix();
            }
            camera.position.set(x, y, z);
            camera.lookAt(x + fX * Math.cos(pitch), y + Math.sin(pitch), z + fZ * Math.cos(pitch));
        }
        const bob=moving?Math.abs(Math.cos(walk))*.039:Math.sin(performance.now()*.002)*.009;
        actor.position.set(s.x,feet+(airborne?0:bob),s.z);
        if(inspectShelf){
            if(!atFridge()||moving||airborne||travelling)inspectShelf=false;
            else{
                level.frameFridge(camera);
                actor.visible=world.shadow.visible=false;
            }
        }
        actor.rotation.set(.08*airPose+.08*landing,s.angle,moving&&!airborne?Math.sin(walk)*.032:0,'YXZ');
        actor.scale.y=.384*(1-.058*landing);
        world.shadow.position.set(s.x,ground+.026,s.z);
        if(level.ground&&(!s.deck||s.upper==='lift')){
            const h=(x,z)=>level.ground(s,x,z);
            world.shadow.rotation.set(Math.atan2(h(s.x,s.z+.25)-h(s.x,s.z-.25),.5)*-1,0,
                Math.atan2(h(s.x+.25,s.z)-h(s.x-.25,s.z),.5));
        }else if(level.flights.length&&(s.floor==='street'||Stairwell.inside(s.x,s.z))){
            const incline=Station.clearance(s.x,s.z,feet).rise||0;
            if(incline)world.shadow.position.y+=.074;
            world.shadow.rotation.set(-Math.atan(incline/(s.floor==='street'?Department.run:Stairwell.run)),0,0);
        }else world.shadow.rotation.set(0,0,0);
        world.shadow.scale.setScalar(1+airPose*.22);
        world.shadow.material.opacity=.62-airPose*.31;
    }
    function footSurface(){
        const raised=feet>0&&!level.ground&&Station.clearance(s.x,s.z,feet).surface;
        return raised||District.footing(s,level);
    }
    function jump(){
        if(!ready||travelling||modal.open||airborne)return;
        if(resting)toggleSeat();
        Radio.engage();
        if(Station.clearance(s.x,s.z,feet).ceiling-feet<1.63)return;
        airborne=true;vertical=jumpSpeed;landing=0;
        Radio.jump(footSurface());
    }
    function gravity(dt){
        landing=Math.max(0,landing-dt*6.5);
        if(level.ground&&!airborne)feet=ground=level.ground(s);
        if(airborne||(!level.ground&&feet>0)){
            const space=Station.clearance(s.x,s.z,feet);
            ground=level.ground?level.ground(s):space.ground;
            if(feet>ground+.001)airborne=true;
            if(airborne){
                const g=fallAcceleration;
                feet+=vertical*dt-.5*g*dt*dt;
                vertical-=g*dt;
                if(feet+1.57>space.ceiling){
                    feet=space.ceiling-1.57;
                    vertical=Math.min(0,vertical);
                }
                if(feet<=ground&&vertical<=0){
                    landing=clamp(-vertical/jumpSpeed,.15,1);
                    feet=ground;vertical=0;airborne=false;
                    walk=Math.round(walk/Math.PI)*Math.PI;
                    Radio.footstep(footSurface(),0,.35+landing*.27);
                }
            }
        }
        airPose=T.MathUtils.damp(airPose,airborne?1:0,airborne?12:21,dt);
    }
    function updateCola(elapsed){
        if(sale){
            sale.age+=elapsed;
            if(s.floor!=='station'||sale.age>=sale.machine.duration){
                sale.machine.reset();sale=null;drinkPrompts();
            }
        }
        if(colaLeft<=0&&sipping<=0)return;
        colaLeft=Math.max(0,colaLeft-elapsed);
        if(sipping>0){
            sipping-=elapsed;
            if(can?.turn){
                if(moving||s.first||airborne)can.turn=null;
                else{
                    const {angle,by,start,end}=can.turn;
                    s.angle=angle+by*T.MathUtils.smoothstep(sipDuration-sipping,start,end);
                }
            }
            if(sipping<=0){
                // A sealed station drink can travel. Its label, not the current room,
                // determines what happens on the final swallow.
                const effect=can?.userData.stationDrink;
                if(!effect){
                    colaLeft=colaSeconds+sipping;
                    if(s.floor!=='flat')notify((can?.name||'冰可乐')+'喝完了，脚步轻快了。');
                }
                sipping=0;
                carryDrink(null);
                drinkPrompts();
                if(effect==='signal')Radio.nextTrack();
                else if(effect==='aqua')cycleResolution();
            }
        }
    }
    function move(dt) {
        let f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0), r = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
        if(pad.pointer!==null){f+=pad.z;r+=pad.x}
        const turn = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);
        if (turn && !s.monitor) {
            inspectShelf=false;
            s.yaw += turn * dt * 1.7;
            dirty = true;
        }
        moving = !!(f || r);
        if(!moving){moveYaw=null;return}
        const norm = Math.hypot(f, r);
        f /= norm;
        r /= norm;
        // Keep a held direction stable through a change of fixed camera.
        const yaw=s.monitor?(moveYaw??=fixedView.yaw):s.yaw;
        const dx = Math.sin(yaw) * f + Math.cos(yaw) * r, dz = -Math.cos(yaw) * f + Math.sin(yaw) * r;
        const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')||(pad.fast&&pad.pointer!==null);
        const speed=(fast?4.2:2.54)*Math.min(norm,1)*(colaLeft>0?1+colaBonus:1)*dt;
        const startX = s.x, startZ = s.z;
        const step=(x,z)=>{
            const y=!airborne&&level.flights.length?Station.stairHeight(level.flights,x,z,feet):feet;
            if(!Station.canWalk(x,z,.23,y+.001,y+1.57)||level.walk&&!level.walk(x,z,s))return;
            s.x=x;s.z=z;
            if(y!==feet)feet=ground=y;
        };
        if(dx)step(s.x+dx*speed,s.z);
        if(dz)step(s.x,s.z+dz*speed);
        level.cross?.(s,startZ);
        const desired = Math.atan2(dx, dz), diff = Math.atan2(Math.sin(desired - s.angle), Math.cos(desired - s.angle));
        s.angle += diff * Math.min(1, dt * 13);
        const travelled = Math.hypot(s.x - startX, s.z - startZ);
        moving = travelled > .0001;
        if(moving&&!airborne){
            // One foot plants each half-cycle. Use distance after collision resolution.
            const before=Math.floor(walk/Math.PI+.5);
            walk+=Math.PI*travelled/(fast?1.27:1.04);
            const after=Math.floor(walk/Math.PI+.5);
            if(after!==before&&landing<.38)
                Radio.footstep(footSurface(),after%2?1:-1,fast?.91:.66);
        }
        dirty = true;
    }
    let turnBudget=.39,tiltBudget=.30,lastPacket=null;
    function resetLook(){
        hover=touchLook=lastPacket=null;
    }
    function look(dx,dy,stamp) {
        if(!ready||modal.open||mapSheet.open||travelling||s.monitor||(!dx&&!dy)||!Number.isFinite(dx+dy))return;
        // Pointer capture / release and monitor changes can emit a warp in
        // screen pixels. Never fold it into the next honest movement.
        const distance=Math.hypot(dx,dy),prev=lastPacket;
        if(distance>310)return;
        lastPacket={t:stamp,x:dx,y:dy,d:distance};
        if(distance>88&&(!prev||stamp-prev.t>180)||
           distance>96&&prev&&stamp-prev.t<25&&distance>4*prev.d&&dx*prev.x+dy*prev.y<0)return;
        if(inspectShelf){
            if(distance<7)return;
            inspectShelf=false;
        }
        // Bound a whole frame, including coalesced events on a slow frame.
        // Consume excess motion immediately so it can't pull the view back.
        const yaw=clamp(dx*.005*s.sensitivity,-turnBudget,turnBudget);
        const tilt=clamp(dy*.004*s.sensitivity,-tiltBudget,tiltBudget);
        turnBudget-=Math.abs(yaw);tiltBudget-=Math.abs(tilt);
        if(swing||resting){(swing||resting).look(yaw,tilt,s.first);return}
        s.yaw+=yaw;
        s.pitch=pitchBounds(s.pitch-tilt,s.first);
        dirty = true;
    }
    const lookText=document.querySelector('#lookHint b');
    function pointerHint() {
        lockPending=false;
        resetLook();
        lookText.textContent=s.monitor?'固定跟拍':document.pointerLockElement===stage?'Esc 释放鼠标':coarsePointer.matches?'滑动环顾':'移动环顾';
    }
    pointerHint();
    coarsePointer.addEventListener('change',()=>{pointerHint();stageResized=true;releasePad();if(ready)updateMission()});
    document.addEventListener('pointerlockchange',pointerHint);
    document.addEventListener('pointerlockerror',pointerHint);
    stage.addEventListener('pointerdown', e => {
        if (!ready || travelling || modal.open || e.button !== 0 || e.target.closest('button'))
            return;
        stage.focus({ preventScroll: true });
        Radio.engage();
        if(plane?.held&&e.pointerType==='mouse'){interact();return}
        if(ball?.held&&e.pointerType==='mouse'){startShot(e);return}
        if(bareView&&e.pointerType==='mouse'&&!document.pointerLockElement)return;
        if(s.monitor)return;
        if(e.pointerType==='mouse'){
            if(document.pointerLockElement===stage){
                if(target!==null) interact();
            }else if(stage.requestPointerLock && !lockPending){
                lockPending=true;
                try { stage.requestPointerLock()?.catch(pointerHint); } catch { pointerHint(); }
            }
        }else{
            touchLook = { x:e.clientX, y:e.clientY, id:e.pointerId };
            stage.setPointerCapture(e.pointerId);
        }
    });
    stage.addEventListener('mouseenter',e=>{hover={x:e.clientX,y:e.clientY};lastPacket=null});
    stage.addEventListener('mouseleave',()=>{hover=null;lastPacket=null});
    for(const event of ['resize','blur','focus'])window.addEventListener(event,resetLook);
    document.addEventListener('visibilitychange',resetLook);
    document.addEventListener('fullscreenchange',resetLook);
    modal.addEventListener('close',resetLook);
    stage.addEventListener('mousemove',e=>{
        if(e.sourceCapabilities?.firesTouchEvents || modal.open || travelling) return;
        if(document.pointerLockElement===stage) {
            look(e.movementX,e.movementY,e.timeStamp);
            return;
        }
        if(hover&&!e.target.closest('button')){
            const dx=e.clientX-hover.x,dy=e.clientY-hover.y;
            // A window or cursor relocation isn't a turn.
            if(Math.hypot(dx-e.movementX,dy-e.movementY)<56)look(dx,dy,e.timeStamp);
        }
        hover={x:e.clientX,y:e.clientY};
    });
    stage.addEventListener('pointermove', e => {
        if(!touchLook || touchLook.id!==e.pointerId) return;
        look(e.clientX-touchLook.x,e.clientY-touchLook.y,e.timeStamp);
        touchLook.x=e.clientX;
        touchLook.y=e.clientY;
    });
    stage.addEventListener('lostpointercapture', e=>{if(touchLook?.id===e.pointerId)touchLook=null});
    let shotPointer=null;
    function startShot(e){
        if(shotPointer!==null||!ball?.held||ball.aiming)return;
        e.preventDefault();
        if(e.currentTarget!==stage)e.currentTarget.setPointerCapture(e.pointerId);
        shotPointer=e.pointerId;
        ball.begin();
    }
    $('shoot').onpointerdown=startShot;
    $('drop').onclick=()=>ball?.drop();
    $('dribble').onclick=()=>ball?.toggle();
    window.addEventListener('pointerup',e=>{
        if(e.pointerId!==shotPointer)return;
        shotPointer=null;ball?.release();
    });
    window.addEventListener('pointercancel',e=>{
        if(e.pointerId!==shotPointer)return;
        shotPointer=null;if(ball?.aiming)ball.drop();
    });
    const moveKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
    window.addEventListener('keydown', e => {
        if(mapSheet.open)return;
        if(e.code==='Escape'&&pageFull&&!bareView&&!modal.open){toggleFullscreen();return}
        if(e.code==='F11'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
            e.preventDefault();
            if(!e.repeat){
                if(modal.open)closeModal();
                toggleFullscreen();
            }
            return;
        }
        if(ready&&!modal.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
            (e.code==='KeyU'||(bareView&&e.code==='Escape'))){
            e.preventDefault();
            if(!e.repeat)setBareView(!bareView);
            return;
        }
        if(ride && !e.repeat && e.code==='KeyE'){getOff();return}
        if(modal.open&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
            ((e.code==='KeyH'&&modal.dataset.kind==='guide')||(e.code==='KeyM'&&modal.dataset.kind==='travel'))){
            e.preventDefault();closeModal();return;
        }
        if (!ready || travelling || e.ctrlKey || e.metaKey || e.altKey || modal.open || e.target.matches?.('select,textarea,input:not([type=range])'))
            return;
        if (e.target.type === 'range' && e.code.startsWith('Arrow'))
            return;
        if(e.code==='KeyC'){
            if(!e.repeat)toggleSeat();
            return;
        }
        if(e.code==='KeyP'||e.code==='KeyL'){
            e.preventDefault();
            if(!e.repeat)(e.code==='KeyP'?expose:openRoll)();
            return;
        }
        if(swing&&(e.code==='Space'||e.code==='KeyJ')){
            e.preventDefault();keys.add(e.code);return;
        }
        if(e.code==='KeyF'){
            e.preventDefault();
            if(!e.repeat)cycleResolution();
            return;
        }
        if(ball?.held&&e.code==='KeyG'){if(!e.repeat)ball.toggle();return}
        if(e.code==='KeyG'&&can){if(!e.repeat)sipDrink();return}
        if(atFridge()&&/^(Digit|Numpad)[12]$/.test(e.code)){
            if(!e.repeat)takeDrink(Number(e.code.at(-1))-1);
            return;
        }
        if(ball?.held&&(e.code==='Space'||e.code==='KeyE')){
            e.preventDefault();
            if(e.code==='Space')ball.begin();
            else if(!e.repeat)ball.drop();
            return;
        }
        if(e.code==='Space'||e.code==='KeyJ'){
            e.preventDefault();
            if(!e.repeat)jump();
            return;
        }
        if (moveKeys.includes(e.code)) {
            e.preventDefault();
            keys.add(e.code);
            Radio.engage();
        }
        else if (!e.repeat) {
            if (e.code === 'KeyV')
                setCamera(!s.first && !s.monitor,s.first);
            if (e.code === 'KeyB')
                setFace((s.mood+1)%Fish.moods.length);
            if (e.code === 'KeyE')
                interact();
            if (e.code === 'KeyH')
                help();
            if (e.code === 'KeyR')
                journal();
            if(e.code==='KeyM') destinations();
            if(e.code==='KeyQ') cycleWeather();
        }
    });
    window.addEventListener('keyup', e => {keys.delete(e.code);if(e.code==='Space'&&shotPointer===null)ball?.release()});
    window.addEventListener('blur', () => { shotPointer=null;if(ball?.aiming)ball.drop(); keys.clear(); touchLook = hover = null; if (ready && dirty)
        syncSave(); });
    window.addEventListener('pagehide', () => { if (ready)
        syncSave(); });
    const joystick=$('movePad'),knob=joystick.querySelector('i');
    function releasePad(e){
        if(e?.pointerId!=null&&e.pointerId!==pad.pointer)return;
        if(pad.pointer!==null&&joystick.hasPointerCapture(pad.pointer))joystick.releasePointerCapture(pad.pointer);
        pad.pointer=null;pad.x=pad.z=0;
        joystick.classList.remove('steering');
        knob.style.translate='0 0';
    }
    function steer(e){
        if(e.pointerId!==pad.pointer)return;
        const x=(e.clientX-pad.cx)/pad.radius,y=(e.clientY-pad.cy)/pad.radius;
        const length=Math.hypot(x,y),scale=clamp((length-.13)/.78,0,1)/(length||1);
        pad.x=x*scale;pad.z=-y*scale;
        knob.style.translate=(pad.x*pad.radius)+'px '+(-pad.z*pad.radius)+'px';
    }
    joystick.onpointerdown=e=>{
        if(!ready||travelling||bareView||pad.pointer!==null)return;
        e.preventDefault();Radio.engage();
        const rect=joystick.getBoundingClientRect();
        Object.assign(pad,{cx:rect.left+rect.width*.5,cy:rect.top+rect.height*.5,radius:rect.width*.32,pointer:e.pointerId});
        joystick.classList.add('steering');joystick.setPointerCapture(e.pointerId);steer(e);
    };
    joystick.onpointermove=steer;
    joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=releasePad;
    // With one thumb on the stick browsers only synthesize a click for the primary contact.
    stage.addEventListener('pointerup',e=>{
        if(e.pointerType!=='touch'||e.isPrimary)return;
        const button=e.target.closest('button');
        if(!button?.onclick||button.disabled)return;
        const r=button.getBoundingClientRect();
        if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)button.click();
    });
    $('fastBtn').onclick=()=>{
        pad.fast=!pad.fast;
        $('fastBtn').setAttribute('aria-pressed',String(pad.fast));
    };
    for(const type of ['blur','orientationchange','pagehide'])window.addEventListener(type,releasePad);
    document.addEventListener('visibilitychange',releasePad);
    stage.addEventListener('contextmenu',e=>{if(coarsePointer.matches)e.preventDefault()});
    let stageResized=false,renderDpr=1,frameAspect=4/3;
    function fitLens(lens){
        // A little extra vertical field on tall phones keeps the character and her hands in frame.
        const zoom=Math.max(.70,Math.min(1,Math.sqrt(frameAspect*.75)));
        if(lens.aspect!==frameAspect||lens.zoom!==zoom){
            lens.aspect=frameAspect;lens.zoom=zoom;lens.updateProjectionMatrix();
        }
    }
    function sizeFrame(){
        const native=s.resolution==='native',rect=stage.getBoundingClientRect();
        if(!rect.height||!rect.width)return;
        frameAspect=coarsePointer.matches?rect.width/rect.height:4/3;
        fitLens(camera);
        let width=s.resolution,height=width*.75;
        if(native){
            renderDpr=window.devicePixelRatio||1;
            width=Math.max(1,Math.round(rect.width*renderDpr));
            height=Math.max(1,Math.round(rect.height*renderDpr));
        }else if(coarsePointer.matches){
            // Redistribute the chosen pixel budget. Keep square pixels without cropping the scene.
            width=Math.round(Math.sqrt(width*height*frameAspect));
            height=Math.round(width/frameAspect);
        }
        stageResized=false;
        const canvas=renderer.domElement;
        if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
        $('resolution').title='F 切换分辨率 · '+(native?'原生 ':'')+width+'×'+height;
    }
    function changeResolution(e) {
        setResolution(e.target.value);
        stage.focus({preventScroll:true});
    }
    function cycleResolution(){
        const menu=$('resolution');
        setResolution(menu.options[(menu.selectedIndex+1)%menu.length].value);
    }
    function setResolution(value) {
        s.resolution=value==='native'?'native':Number(value);
        $('resolution').value=value;
        sizeFrame();
        syncSave();
    }
    function loop(time) {
        turnBudget=.39;tiltBudget=.30;
        if(stageResized||(s.resolution==='native'&&renderDpr!==(window.devicePixelRatio||1)))sizeFrame();
        // The station clock keeps time even on slow GPUs. Limit individual
        // movement steps separately so a long frame cannot skip a thin wall.
        const elapsed = clamp((time - last) / 1000, 0, .25);
        const dt = Math.min(elapsed,.05);
        last = time;
        // Hold the departing view, including the last bus or train frame, under the fade.
        if(covering){requestAnimationFrame(loop);return}
        if(travelling||ride){
            if(ride)Radio.listen(s,level,camera,s.x,s.z,ride);
            else Radio.listen(null);
            $('drinks').hidden=true;
            if(can)can.visible=false;
        }
        if(crossing){
            const before=crossing.t;
            crossing.t+=elapsed;
            for(const at of [1.4,1.62])if(before<at&&crossing.t>=at)Radio.disk(true);
            if(crossing.at===null){
                actor.visible=world.shadow.visible=false;
                if(crossing.bedroom(renderer,scene,crossing.t)){
                    requestAnimationFrame(loop);return;
                }
                crossing.at=crossing.t;
                enterFloor('aero');syncSave();
            }
        }
        if(ride){
            fitLens(ride.camera|| (ride.to?busInterior.camera:carriage.camera));
            ride.time+=elapsed;
            if(ride.sailing){
                sailFrame(time,elapsed,dt);
                requestAnimationFrame(loop);return;
            }
            if(ride.wheel){
                level.update(time/1000,s,elapsed);
                const c=ride.camera;
                level.wheel.view(c,ride.time);
                level.sky.position.copy(c.position);
                level.reflect(renderer,scene,c);
                renderer.render(scene,c);
                Radio.landscape(s,level);Radio.render();
                if(ride.time>=24)getOff();
                requestAnimationFrame(loop);return;
            }
            if(ride.to){
                const speed=busInterior.update(ride.time,ride.to,s.weather);
                if(!ride.braking&&ride.time>7.54){Radio.busDoor(true);ride.braking=true}
                Radio.train(.088+.23*speed);
                Radio.weather(s.weather,true,false);
                renderer.render(busInterior.scene,busInterior.camera);Radio.render();
                if(ride.time>=NightBus.duration)getOff();
                requestAnimationFrame(loop);return;
            }
            if(ride.time>=0){
                Radio.weather(s.weather,false,true);
                carriage.update(ride.time);
                Radio.train(.09+.4*Math.sin(Math.min(1,ride.time/5.65)*Math.PI));
                renderer.render(carriage.scene,carriage.camera);Radio.render();
                if(ride.time>=5.75)getOff();
                requestAnimationFrame(loop);return;
            }
        }
        if(travelling&&pad.pointer!==null)releasePad();
        if (!modal.open && !mapSheet.open && !travelling){
            updateCola(elapsed);
            if(resting){
                const turn=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+pad.x;
                if(turn&&!s.monitor)resting.look(turn*dt*1.44,0,s.first);
                if(Math.abs(pad.z)>.42||['KeyW','KeyS','ArrowUp','ArrowDown'].some(code=>keys.has(code)))toggleSeat();
                level.swing?.tick(time*.001,elapsed,false);
            }else if(swing){
                const drive=keys.has('Space')||keys.has('KeyJ')||keys.has('KeyW')||keys.has('ArrowUp')||keys.has('TouchPump')||pad.z>.4;
                const brake=keys.has('KeyS')||keys.has('ArrowDown')||pad.z<-.4;
                const turn=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+pad.x;
                if(turn&&!s.monitor)swing.look(turn*dt*1.44,0,s.first);
                if(swing.tick(time*.001,elapsed,true,drive,brake))leaveSwing();
            }else{
                level.swing?.tick(time*.001,elapsed,false);
                move(dt);
                if(!airborne&&level.carry?.(s,dt))dirty=true;
                gravity(dt);
            }
        }else
            moving = false;
        blink(time);
        updateCamera(dt);
        if(ball&&!modal.open&&!travelling)ball.update(elapsed,moving,feet);
        if(plane&&!modal.open&&!travelling)plane.update(elapsed,feet);
        if (actor.visible||level.reflectHome)
            poseActor(time, dt);
        if(can){
            if(!s.first)actor.updateMatrixWorld();
            poseDrink(dt);
        }
        if(s.floor==='station') updateTrain(elapsed);
        else {
            Radio.train(0);
            level.update(time/1000,s,elapsed,camera);
            level.stairwell?.update(time/1000,s,ground,moving);
        }
        const exposed=s.floor==='flat'?apartmentExposure(s.x,s.z):
            s.floor==='harbor'?!Harbor.indoors(s.x,s.z):s.floor==='river'?River.outside(s.x,s.z):
            s.floor==='street'?Avenue.outside(s.x,s.z):s.floor==='roof' && (s.x>5||s.z< -5||s.z>4);
        let spray=0;
        if(s.floor==='street'){
            const [px,pz]=level.point('wishingPool',32,-9.65);
            spray=Math.round((1-T.MathUtils.smoothstep(Math.hypot(px-s.x,pz-s.z),2,13))*20)/20;
        }
        Radio.weather(s.weather,exposed,s.floor==='station'||s.floor==='ocean'||s.floor==='aero',spray);
        Radio.landscape(s,level);
        if(s.floor==='ocean'){
            const [x,z]=level.point('oceanCola',...Ocean.vend);
            Radio.aquarium(true,Math.hypot(s.x-x,s.z-z));
        }else Radio.aquarium(false);
        level.tapes?.forEach((g, i) => {
            // Hide a floating cassette while its spot is occupied. Leave the
            // collection state alone so standing up restores the original action.
            g.visible=!s.tapes.includes(i)&&(!resting||Math.hypot(g.position.x-actor.position.x,g.position.z-actor.position.z)>.84);
            g.position.y = Station.items[i].y + .19 + Math.sin(time * .002 + i) * .049;
            const facing = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
            g.rotation.y = facing + Math.sin(time * .0014 + i) * .42;
        });
        Trees.tick(time*.001);
        if(level.sky)level.sky.position.copy(camera.position);
        level.reflect?.(renderer,scene,camera);
        level.reflectHome?.(renderer,scene,camera,actor,geometry,s);
        renderer.render(scene,camera);
        // A cold scene may take longer than the title. Only uncover a rendered frame.
        if(revealAt&&time>=revealAt){
            revealAt=0;
            setCurtain(false).then(()=>{
                travelling=false;
                resetLook();
                findTarget();
            });
        }
        if(!travelling)Radio.listen(s,level,camera,actor.position.x,actor.position.z,null,ground);
        if(crossing){
            const age=crossing.t-crossing.at;
            crossing.overlay(renderer,age);
            if(age>=1.48){
                crossing.dispose();crossing=null;travelling=false;hover=null;
                stage.classList.remove('crossing');
            }
        }
        if (time - lastMap > 95) {
            findTarget();
            if(!bareView)mapDraw();
            Radio.render();
            lastMap = time;
        }
        if (dirty && time - lastSave > 1600) {
            syncSave();
            lastSave = time;
        }
        requestAnimationFrame(loop);
    }
    function apartmentExposure(x,z){
        // The balcony is open to the courtyard. The kitchen and bedroom have glass.
        const window=x< -2.42||x>3.1;
        return window?.32*T.MathUtils.smoothstep(-z,1.4,4.35):.92*T.MathUtils.smoothstep(-z,2.48,5.68);
    }
    function updateTrain(dt) {
        trainTime = (trainTime + dt) % 32;
        // The leading carriage decelerates to the stop, waits, then clears the south tunnel.
        const arrival=clamp(trainTime/8,0,1);
        const departure=clamp((trainTime-14)/11,0,1);
        const {stop,north,south}=Station.platform;
        level.train.position.z=stop-(stop+52)*(1-arrival)**2+64*departure**2;
        level.train.indicators(trainTime,level.train.position.z);
        level.train.visible=trainTime<25;
        const distance=Math.hypot(20-s.x,Math.max(north-s.z,s.z-south,0));
        const speed=Math.max(1-arrival,departure);
        const envelope=clamp((level.train.position.z+46)/16,0,1)*clamp((36-level.train.position.z)/16,0,1);
        Radio.train(envelope*(.13+speed)*clamp(1-distance/12,0,1));
    }
    async function boot() {
        renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: false, alpha: false, powerPreference: 'high-performance' });
        renderer.outputColorSpace = T.SRGBColorSpace;
        scene = new T.Scene();
        camera = new T.PerspectiveCamera(baseFov()+s.fovOffset, 4/3, .055, 85);
        camera.layers.enable(1);
        camera.layers.enable(2);
        world = Station.make(scene);
        level=world.activate(s.floor);
        prepareLevel();
        const img = new Image();
        img.src = window.FY_SKIN;
        await img.decode();
        buildActor(img);
        stickerBook=StickerBook.create({renderer:portraitRender,scene:portraitScene,portrait:portraitActor,
            camera:portraitCam,skin:baseImage,open:displayModal,save:syncSave,state:s});
        stickerBook.refresh(level);
        if(s.drink!==null)carryDrink(DrinkCans.make(s.drink));
        // Restore the support under the player, never the transient height of a jump.
        const stair=(s.floor==='river'||s.floor==='street')&&Number.isFinite(saved.stairY);
        const support=(s.floor==='roof'||stair)&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)
            ?Station.clearance(saved.x,saved.z,stair?saved.stairY:1.57):null;
        const savedHeight=s.deck?Aero.ground(saved):support?.surface?support.ground:0;
        const canResume=(x,z)=>Station.canWalk(x,z,.23,savedHeight+.001,savedHeight+1.57)
            &&(s.floor!=='aero'||level.walk(x,z,saved));
        let resume=Number.isFinite(saved.x)&&Number.isFinite(saved.z)?saved:null;
        // Saves on the old outer rail or a shifted landing stay on the same floor.
        if(resume&&s.floor==='aero')resume=Station.freeSpawn(resume,canResume,2.1);
        if(resume&&s.floor==='street'&&!canResume(resume.x,resume.z)){
            // Move old saves displaced by the new counters to the closest supported aisle.
            resume=Station.freeSpawn(resume,(x,z)=>canResume(x,z)&&
                Math.abs(Station.clearance(x,z,savedHeight).ground-savedHeight)<.01,4);
        }
        if(resume&&canResume(resume.x,resume.z)){
            s.x = resume.x;
            s.z = resume.z;
            feet=ground=savedHeight;
        }
        else {s.deck=false;s.upper=null;Object.assign(s,Station.freeSpawn(floors[s.floor].spawn))}
        if(level.ground)feet=ground=level.ground(s);
        for (const k of ['yaw', 'angle'])
            if (Number.isFinite(saved[k]))
                s[k] = saved[k];
        if (Number.isFinite(saved.pitch))
            s.pitch = pitchBounds(saved.pitch,saved.first===true);
        s.tapes = Array.isArray(saved.tapes) ? [...new Set(saved.tapes.filter(i => Number.isInteger(i) && i >= 0 && i < 3))] : [];
        s.finished = saved.finished === true && s.tapes.length === 3;
        s.crt = saved.crt !== false;
        s.clues=Array.isArray(saved.clues)?[...new Set(saved.clues.filter(i=>Number.isInteger(i)&&i>=0&&i<3))]:[];
        s.tuned=saved.tuned===true && s.clues.length===3;
        s.perfect=saved.perfect===true;
        s.channel=[1,2].includes(saved.channel)?saved.channel:0;
        s.wish=[1,2].includes(saved.wish)?saved.wish:0;
        s.photos=River.spots.map((_,i)=>{
            const photo=saved.photos?.[i];
            return typeof photo==='string'&&photo.startsWith('data:image/jpeg;base64,')&&photo.length<photoLimit?photo:null;
        });
        s.printed=saved.printed===true && s.photos.every(Boolean);
        if(s.tuned) Radio.secret(false);
        if(s.floor==='aero')Radio.prairie(true);
        showWeather(s.weather);
        sizeFrame();
        new ResizeObserver(()=>{stageResized=true}).observe(stage);
        $('resolution').onchange=changeResolution;
        if (Number.isFinite(saved.sensitivity))
            s.sensitivity = clamp(saved.sensitivity, .45, 1.8);
        stage.classList.toggle('clean', !s.crt);
        Fish.moods.forEach((text,i)=>{
            const b=document.createElement('button');
            b.textContent=text;
            b.id=i?'mood'+i:'awake';
            b.onclick=()=>setFace(i);
            $('moods').appendChild(b);
        });
        setFace(Fish.moods[saved.mood] && Number.isInteger(saved.mood)?saved.mood:0,false);
        setCamera(saved.first === true && !saved.monitor,saved.monitor===true);
        updateMission();
        updateZone();
        findTarget();
        mapDraw();
        $('third').onclick = () => setCamera(false);
        $('first').onclick = () => setCamera(true);
        $('monitor').onclick = () => setCamera(false,true);


        ready = true;
        requestAnimationFrame(loop);
    }
    boot().catch(err => {
        console.error(err);
        displayModal('DISPLAY SYSTEM', '<h2>三维画面未能启动</h2><p>请使用支持 WebGL 2 的浏览器，并开启浏览器的图形加速后重新载入。</p>');
        actionButton('重新载入', () => location.reload());
    });
})();
