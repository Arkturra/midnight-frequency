// Offline stereo masters for AFTERHOURS. Run node music/render.cjs from the
// project root with FFmpeg on PATH. No source recordings or samples are used.
const {spawnSync}=require('node:child_process');
const rate=44100, tau=Math.PI*2, {sin,cos,exp}=Math;
const samples=t=>Math.round(t*rate), tone=m=>440*2**((m-69)/12);
const clip=x=>Math.max(0,Math.min(1,x));

function session(bpm,bars,rain){
    let seed=rain?91431:32574;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const noise=()=>rand()*2-1;
    const q=60/bpm, length=samples(q*bars*4+4.6);
    const pair=()=>[new Float32Array(length),new Float32Array(length)];
    const dry=pair(),room=pair(),taps=pair(),kit=pair();
    function voice(beat,dur,pan,send,delay,generate,bus=dry){
        const start=samples(.085+q*beat),n=Math.min(length-start,samples(dur));
        const l=Math.sqrt((1-pan)*.5),r=Math.sqrt((1+pan)*.5);
        for(let j=0;j<n;j++){
            const t=j/rate,i=j+start;
            const x=generate(t)*Math.min(1,(n-j)/350);
            bus[0][i]+=l*x;bus[1][i]+=r*x;
            if(send){room[0][i]+=l*x*send;room[1][i]+=r*x*send}
            if(delay){taps[0][i]+=l*x*delay;taps[1][i]+=r*x*delay}
        }
    }
    // Soft hammer with a short, inharmonic tine. Each key has a slightly
    // different pitch centre, decay and position across the stereo field.
    function piano(at,m,beats,vol,pan=0,top=false){
        const f=tone(m)*(1+.0008*noise()),w=tau*f;
        const length=beats*q,body=(rain?1.06:.79)*2**((60-m)/43);
        const wobble=rand()*tau,travel=rain?.004:-.0031;
        const strength=top?.38:.21,decay=top?1.25:1;
        voice(at,length+.85,pan,top?.29:.20,top?.18:0,t=>{
            const p=w*t,hit=exp(-t*8.8),env=(1-exp(-t*(top?93:152)))*exp(-t/(body*decay)-Math.max(0,t-length)*7.8);
            const core=sin(p+strength*hit*sin(p*1.997)+.046*sin(11*t+wobble));
            const tine=sin(p*2.003+.04)*(.173+.092*hit)+.087*sin(p*3.007)+hit*.068*sin(p*4.013);
            return vol*env*(.81*core+.19*sin(p*(1+travel)+.06*sin(t*17))+tine*exp(-t*2.32));
        });
    }
    function bass(at,m,beats,vol){
        const w=tau*tone(m),len=q*beats;
        voice(at,len+.63,0,.061,0,t=>{
            const p=w*t+.047*(1-exp(-t*32));
            const env=(1-exp(-t*70))*exp(-t/(rain?1.12:.78)-Math.max(0,t-len)*11);
            return vol*env*(sin(p)+.247*sin(p*2+.1)*exp(-t*2.1)+.066*sin(p*3)*exp(-t*6));
        });
    }
    function harmony(bar,ch,vol=1,beat=0,len=3.6,pad=false){
        const [root,...notes]=ch,t=4*bar+beat;
        bass(t+.003,root,len-.08,(rain?.132:.148)*vol);
        const roll=rain?.026:.012;
        notes.forEach((m,i)=>{
            const pan=(i%2?1:-1)*(.1+i*.047);
            const v=vol*(1+.049*noise())*(i===0?.124:.12);
            piano(t+i*roll+.007*noise(),m,len,v,pan);
            if(pad&&i>0&&i<4){
                const w=tau*tone(m),s=q*len;
                voice(t+.03,s+1.65,-pan*1.65,.51,0,u=>{
                    const env=(1-exp(-u*2.8))*exp(-u*.48-Math.max(0,u-s)*3.8);
                    return env*.019*vol*(sin(w*u*.998+.12*sin(8*u))+sin(w*u*1.003));
                });
            }
        });
    }
    // The two leads have different articulations: a bowed glass note and
    // a damped, slightly breathy pluck. Durations are measured in beats.
    function lead(at,m,beats,vol,pan){
        const w=tau*tone(m),len=beats*q,drift=noise()*1.2;
        const v=vol*(1+.055*noise())*2**((72-m)/22);
        voice(at,len+1.08,pan,rain?.41:.28,rain?.32:.225,t=>{
            const p=w*t+.18*sin(t*4.1+drift)+.107*Math.min(1,t*2)*sin(27*t)-.17*(1-exp(-t*25));
            const env=(1-exp(-t*(rain?34:56)))*exp(-t*(rain?1.05:1.47)-Math.max(0,t-len)*(rain?5.5:8.2));
            const bell=sin(p*2.008)*exp(-7*t)+sin(p*3.011)*.4*exp(-11*t);
            return v*env*(.83*sin(p)+.17*sin(p*1.0028)+.084*bell+.041*sin(2*p)*exp(-t*2.6));
        });
    }
    function melody(bar,notes,amount,shift=0){
        for(const [beat,m,len,v=1] of notes){
            const at=bar*4+beat+shift+.009*noise();
            lead(at,m,len,amount*v,noise()*.24);
        }
    }
    function kick(at,v){
        voice(at,.41,0,.013,0,t=>{
            const p=tau*(55*t+1.6*(1-exp(-t*38)));
            return v*(1-exp(-610*t))*exp(-t*12.6)*(sin(p)+.26*sin(2*p)*exp(-t*15));
        },kit);
    }
    function brush(at,v,snare){
        let h=0,m=0,b=0;
        voice(at,snare?.32:.16,snare?.09:noise()*.34,snare?.23:.06,0,t=>{
            const x=noise();h+=.53*(x-h);m+=.24*(x-m);b+=.09*(x-b);
            const a=1-exp(-460*t);
            if(snare){
                const rim=sin(1193*t+.23*(1-exp(-t*177)))*.39*exp(-t*33);
                const tail=(m-b+.2*(h-m))*exp(-t*14);
                return v*a*(rim+2.15*tail*(.82+.18*cos(t*211)));
            }
            return v*a*(h-m)*exp(-t*36);
        },kit);
    }
    function rhythm(bar,amount){
        if(amount===0)return;
        const t=4*bar;
        for(const beat of (bar%4===3?[0,1.56,2.78]:bar%2?[0,1.78,2.56]:[0,2.54])){
            kick(t+beat+.006*noise(),amount*(beat===0?.245:beat<2?.121:.19));
        }
        for(const b of [1,3]){
            if(b===3&&bar%8===3)continue;
            brush(t+b+.042+.009*noise(),amount*(b===1?.139:.119),true);
        }
        if(bar%4===1)brush(t+3.83,.041*amount,true);
        for(let j=0;j<8;j++){
            if(j===7&&bar%4===3)continue;
            const v=(j%2?.048:.071)*(1+noise()*.24);
            brush(t+.5*j+(j%2?.068:0)+.012*noise(),v*amount,false);
        }
    }
    // Correlated, low-passed room noise, small reflections on the glass.
    function air(){
        let a=0,b=0,mid=0,low=0;
        for(let i=0;i<length;i++){
            mid+=.29*(noise()-mid);low+=.020*(mid-low);
            a+=.36*(noise()-a);b+=.36*(noise()-b);
            const level=(rain?.0062:.00155)*(1+.105*sin(i*.67/rate)+.18*sin(i*.283/rate));
            dry[0][i]+=level*(mid-low+.63*a);
            dry[1][i]+=level*(mid-low+.63*b);
        }
        if(rain)for(let n=0;n<bars*70;n++){
            const at=rand()*bars*4,vol=.0018+rand()**5*.016,w=tau*(470+rand()*2300);
            let z=0;
            voice(at,.098,noise()*.95,.12,0,t=>{
                const white=noise();
                z+=.32*(white-z);
                return vol*((white-z)+.37*sin(w*t)*exp(-85*t))*(1-exp(-2350*t))*exp(-t*92);
            });
        }
    }
    function space(){
        const lag=samples(q*(rain?.75:.505));
        for(let c=0;c<2;c++){
            let z=0;
            for(let i=lag;i<length;i++){
                z+=.24*(taps[1-c][i-lag]-z);
                dry[c][i]+=z;room[c][i]+=.49*z;
                if(i+lag<length)dry[1-c][i+lag]+=.31*z;
            }
        }
        for(let c=0;c<2;c++){
            const input=room[c],out=new Float32Array(length);
            for(const size of [1327,1619,1789,1993,2129,2383,2543,2791]){
                const n=size+c*29,ring=new Float32Array(n),feedback=10**(-3*n/(rate*(rain?2.66:1.68)));
                let z=0,p=0;
                for(let i=0;i<length;i++){
                    const value=ring[p];
                    z+=.37*(value-z);
                    ring[p]=input[i]+z*feedback;
                    if(++p===n)p=0;
                    out[i]+=value*.181;
                }
            }
            for(const size of [661,503,337,229]){
                const n=size+c*19,ring=new Float32Array(n);
                let p=0;
                for(let i=0;i<length;i++){
                    const value=ring[p]-.58*out[i];
                    ring[p]=out[i]+.58*value;
                    out[i]=value;
                    if(++p===n)p=0;
                }
            }
            for(let i=0;i<length;i++)dry[c][i]+=out[i];
        }
    }
    function write(id,title){
        air();space();
        const result=new Float32Array(length*2);
        let peak=0;
        // A small common tape-speed drift keeps the stereo image stable.
        const lp=[0,0],treble=[0,0],dc=[0,0];
        for(let i=0;i<length;i++){
            const t=i/rate;
            const playhead=i-51+22*sin(2.13*t)+6*sin(5.61*t)+.89*sin(34*t);
            const pos=Math.max(0,Math.floor(playhead)),f=clip(playhead-pos);
            const fade=clip(t/.07)*clip((length-i)/rate/2.7)**2;
            for(let c=0;c<2;c++){
                const data=dry[c];
                const s=(1-f)*data[pos]+f*data[pos+1]+kit[c][i];
                dc[c]+=.003*(s-dc[c]);
                lp[c]+=.426*(s-dc[c]-lp[c]);
                treble[c]+=.57*(lp[c]-treble[c]);
                const x=Math.tanh(1.55*treble[c])*fade;
                peak=Math.max(peak,Math.abs(x));result[2*i+c]=x;
            }
        }
        const scale=.829/peak;
        for(let i=0;i<result.length;i++)result[i]*=scale;
        const enc=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0',
            '-metadata','title='+title,'-metadata','album=AFTERHOURS · 千禧夜行','-codec:a','libmp3lame','-b:a','224k','assets/'+id+'.mp3'],{input:Buffer.from(result.buffer)});
        if(enc.status!==0)throw enc.error||new Error(String(enc.stderr));
        console.log(title,(length/rate).toFixed(2)+' s');
    }
    return {harmony,piano,lead,bass,melody,rhythm,write};
}

function rainWindow(){
    const {harmony,piano,melody,write}=session(64,28,true);
    const Bb=[46,53,57,60,62,65],Am=[45,52,55,60,64],Dm=[50,53,57,60,64,65],
        F7=[48,53,57,63,67],Gm=[43,50,53,57,58,62],C=[48,52,58,62,69],
        F=[41,48,57,60,62,67],A7=[45,52,55,58,61,65],Csus=[48,55,58,62,65],
        Eb=[51,55,58,62,65],Db=[49,53,56,60,63],Fmaj=[41,53,57,60,64,67];
    const verse=[Bb,Am,Dm,F7,Bb,Am,Gm,C];
    const changes=[...verse,Bb,Am,Dm,F7,Gm,C,F,Fmaj,Eb,Dm,Db,Csus,Bb,Am,Dm,F7,Gm,C,Fmaj,F];
    // Three falling notes answer the softly rolled left hand.
    const lines=[
        [[.81,77,.63],[1.66,74,.42,.9],[2.32,72,1.25]],
        [[1.32,69,.68],[2.32,72,.46],[2.98,69,.54,.79]],
        [[.65,65,1.22],[2.31,69,.38],[2.97,72,.66]],
        [[1.33,67,.34,.72],[1.98,69,.39],[2.65,67,.81,.91]],
        [[.83,74,.54],[1.66,72,.34,.7],[2.3,69,1.17]],
        [[1.32,67,.49],[1.99,64,1.18,.89]],
        [[.71,65,.59],[1.66,69,.48],[2.34,72,.42],[3,74,.7]],
        [[1,72,.32,.78],[1.65,67,1.22]],
    ];
    const reply=[
        [[.83,77,.43],[1.33,79,.35,.78],[1.99,77,.45],[2.64,74,.87]],
        [[.93,72,.73],[2.32,69,1.16]],
        [[1.31,69,.49],[2,65,.62],[3.02,64,.45,.71]],
        [[1.03,63,.77],[2.31,65,.8],[3.32,67,.41,.68]],
        [[.8,69,.57],[1.65,70,.37,.8],[2.31,74,.89]],
        [[.91,72,.96],[2.95,67,.52]],
        [[.69,69,.73],[1.68,67,.43],[2.36,65,1.41]],
        [[1.63,60,1,.64]],
    ];
    const middle=[[[1.32,70,.64],[2.1,74,.9]],[[1.27,69,1.32]],
        [[.92,68,.5],[1.65,72,.42],[2.38,75,1]],[[1.31,74,.46],[2.32,67,1.27]]];
    changes.forEach((ch,n)=>{
        const split=[1,9,19,21].includes(n),bridge=n>=16&&n<20;
        harmony(n,ch,bridge?.82:n===27?.83:1,0,split?2.31:3.57,n>=8&&n<26);
        if(split)harmony(n,n===19?C:A7,.65,2.63,1.16);
        const part=n<8?lines[n]:n<16?reply[n-8]:bridge?middle[n-16]:n<24?lines[n-20]:reply[n-20];
        if(n===3||n===19||n===23)piano(n*4+1.66,67,1.6,.08,.29,true);
        else if(n!==27)melody(n,n===10?part.slice(0,1):part,n<8?.125:bridge?.103:.121,.017);
        if(n%4===0||n%4===2)piano(n*4+3.46,ch[2]+12,.44,.045,.39,true);
        if(n>=8&&n<16||n>=20&&n<26)piano(n*4+1.96,ch[1],.88,.048,-.25);
    });
    melody(27,[[.82,69,.52,.68],[1.64,67,.42,.62],[2.3,65,1.55,.91]],.084);
    write('rain-window','雨窗回声');
}

function blueHour(){
    const {harmony,piano,melody,rhythm,bass,write}=session(78,36,false);
    const D=[50,54,57,61,64],Cs=[49,52,55,59,64],Fs7=[42,52,58,61,64],
        Bm=[47,54,57,61,62,66],Am=[45,52,55,60,64],D7=[50,54,57,60,64],
        G=[43,50,54,59,62,69],Fsm=[42,52,57,61,68],B7=[47,51,57,60,66],
        Em=[40,52,55,59,62,66],A=[45,52,55,59,61,66],Asus=[45,52,55,59,62],
        Gm=[43,50,53,58,62,69],D6=[50,54,57,59,64],DoverF=[42,50,57,61,64];
    const loop=[D,Cs,Bm,Am,G,Fsm,Em,A];
    const changes=[D,Cs,Bm,Asus,...loop,...loop,G,Gm,DoverF,Asus,...loop,G,A,D,D6];
    // A short pickup on the off beat and a lower, delayed response.
    const phrase=[
        [[.56,66,.37,.94],[1.27,69,.36],[1.82,76,.82],[3.05,73,.46,.79]],
        [[.83,71,.6],[1.56,67,.46],[2.81,66,.55]],
        [[.55,69,.58],[1.55,73,.34],[2.04,71,.97]],
        [[.8,69,.54],[1.56,67,.31],[2.31,66,.51],[3.56,64,.36,.7]],
        [[.56,62,.51],[1.26,66,.35],[1.82,69,.92],[3.05,71,.56]],
        [[.79,69,.65],[1.82,64,.58],[2.77,63,.51,.9]],
        [[.55,64,.81],[1.81,67,.4],[2.28,71,.54],[3.03,74,.36,.77]],
        [[.77,73,.52],[1.55,71,.36],[2.39,69,.98]],
    ];
    const variation=[
        [[.55,66,.4],[1.28,69,.39],[1.83,73,.92],[3.33,76,.41,.7]],
        [[.8,76,.67],[1.55,73,.46],[2.54,70,.89]],
        [[.54,71,.6],[1.56,69,.55],[2.58,66,.76],[3.6,64,.23,.65]],
        [[.55,60,.45],[1.29,64,.63],[2.51,66,.85]],
        [[.56,67,.41],[1.3,69,.42],[1.85,74,.92],[3.34,71,.43]],
        [[.55,69,.6],[1.6,64,.52],[2.37,66,.91]],
        [[.52,67,.41],[1.26,71,.33],[1.81,76,.53],[2.73,74,.64]],
        [[.84,71,.48],[1.56,69,.53],[2.56,64,.82]],
    ];
    const bridge=[[[1.57,71,.47],[2.27,74,1]],[[1.05,70,.7],[2.47,69,.84]],
        [[.8,66,.85],[2.03,64,.53],[2.78,62,.87]],[[1.25,64,.5],[2.55,69,.64]]];
    const end=[phrase[4],phrase[7],[[.58,69,.4],[1.29,73,.48],[1.87,76,1.11]],[[.86,69,.44],[1.55,66,.68],[2.57,62,1.58]]];
    changes.forEach((ch,n)=>{
        const t=4*n,i=(n+4)%8;
        const kit=n===0?.32:n<4?.59:n>=20&&n<23||n>=34?0:n===23||n>=32?.48:.94;
        const second=ch===Cs?Fs7:ch===Am?D7:ch===Fsm?B7:ch===Asus?A:null;
        harmony(n,ch,n===35?.82:.95,.03,second?1.87:3.18,n>=12&&n<32);
        if(second)harmony(n,second,.69,2.06,1.46);
        if(n>=4&&n<32&&kit>.6){
            if(!second)bass(t+2.55,ch[0]-12,.76,.104);
            const answer=second||ch;
            for(let j=1;j<=3;j++)piano(t+3.53+.008*j,answer[j],.32,.042,j%2?-.21:.21);
            if(n%2===0)piano(t+1.55,ch[1]+12,.63,.047,.4,true);
        }
        const line=n<3?phrase[n]:n===3?variation[7]:n<12?phrase[i]:n<20?variation[i]:
            n<24?bridge[n-20]:n<32?(n>=28?variation[i]:phrase[i]):end[n-32];
        if(n===3||n===19||n===31)piano(t+1.54,n===3?64:69,1.48,.082,-.27,true);
        else melody(n,n===9||n===26?line.slice(-2):line,n===35?.084:.118,.018);
        if(n>=12&&n<20||n>=24&&n<32){
            const [beat,m,len]=line[0];
            piano(t+beat+.03,m-12,len+.13,.041,-.24,true);
        }
        rhythm(n,kit);
    });
    write('blue-hour','黎明前的频率');
}

rainWindow();
blueHour();
