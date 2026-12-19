// Seat anchors are authored with the furniture. Resolve edited and copied groups
// once per level so proximity, camera and pose all use the same world coordinates.
const Seating=(()=>{
    const T=THREE,PI=Math.PI,{clamp}=T.MathUtils;
    const places={bench:[-.656,0,.656],river:[-.635,0,.635],laundry:[-.936,.535],stool:[-.57,0,.57]};
    const front={desk:.071,pc:.235,home:.188,sofa:.054,chess:0,stool:0};
    function collect(source,overrides){
        const seats=[];
        function install(anchor,spec){
            if(spec?.deleted)return;
            const {kind,owner,x,y,z,yaw}=anchor;
            const sx=spec?.sx??1,sz=spec?.sz??1,sy=spec?.sy??1;
            const rotation=(spec?.angle||0)*PI/180,cr=Math.cos(rotation),sr=Math.sin(rotation);
            const a=Math.sin(yaw),b=Math.cos(yaw);
            const angle=rotation+Math.atan2(a*sz,b*sx);
            const offsets=places[kind]||[0];
            for(const offset of offsets){
                const forward=front[kind]??.164;
                const dx=(x-owner.x+offset*b+forward*a)*sx,dz=(z-owner.z-offset*a+forward*b)*sz;
                seats.push({id:spec?.id??owner.id,kind,angle,offset,
                    x:(spec?.x??owner.x)+dx*cr+dz*sr,z:(spec?.z??owner.z)-dx*sr+dz*cr,
                    y:(spec?.y??0)+sy*y,base:spec?.y??0});
            }
        }
        for(const a of source)install(a,overrides[a.owner.id]);
        for(const spec of Object.values(overrides)){
            if(!spec.id.startsWith('add-')||spec.deleted)continue;
            if(spec.source){
                for(const a of source)if(a.owner.id===spec.source)install(a,spec);
            }else if(spec.type==='bench'){
                install({kind:'stool',x:0,y:.541,z:0,yaw:0,owner:{x:0,z:0}},spec);
            }
        }
        return seats;
    }
    function nearest(level,state,ground){
        let result=null,best=Infinity;
        for(const p of level.seats){
            const dx=state.x-p.x,dz=state.z-p.z,d=dx*dx+dz*dz;
            if(d>=best||d>(p.kind==='sofa'?2.96:1.98)||Math.abs(ground-p.base)>.32)continue;
            // Check at shoulder level, over the chair back but below a doorway.
            let clear=true;
            for(let i=1;i<6;i++){
                if(!Station.canWalk(state.x-dx*i/6,state.z-dz*i/6,.015,ground+1.45)){
                    clear=false;break;
                }
            }
            if(clear){result=p;best=d}
        }
        return result;
    }
    function sit(p,level,state){
        const {x,y,z,kind,offset}=p;
        const home=kind==='home',screen=home&&level.point('desk',-.35,-3.259);
        const range=home?Math.hypot(screen[0]-x,screen[1]-z):Infinity;
        const atComputer=range<2.45;
        const side=offset>0?-1:1;
        const behind=(state.x-x)*Math.sin(p.angle)+(state.z-z)*Math.cos(p.angle)<0;
        // The wooden chair is angled slightly. Turn to the CRT if the keyboard
        // is in reach. A chair moved away in the editor uses the relaxed pose.
        const yaw=atComputer?Math.atan2(screen[0]-x,screen[1]-z):p.angle;
        const typing=atComputer&&range<1.14&&Math.cos(yaw-p.angle)>.88;
        const angle=typing?yaw:p.angle+(kind==='stool'&&behind?PI:0);
        const desk=kind==='desk'||kind==='pc'||kind==='chess'||typing;
        const keyboard=typing||kind==='pc';
        const lean=keyboard ? .109 : .042;
        const aim=new T.Vector3(x,y+.69,z);
        const start=kind==='portrait'?0:typing?-1.78:kind==='pc'?1.26:desk?1.08:.51;
        let orbit=start,tilt=typing?.22:desk?.31:.174,head=0,pitch=keyboard?-.176:desk?-.23:-.095;
        // Try both shoulders in cramped aisles. Shorten a view before it hits a
        // wall, a partition or another desk. Allow low tables below the lens.
        function reach(a,t,r){
            const u=Math.sin(angle+a)*Math.cos(t),v=Math.cos(angle+a)*Math.cos(t),h=Math.sin(t);
            for(let d=.29;d<r;d+=.139){
                const px=x+u*d,pz=z+v*d,py=aim.y+h*d;
                // The PC chair and the laundry bench have full-height collision
                // boxes even over the cushion. Start above our own backrest.
                const base=d<.76?Math.max(py-.08,p.base+1.414):py-.08;
                if(!Station.canWalk(px,pz,.067,base,Math.max(py+.08,base+.08))||level.blocked?.(px,py,pz))
                    return Math.max(.56,d-.16);
            }
            return r;
        }
        let best=0;
        for(const a of [start,-start,1.49,-1.49,.07,2.42,-2.42]){
            const rearPenalty=!typing&&Math.abs(a)>1.6 ? .8 : 0;
            const score=reach(a,tilt,3.86)-rearPenalty;
            if(score>best){best=score;orbit=a}
            if(best>=3.25)break;
        }
        const fixed=orbit;
        function look(dx,dy,first){
            if(first){
                head=clamp(head-dx,-1.71,1.71);
                pitch=clamp(pitch-dy,-1.14,1.05);
            }else{
                const next=clamp(tilt+dy,-.19,.88);
                // Stop at a wall or CRT instead of pushing the camera inside the head.
                if(reach(orbit-dx,next,1.84)>=1.84){orbit-=dx;tilt=next}
                else if(reach(orbit,next,1.84)>=1.84)tilt=next;
            }
        }
        function view(camera,actor,shadow,s){
            actor.position.set(x,y-.142,z);actor.rotation.set(lean,angle,0,'YXZ');
            actor.scale.setScalar(.384);actor.visible=true;
            shadow.visible=true;shadow.position.set(x,p.base+.026,z);
            shadow.scale.setScalar(.94);shadow.rotation.set(0,0,0);shadow.material.opacity=.58;
            const portrait=kind==='portrait'&&s.monitor;
            const lens=clamp((s.first?72:portrait?41:58)+s.fovOffset,34,95);
            if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
            if(s.first){
                // Looking down rolls the eye forward over the hands, keeping
                // the collar behind the near edge of the frame.
                const nod=T.MathUtils.smoothstep(-pitch,.27,1.14);
                const u=Math.sin(angle+head),v=Math.cos(angle+head);
                camera.position.set(x+.045*Math.sin(angle)+.236*nod*u,
                    y+(keyboard?.97:1.03)-.056*nod,z+.045*Math.cos(angle)+.236*nod*v);
                camera.lookAt(camera.position.x+u*Math.cos(pitch),
                    camera.position.y+Math.sin(pitch),camera.position.z+v*Math.cos(pitch));
            }else if(portrait){
                // Fixed studio lens, level with the eyes and square to the backdrop.
                const d=reach(0,.105,2.31);
                camera.position.set(x+d*Math.sin(angle),y+.963,z+d*Math.cos(angle));
                camera.lookAt(x,y+.916,z);
            }else{
                const a=s.monitor?fixed:orbit,t=s.monitor?.383:tilt;
                const d=reach(a,t,s.monitor?5.3:3.74);
                camera.position.set(x+d*Math.sin(angle+a)*Math.cos(t),aim.y+d*Math.sin(t),z+d*Math.cos(angle+a)*Math.cos(t));
                camera.lookAt(aim);
            }
        }
        return {view,look,side,desk,kind:home&&!typing?'lap':kind,atComputer,seat:p};
    }
    return {collect,nearest,sit};
})();
