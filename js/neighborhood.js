// Local sounds of the two neighbourhoods. RoomAudio handles distance, stereo
// position and caching. Render once at a modest rate, only within earshot.
const NeighborhoodAudio=(function factory(){
    const rate=16000,tau=2*Math.PI;
    const loops={
        hoodRoad:[16.7,.009],hoodBus:[8.8,.009],hoodLeaves:[14.6,.001],
        hoodCricket:[23.7,.00072],
        hoodClock:[6,.0043],hoodSet:[7.8,.0055],hoodDisc:[9.1,.0053],
        hoodArcade:[11.7,.005],hoodCanal:[14.1,.008],hoodPipes:[12.8,.006],
        hoodEaves:[10.3,.0056],hoodTin:[7.68,.0052]
    };
    function build(ac,type){
        if(!Object.hasOwn(loops,type))return null;
        const [seconds,rms]=loops[type],n=Math.round(rate*seconds);
        const buffer=ac.createBuffer(1,n,rate),a=buffer.getChannelData(0);
        let seed=n+317;
        const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;

        // Noise through a resonant band. Longer strokes form the distant
        // wash, shorter strokes model individual leaves, tyres and ripples.
        function brush(at,length,hz,width,level){
            let index=Math.round(at*rate)%n,noise=seed|0;
            const count=Math.round(length*rate),step=1/count;
            const r=Math.exp(-Math.PI*width/rate),b=2*r*Math.cos(tau*hz/rate);
            const c=r*r,g=level*Math.sqrt(1-c)*16;
            let p=0,q=0;
            for(let i=0;i<count;i++){
                noise=(Math.imul(noise,1664525)+1013904223)|0;
                const input=noise/4294967296,y=p+input;
                p=q+b*y;q=-input-c*y;
                const u=i*step,shape=u*(1-u);
                a[index]+=g*shape*shape*y;
                if(++index===n)index=0;
            }
            seed=noise;
        }
        // Overlap irregular, independent strokes across the loop boundary.
        function bed(hz,width,level,count){
            const step=seconds/count;
            for(let j=0;j<count;j++)
                brush((j+.24*rand())*step,step*2.25,hz*(.89+.22*rand()),width,level*(.62+.56*rand()));
        }
        function ring(at,hz,decay,level,bend=0){
            const start=Math.round(rate*at),loss=Math.exp(-1/(rate*decay));
            const count=Math.ceil(7*decay*rate),step=tau*hz/rate;
            let amp=level,phase=0;
            for(let i=0;i<count;i++){
                phase+=step*(1+bend*i/count);
                a[(start+i)%n]+=amp*Math.min(1,i/29)*Math.sin(phase);
                amp*=loss;
            }
        }
        switch(type){
            case 'hoodRoad':
                bed(125,120,.7,7);bed(375,270,.27,8);
                // A passing car, heard from the next block. The rubber
                // catches a seam, then the wheel noise recedes in pitch.
                for(const t of [.28,9.54]){
                    brush(t,3.8,213,107,1.23);
                    brush(t+.86,1.98,865,510,.46);
                    brush(t+1.62,2.46,624,448,.42);
                    for(const d of [0,.19])brush(t+1.81+d,.16,352,178,.48);
                }
                break;
            case 'hoodBus':
                bed(89,38,.66,9);bed(169,61,.42,7);bed(490,310,.17,8);
                for(let t=0;t<seconds;t+=.079+.006*rand())
                    brush(t,.069,110,32,.63+.4*rand());
                brush(4.21,.53,1190,690,.3);
                break;
            case 'hoodLeaves':
                // Small ripples through the canopy with silence between gusts.
                for(const t of [.41,3.67,8.85,11.32]){
                    const span=1.34+rand()*1.28,level=.56+.44*rand();
                    brush(t,span,1650,1120,.49*level);
                    brush(t+.14,span*.81,2970,2030,.17*level);
                    for(let j=0;j<34;j++){
                        const u=rand(),swell=Math.sin(Math.PI*u);
                        brush(t+u*(span-.27),.068+rand()*.21,1960+rand()*2400,1050+rand()*1200,level*swell*(.09+.29*rand()));
                    }
                }
                break;
            case 'hoodCricket':
                // A few phrases from the verge. Each wing stroke has a soft
                // attack, a slight fall in pitch and a breath of friction.
                for(const [at,hz,calls] of [[.62,3810,3],[5.72,3510,2],[8.15,3830,4],[14.43,3540,2],[19.46,3760,3]]){
                    const reflection=Math.round(.0204*rate);
                    let t=at;
                    for(let j=0;j<calls;j++){
                        const strength=.48+rand()*.52,period=.031+.011*rand();
                        const pulses=4+Math.floor(rand()*4);
                        for(let k=0;k<pulses;k++){
                            const start=t+k*period+.003*rand(),count=Math.round(rate*(.012+.006*rand()));
                            const index=Math.round(rate*start),pitch=hz*(.983+.024*rand()+.017*k/pulses);
                            const gain=strength*(.72+.28*rand())*Math.sin(Math.PI*(k+1)/(pulses+1));
                            brush(start,count/rate,pitch,510,.4*gain);
                            brush(start,.056,pitch,100,.115*gain);
                            for(let i=0;i<count;i++){
                                const u=i/count,phase=tau*pitch*i/rate*(1.026-.026*u);
                                const wave=gain*Math.sin(Math.PI*u)**2*Math.sin(phase);
                                a[index+i]+=wave;
                                a[index+i+reflection]+=.15*wave;
                            }
                        }
                        t+=pulses*period+.19+.24*rand();
                    }
                }
                break;
            case 'hoodTin':
                // A spring motor and two small axles running over rail joints.
                bed(540,240,.11,27);bed(145,85,.13,12);
                for(let i=0;i<24;i++){
                    const t=.32*i+.008*rand(),amp=.75+.24*Math.cos(i*Math.PI/12);
                    brush(t,.125,750,460,.26*amp);
                    for(const a of [t,t+.092]){
                        brush(a,.027,1870,700,.2*amp);
                        ring(a,1360+rand()*54,.011,.21*amp);
                        ring(a,482,.019,.22*amp);
                    }
                }
                break;
            case 'hoodClock':
                bed(322,195,.32,5);
                for(let j=0;j<seconds;j++){
                    const t=j+.136,hz=j%2?689:758;
                    brush(t,.019,1780,872,.75);
                    ring(t,hz,.016,.65);ring(t+.016,1240,.011,.39);
                    brush(t+.026,.036,414,210,.56);
                }
                break;
            case 'hoodSet':
                bed(285,150,.6,5);bed(976,730,.28,9);
                bed(2380,1710,.18,18);
                break;
            case 'hoodDisc':
                bed(267,82,.57,6);bed(1220,710,.18,7);
                for(const t of [.78,3.4,7.13]){
                    brush(t,.29,656,205,.65);
                    brush(t+.22,.073,1280,390,.48);
                    ring(t+.26,474,.019,.48);
                }
                break;
            case 'hoodArcade':
                bed(183,86,.59,8);bed(627,384,.23,14);
                // Short, distant demo effects in the row of cabinets.
                for(const t of [.5,4.67,9.41]){
                    const pitch=415+rand()*164;
                    for(let j=0;j<3;j++){
                        const at=t+j*.14;
                        brush(at,.071,823,525,.28);
                        ring(at,pitch*(1+j*.24),.128,.32,-.06);
                        ring(at+.075,pitch*2.03,.083,.059);
                    }
                }
                break;
            case 'hoodCanal':
                bed(179,121,.43,8);bed(540,234,.18,19);
                for(let i=0;i<18;i++){
                    const t=i*.78+rand()*.87,swell=.42+.64*rand();
                    brush(t,.51+rand()*.62,259+rand()*208,178,.63*swell);
                    for(let j=0;j<12;j++){
                        const at=t+.22+rand()*.5;
                        brush(at,.021+rand()*.072,731+rand()*1190,452,rand()*.49*swell);
                        ring(at,287+rand()*930,.008+rand()*.011,rand()*.49*swell,.89);
                    }
                }
                break;
            case 'hoodPipes':
                // Draft at the casement and a faint return from the
                // plaster wall when the old pipes shift in their clips.
                bed(169,67,.51,7);bed(357,149,.38,5);
                for(const t of [.76,1.19,7.32,10.87]){
                    const amp=.32+.46*rand();
                    brush(t,.046,715,219,.46*amp);
                    ring(t,452,.052,.47*amp);ring(t+.054,452,.089,.14*amp);
                    ring(t,1063,.047,.29*amp);
                }
                break;
            case 'hoodEaves':
                // Air under the school gallery and the sheet-metal bike
                // shelter. A loose fixing stirs with the stronger gusts.
                bed(212,156,.56,5);bed(616,274,.24,9);
                for(const t of [.62,6.85]){
                    brush(t,2.73,349,85,.49);
                    for(let j=0;j<3;j++){
                        const at=t+1.08+rand()*.71;
                        brush(at,.054,1104,573,.24);
                        ring(at,763,.057,.13);ring(at,1853,.029,.083);
                    }
                }
                break;
        }
        let energy=0;
        for(let i=0;i<n;i++)energy+=a[i]*a[i];
        const gain=rms*Math.sqrt(n/energy);
        for(let i=0;i<n;i++)a[i]*=gain;
        return buffer;
    }
    function listen(s,level,x,z,add,ground=0){
        const weather=s.weather==='snow'?.42:s.weather==='rain'?.67:1;
        if(s.floor==='street'){
            const road=weather*(Avenue.outside(x,z)?1:z>0?.86:Math.max(.23,.97+.136*z));
            for(const px of [-39,-18,3,24,45])
                add('traffic'+px,'hoodRoad',px,6,30,.87*road,null);
            add('bus','hoodBus',13.14,7.18,10,.94);
            const upper=THREE.MathUtils.smoothstep(ground,.79,3.96);
            if(upper<1){
                add('clocks','hoodClock',-36.59,-6.9,6,.92*(1-upper));
                add('tvWall','hoodSet',-32,-15.63,12,1.12*(1-upper));
            }
            if(upper>0){
                if(s.trainRunning)add('tinTrain','hoodTin',-32,-10.32,7.7,1.13*upper);
                add('stickerBooth','insideTube',PhotoSticker.x,PhotoSticker.z,5.3,.68*upper);
            }
            add('disc','hoodDisc',2.8,-7.06,7.8,1.09);
            add('arc11--10.56','hoodArcade',11,-10.56,9.6,1.16);
            if(Avenue.outside(x,z))for(const [px,pz] of [[25,-10.1],[36,-15.4],[39.84,-5.62]])
                add('avenueTree'+px+'-'+pz,'hoodLeaves',px,pz,8,weather);
        }else if(s.floor==='river'){
            for(const px of [-25,-13,-1,11,23])
                add('water'+px,'hoodCanal',px,19,19,.99,null);
            if(River.outside(x,z)){
                for(const [px,pz] of [[-8,4.5],[-26,-7],[-28,4],[-5,-14],[5,-19],[5.4,-4],[9,3.8],[28,5.7],[-20,14.25],[-4.3,14.52],[23,14.6]])
                    add('tree'+px+'-'+pz,'hoodLeaves',px,pz,8,weather);
                // Ground-level sources independent of editable tree positions.
                if(s.weather!=='snow')for(const [px,pz] of [[-19,12],[-3,11],[18,8],[-3,-12]])
                    add('cricket'+px+'-'+pz,'hoodCricket',px,pz,18,s.weather==='rain'?.4:1,null);
            }
            add('schoolRoof','hoodEaves',-18.5,-9.67,20,.87*weather*(z< -13?.44:1));
            add('shed','hoodEaves',25,-.18,11,.89*weather);
            add('schoolDial','hoodClock',-10.34,-18,9,.83,'blackboard');
            add('studioDial','hoodClock',14,-14.74,8,.71,'studio');
            add('stairwell','hoodPipes',.8,-28.85,11,Stairwell.inside(x,z)?1:.18);
        }
    }
    return {build,listen,factory};
})();
