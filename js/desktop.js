// A 4:3 CRT texture and a single refractive transition from glass to grass.
const Desktop=(()=>{
    const T=THREE,{canvas,rect,text,path,tex}=Art;
    function gradient(g,a,b,stops){
        const s=g.createLinearGradient(0,a,0,b);
        stops.forEach((c,i)=>s.addColorStop(i/(stops.length-1),c));return s;
    }
    function drop(g,x,y,r){
        g.save();g.translate(x,y);g.scale(r,r);
        g.beginPath();g.moveTo(0,-1.28);g.bezierCurveTo(-.16,-.77,-.87,-.22,-.82,.31);
        g.bezierCurveTo(-.73,1.42,.79,1.31,.81,.31);g.bezierCurveTo(.82,-.18,.25,-.84,0,-1.28);
        g.fillStyle=gradient(g,-1.2,1,['#ffffffbd','#54daffac','#086cdeeb','#b3ffff']);g.fill();
        g.strokeStyle='#edffff';g.lineWidth=.064;g.stroke();
        g.fillStyle='white';g.beginPath();g.ellipse(-.27,-.15,.14,.36,.55,0,7);g.fill();g.restore();
    }
    // A pixel-painted daytime counterpart to the walkable hills.
    function bliss(g){
        const rnd=Horizon.random(9582);
        rect(g,0,0,384,288,gradient(g,0,167,['#0c4cc6','#1881ee','#64c2fa','#d3e5f1']));
        for(const [x,y,s] of [[-7,61,1],[49,41,.52],[129,77,.75],[159,90,.39],[290,34,.94],[334,61,1],[405,83,.9],[60,115,.48],[309,130,.62],[211,107,.33],[242,120,.21],[380,105,.46]]){
            for(let j=0;j<90;j++){
                const u=rnd()*2-1,h=1-u*u;
                const xx=x+u*69*s,yy=y+s*(rnd()*7-rnd()*27*h),r=s*(2+rnd()*14*h);
                const c=g.createRadialGradient(xx,yy,0,xx,yy,r*1.38);
                c.addColorStop(0,yy<y-6*s?'#ffffffee':'#d8edff77');c.addColorStop(.67,'#ffffff9b');c.addColorStop(1,'#f7fbff00');
                rect(g,xx-r*1.5,yy-r*1.35,r*3,r*2.64,c);
            }
        }
        path(g,[[250,171],[295,147],[307,152],[330,139],[354,148],[374,141],[384,147],[384,194],[250,198]],'#456489',true);
        const hill=x=>150+17*Math.sin(x/93-2.95)+.026*x+3*Math.sin(x/48+2.2);
        const green=gradient(g,131,288,['#a1cd32','#85c21d','#58a30c','#236812','#275309']);
        for(let x=0;x<384;x++){
            const y=hill(x);
            rect(g,x,y,1,288-y,green);
            for(let i=0;i<132;i++){
                const t=rnd();
                rect(g,x,y+t*150,1,1+t*rnd(),rnd()<.53?'#123e111d':'#fff62924');
            }
        }
        for(const [x,y,r] of [[326,210,95],[258,257,94],[15,271,100]]){
            const shade=g.createRadialGradient(x,y,0,x,y,r);
            shade.addColorStop(0,'#04322073');shade.addColorStop(1,'#053d2200');
            g.save();g.translate(x,y);g.scale(1,.29);rect(g,-r,-r,r*2,r*2,shade);g.restore();
        }
    }
    function background(g){
        bliss(g);
        rect(g,0,269,384,19,gradient(g,269,288,['#86c9ff','#1962df','#285be0','#0846bc']));
        rect(g,327,270,57,18,gradient(g,270,288,['#39cfff','#0797e7','#0b7acd']));
        g.save();g.beginPath();g.roundRect(-4,269,65,20,7);g.clip();
        rect(g,0,269,62,20,gradient(g,269,289,['#a2f97c','#3eaa37','#3ea737','#13761f']));g.restore();
        for(let i=0;i<4;i++)rect(g,5+7*(i%2),273+Math.floor(i/2)*6,6,5,['#f8562f','#b1ec40','#2d87ff','#ffce25'][i]);
        text(g,'开始',24,283,12,'#07441a');text(g,'开始',23,282,12,'white');
        text(g,'00:17',347,282,11,'white',false);
        for(let i=0;i<3;i++)rect(g,334+i*3,282-i*3,2,2+i*3,'white');
        for(const [i,label] of ['我的电脑','收件箱','回收站'].entries()){
            const y=11+45*i;
            if(!i){
                rect(g,14,y,21,17,'#dce1d8');rect(g,16,y+2,16,11,'#2679bc');rect(g,16,y+17,19,3,'#aab4b7');
            }else if(i===1){
                rect(g,13,y+2,23,16,'#fff4c7');path(g,[[13,y+3],[24,y+13],[35,y+3]],'#a97c43',false,2);
            }else{
                path(g,[[16,y],[33,y],[30,y+20],[19,y+20]],'#e4edee',true);text(g,'♻',18,y+15,12,'#32925a');
            }
            text(g,label,26-label.length*5,y+32,10,'#102854');text(g,label,25-label.length*5,y+31,10,'#fff');
        }
        drop(g,212,117,14);
        text(g,'视窗彼岸',192,147,11,'#11377a');text(g,'视窗彼岸',191,146,11,'white');
    }
    let map,back,last=-1;
    function desktop(){
        if(!map){
            back=canvas(384,288,background);
            map=tex(canvas(384,288,()=>{}));cursor(0);
        }
        return map;
    }
    function cursor(t){
        const f=Math.floor(t*42);
        if(f===last)return;last=f;
        const g=map.image.getContext('2d'),u=T.MathUtils.smoothstep(t,.63,1.38);
        g.drawImage(back,0,0);
        if(t>1.4){
            rect(g,188,95,49,57,'#093ea981');
            drop(g,212,117,14);
            for(const time of [1.4,1.62]){
                const q=(t-time)/.48;
                if(q<0||q>1)continue;
                g.strokeStyle='rgba(225,255,255,'+(1-q)+')';g.lineWidth=1.6;
                g.beginPath();g.arc(212,117,5+q*37,0,7);g.stroke();
            }
        }
        const x=Math.round(304-92*u),y=Math.round(202-85*u-17*Math.sin(u*Math.PI));
        const points=[[0,0],[0,15],[4,11],[7,18],[10,16],[7,10],[13,10],[0,0]].map(([a,b])=>[a+x,b+y]);
        path(g,points,'#081934',false,2);path(g,points,'white',true);
        map.needsUpdate=true;
    }
    function portal(camera,level){
        const from=camera.clone(),view=camera.clone(),target=new T.WebGLRenderTarget(1,1),quad=new T.Scene();
        const [x,z]=level.point('desk',-.35,-3.259),spec=Layout.config.levels.roof?.desk;
        const yaw=T.MathUtils.degToRad(spec?.angle||0);
        const center=new T.Vector3(x,(spec?.y||0)+1.586*(spec?.sy||1),z);
        const end=center.clone().add(new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(.812*(spec?.sy||1)));
        const aim=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
        const phase={value:0};
        const surf=new T.ShaderMaterial({uniforms:{img:{value:target.texture},phase},depthTest:false,depthWrite:false,transparent:true,
            vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
            fragmentShader:`
            varying vec2 v;uniform sampler2D img;uniform float phase;
            void main(){
                vec2 center=vec2(.54,.564),p=(v-center)*vec2(1.333,1.);
                float r=length(p);
                float t=phase;
                float ring=sin(r*69.-t*32.)*exp(-8.*abs(r-t*.64));
                float wave=ring+.63*sin(54.*r-t*26.)*exp(-8.*abs(r-t*.56+.13));
                float s=smoothstep(.095,1.41,t);
                vec2 dir=p/max(r,.0001);
                vec2 uv=center+(v-center)*(1.-s*.71)+dir*wave*.042;
                vec3 col=texture2D(img,uv).rgb;
                col.r=texture2D(img,uv+dir*(.008*wave+s*.012)).r;
                col.b=texture2D(img,uv-dir*(.009*wave+s*.01)).b;
                float edge=r-.92*s;
                col+=vec3(.21,.79,1.)*(wave*.35+exp(-13.*abs(edge))*smoothstep(.0,.2,t));
                col=mix(col,vec3(.14,.68,.92),s*.58);
                gl_FragColor=vec4(col,smoothstep(-.143,.026,edge));
                #include <colorspace_fragment>
            }`});
        const mesh=new T.Mesh(new T.PlaneGeometry(2,2),surf);mesh.frustumCulled=false;quad.add(mesh);
        function bedroom(renderer,scene,elapsed){
            cursor(elapsed);
            const f=T.MathUtils.smoothstep(elapsed,0,.89);
            view.position.lerpVectors(from.position,end,f);
            view.quaternion.slerpQuaternions(from.quaternion,aim,f);
            view.fov=T.MathUtils.lerp(from.fov,54,f);view.updateProjectionMatrix();
            level.sky.position.copy(view.position);
            if(elapsed<1.72){renderer.render(scene,view);return true}
            target.setSize(renderer.domElement.width,renderer.domElement.height);
            renderer.setRenderTarget(target);renderer.render(scene,view);renderer.setRenderTarget(null);
            cursor(0);return false;
        }
        return {bedroom,overlay(renderer,t){
            phase.value=t;
            const clear=renderer.autoClear;
            renderer.autoClear=false;renderer.render(quad,view);renderer.autoClear=clear;
        },dispose(){target.dispose();mesh.geometry.dispose();surf.dispose()}};
    }
    return {desktop,portal,drop,bliss};
})();
