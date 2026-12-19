// The rail car, aquarium circulation and drinks compressor have their own
// controls in Radio. These are the quieter sounds of the surrounding rooms.
const InteriorAudio=(function factory(){
    const rate=12000,tau=2*Math.PI,{sin,cos,exp}=Math;
    const loops={
        insideDuct:[11.3, .0074, 1753],
        insideTube:[7.9, .0047, 4101],
        insideBore:[17.8, .0085, 3359],
        insideReef:[13.7, .0073, 1483],
        insideMoon:[9.4, .0082, 9017]
    };

    // Short rising resonances. Use many very soft bubbles with an occasional
    // larger one, wrapping each tail through the start of the recording.
    function bubbles(a,random,near){
        const count=a.length/rate*(near?53:27);
        for(let j=0;j<count;j++){
            const at=Math.floor(random()*a.length),p=tau*at/a.length;
            const size=random()**3,depth=.69+.19*sin(3*p)+.12*cos(7*p);
            const pitch=(near?790:360)*(1.35-.72*size+.8*random());
            const n=Math.round(rate*(.021+.042*size)),loss=exp(-5/n);
            let amp=depth*(.22+.31*size)*(.4+.6*random()),phase=0;
            for(let i=0;i<n;i++){
                phase+=tau*pitch/rate*(1+.58*i/n);
                a[(at+i)%a.length]+=amp*Math.min(1,i/21)*sin(phase);
                amp*=loss;
            }
        }
    }

    function build(ac,type){
        if(!Object.hasOwn(loops,type))return null;
        const [seconds,rms,seed]=loops[type],n=Math.round(seconds*rate);
        const buffer=ac.createBuffer(1,n,rate),a=buffer.getChannelData(0);
        let state=seed;
        const random=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
        const bore=type==='insideBore',tube=type==='insideTube',moon=type==='insideMoon';
        const water=moon||type==='insideReef';
        // Low-pass pairs behind the acrylic, brighter air in the metal ducts.
        let bass=0,body=0,air=0,soft=0,swell=0,drift=0,wave=0;
        const join=600; // Shorter than the first tunnel reflection.
        for(let i=0;i<n+join;i++){
            const noise=2*random()-1,p=tau*i/n;
            bass+=.025*(noise-bass);
            body+=.105*(noise-body);
            air+=.42*(noise-air);
            if(!(i%24)){
                swell=.5+.32*sin(2*p+.69*sin(3*p))+.18*cos(5*p);
                drift=.5+.3*cos(3*p)+.2*sin(7*p);
            }
            let v;
            if(water){
                // Slowly shifting, muffled pressure from the main tank.
                soft+=(.075+.12*drift)*(body-bass-soft);
                v=soft*(.8+.62*swell)+(air-body)*(.02+.04*drift);
            }else if(bore){
                // A distant swell reflected by the tunnel mouths. No second
                // train arrival or wheel rhythm competing with the real car.
                soft+=.112*(body-bass-soft);
                wave+=tau*(169+4.8*drift)/rate;
                v=(.72+1.08*swell)*soft+.053*(air-body)+
                    swell*swell*(.034*sin(wave)+.012*sin(1.49*wave));
                if(i>=707)v+=.31*a[i-707];
                if(i>=1807)v+=.21*a[i-1807];
            }else if(tube){
                // A slightly uneven ballast in the ceiling light.
                wave=tau*100*i/rate;
                v=(.78+.22*drift)*(.098*sin(wave)+.042*sin(2*wave)+.018*sin(4*wave))+
                    (.14+.06*sin(wave))*(air-body)+.36*(body-bass);
            }else{
                soft+=.26*(air-body-soft);
                v=(.82+.32*swell)*(body-bass+.47*soft)+.041*sin(tau*74*i/rate+.8*drift);
            }
            if(i<n)a[i]=v;
            else{
                const k=i-n,t=.25*tau*k/join;
                a[k]=v*cos(t)+a[k]*sin(t);
            }
        }
        if(water)bubbles(a,random,moon);
        let power=0;
        for(let i=0;i<n;i++)power+=a[i]*a[i];
        const scale=rms/Math.sqrt(power/n);
        for(let i=0;i<n;i++)a[i]*=scale;
        return buffer;
    }

    function listen(s,level,x,z,add){
        if(s.floor==='station'){
            add('hallDuct','insideDuct',-2.28,6.5,28,1,null);
            add('relayDuct','insideDuct',2.35,-13,26,.86,null);
            add('controlDuct','insideDuct',-1.8,-28,22,.9,null);
            add('serviceDuct','insideDuct',-13,-9,18,.92,null);
            add('workLight','insideTube',-13,-9,8,.87,null);
            add('hallLight','insideTube',2.35,2.5,8,.72,null);
            add('relayLight','insideTube',-2.28,-20,9,.66,null);
            add('southBore','insideBore',21.33,-6,28,1,null);
            add('northBore','insideBore',21.33,-30,30,1,null);
        }else if(s.floor==='ocean'){
            add('entryReef','insideReef',2.9,11,34,1,null);
            add('shoalReef','insideReef',-3.7,1.9,23,1,null);
            add('exitReef','insideReef',3.4,-11,39,.94,null);
            add('moonTank','insideMoon',...Ocean.exhibits[1].at,11,1);
        }
    }
    return {build,listen,factory};
})();
