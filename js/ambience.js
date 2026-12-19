// Short, original machine loops and close-up mechanical sounds. They use the
// same master as footsteps, but keep playing when only the radio is paused.
const RoomAudio=(()=>{
    const tau=Math.PI*2,{sin,cos,exp,abs,max,min}=Math;
    // The handle, spring and strike plate excite the same door on either side of 301.
    function frontDoor(closing,rate){
        // Each impact excites several resonances. The metal dies away first.
        function mode(hz,decay){
            const d=exp(-1/(rate*decay)),b=2*d*cos(tau*hz/rate);
            const c=d*d,g=Math.sqrt((1-c)*.5);
            let p=0,q=0;
            return x=>{
                const y=p+g*x;
                p=q+b*y;q=-g*x-c*y;
                return y;
            };
        }
        const panel=mode(116,.051),rail=mode(189,.039),frame=mode(335,.017);
        const lever=mode(809,.012),spring=mode(1450,.015),plate=mode(2800,.009);
        const hit=(t,at,k)=>t<at||k*(t-at)>9?0:(1-exp((at-t)*1800))*exp((at-t)*k);
        const contact=closing?.154:.094;
        let motion=0,speed=0;
        return (t,n,low,air,hiss)=>{
            let metal,wood,rub;
            if(closing){
                // A short brush against the jamb, then the door seats and the bolt returns.
                rub=.41*sin(Math.PI*min(1,t/.144))**2;
                metal=.27*hit(t,.04,87)+.61*hit(t,.19,116)+.23*hit(t,.217,153);
                wood=.73*hit(t,contact,42)+.23*hit(t,.193,78);
            }else{
                metal=.36*hit(t,.021,92)+.81*hit(t,contact,101)+.47*hit(t,.309,131);
                wood=.26*hit(t,.014,64)+.55*hit(t,contact,55)+.43*hit(t,.307,74);
                const swing=sin(Math.PI*min(1,max(0,(t-.139)/.241)));
                const grain=.5+.5*sin(45*t+1.5*sin(25*t)+.21*sin(99*t));
                rub=swing*(.25+.63*grain**2);
            }
            // Uneven friction under load, with a low knock when the panel meets the frame.
            const sweep=tau*(496+89*sin(12*t)+25*sin(117*t))/rate;
            speed+=sweep*(n*rub-motion-.073*speed);
            motion+=sweep*speed;
            const steel=n*metal,timber=n*(wood+.106*rub);
            const dt=max(0,t-contact),p=tau*dt;
            const impact=hit(dt,0,24)*(sin(p*(94+14*exp(-49*dt)))+.42*sin(p*177)+.27*sin(p*253));
            const dry=.059*lever(steel)+.043*spring(steel)+.028*plate(steel)+
                metal*(.102*air+.05*hiss)+.097*panel(timber)+.067*rail(timber)+
                .067*frame(timber)+wood*(.22*low+.048*air)+rub*(.057*low+.017*air)+
                (closing?.078:.041)*impact+.023*motion;
            // A quiet resonant layer under the retimed wooden latch samples.
            return (closing?.51:.39)*dry;
        };
    }
    function recording(ac,id,duration,loop,landing){
        if(loop){
            const recording=Soundscape.build(ac,id)||NeighborhoodAudio.build(ac,id)||InteriorAudio.build(ac,id);
            if(recording)return recording
        }
        const rate=22050,len=Math.round(duration*rate),join=loop?1323:0;
        const buffer=ac.createBuffer(1,len,rate),a=buffer.getChannelData(0);
        const door=id==='door'||id==='latch'?frontDoor(id==='latch',rate):null;
        // The plastered stairwell returns more of the latch sound than the flat.
        const early=Math.round(rate*(landing?.017:.012)),late=Math.round(rate*(landing?.048:.029));
        let low=0,mid=0,high=0,rumble=0,seed=2567,phase=0,returning=0;
        let nextBubble=0,popTime=0,popPitch=0,strength=0;
        const pulse=(t,at,k)=>t<at?0:(1-exp((at-t)*280))*exp((at-t)*k);
        for(let i=0;i<len+join;i++){
            seed=(Math.imul(seed,1664525)+1013904223)>>>0;
            const n=seed/2147483648-1,t=i/rate,w=t*tau;
            rumble+=.031*(n-rumble);low+=.082*(n-low);
            mid+=.29*(n-mid);high+=.64*(n-high);
            const air=mid-rumble,hiss=high-mid;
            let v=0;
            switch(id){
                case 'fan':{
                    const flap=.86+.13*cos(3.42*w)+.05*cos(6.84*w+.51);
                    const sweep=.82+.17*sin(.097*w);
                    v=sweep*flap*(.097*low+.041*air+.018*sin(103*w+.053*sin(3.42*w)))+
                        .009*sin(51.5*w)+.004*sin(204.7*w);
                    break;
                }
                case 'pc':{
                    const r=t%4.37;
                    const seek=pulse(r,.18,73)+pulse(r,.246,83)+pulse(r,.418,64)+.86*pulse(r,2.11,85)+.64*pulse(r,2.148,44);
                    v=.069*low+.024*air+.019*sin(99.8*w)+.009*sin(149.7*w)+.006*sin(303.2*w+.24*sin(.64*w))+
                        seek*(.066*hiss+.045*sin(853*w))+.003*sin(566*w);
                    break;
                }
                case 'drum':{
                    // Fabric rises with the drum, slides, then falls into the water.
                    const roll=t*.414+.052*sin(1.6*t);
                    const f=roll%1,r=sin(roll*tau),swell=(.5-.5*r)**2;
                    const knock=pulse(f,.13,23)+.72*pulse(f,.61,35)+.55*pulse(f,.74,32);
                    phase+=tau*(65+6*r+3*sin(w*.235))/rate;
                    v=.022*sin(phase)+.013*sin(2.02*phase)+(.054+.112*swell)*low+
                        (.016+.039*swell)*air+knock*(.208*rumble+.042*air+.043*sin(83*w+2.2*r))+
                        .008*sin(phase*4.06)*swell;
                    break;
                }
                case 'dryer':{
                    const r=t%1.33,knock=pulse(r,.11,35)+pulse(r,.19,19)+.6*pulse(r,.69,21);
                    v=(.095*low+.011*sin(124*w))*(.84+.16*sin(1.53*w))+knock*(.071*air+.042*sin(74*w));
                    break;
                }
                case 'kettle':{
                    // Irregular small bubbles under a steady, low gas flame.
                    if(t>=nextBubble){
                        popTime=t;popPitch=645+371*n;
                        strength=.004+.019*(1-n*n);
                        nextBubble=t+.017+.103*n*n;
                    }
                    const d=t-popTime;
                    v=(.038*low+.019*air+.008*hiss)*(.8+.11*sin(1.37*w)+.09*cos(.25*w))+
                        strength*pulse(d,0,81)*(sin(tau*d*popPitch*(1+4*d))+.94*air);
                    break;
                }
                case 'steam':{
                    // Pressure builds, breaks briefly, then dwindles to an airy sigh.
                    const rise=min(1,t/1.58),fall=min(1,max(0,(4.5-t)/1.83));
                    const breath=sin(rise*Math.PI*.5)**2*fall*fall*(3-2*fall);
                    const flutter=.91+.05*sin(4.11*w)+.04*sin(6.35*w+.76*sin(w));
                    const pressure=breath*(1-.32*exp(-((t-2.49)**2)/.033));
                    const hz=735+253*pressure+9*sin(1.18*w)+4.6*sin(5.1*w)+55*rumble;
                    phase+=tau*hz/rate;
                    v=pressure*flutter*((.019+.013*low)*(sin(phase)+.118*sin(2*phase))+
                        .028*air+.015*hiss)+breath*.009*rumble;
                    break;
                }
                case 'igniter':{
                    const spark=pulse(t,.012,80)+.66*pulse(t,.124,120);
                    v=spark*(.104*hiss+.042*sin(w*796)+.076*mid)+
                        pulse(t,.146,12)*(.136*rumble+.046*air);
                    break;
                }
                case 'television':
                    // Soft analog channel noise and cabinet hum behind the programme.
                    v=.019*low+.0065*hiss+.0032*sin(100*w)+.012*air*(.67+.33*sin(2.4*w+sin(1.7*w)));
                    break;
                case 'tvSwitch':
                    v=pulse(t,.012,66)*(.153*air+.046*sin(598*w))+.092*pulse(t,.056,13)*hiss;
                    break;
                case 'night':
                    v=.02*low+.034*air+(.0047*sin(3420*w)+.003*sin(3611*w))*
                        (.54+.46*sin(24*w))*(.5+.5*sin(.28*w+.6*sin(w*.9)));break;
                case 'tape':{
                    const notes=[62,69,71,0,74,73,69,0,66,69,64,62,0,0,0,0];
                    const r=t%.42,pitch=notes[Math.floor(t/.42)%notes.length];
                    const p=tau*r*440*2**((pitch-69)/12)+.27*sin(4*w);
                    v=.008*hiss+.008*low+(pitch?.047*pulse(r,.002,5.5)*(sin(p)+.18*sin(2*p)):0);
                    break;
                }
                case 'printer':{
                    const r=t%.23;
                    v=(.076*low+.038*air+.018*sin(w*182+.47*sin(28*w)))*(.75+.25*sin(4.37*w))+
                        .064*pulse(r,.02,40)*air+.098*pulse(t,1.12,10)*hiss;break;
                }
                case 'door':
                case 'latch':
                    returning+=.41*((i>=early?a[i-early]:0)+.57*(i>=late?a[i-late]:0)-returning);
                    v=.865*door(t,n,low,air,hiss)+(landing?.215:.097)*returning;
                    // Quiet early reflections at 17 and 44 ms.
                    if(i>=371)v+=.17*a[i-371];
                    if(i>=973)v+=.16*a[i-973];
                    break;
                case 'coin':
                    for(const h of [.01,.079,.167])v+=pulse(t,h,16)*(.049*sin(1722*w)+.023*sin(2686*w)+.091*hiss);
                    v+=.161*pulse(t,.25,33)*air;break;
                case 'wind':
                    v=(.052*air+.026*sin(350*w))*(.45+.55*cos((37-23*t)*w))+.198*pulse(t,.33,46)*air;break;
                case 'phone':
                    // Plastic cradle only. The line itself is the supplied recording.
                    v=pulse(t,.012,65)*(.16*mid+.046*sin(376*w))+
                        pulse(t,.081,82)*(.107*air+.021*sin(941*w));break;
                case 'seal':
                    v=pulse(t,.014,21)*(.13*low+.054*air+.035*sin(196*w))+
                        pulse(t,.054,9)*(.061*air+.025*hiss);break;
                case 'coolerClose':
                    v=pulse(t,.33,27)*(.159*low+.063*sin(141*w))+
                        pulse(t,.365,52)*(.056*air+.035*sin(317*w));break;
                case 'can':
                    v=pulse(t,.02,57)*(.045*sin(1124*w)+.081*air)+
                        pulse(t,.057,39)*(.023*sin(1761*w)+.044*hiss);break;
                case 'fizz':{
                    const tab=pulse(t,.018,49)+1.25*pulse(t,.116,55);
                    const sip=pulse(t,.53,16)+.74*pulse(t,.84,19);
                    v=tab*(.047*sin(1847*w)+.026*sin(2905*w)+.15*air)+
                        pulse(t,.12,5.48)*(.093*hiss+.065*air)+
                        sip*(.124*low+.048*sin(268*w+4*sin(16*w)));break;
                }
                case 'chime':
                    for(const [j,hz] of [1194,1595,1793,2375].entries()){
                        v+=pulse(t,j*.146,1.53)*(.022*sin(hz*w)+.004*sin(2.13*hz*w));
                    }break;
                case 'switch':
                    v=pulse(t,.008,72)*(.17*air+.057*sin(633*w))+pulse(t,.063,39)*(.13*low+.051*sin(233*w));break;
            }
            if(i>=len){
                const mix=(i-len)/join;
                a[i-len]=v*(1-mix)+a[i-len]*mix;
            }else a[i]=loop?v:v*min(1,(len-i)/(.035*rate));
        }

        return buffer;
    }
    function weatherClip(ac,snow,near,seconds){
        const rate=16000;
        const n=Math.floor(rate*seconds),buffer=ac.createBuffer(2,n,rate);
        const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
        let seed=n+373;
        const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
        const white=()=>2*rand()-1;
        if(!near){
            // Distant wash. Winter air swells in the low midrange with almost no hiss.
            for(const channel of [l,r]){
                let bass=0,lo=0,mid=0,air=0,envelope=0;
                for(let i=0;i<n;i++){
                    if(!(i%64)){
                        const p=tau*i/n;
                        envelope=snow?.72+.18*sin(p)+.27*sin(3*p+.36)+.095*cos(7*p):
                            .83+.09*sin(p)+.09*sin(3*p+.67)+.053*cos(9*p);
                    }
                    const b=white();
                    bass+=.022*(b-bass);lo+=.102*(b-lo);
                    mid+=.32*(b-mid);air+=.76*(b-air);
                    channel[i]=envelope*(snow?.027*(lo-bass)+.006*(mid-lo):
                        .022*(lo-bass)+.012*(mid-lo)+.015*(air-mid));
                }
            }
        }else{
            // Random, slightly clustered impacts. Water excites a short rising
            // cavity tone. Snow brushing branches has only a soft filtered tail.
            const count=Math.floor(seconds*(snow?21:524));
            for(let j=0;j<count;j++){
                const at=Math.floor(rand()*n),pan=rand(),size=rand()**4;
                const heavy=!snow&&rand()<.0037;
                const a=snow?.003+.009*size:heavy?.022+.024*size:.003+.012*size;
                const left=Math.sqrt(1-pan)*a,right=Math.sqrt(pan)*a;
                const duration=snow?.048+size*.163:heavy?.046+size*.03:.008+size*.021;
                const samples=Math.round(rate*duration);
                const freq=tau*(heavy?765+rand()*1840:1220+rand()*2810)/rate;
                const loss=exp(-5/samples);
                let amp=1,body=0,skin=0,phase=0;
                for(let i=0;i<samples;i++){
                    const x=white(),k=(at+i)%n;
                    body+=.16*(x-body);skin+=(snow?.44:.76)*(x-skin);
                    phase+=freq*(1+.48*i/samples);
                    const grain=skin-body+(heavy?.52*sin(phase):0);
                    const v=amp*min(1,i/(snow?170:11))*grain;
                    l[k]+=v*left;r[k]+=v*right;amp*=loss;
                }
            }
        }
        // Smooth the loop joint without changing the wind envelope.
        for(const ch of [l,r])for(let i=0;i<96;i++){
            ch[i]*=i/96;ch[n-i-1]*=i/96;
        }

        return buffer;
    }
    // Build long loops off the rendering thread. The worker only needs planar PCM.
    // Keeping the original synthesis functions shared also works in the offline HTML file.
    function startBaker(){
        const scope={
            createBuffer(count,length,rate){
                const channels=Array.from({length:count},()=>new Float32Array(length));
                return {channels,sampleRate:rate,getChannelData:i=>channels[i]};
            }
        };
        self.onmessage=({data:{name,seconds,weather}})=>{
            const buffer=weather?weatherClip(scope,weather.snow,weather.near,seconds)
                :recording(scope,name,seconds,true,false);
            const {channels,sampleRate}=buffer;
            self.postMessage({name,channels,sampleRate},channels.map(ch=>ch.buffer));
        };
    }
    function loopBank(ac){
        const cache=new Map(),pending=new Map();
        let baker=null;
        function fallback(){
            baker?.terminate();baker=null;
            for(const [name,{request,ready}] of pending){
                const w=request.weather;
                const audio=w?weatherClip(ac,w.snow,w.near,request.seconds):recording(ac,name,request.seconds,true,false);
                cache.set(name,audio);pending.delete(name);ready?.();
            }
        }
        if(typeof Worker!=='undefined'&&typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches){
            let url;
            try{
                const program=[
                    'const Soundscape=('+Soundscape.factory+')();',
                    'const InteriorAudio=('+InteriorAudio.factory+')();',
                    'const NeighborhoodAudio=('+NeighborhoodAudio.factory+')();',
                    'const tau=Math.PI*2,{sin,cos,exp,abs,max,min}=Math;',
                    frontDoor.toString(),recording.toString(),weatherClip.toString(),
                    '('+startBaker+')();'
                ].join('\n');
                url=URL.createObjectURL(new Blob([program],{type:'text/javascript'}));
                baker=new Worker(url,{name:'midnight-loops'});
                baker.onerror=event=>{event.preventDefault();fallback()};
                baker.onmessage=({data:{name,channels,sampleRate}})=>{
                    const job=pending.get(name);
                    if(!job)return;
                    const b=ac.createBuffer(channels.length,channels[0].length,sampleRate);
                    channels.forEach((c,i)=>b.getChannelData(i).set(c));
                    cache.set(name,b);pending.delete(name);job.ready?.();
                };
            }catch{fallback()}
            finally{if(url)URL.revokeObjectURL(url)}
        }
        return (name,seconds,weather=null,ready=null)=>{
            if(cache.has(name))return cache.get(name);
            if(pending.has(name))return null;
            if(!baker){
                const b=weather?weatherClip(ac,weather.snow,weather.near,seconds):recording(ac,name,seconds,true,false);
                cache.set(name,b);return b;
            }
            const request={name,seconds,weather};
            pending.set(name,{request,ready});
            baker.postMessage(request);
            return null;
        };
    }
    function create(ac,master,tvSource,loops=loopBank(ac)){
        const clips=new Map(),voices=new Map();
        let next=0;
        function sound(id,duration,loop=true,landing=false){
            if(loop)return loops(id,duration);
            const key=landing?id+'-landing':id;
            if(!clips.has(key))clips.set(key,recording(ac,id,duration,false,landing));
            return clips.get(key);
        }
        function play(id,on=true,landing=false){
            if(document.hidden||ac.state==='closed')return;
            const key=({door:'door',latch:'latch',printer:'printer',wind:'wind',flatPhone:'phone',flatChime:'chime',
                flatTV:'tvSwitch',flatMusic:'wind',flatKettle:'igniter',washer:'coin',takeCan:'can',openCan:'fizz',flatFridge:'seal'})[id]||'switch';
            const type=on?key:key==='seal'?'coolerClose':'switch';
            const source=ac.createBufferSource();
            source.buffer=sound(type,({door:.59,latch:.39,printer:1.48,wind:.41,phone:.192,chime:2.64,coin:.48,
                seal:.42,coolerClose:.61,can:.21,fizz:1.22,tvSwitch:.32,igniter:.48})[type]||.18,false,landing);
            if(type==='door'||type==='latch')source.playbackRate.value=.976+Math.random()*.048;
            source.connect(master);source.start();
        }
        function fade(){
            for(const v of voices.values()){
                v.volume.setTargetAtTime(0,ac.currentTime,.085);
                v.source.stop(ac.currentTime+.52);
            }
            voices.clear();next=0;
        }
        function listen(s,level,camera,x,z,ride,ground=0){
            if(!s||document.hidden){if(voices.size)fade();return}
            const t=ac.currentTime;
            if(t<next)return;next=t+.085;
            for(const v of voices.values())v.active=false;
            const right=camera.matrixWorld.elements;
            function add(key,type,px,pz,radius,strength=1,model=key){
                const [mx,mz]=model?level.point(model,px,pz):[px,pz];
                const dx=mx-x,dz=mz-z,d=Math.hypot(dx,dz);
                if(d>=radius)return;
                let v=voices.get(key);
                if(!v){
                    const buffer=sound(type,type==='tape'?6.72:type==='pc'?8.74:6);
                    if(!buffer)return;
                    const source=ac.createBufferSource(),gain=ac.createGain();
                    source.buffer=buffer;
                    source.loop=true;gain.gain.value=0;source.connect(gain);
                    // The programme and set share the same room attenuation and stereo position.
                    if(type==='television'&&tvSource){
                        tvSource.disconnect();
                        tvSource.connect(gain);
                    }
                    const pan=ac.createStereoPanner?.();
                    if(pan)gain.connect(pan).connect(master);else gain.connect(master);
                    source.playbackRate.value=type==='drum'&&key!=='laundryDrum'?.92+.009*abs(px):1;
                    // Continue local loops on the same clock when walking out and back.
                    const start=ac.currentTime;
                    source.start(start,(start+abs(px)+abs(pz))%source.buffer.duration);
                    v={source,gain,volume:gain.gain,pan:pan?.pan};voices.set(key,v);
                }
                if(type==='kettle'){
                    const elapsed=level.heatTime-4.45;
                    strength*=.36+.64*min(1,level.heatTime/4);
                    // Re-entering the kitchen picks up at the current pressure, even mid-whistle.
                    if(elapsed>=0&&elapsed<4.5&&!v.whistle){
                        const jet=ac.createBufferSource();
                        jet.buffer=sound('steam',4.5,false);
                        jet.connect(v.gain);jet.start(t,elapsed);v.whistle=jet;
                    }
                }
                v.active=true;
                const range=d/radius;
                v.volume.setTargetAtTime(strength*(1-range*range)**2/(1+3.2*range*range),t,.16);
                v.pan?.setTargetAtTime(.79*(dx*right[0]+dz*right[2])/max(1.2,d),t,.12);
            }
            if(!ride){
                Soundscape.listen(s,x,z,add);
                NeighborhoodAudio.listen(s,level,x,z,add,ground);
                InteriorAudio.listen(s,level,x,z,add);
            }
            if(ride){
                const type=ride.wheel?'gear':ride.sailing?'mooring':ride.to?'coach':'rails';
                const loudness=ride.wheel?.82:ride.sailing?.65:ride.to?.96:
                    .94*max(0,min(1,ride.time/.97,(5.75-ride.time)/1.12));
                add('ride-'+type,type,x,z,1,loudness,null);
            }else if(s.floor==='roof'){
                add('deskFan','fan',-2.054,-3.55,7.7,.63,'desk');
                add('deskTower','pc',.772,-3.629,6.3,.76,'desk');
            }else if(s.floor==='harbor'){
                const room=Harbor.indoors(x,z)?1:.19;
                add('laundryDrum0','drum',-14.54,-5.45,8,.48*room);
                add('laundryDrum3','drum',-9.23,-5.45,8.8,.51*room);
                if(s.washing)add('laundryDrum','drum',-11,-5.45,10.5,1.32*room);
                add('laundryDry0','dryer',-15.43,-3.49,7,.63*room);
                add('laundryDry2','dryer',-15.43,-.27,7,.6*room);
                add('laundryFan','fan',-6.07,-1.995,5.5,.46*room);
            }else if(s.floor==='flat'){
                const types={flatTV:'television',flatKettle:'kettle',flatFan:'fan',flatMusic:'tape'};
                for(const o of level.objects){
                    if(types[o.id]&&level.on(o.id)){
                        const [px,pz]=level.point(o.id,o.x,o.z);
                        const nearby=Apartment.zone(x,z)===Apartment.zone(px,pz);
                        add(o.id,types[o.id],px,pz,7.6,nearby?1:.48,null);
                    }
                }
                if(s.weather!=='snow')add('balcony','night',.34,-5.52,7,s.weather==='rain'?.18:.66,null);
            }else if(s.floor==='river'){
                for(const px of [-15.8,-21.8])add('fan'+px,'fan',px,-18,6.7,.39);
                add('labMotor','pc',14,-12.14,5.8,.47,'counter');
            }else if(s.floor==='street'){
                for(const px of [-14.02,-8.06])add('pc'+px+'--6.24','pc',px,-6.24,6.3,.57);
            }
            for(const [id,v] of voices)if(!v.active){
                v.volume.setTargetAtTime(0,t,id==='flatKettle'?.055:.15);
                v.source.stop(t+.88);voices.delete(id);
            }
        }
        return {listen,play,fade,get tvLevel(){return voices.get('flatTV')?.volume.value||0}};
    }
    // Two independent stereo loops. The weather at the window continues when
    // the player switches off the cassette, even if they walk to another room.
    function weatherAudio(ac,master,loops=loopBank(ac)){
        const layers=new Map();
        let current='clear',amount=0;
        function build(mode){
            const snow=mode==='snow';
            const refresh=()=>{if(mode===current)mix(current,amount)};
            const bedClip=loops(mode+'Bed',snow?12.47:8.87,{snow,near:false},refresh);
            const detailClip=loops(mode+'Detail',snow?15.93:13.73,{snow,near:true},refresh);
            if(!bedClip||!detailClip)return;
            const filter=ac.createBiquadFilter(),bed=ac.createGain(),detail=ac.createGain();
            filter.type='lowpass';filter.Q.value=-3;
            filter.connect(master);
            bed.gain.value=detail.gain.value=0;
            bed.connect(filter);detail.connect(filter);
            const far=ac.createBufferSource(),near=ac.createBufferSource();
            far.buffer=bedClip;near.buffer=detailClip;far.loop=near.loop=true;
            far.connect(bed);near.connect(detail);far.start();near.start();
            layers.set(mode,{filter,bed:bed.gain,detail:detail.gain});
        }
        function mix(mode,exposure){
            current=mode;amount=exposure;
            if(mode!=='clear'&&!layers.has(mode))build(mode);
            for(const [key,layer] of layers){
                const on=key===mode,snow=key==='snow',time=ac.currentTime;
                const fade=document.hidden?.045:.41;
                layer.filter.frequency.setTargetAtTime((snow?390:930)+exposure*(snow?2700:6000),time,.25);
                layer.bed.setTargetAtTime(on?(snow?.24+.48*exposure:.31+.57*exposure):0,time,fade);
                layer.detail.setTargetAtTime(on?(snow?.1+.81*exposure:.26+.96*exposure):0,time,fade);
            }
        }
        return mix;
    }
    return {create,weatherAudio,loopBank};
})();
