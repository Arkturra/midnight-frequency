// 月湾 · a continuous sky and a single, rippled planar reflection across the inlet.
const Tide=(()=>{
    const T=THREE,V=T.Vector3,P=Math.PI;
    const datum=-1.05;
    function ocean(scene){
        const random=Horizon.random(417),pixels=new Uint8Array(256*256*4);
        for(let i=0;i<pixels.length;i++)pixels[i]=random()*256;
        const noise=new T.DataTexture(pixels,256,256);
        noise.wrapS=noise.wrapT=T.RepeatWrapping;
        noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
        const time={value:0},sampler={value:noise},cloud={value:0};
        const base=`uniform sampler2D grain;
            uniform float t;
            varying vec3 w;
            float n(vec2 u){return texture2D(grain,(u+.5)/256.).r;}
            float field(vec2 u){return .51*n(u)+.265*n(u*2.1)+.145*n(u*4.3)+.08*n(u*8.9);}
            vec3 farSea(float h){
                float ripple=.012*sin(720.*h+.14*t)+.007*sin(1141.*h-.3*t);
                return mix(vec3(.073,.138,.247),vec3(.31,.352,.503),smoothstep(-.224,.0,h))+ripple;
            }
        `;
        const vertex=`varying vec3 w;varying vec4 clip;
            void main(){
                w=(modelMatrix*vec4(position,1.)).xyz;
                clip=projectionMatrix*viewMatrix*vec4(w,1.);
                gl_Position=clip;
            }`;
        const sky=new T.Mesh(new T.SphereGeometry(114,48,24),new T.ShaderMaterial({
            side:T.BackSide,depthWrite:false,uniforms:{grain:sampler,t:time,cloud},vertexShader:vertex,
            fragmentShader:base+`
            uniform float cloud;
            void main(){
                vec3 d=normalize(w-cameraPosition);
                float h=max(0.,d.y);
                vec2 p=d.xz/(h+.12);
                float warm=pow(max(0.,dot(d,normalize(vec3(-.65,.04,-1.)))),5.);
                vec3 deep=vec3(.026,.042,.141);
                vec3 color=mix(vec3(.157,.276,.524),deep,smoothstep(.035,.69,h));
                color+=vec3(.57,.237,.188)*exp(-abs(h-.025)*10.)*(.43+.57*warm);
                float dust=field(p*3.+vec2(.019*t,0.));
                float cirrus=field(p*vec2(2.3,4.6)+vec2(t*.024,.12*sin(p.y*8.)))+.25*dust;
                color=mix(color,vec3(.16,.173,.351)+vec3(.43,.17,.149)*exp(-h*7.),smoothstep(.65,.82,cirrus)*.76);
                color+=vec3(.39,.24,.208)*exp(-39.*abs(cirrus-.74))*exp(-5.*h)*.88;
                float moon=distance(d,normalize(vec3(-.265,.437,-1.)));
                color+=vec3(.17,.34,.46)*exp(-9.*moon)+vec3(.37,.378,.27)*exp(-27.*moon);
                vec3 pearl=vec3(1.,.992,.843)-.115*vec3(.47,.68,.36)*field(d.xy*138.);
                color=mix(color,pearl,1.-smoothstep(.054,.057,moon));
                float overcast=cloud*(.56+.37*smoothstep(.29,.84,cirrus));
                vec3 storm=mix(vec3(.21,.274,.428),vec3(.046,.089,.198),smoothstep(.0,.58,h));
                storm+=.066*dust+vec3(.19,.20,.26)*exp(-9.*moon);
                color=mix(color,storm,overcast);
                // A low band of sea haze behind the harbour works. The
                // negative part of the dome carries the water past the far clip.
                float layer=field(d.xz*vec2(7.,9.)+vec2(t*.016,5.*h));
                float haze=1.-smoothstep(.0,.055+.034*layer,h);
                vec3 glow=mix(vec3(.51,.42,.55),vec3(.86,.55,.43),warm*.82+.14*layer);
                color=mix(color,mix(glow,vec3(.37,.42,.50),cloud),.75*haze);
                color=mix(farSea(d.y),color,smoothstep(-.003,.004,d.y));
                gl_FragColor=vec4(color,1.);
            }`
        }));
        sky.name='月湾 · 暮色海平线';sky.renderOrder=-12;scene.add(sky);
        const stars=[],colors=[];
        for(let i=0;i<3100;i++){
            const a=random()*2*P,y=.129+random()*.87,r=Math.sqrt(1-y*y);
            const x=Math.sin(a)*r,z=-Math.cos(a)*r;
            if(Math.hypot(x+.236,y-.389,z+.891)<.068)continue;
            const l=(.09+random()**4*.91)*Math.min(1,y*4);
            stars.push(100*x,100*y,100*z);colors.push(l*.78,l*.91,l);
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        const starfield=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:1.25,sizeAttenuation:false,
            fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
        starfield.renderOrder=-10;sky.add(starfield);
        const image=new T.WebGLRenderTarget(320,240),reflected=new T.PerspectiveCamera(),forward=new V(),live={value:0};
        const water=new T.Mesh(new T.PlaneGeometry(290,290).rotateX(-P/2),new T.ShaderMaterial({
            uniforms:{grain:sampler,t:time,mirror:{value:image.texture},live},vertexShader:vertex,
            fragmentShader:base+`
            uniform sampler2D mirror;uniform float live;varying vec4 clip;
            void main(){
                vec2 p=w.xz;
                float dist=distance(w,cameraPosition);
                vec3 view=normalize(w-cameraPosition);
                vec2 ray=normalize(view.xz+vec2(.00001));
                float longWave=sin(p.y*2.7+.47*sin(p.x*.46)+t*.79);
                float sea=field(vec2(.83*p.x,5.2*p.y+longWave-t*.91));
                float crossWind=n(vec2(p.x*2.3+t*.49,p.y*13.+sea+t*.6));
                float slope=(sea-.5)*1.53+.33*(crossWind-.5)+.078*longWave;
                vec2 uv=clip.xy/clip.w*.5+.5;
                vec2 jitter=vec2(.042*(sea-.5),.144*slope)*(1.-.83*smoothstep(13.,65.,dist));
                vec3 mirrored=texture2D(mirror,clamp(vec2(1.-uv.x,uv.y)+jitter,.002,.998)).rgb;
                vec3 lake=mix(vec3(.024,.093,.151),vec3(.076,.289,.352),sea*sea);
                float grazing=1.-smoothstep(.0,.64,abs(view.y));
                lake+=vec3(.017,.059,.082)*grazing;
                lake=mix(lake,pow(mirrored,vec3(.69))*vec3(.72,.8,.96),(.31+.36*grazing)*live);
                float lane=abs(ray.x+.256+.18*slope);
                float silver=exp(-lane*13.)*max(0.,-ray.y);
                float glint=smoothstep(.23,.4,slope);
                lake+=silver*vec3(.54,.73,.82)*(.08+1.45*glint)*grazing;
                lake+=vec3(.056,.145,.17)*glint;
                lake=mix(lake,farSea(view.y),smoothstep(64.,106.,dist));
                gl_FragColor=vec4(lake,1.);
            }`
        }));
        water.position.y=datum;water.name='月湾 · 海面';scene.add(water);
        function reflect(renderer,root,cam){
            const p=cam.position;
            if(p.x< -5&&p.x> -17&&p.z<2.7&&p.z> -7){live.value=0;return}
            const width=Math.min(512,renderer.domElement.width);
            image.setSize(width,Math.round(width/cam.aspect));
            reflected.copy(cam,false);reflected.position.y=2*datum-p.y;
            cam.getWorldDirection(forward);forward.y*=-1;
            reflected.up.copy(cam.up).applyQuaternion(cam.quaternion);reflected.up.y*=-1;
            reflected.lookAt(forward.add(reflected.position));
            const before=renderer.getRenderTarget();
            sky.position.copy(reflected.position);water.visible=false;
            try{renderer.setRenderTarget(image);renderer.render(root,reflected);live.value=1}
            finally{water.visible=true;sky.position.copy(p);renderer.setRenderTarget(before)}
        }
        function update(t,weather,dt){
            time.value=t;
            const amount=weather==='rain'?.92:weather==='snow'?.61:0;
            cloud.value=dt?T.MathUtils.damp(cloud.value,amount,2,dt):amount;
            starfield.material.opacity=1-cloud.value;
        }
        return {reflect,sky,update};
    }
    return {ocean,datum};
})();
