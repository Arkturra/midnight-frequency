// Local loops for the two homes, the headland, the winter garden and the rides.
// All positions pass through the same listener and scene transforms as the appliances.
const Soundscape=(function factory(){
    const {sin,cos,exp,PI,min,max,abs}=Math,tau=PI*2;
    const lengths={alarm:4,condenser:7.8,fridge:11.4,cityAir:14.7,sheets:9.6,
        mooring:15.8,gear:9.45,meadow:13.3,glassTank:6.53,coach:4.68,rails:4.21};
    function build(ac,type){
        const seconds=lengths[type];
        if(!seconds)return null;
        const rate=16000,n=Math.round(seconds*rate),buffer=ac.createBuffer(1,n,rate),a=buffer.getChannelData(0);
        let seed=11340+n;
        const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
        const noise=()=>random()*2-1;
        // Use a short crossfade for continuous textures. Individual events wrap
        // over the end of the loop so even their reverberation tails are intact.
        function bed(render){
            let rumble=0,low=0,mid=0,air=0;
            for(let i=0;i<n+800;i++){
                const r=noise();
                rumble+=.021*(r-rumble);low+=.084*(r-low);mid+=.29*(r-mid);air+=.74*(r-air);
                const v=render(i/rate,low-rumble,mid-low,air-mid,rumble);
                if(i<n)a[i]=v;
                else a[i-n]+=(v-a[i-n])*(1-(i-n)/800);
            }
        }
        function event(at,duration,render){
            const start=Math.round(at*rate),count=Math.ceil(duration*rate);
            for(let i=0;i<count;i++)a[(start+i)%n]+=render(i/rate,i/count);
        }
        function knock(at,freq,level,tail){
            event(at,tail*7,(t,u)=>{
                const w=t*tau*freq;
                return level*min(1,t*1100)*exp(-7*u)*(.67*sin(w)+.38*sin(w*1.63)+noise()*exp(-t*120));
            });
        }
        function rustle(at,span,level){
            let low=0,hi=0;
            event(at,span,(t,u)=>{
                const r=noise();low+=.28*(r-low);hi+=.73*(r-hi);
                return level*(hi-low)*sin(PI*u)**2*(.74+.16*sin(t*18)+.1*cos(t*37));
            });
        }
        switch(type){
        case 'alarm':
            // The two strokes of the escapement have slightly different pitches.
            for(let j=0;j<4;j++){
                knock(j+.031,j%2?1280:1124,.034,.007);
                knock(j+.042,j%2?715:645,.021,.011);
            }
            break;
        case 'fridge':
        case 'condenser':{
            const cold=type==='fridge',hz=cold?97.5:105.2;
            bed((t,b,m,h,l)=>{
                const w=t*tau,rot=w*hz+.31*sin(1.31*w);
                const load=cold?.76+.13*cos(.22*w):.87+.1*sin(2.94*w)+.07*sin(.26*w);
                return load*(.008*sin(rot)+.0035*cos(2.013*rot)+.035*l+.037*b+
                    (cold?.008:.02)*m+.005*h);
            });break;
        }
        case 'cityAir':
            // Tyres on a road far below the roof, half hidden by the parapet.
            bed((t,b,m,h,l)=>{
                const pass=1/(1+((t-6.16)*.72)**2);
                return (.033*l+.023*b+.006*m)*(.68+.23*cos(t*1.38))+
                    pass*(.038*b+.019*m+.005*h+.0036*sin(tau*(135*t-1.25*t*t)));
            });break;
        case 'sheets':
            for(const at of [.34,3.83,4.87,7.32]){
                rustle(at,.66+random()*.66,.048);
                rustle(at+.31,.23+random()*.48,.041);
            }
            break;
        case 'mooring':
            // Water sucking back under the boards; a slack line takes up briefly.
            bed((t,b,m,h,l)=>{
                const swell=(.54+.42*sin(t*1.87+.84*cos(t*1.37)))**3;
                return (.046*b+.032*m+.008*h+.054*l)*swell;
            });
            for(const at of [1.81,6.78,12.37]){
                knock(at,131+random()*25,.036,.05);
                knock(at+.078,227,.016,.022);
                for(let j=0;j<27;j++){
                    const hz=220+random()*601;
                    event(at+random()*1.4,.09,(t,u)=>.009*sin(tau*hz*t*(1+.31*u))*sin(PI*u)*exp(-3*u));
                }
            }
            break;
        case 'gear':
            bed((t,b,m,h,l)=>.034*b+.021*l+.008*m+.0043*sin(tau*81.26*t+.17*sin(3*t)));
            for(let j=0;j<7;j++){
                knock(.17+1.35*j,181,.018,.029);
                knock(.24+1.35*j,319,.011,.018);
            }
            break;
        case 'meadow':
            // A soft treble swish runs across the grass in short patches.
            bed((t,b,m,h,l)=>{
                const gust=.63+.22*sin(t*.73)+.14*cos(t*2.29);
                return gust*(.031*b+.02*m+.008*h+.018*l);
            });
            for(let i=0;i<35;i++)rustle(random()*seconds,.36+random()*.8,.006+.011*random());
            break;
        case 'glassTank':
            bed((t,b,m,h,l)=>.032*b+.008*m+.005*h);
            for(let i=0;i<200;i++){
                const f=268+random()**2*1120,amp=.004+.024*random(),len=.031+random()*.076;
                event(random()*seconds,len,(t,u)=>amp*sin(tau*f*t*(1+.23*u))*sin(PI*u)*exp(-3.4*u));
            }
            break;
        case 'coach':
            // Chassis vibration and the intermittent rattle of the window catch.
            bed((t,b,m,h,l)=>{
                const throttle=1+.14*sin(t*6.35);
                return throttle*(.063*l+.036*b+.012*m+.008*sin(tau*72*t+.9*sin(t*3)));
            });
            for(const at of [.54,1.02,2.78,3.04]){
                knock(at,246,.021,.016);knock(at+.032,563,.014,.012);
            }
            break;
        case 'rails':
            bed((t,b,m,h,l)=>.049*l+.047*b+.019*m+.006*h);
            for(let i=0;i<4;i++){
                const at=.11+i*seconds/4;
                for(const d of [0,.135]){
                    knock(at+d,96,.064,.036);knock(at+d+.027,336,.03,.021);
                    rustle(at+d,.17,.019);
                }
            }
            break;
        }
        return buffer;
    }
    function listen(s,x,z,add){
        switch(s.floor){
        case 'roof':{
            const inside=x<=5&&z>=-5&&z<=4;
            add('skyline','cityAir',12,.8,38,inside?.25:1.04,null);
            add('ac-1.88','condenser',19.98,-1.88,7.8,.81);
            add('clothes','sheets',12.81,3.9,8.4,s.weather==='rain'?.37:.74);
            add('studyStand','alarm',-4.31,-2.966,4.3,1.42);
            add('bedroomAC','condenser',4.903,-3.085,6.8,inside?.47:.07);
            break;
        }
        case 'flat':
            add('flatFridge','fridge',5.826,.823,7,x>3.1?.69:.21);
            add('flatAC','condenser',-6.313,-3.328,8.7,x< -2.42?.54:.11);
            add('outerRoad','cityAir',.28,-7.7,19,z< -4.8?.67:.33,null);
            break;
        case 'harbor':
            add('northPier','mooring',.95,-14.1,18,.92,null);
            add('southPier','mooring',-.23,15.7,10,.81,null);
            add('moonWheel','gear',15.9,-15.7,13,.93);
            break;
        case 'aero':{
            const terrace=s.upper==='terrace',inHall=Horizon.garden.distance(x,z)<0;
            if(!inHall||terrace)add('silk','meadow',x,z,1,terrace?.58:.91,null);
            const p=s.deck?Conservatory.upperTank:Conservatory.levels[0];
            for(const sign of [-1,1]){
                add((s.deck?'skyColumn':'bubbleColumn')+sign,'glassTank',sign*p.x,p.z,8.9,terrace?.18:1.3);
            }
            break;
        }
        }
    }
    return {build,listen,factory};
})();
