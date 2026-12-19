/* Recorded tracks use the media clock. Synthesized tracks use the sequencer. */
const Radio = (() => {
    const $ = s => document.getElementById(s);
    const bonusIndex=Score.songs.findIndex(song=>song.bonus);
    const tracks=Score.songs.slice(0,bonusIndex);
    const recordings=Score.songs.map(song=>song.id?$(song.id):null);
    const directAudio=[];
    const trackFades=new Map();
    let repeatOne=false;
    function setRepeatOne(enabled){
        repeatOne=enabled;
        for(const audio of recordings)if(audio)audio.loop=enabled;
        $('repeatOne').setAttribute('aria-pressed',String(enabled));
        $('repeatOne').title=enabled?'关闭单曲循环':'开启单曲循环';
    }
    const handheld=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    let ac, master, noise, playing = false, idx = 0, offset = 0, anchor = 0, step = 0, timer = 0, volume = .55, muted = false, autoAllowed = true;
    let railGain, lastRailLevel = 0, precipitation, fountainGain, weatherKey='';
    // Lift the quieter in-world mix by 2 dB. Track trims and the master
    // slider stay independent, including when the TV ducks the music.
    const effectsGain=10**(2/20);
    let rooms,musicOut,effectsOut,scoreBus,cueBus,tvLevel=0;
    const receiver=$('line301'),tvTheme=$('tv301');
    // The supplied CRT recording is already band-limited. Only trim its level.
    const tvTrim=.126;
    const samples={door:$('handle301'),latch:$('shut301'),slot:$('stationDrop')};
    function playSample(sample,speed=1){
        if(muted||!volume||document.hidden)return;
        sample.currentTime=0;
        sample.playbackRate=speed;
        sample.play().catch(()=>{});
    }
    function hangUp(){
        if(!receiver.paused)receiver.pause();
    }
    function listen(state,...args){
        if(state?.floor!=='flat'){
            hangUp();
            if(!tvTheme.paused)tvTheme.pause();
        }
        rooms?.listen(state,...args);
        // Leave space for the short broadcast without stopping the selected track.
        if(rooms&&(!tvTheme.paused||tvLevel)){
            const level=tvTheme.paused||document.hidden?0:Math.round(rooms.tvLevel*100)/100;
            if(level!==tvLevel){
                const mix=10**(-1.2*Math.min(1,1.26*level));
                musicOut.gain.setTargetAtTime(mix,ac.currentTime,level>tvLevel?.065:.38);
                tvLevel=level;
            }
        }
        if(directAudio.length)mixFiles();
    }
    function foley(id,on,landing){
        if(id==='flatPhone'){
            hangUp();
            if(on&&!muted&&volume&&!document.hidden){
                receiver.currentTime=0;
                receiver.play().catch(()=>{});
            }
        }else if(id==='flatTV'){
            tvTheme.pause();
            if(on){
                tvTheme.currentTime=0;
                tvTheme.play().catch(()=>{});
            }
        }else if(id==='door'||id==='latch'){
            playSample(samples[id],.975+Math.random()*.05);
        }
        if(!muted&&volume)rooms?.play(id,on,landing);
    }
    function secs(){
        const audio=recordings[idx],song=tracks[idx];
        if(audio)return Number.isFinite(audio.duration)?audio.duration:0;
        return song.bars*song.steps*15/song.bpm;
    }
    function now(){
        if(recordings[idx])return recordings[idx].currentTime;
        return playing?Math.max(0,Math.min(secs(),offset+ac.currentTime-anchor)):offset;
    }
    const stamp = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    function synthBus(output) {
        const input = ac.createGain(), tail=ac.createGain();
        tail.connect(output);
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3500;
        input.connect(filter);
        filter.connect(tail);
        const delay = ac.createDelay(.8);
        delay.delayTime.value = .28;
        const fb = ac.createGain();
        fb.gain.value = .16;
        delay.connect(fb);
        fb.connect(delay);
        fb.connect(filter);
        return {input,delay,tail};
    }
    function initialize() {
        if (ac)
            return;
        const AudioEngine=window.AudioContext||window.webkitAudioContext;
        try{ac=new AudioEngine({latencyHint:handheld?'balanced':'interactive'})}
        catch{ac=new AudioEngine()}
        master = ac.createGain();
        master.gain.value = muted ? 0 : volume * .49;
        musicOut=ac.createGain();
        musicOut.connect(master);
        effectsOut=ac.createGain();
        effectsOut.gain.value=effectsGain;
        if(handheld){
            // Take the edge off sustained rain, fan and rail hiss without filtering the recordings.
            const shelf=ac.createBiquadFilter();
            shelf.type='highshelf';shelf.frequency.value=3380;shelf.gain.value=-4;
            effectsOut.connect(shelf).connect(master);
        }else effectsOut.connect(master);
        const lim = ac.createDynamicsCompressor();
        if(handheld){
            lim.threshold.value=-15;lim.knee.value=12;lim.ratio.value=5;
            lim.attack.value=.005;lim.release.value=.19;
        }
        master.connect(lim);
        lim.connect(ac.destination);
        let tvSource;
        for(const [i,audio] of [...recordings,receiver,tvTheme,...Object.values(samples)].entries()){
            if(!audio)continue;
            // Directly opened source files cannot always feed a file: URL into Web Audio.
            if(audio.src.startsWith('file:')){
                directAudio.push(audio);
            }else if(audio===tvTheme){
                tvSource=ac.createGain();
                tvSource.gain.value=tvTrim;
                ac.createMediaElementSource(audio).connect(tvSource);
            }else if(i>=recordings.length){
                ac.createMediaElementSource(audio).connect(effectsOut);
            }else{
                // Preserve the original stereo mix, bypassing the synth filter and delay.
                const level=ac.createGain();
                level.gain.value=handheld?0:Score.songs[i].gain;
                if(handheld)trackFades.set(audio,{gain:level.gain,pause:0});
                ac.createMediaElementSource(audio).connect(level).connect(musicOut);
            }
        }
        mixFiles();
        const loops=RoomAudio.loopBank(ac);
        rooms=RoomAudio.create(ac,effectsOut,tvSource,loops);
        noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const data = noise.getChannelData(0);
        let n = 0;
        for (let i = 0; i < data.length; i++) {
            n = .1 * n + .9 * (Math.random() * 2 - 1);
            data[i] = n;
        }
        // Avoid a hard step when the underlying two-second noise buffer wraps.
        for(let i=0;i<128;i++){
            const mix=i/128;
            data[i]*=mix;data[data.length-i-1]*=mix;
        }
        // The tunnel rumble and wheel whine pass through the platform wall together.
        railGain = ac.createGain();
        railGain.gain.value = 0;
        railGain.connect(effectsOut);
        const railNoise = ac.createBufferSource();
        railNoise.buffer = noise;
        railNoise.loop = true;
        const railFilter = ac.createBiquadFilter();
        railFilter.type = 'lowpass';
        railFilter.frequency.value = 380;
        railNoise.connect(railFilter).connect(railGain);
        precipitation=RoomAudio.weatherAudio(ac,effectsOut,loops);
        const spray=ac.createBiquadFilter();
        spray.type='bandpass';spray.frequency.value=1780;spray.Q.value=.74;
        fountainGain=ac.createGain();fountainGain.gain.value=0;
        railNoise.connect(spray).connect(fountainGain).connect(effectsOut);
        railNoise.start();
        for (const frequency of [63, 126.4, 386]) {
            const motor = ac.createOscillator(), gain = ac.createGain();
            motor.frequency.value = frequency;
            gain.gain.value = 5 / frequency;
            motor.connect(gain).connect(railGain);
            motor.start();
        }
        scoreBus=synthBus(musicOut);
        cueBus=synthBus(effectsOut);
    }
    function train(level) {
        if (!railGain)
            return;
        const rumble = !document.hidden ? level * (.41 + .06 * Math.sin(ac.currentTime * 19)) : 0;
        if (rumble === 0 && lastRailLevel === 0)
            return;
        lastRailLevel = rumble;
        railGain.gain.setTargetAtTime(rumble, ac.currentTime, .08);
    }
    function weather(mode,outside,underground,water=0){
        if(!precipitation)return;
        const exposure=Math.round(Number(outside)*20)/20;
        const sound=document.hidden||underground?'clear':mode;
        const key=[sound,exposure,document.hidden,water].join('/');
        if(weatherKey===key)return;
        weatherKey=key;
        fountainGain.gain.setTargetAtTime(!document.hidden?water*.071:0,ac.currentTime,.25);
        precipitation(sound,exposure);
    }
    let flow, compressor, seaLevel=-1;
    function aquarium(inside,distance=Infinity){
        if(!ac)return;
        inside=inside&&!document.hidden;
        const level=inside?Math.round(40*Math.min(1,Math.max(0,(7.6-distance)/6.1))**2):-1;
        if(level===seaLevel)return;
        if(!flow){
            flow=ac.createGain();
            compressor=ac.createGain();
            for(const node of [flow,compressor]){
                node.gain.value=0;
                node.connect(effectsOut);
            }
            // Filtered circulation and a quieter fan sharing the same noise loop.
            const pump=ac.createBufferSource();
            pump.buffer=noise;
            pump.loop=true;
            for(const [freq,dest] of [[325,flow],[610,compressor]]){
                const filter=ac.createBiquadFilter();
                filter.type='bandpass';
                filter.frequency.value=freq;
                filter.Q.value=.64;
                pump.connect(filter).connect(dest);
            }
            pump.start();
            for(const [freq,amp] of [[50,.35],[100.6,.44],[151.3,.17]]){
                const o=ac.createOscillator(),g=ac.createGain();
                o.frequency.value=freq;
                g.gain.value=amp;
                o.connect(g).connect(compressor);
                o.start();
            }
        }
        if((level<0)!==(seaLevel<0))flow.gain.setTargetAtTime(inside?.038:0,ac.currentTime,.24);
        compressor.gain.setTargetAtTime(Math.max(0,level)*.0031,ac.currentTime,.12);
        seaLevel=level;
    }
    function dispense(coin=false){
        if(!ac||ac.state==='closed')return;
        // The station recording ends at the tray. The player opens the can separately.
        if(coin)return playSample(samples.slot);
        const t=ac.currentTime;
        hiss(t,.094,.14,1840,true);
        tone(79,t+.017,.112,.055,'bell');
        hiss(t+.18,.23,.23,460,true);
        for(const [dt,amp] of [[.286,.22],[.367,.08],[.42,.035]]){
            tone(45,t+dt,.126,amp,'triangle');
            tone(74,t+dt,.09,amp*.4,'bell');
            hiss(t+dt,.083,amp,2350,true);
        }
        // Pull tab, fizz, then two small gulps as the can leaves the tray.
        tone(86,t+.89,.089,.054,'bell');
        hiss(t+.89,.052,.18,3150,true);
        hiss(t+.916,.66,.068,3800);
        for(const dt of [1.12,1.32]){
            const bubble=ac.createOscillator(),g=ac.createGain(),start=t+dt;
            bubble.frequency.setValueAtTime(245,start);
            bubble.frequency.exponentialRampToValueAtTime(133,start+.047);
            bubble.frequency.exponentialRampToValueAtTime(288,start+.117);
            g.gain.setValueAtTime(0,start);
            g.gain.linearRampToValueAtTime(.072,start+.023);
            g.gain.exponentialRampToValueAtTime(.0001,start+.121);
            bubble.connect(g).connect(cueBus.input);
            bubble.start(start);bubble.stop(start+.13);
            hiss(start,.14,.074,520,true);
        }
    }
    document.addEventListener('visibilitychange', () => {
        // Stay in time with the broadcast while the tab is inaudible.
        tvTheme.muted=document.hidden;
        if (document.hidden) {
            hangUp();
            for(const sample of Object.values(samples))sample.pause();
            rooms?.fade();
            train(0);
            weather('clear',false,true);
            aquarium(false);
            if(outdoors)for(const gain of [outdoors.air,outdoors.motor,outdoors.fizz])
                gain.setTargetAtTime(0,ac.currentTime,.08);
        }
    });
    function disconnect() {
        if (!scoreBus)
            return;
        const old=scoreBus;
        old.tail.gain.setTargetAtTime(0,ac.currentTime,.008);
        setTimeout(()=>{
            old.input.disconnect();old.reverb?.disconnect();
            old.delay.disconnect();old.tail.disconnect();
        },90);
        scoreBus=synthBus(musicOut);
    }
    const hz = m => 440 * 2 ** ((m - 69) / 12);
    function playTone(channel, m, t, len, level, type = 'sine', echo = false, detune = 0) {
        const o = ac.createOscillator(), g = ac.createGain();
        const breath=type==='flute',bell=type==='bell';
        o.type = breath||bell?'sine':type;
        o.frequency.value = hz(m);
        o.detune.value = detune;
        if(breath){
            for(let i=0;i<24;i++)o.detune.linearRampToValueAtTime((i%2?1:-1)*Math.min(12,i*1.55),t+.105*i);
        }
        g.gain.setValueAtTime(.0001, t);
        g.gain.linearRampToValueAtTime(level, t + (breath?.15:bell?.003:.014));
        g.gain.exponentialRampToValueAtTime(Math.max(.001,level*(breath?.63:.40)),t+Math.min(len*.71,breath?.49:.16));
        g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g);
        g.connect(channel.input);
        if (echo)
            g.connect(channel.delay);
        o.start(t);
        o.stop(t + len + .03);
    }
    function playNoise(channel, t, len, amp, freq, band = false) {
        const o = ac.createBufferSource(), filter = ac.createBiquadFilter(), g = ac.createGain();
        o.buffer = noise;
        filter.type = band ? 'bandpass' : 'highpass';
        filter.frequency.value = freq;
        filter.Q.value = .68;
        g.gain.setValueAtTime(.0001,t);
        g.gain.linearRampToValueAtTime(amp*(handheld?(band?.8:.53):1),t+(handheld?.005:.001));
        g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(filter);
        filter.connect(g);
        g.connect(channel.input);
        o.start(t, (step % 31) * .029);
        o.stop(t + len + .02);
    }
    function kick(t) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.setValueAtTime(112, t);
        o.frequency.exponentialRampToValueAtTime(43, t + .12);
        g.gain.setValueAtTime(.0001,t);
        g.gain.linearRampToValueAtTime(.46,t+.003);
        g.gain.exponentialRampToValueAtTime(.0001, t + .28);
        o.connect(g);
        g.connect(scoreBus.input);
        o.start(t);
        o.stop(t + .29);
    }
    const tone=(...args)=>playTone(cueBus,...args);
    const hiss=(...args)=>playNoise(cueBus,...args);
    const instruments={kick,tone:(...args)=>playTone(scoreBus,...args),hiss:(...args)=>playNoise(scoreBus,...args)};
    const meadowTrack=Score.songs.find(t=>t.meadow);
    let outdoors=null,backtrack=null,ir;
    function prairie(enable){
        if(enable===!!backtrack)return;
        if(enable){
            backtrack={idx,at:now()};
            tracks.push(meadowTrack);
            switchTo(tracks.length-1-idx);
            if(ac&&playing)welcome();
        }else{
            const resume=tracks[idx]===meadowTrack,was=playing;
            if(resume)stop();
            tracks.pop();
            if(resume){
                idx=backtrack.idx;offset=backtrack.at;
                if(recordings[idx])recordings[idx].currentTime=offset;
                update();if(was)start();
            }
            backtrack=null;
        }
    }
    function wet(channel){
        if(!ir){
            ir=ac.createBuffer(2,Math.floor(ac.sampleRate*5.6),ac.sampleRate);
            for(let c=0;c<2;c++){
                const values=ir.getChannelData(c);
                let n=0;
                for(let j=0;j<values.length;j++){
                    n=n*.72+.28*(Math.random()*2-1);
                    values[j]=n*(1-j/values.length)**3;
                }
            }
        }
        if(channel.reverb)return channel.reverb;
        const rev=ac.createConvolver(),send=ac.createGain();
        rev.buffer=ir;send.gain.value=.67;
        send.connect(rev).connect(channel.input);
        return channel.reverb=send;
    }
    function glassTone(m,t,len,amp,pan=0,soft=false,channel=scoreBus){
        const level=ac.createGain(),stereo=ac.createStereoPanner();
        level.gain.setValueAtTime(.00001,t);
        level.gain.exponentialRampToValueAtTime(amp,t+(soft?.47:.013));
        level.gain.exponentialRampToValueAtTime(.00001,t+len);
        stereo.pan.value=pan;level.connect(stereo);stereo.connect(channel.input);stereo.connect(wet(channel));
        for(const [ratio,mix] of [[1,1],[soft?1.004:2.003,soft?.52:.22],[3.006,.079]]){
            const source=ac.createOscillator(),vol=ac.createGain();
            source.frequency.value=hz(m)*ratio;vol.gain.value=mix;
            source.connect(vol).connect(level);source.start(t);source.stop(t+len+.05);
        }
    }
    function welcome(){
        const t=ac.currentTime+.018;
        // Wide voicing, staggered attacks and a five-second stereo tail.
        [42,49,54,61,66,70].forEach((m,i)=>glassTone(m,t+i*.038,5.7,.089,i*.21-.52,true));
        [78,73,78,80,85].forEach((m,i)=>glassTone(m,t+[0,.34,.73,1.28,1.82][i],3.77,.084,Math.sin(i*3.9)*.62));
    }
    function liquid(n,t){
        // One three-second swell per chord. The bell leaves space for the natural reverb.
        const b=Math.floor(n/16),section=Math.floor(b/8);
        const ch=[[42,57,61,66,68],[38,54,61,64,69],[45,56,59,64,73],[40,54,59,64,68],
            [35,54,57,61,66],[38,57,61,64,68],[42,56,61,64,69],[40,54,59,63,71]][Math.floor(b/2)%8];
        if(n%32===0){
            for(let i=1;i<5;i++)glassTone(ch[i],t+i*.029,5.12,.047,i*.35-.9,true);
            glassTone(ch[0],t,4.05,.171,0,true);
        }
        const line=[[0,66],[6,73],[11,80],[18,78],[22,73],[28,69],[34,71],[42,76],[54,73],[59,68]];
        const note=line.find(([q])=>q===n%64);
        if(note&&b>=4&&section!==6&&section<11){
            const pan=.48*Math.sin(n);
            glassTone(note[1],t,2.53,.051,pan);
            if(n%64===42)glassTone(ch[2],t+.43,3.74,.024,-pan,true);
        }
    }
    function disk(click=false){
        if(!ac||!playing)return;
        const t=ac.currentTime;
        hiss(t,click?.071:.045,click?.084:.04,2380,true);
        hiss(t+.041,.053,.048,1130,true);
        if(!click)hiss(t+.123,.065,.034,1360,true);
    }
    function fieldRecording(){
        if(!ac||!playing||ac.state!=='running')return;
        const wind=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime;
        wind.buffer=noise;wind.loop=true;
        filter.type='lowpass';filter.frequency.value=790;
        filter.frequency.linearRampToValueAtTime(2550,t+1.6);
        filter.frequency.linearRampToValueAtTime(630,t+5);
        gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.107,t+1.44);
        gain.gain.linearRampToValueAtTime(0,t+5);
        wind.connect(filter).connect(gain).connect(cueBus.input);
        wind.start(t);wind.stop(t+5);
        for(const time of [.36,1.22,2.14,3.01,3.64]){
            for(let j=0;j<4;j++)tone(101+(j%2)*.6,t+time+j*.064,.059,.014,'sine',true);
        }
    }
    function landscape(s,level,throttle=null){
        if(!ac)return;
        const enabled=!document.hidden;
        const field=s.floor==='aero'&&enabled,coast=s.floor==='harbor'&&enabled;
        const launch=enabled&&throttle!==null;
        if(!outdoors&&!field&&!coast&&!launch)return;
        if(!outdoors){
            const source=ac.createBufferSource();source.buffer=noise;source.loop=true;source.start();
            const create=(freq,type)=>{
                const gain=ac.createGain();gain.gain.value=0;gain.connect(effectsOut);
                if(type==='sine'){
                    const osc=ac.createOscillator();osc.frequency.value=freq;osc.connect(gain);osc.start();
                }else{
                    const filter=ac.createBiquadFilter();filter.type=type;filter.frequency.value=freq;
                    source.connect(filter).connect(gain);
                }
                return gain.gain;
            };
            outdoors={air:create(1650,'lowpass'),motor:create(74,'sine'),fizz:create(654,'bandpass'),next:0,last:0};
        }
        const m=outdoors,t=ac.currentTime;
        if(t-m.last<.09)return;m.last=t;
        if(launch){
            // A low idling motor under the wash, picking up as the hull clears the pier.
            const pulse=.82+.18*Math.cos(t*(13+throttle*5));
            m.air.setTargetAtTime(.012+throttle*.022,t,.22);
            m.fizz.setTargetAtTime(.008+(.038+.012*Math.sin(t*3))*throttle,t,.12);
            m.motor.setTargetAtTime(pulse*(.012+.021*throttle),t,.13);
            return;
        }
        if(coast){
            // A long swell followed by a shorter wash of foam. At the laundry
            // door it falls away behind the cyclical hum of the working drum.
            const indoor=Harbor.indoors(s.x,s.z);
            const shore=indoor?.19:.65+.35*THREE.MathUtils.smoothstep(4-s.z,0,9);
            const swell=.5+.35*Math.sin(t*.84)+.15*Math.sin(t*1.41);
            m.air.setTargetAtTime(shore*(.011+.034*swell*swell),t,.31);
            m.fizz.setTargetAtTime(shore*(.007+.027*swell),t,.14);
            m.motor.setTargetAtTime(0,t,.18);
            return;
        }
        const hall=field?THREE.MathUtils.smoothstep(-Horizon.garden.distance(s.x,s.z),-2,3):0;
        const near=field&&!s.upper?Math.max(0,1-Conservatory.waterDistance(s.x,s.z,s.deck)*.19):0;
        const motor=hall*Math.max(0,1-Math.abs(Math.abs(s.x)-(s.deck?Conservatory.upperFlight.x:Conservatory.rampX))*.16)*(s.upper==='terrace'?.28:1);
        m.air.setTargetAtTime(field?(1-hall)*(.032+.009*Math.sin(t*.8)):0,t,.24);
        m.fizz.setTargetAtTime(near*.064+hall*.017,t,.19);
        m.motor.setTargetAtTime(.011*motor,t,.28);
        if(t<m.next)return;
        if(field){
            const drop=ac.createOscillator(),gain=ac.createGain(),f=hall>.4?262+Math.random()*182:hz([73,78,85,80][Math.floor(Math.random()*4)]);
            drop.frequency.setValueAtTime(f,t);drop.frequency.exponentialRampToValueAtTime(f*1.68,t+.082);
            gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.016+.008*near,t+.009);
            gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
            // The garden's glass echo should survive pausing or changing the radio.
            if(!m.echo){
                m.echo=ac.createDelay(.3);m.echo.delayTime.value=.157;
                const reflection=ac.createGain();reflection.gain.value=.28;
                m.echo.connect(reflection);reflection.connect(effectsOut);reflection.connect(m.echo);
            }
            drop.connect(gain);gain.connect(effectsOut);gain.connect(m.echo);drop.start(t);drop.stop(t+.19);
            m.next=t+(near>.2?.71+Math.random()*1.74:2.11+Math.random()*4.06);
        }
    }
    function beat(step,time){
        if(tracks[idx]===meadowTrack)liquid(step,time);
        else Score.play(idx,step,time,instruments);
    }
    function tick() {
        if (!playing)
            return;
        const q = 60 / tracks[idx].bpm / 4, end = secs();
        if (now() >= end - .004) {
            if(!repeatOne&&tracks[idx]!==meadowTrack)return switchTo(1,true);
            // Keep the synth's delay and note tails alive across the loop.
            anchor=ac.currentTime;
            offset=step=0;
        }
        // Queue the score ahead of rendering, including slow scene builds on phones.
        const horizon=now()+(handheld?1.28:.32);
        while (step*q<horizon && step*q<end) {
            const t = anchor + step * q - offset;
            if (t >= ac.currentTime - .021)
                beat(step, Math.max(t, ac.currentTime + .003));
            step++;
        }
    }
    function fadeRecording(audio,active){
        const channel=trackFades.get(audio);
        if(!channel){
            if(!active)audio.pause();
            return;
        }
        // Briefly ramp the last samples down before stopping the media clock.
        // Resuming during the release cancels its deferred pause.
        clearTimeout(channel.pause);
        channel.gain.setTargetAtTime(active?tracks[idx].gain:0,ac.currentTime,.006);
        if(!active)channel.pause=setTimeout(()=>audio.pause(),40);
    }
    function start() {
        if(playing)return;
        initialize();
        const audio=recordings[idx];
        playing=true;
        ac.resume().catch(()=>{if(playing&&recordings[idx]===audio)stop()});
        if(audio){
            fadeRecording(audio,true);
            audio.play().catch(err=>{
                if(err.name!=='AbortError'&&audio===recordings[idx]&&playing)stop();
            });
            update();
            return;
        }
        scoreBus.input.gain.value=tracks[idx].gain;
        scoreBus.delay.delayTime.value=tracks[idx].delay;
        if (offset >= secs() - .02)
            offset = 0;
        anchor = ac.currentTime+(handheld?.035:.008);
        step = Math.ceil(offset / (60 / tracks[idx].bpm / 4));
        tick();
        timer = setInterval(tick,handheld?90:45);
        update();
    }
    function stop() {
        if (!playing)
            return;
        offset = now();
        playing = false;
        if(recordings[idx])fadeRecording(recordings[idx],false);
        clearInterval(timer);
        disconnect();
        update();
    }
    function switchTo(delta, force = false) {
        const was = playing;
        stop();
        idx = (idx + delta + tracks.length) % tracks.length;
        offset = 0;
        if(recordings[idx])recordings[idx].currentTime=0;
        update();
        if (was || force)
            start();
    }
    function seek(v) {
        const end=secs();
        if(!end)return;
        const time=Math.min(end-.03,end*v);
        if(recordings[idx]){
            recordings[idx].currentTime=time;
            return;
        }
        const was = playing;
        stop();
        offset = time;
        if (was)
            start();
        update();
    }
    function update() {
        Score.cover($('sleeve'),tracks[idx]===meadowTrack?Score.songs.indexOf(meadowTrack):idx);
        document.querySelector('.player').style.setProperty('--pink',tracks[idx].ink);
        $('trackTitle').textContent = tracks[idx].cn;
        $('trackEnglish').textContent = tracks[idx].en;
        $('trackNum').textContent = 'TAPE 0' + (idx + 1);
        $('duration').textContent = stamp(recordings[idx]?Math.round(secs()):secs());
        $('play').querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
        $('play').setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
    }
    function render() {
        const t=Math.max(0,now()),progress=t/(secs()||1);
        $('elapsed').textContent = stamp(t);
        if (!$('seek').matches(':active'))
            $('seek').value = Math.round(progress * 1000);
        const c = $('wave'), w = Math.round(c.clientWidth), h = 26;
        if (!w)
            return;
        if (c.width !== w || c.height !== h) {
            c.width = w;
            c.height = h;
        }
        const g = c.getContext('2d');
        g.clearRect(0, 0, w, h);
        const n = Math.floor(w / 4);
        for (let i = 0; i < n; i++) {
            const k = i / n, shape = Math.abs(Math.sin(k * 14.3 + idx * 2)) * .37 + Math.abs(Math.sin(k * 31 + idx)) * .3 + .29;
            const hash = (Math.sin(i * 72.17 + idx * 827) * 831.239) % 1;
            const ht = Math.max(2, Math.round((6 + 18 * Math.abs(hash)) * shape));
            g.fillStyle = tracks[idx].ink+(k<progress?'ff':'93');
            g.fillRect(i * 4, Math.floor((h - ht) / 2), 2, ht);
        }
    }
    function mixFiles(){
        const value=muted?0:volume*.49;
        for(const audio of directAudio){
            const gain=recordings.includes(audio)?musicOut.gain.value:
                effectsGain*(audio===tvTheme?tvLevel*tvTrim:1);
            if(audio.volume!==value*gain)audio.volume=value*gain;
        }
    }
    function setVolume() {
        volume = Number($('volume').value) / 100;
        const value = muted ? 0 : volume * .49;
        if (ac)
            master.gain.setTargetAtTime(value, ac.currentTime, .025);
        mixFiles();
        $('mute').parentElement.classList.toggle('muted', muted || volume === 0);
        $('mute').setAttribute('aria-label', muted ? '取消静音' : '静音');
    }
    for(const audio of recordings){
        if(!audio)continue;
        audio.ondurationchange=()=>{if(audio===recordings[idx])update()};
        audio.onended=()=>{
            if(playing&&audio===recordings[idx]&&audio.ended)switchTo(repeatOne?0:1,true);
        };
    }
    $('play').onclick = () => {
        autoAllowed = false;
        if (playing)
            stop();
        else
            start();
    };
    $('prev').onclick = () => switchTo(-1, true);
    function nextTrack(){switchTo(1,true)}
    $('next').onclick = nextTrack;
    $('seek').oninput = e => seek(e.target.value / 1000);
    $('volume').oninput = () => { muted = false; setVolume(); };
    $('mute').onclick = () => { muted = !muted; setVolume(); };
    update();
    render();
    const calls = [[72, 67, 74], [76, 71, 74], [67, 72, 79], [72, 67, 74, 76, 71, 74, 67, 72, 79, 84]];
    function wake(){
        if(!ac||document.hidden||ac.state==='closed'||ac.state==='running')return;
        ac.resume().catch(()=>{});
    }
    document.addEventListener('visibilitychange',wake);
    window.addEventListener('pageshow',wake);
    if(handheld)for(const event of ['pointerdown','pointerup'])
        document.addEventListener(event,wake,{passive:true,capture:true});
    function engage() {
        if (autoAllowed) {
            autoAllowed = false;
            start();
        }
    }
    function signal(id) {
        if (!ac || ac.state !== 'running')
            return;
        const startTime = ac.currentTime;
        if (id === 0 || id === 3) {
            for (let i = 0; i < 7; i++)
                hiss(startTime + i * .32, 1.35, .054, 2200 + i * 125, true);
        }
        if (id === 1 || id === 3) {
            for (const offset of [.14, .52]) {
                tone(69, startTime + offset, .31, .055, 'sine', true);
                tone(73, startTime + offset, .31, .042, 'sine', true);
            }
        }
        const notes = calls[id];
        notes.forEach((m, i) => tone(m, startTime + i * .145, i === notes.length - 1 ? .96 : .43, .078, 'sine', true));
    }
    function counter(id,on){
        if(!ac||ac.state!=='running'||muted||!volume)return;
        const t=ac.currentTime;
        if(id==='windClock'){
            for(let i=0;i<10;i++){
                const when=t+i*.068,note=i%2?87:89;
                tone(note,when,.177,.046,'bell',true);
                tone(note+12.31,when,.087,.011,'sine');
                hiss(when,.018,.021,3900);
            }
            return;
        }
        for(let j=0;j<(on?8:1);j++){
            hiss(t+j*.047,.047,.033,2130+j*69);
            tone(61+j*.44,t+j*.047,.046,.027,'triangle');
        }
        if(on)for(const d of [0,.236]){
            tone(76,t+.46+d,.206,.045,'sine',true);
            tone(81,t+.46+d,.202,.024,'sine',true);
        }
    }
    function pad(index){
        if(!ac || ac.state!=='running')return;
        const note=[65,69,72,76][index];
        tone(note,ac.currentTime,.48,.105,'triangle');
        tone(note+12,ac.currentTime,.28,.027,'sine');
    }
    const floors={
        // Resonance (Hz), weight, sole brush, decay (s), surface cutoff (Hz), reflection.
        paving:[282,.43,.31,.046,2520,.027],tile:[361,.41,.266,.036,2950,.073],
        terrazzo:[313,.449,.29,.045,2670,.112],wood:[232,.456,.214,.048,2130,.062],
        rubber:[297,.483,.176,.04,1860,.02],carpet:[199,.278,.205,.059,1650,0],
        snow:[218,.244,.305,.074,2880,0],grass:[214,.21,.28,.063,2450,0]
    };
    const shoes=new Map(),shoeOrder=[0,1,2,3,4,5];
    function shoeBuffer(surface,variant){
        const key=surface+variant;
        if(shoes.has(key))return shoes.get(key);
        const [pitch,body,scuff,decay,cutoff,echo]=floors[surface];
        const rate=ac.sampleRate,clip=ac.createBuffer(1,Math.ceil(rate*.31),rate);
        const data=clip.getChannelData(0),lag=Math.round(rate*(surface==='terrazzo'?.053:.034));
        let seed=78237+variant*731+pitch*323;
        const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
        const f=2*Math.PI*pitch*(.95+.10*random())/rate;
        const leaf=surface==='grass',snow=surface==='snow',fibres=leaf||snow||surface==='carpet';
        const stone=surface==='paving'||surface==='tile'||surface==='terrazzo';
        const toe=(fibres?.026:.041)+random()*.021,roll=.26+.18*random(),drag=(fibres?.53:.34)+.36*random();
        const damping=stone?1.66:surface==='wood'?.68:1.18,attack=(fibres?98:stone?163:230)+random()*50;
        const heelFriction=stone?.58:fibres?.52:.34;
        const click=2*Math.PI*(234+pitch*.89)*(.94+.158*random()),hard=surface==='wood'?1:surface==='rubber'?.32:0;
        const filter=hz=>1-Math.exp(-2*Math.PI*hz/rate);
        const low=filter(490),high=filter(cutoff),rolloff=filter(stone?1070:2670),bass=filter(235);
        const level=Math.sqrt(rate/48000),grainDecay=Math.exp(-(snow?200:129)/rate);
        const fleckRate=(snow?161:leaf?99:55)/rate;
        let spring=0,velocity=0,mid=0,edge=0,soft=0,grain=0,blend=0,energy=0,thud=0;
        for(let i=0;i<data.length;i++){
            const t=i/rate,u=Math.max(0,t-toe),n=random()*2-1;
            // A cushioned heel compresses, then the weight rolls onto the forefoot.
            const heel=(1-Math.exp(-t*attack))**2*Math.exp(-t/(decay*.43));
            const sole=(1-Math.exp(-u*137))**2*Math.exp(-u/(decay*(fibres?.81:.69)));
            // Excite a damped resonance with friction instead of a pitched knock.
            velocity+=f*(n-spring-damping*velocity);
            spring+=f*velocity;
            mid+=low*(n-mid);edge+=high*(n-edge);
            grain*=grainDecay;
            if((snow||leaf||surface==='paving')&&random()<fleckRate)grain+=random()*(snow?.46:.34);
            const weight=body*(fibres?1:.73)*velocity*(heel+roll*sole);
            // On stone, let the tread grip briefly through filtered friction.
            // A pitched tap here would ring at the same note on every step.
            const grip=stone&&t<.06 ? .56*(1-Math.exp(-t*385))**2*Math.exp(-t*150) : 0;
            const brush=scuff*(edge-mid)*(grip+heelFriction*heel+(drag+grain)*sole);
            const tap=hard&&t<.06?hard*.062*Math.exp(-t*135)*(1-Math.exp(-t*1090))*
                (Math.sin(t*click)+.5*Math.sin(t*click*1.73)+.25*Math.sin(t*click*2.32)):0;
            blend+=high*(weight+brush-blend);
            soft+=rolloff*(blend-soft);
            thud+=bass*(soft-thud);
            data[i]=Math.min(1,(data.length-1-i)/(.04*rate))*
                ((soft-.88*thud)*level+tap+(i>=lag?data[i-lag]*echo:0));
            energy+=data[i]*data[i];
        }
        // Limit the variation in loudness without flattening each footfall.
        const trim=Math.min(stone?3.55:2.21,Math.max(.62,(.0056+.006*body)*Math.sqrt(data.length/energy)));
        for(let i=0;i<data.length;i++)data[i]*=trim;
        shoes.set(key,clip);
        return clip;
    }
    // Shared by ground contact and takeoff, independent of the rest of the mix.
    const movementCents=-140,movementGain=1.15;
    function footstep(surface,side,force=1){
        if(!ac||ac.state!=='running'||document.hidden||muted||!volume)return;
        const src=ac.createBufferSource(),g=ac.createGain();
        // Let both feet land before reusing the same contact.
        const pick=Math.floor(Math.random()*(shoeOrder.length-2));
        const [variant]=shoeOrder.splice(pick,1);
        shoeOrder.push(variant);
        src.buffer=shoeBuffer(surface,variant);
        src.detune.value=movementCents;
        src.playbackRate.value=(side===0?.86:.89+force*.16)+Math.random()*.06-.03;
        g.gain.value=movementGain*force*(.39+.028*Math.random()+.007*side);
        src.connect(g);
        // Keep movement audible when only the cassette is paused.
        if(ac.createStereoPanner){
            const pan=ac.createStereoPanner();pan.pan.value=side*.065;
            g.connect(pan).connect(effectsOut);
        }else g.connect(effectsOut);
        src.start();
    }
    const effects=new Map();
    function motionSound(kind,force){
        if(!ac||ac.state==='closed'||document.hidden||muted||!volume)return;
        const variant=Math.floor(Math.random()*3),key=kind+variant;
        let clip=effects.get(key);
        if(!clip){
            const lift=kind==='jump',rate=ac.sampleRate;
            clip=ac.createBuffer(1,Math.round(rate*(lift?.292:.344)),rate);
            const samples=clip.getChannelData(0);
            let seed=42721+variant*347,phase=0,resonance=0,velocity=0;
            for(let i=0;i<samples.length;i++){
                const t=i/rate,u=i/samples.length;
                const n=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
                if(lift){
                    // A rounded chirp on take-off, then a quieter bubble as the ears flick up.
                    const d=Math.max(0,t-.015),w=44+variant*2.5;
                    const spring=Math.exp(-15*d)*(Math.cos(w*d)+15/w*Math.sin(w*d));
                    const hz=362+224*(1-spring)+120*Math.exp(-155*t);
                    phase+=2*Math.PI*hz/rate;
                    const pop=Math.sin(phase)+.17*Math.sin(2.01*phase);
                    const body=.047*pop*(1-Math.exp(-171*t))*Math.exp(-21*t);
                    const e=Math.max(0,t-.109);
                    const ping=Math.sin(2*Math.PI*e*(784+60*Math.tanh(25*e)));
                    const bubble=.022*ping*(1-Math.exp(-181*e))*Math.exp(-23*e);
                    samples[i]=(body+bubble)*Math.min(1,(1-u)*6);
                }else{
                    // The fibres grab, slip and briefly resonate as the ropes change direction.
                    const f=2*Math.PI*(476+variant*57+211*Math.sin(3.9*u)+17*Math.sin(78*u))/rate;
                    const grain=Math.pow(.5+.5*Math.cos(u*106+3*Math.sin(u*7)),3);
                    velocity+=f*(n*(.2+.8*grain)-resonance-.11*velocity);
                    resonance+=f*velocity;
                    samples[i]=.049*resonance*Math.sin(Math.PI*u)**2;
                }
            }
            effects.set(key,clip);
        }
        const src=ac.createBufferSource(),g=ac.createGain();
        src.buffer=clip;src.playbackRate.value=.97+Math.random()*.06;
        if(kind==='jump')src.detune.value=movementCents;
        g.gain.value=force;src.connect(g).connect(effectsOut);src.start();
    }
    function jump(surface){
        footstep(surface,1,.40);
        motionSound('jump',.95*movementGain);
    }
    function creak(strength){motionSound('rope',.36+.52*strength)}
    function paper(){
        if(!ac||ac.state!=='running'||document.hidden||muted||!volume)return;
        const t=ac.currentTime,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();
        src.buffer=noise;filter.type='bandpass';filter.Q.value=.81;
        filter.frequency.setValueAtTime(2200,t);
        filter.frequency.exponentialRampToValueAtTime(670,t+.32);
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(.018,t+.05);
        g.gain.linearRampToValueAtTime(.007,t+.085);
        g.gain.linearRampToValueAtTime(.035,t+.148);
        g.gain.exponentialRampToValueAtTime(.0001,t+.43);
        src.connect(filter).connect(g).connect(effectsOut);
        src.start(t);src.stop(t+.44);
    }
    // Tiny plastic chips slide and tap the cardboard end of the kaleidoscope.
    let nextRattle=0;
    function rattle(){
        if(!ac||ac.state!=='running'||document.hidden||muted||!volume||ac.currentTime<nextRattle)return;
        const now=ac.currentTime;
        nextRattle=now+.14;
        for(let i=0;i<7;i++){
            const start=now+Math.random()*.16,src=ac.createBufferSource();
            const filter=ac.createBiquadFilter(),gain=ac.createGain();
            filter.type='bandpass';filter.frequency.value=1600+Math.random()*2600;filter.Q.value=3.2;
            gain.gain.setValueAtTime(.001,start);
            gain.gain.linearRampToValueAtTime(.034+Math.random()*.032,start+.002);
            gain.gain.exponentialRampToValueAtTime(.0001,start+.029);
            src.buffer=noise;src.connect(filter).connect(gain).connect(effectsOut);
            src.start(start,Math.random()*1.5);src.stop(start+.031);
        }
    }
    function bounce(speed){
        if(!ac||!playing)return;
        const t=ac.currentTime,a=Math.min(.18,speed*.022);
        tone(44,t,.19,a,'sine');tone(55,t,.094,a*.38,'triangle');
        hiss(t,.076,a*.63,420,true);
    }
    function busDoor(arriving){
        if(!ac||document.hidden||muted||!volume)return;
        const t=ac.currentTime;
        hiss(t,.51,.117,1310,true);
        tone(39,t+.38,.142,.094,'triangle');
        if(arriving){
            tone(78,t,.73,.087,'bell');
            tone(74,t+.26,.68,.094,'bell');
        }else{
            tone(33,t+.42,1.38,.091,'triangle');
            tone(45,t+.51,.82,.034,'sine');
        }
    }
    function shutter(i){
        if(!ac || ac.state!=='running')return;
        const t=ac.currentTime;
        hiss(t,.073,.225,1650,true);
        hiss(t+.117,.085,.12,1100,true);
        for(let j=0;j<6;j++)hiss(t+.18+j*.041,.037,.051,740+j*54,true);
        // The double ring in the bike shed is part of the picture's memory.
        if(i===1)for(const delay of [.55,.89]){
            tone(91,t+delay,1.16,.063,'bell',true);
            tone(103,t+delay,.7,.027,'bell',true,16);
        }
    }
    function terrace(id,on){
        if(!ac||ac.state!=='running')return;
        const t=ac.currentTime;
        if(id==='soap'){
            (on?[72,79,86,91]:[79,72]).forEach((n,i)=>tone(n,t+i*.093,.14,.035,'sine',true));
        }else{
            [83,90,78,85,95,90,83].forEach((n,i)=>glassTone(n,t+[0,.16,.26,.53,.91,1.32,2.06][i],2.9,.058-i*.005,Math.sin(i)*.64,false,cueBus));
        }
    }
    function chime(){
        if(!ac)return;
        tone(76,ac.currentTime,.84,.09,'sine',true);
        tone(72,ac.currentTime+.18,1.15,.078,'sine',true);
    }
    function shipBell(){
        if(!ac||ac.state!=='running')return;
        const now=ac.currentTime;
        // Brass partials are a little sharp. Let the clapper catch a second,
        // quieter stroke on its return without turning it into a melody.
        for(const [dt,gain] of [[0,1],[.47,.41]]){
            const t=now+dt;
            tone(72,t,3.7,.091*gain,'bell',true);
            tone(72,t,2.6,.044*gain,'bell',false,6);
            tone(84,t,1.95,.037*gain,'bell',true,11);
            tone(91,t,1.05,.023*gain,'bell',false,38);
            hiss(t,.085,.043*gain,2480,true);
        }
    }
    function secret(play=true){
        if(tracks.length===bonusIndex)tracks.push(Score.songs[bonusIndex]);
        if(play) switchTo(bonusIndex-idx,true);
    }
    function resetSecret(){
        prairie(false);
        if(idx===bonusIndex) switchTo(-bonusIndex);
        tracks.length=bonusIndex;
    }
    // The listening counter and the main player use the same transport.
    function tape(){return {cn:tracks[idx].cn,index:idx,playing}}
    function audition(i){
        if(i===idx&&playing)stop();
        else if(i===idx)start();
        else if(i>=0&&i<tracks.length)switchTo(i-idx,true);
    }
    return { render, engage, setRepeatOne, nextTrack, signal, train, weather, aquarium, dispense, chime, shipBell, terrace, pad, shutter, paper, rattle, bounce, footstep, jump, creak, busDoor, secret, resetSecret, prairie, landscape, disk, fieldRecording,listen,foley, counter,tape,audition };
})();
