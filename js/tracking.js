// Survey cameras are mounted at fixed world coordinates (x, z, height).
// Pan, tilt and the lens follow 小鱼, while each camera base stays put.
const Tracking=(()=>{
    const T=THREE;
    const banks={
        landingRiver:[380,[20.84,10.93,4.52],[15.66,11.27,4.41]],
        landingBay:[382,[-3.18,6.44,4.41],[2.18,6.17,4.62]],
        quay:[340,...[-17.1,-12,-6.8,.4,7.4,13,18.8].flatMap(x=>[[x,4.69,3.83],[x,11.74,4.51]])],
        laundry:[354,[-16.42,2.35,3.59],[-5.6,2.32,3.38],[-15.04,-6.27,3.47],
            [-5.8,-6.28,3.63],[-10.23,-6.26,3.41],[-10.71,2.54,3.07]],
        pier:[360,[-1.85,2.19,3.55],[1.66,1.96,3.82],[-2.03,-4.6,3.54],[2.13,-6.68,4.17],
            [-1.79,-11.27,3.46],[1.64,-13.01,4.26],[-5.89,-14.77,3.6],[5.92,-14.67,3.2],
            [-5.9,-20.81,3.95],[5.75,-20.67,4.17],[.28,-21.05,3.58]],
        wheel:[371,[12.74,2.71,3.61],[17.35,2.12,3.87],[12.67,-4.57,4.1],[17.33,-4.51,3.54],
            [12.79,-9.71,4.58],[17.26,-9.19,4.05],[10.55,-13.96,3.9],[19.49,-13.56,4.16]],
        grass:[180,...Array.from({length:9},(_,i)=>Array.from({length:10},(_,j)=>{
            const x=i*10-40,z=j*9.8-42;
            return [x,z,Horizon.height(x,z)+4.4];
        })).flat().filter(([x,z])=>!Aero.inside(x,z))],
        atrium:[300,[-6.8,-7.55,3.86],[6.8,-7.55,3.86],[0,-12,4.2],[10,-16,4.12],[-10,-16,4.12],
            [-4,-22,4.1],[4,-22,4.1],[0,-28.5,3.9],[-13.4,-13.7,4.7],[-15.1,-25.3,4.55],
            [14.54,-7.05,4.02],[17.43,-14.39,4.36]],
        deck:[310,[0,-19,8.1],[6,-16,7.2],[-6,-16,7.2],[7.82,-24.3,7.45],[-7.82,-24.3,7.45],[0,-28.5,7.19]],
        terrace:[320,[0,-18,11.87],[5,-16,11.18],[-5,-16,11.18],[6.9,-23.3,11.58],[-6.9,-23.3,11.58],
            [10.6,-18.2,11.1],[-10.6,-18.2,11.1],[0,-28.5,11.42]],
        store:[132,[-41.21,-3.96,3.51],[-22.73,-4.14,3.59],[-33.03,-4.02,3.43],
            [-38.76,-12.95,3.67],[-22.66,-14.41,3.77],[-31.97,-14.88,3.83],[-34.33,-8.81,3.54],[-29.69,-9.49,3.19]],
        toys:[430,[-40.63,-15.61,7.82],[-34.04,-16.06,8.02],[-24.348,-12.2,8.27],
            [-23.25,-4.13,7.92],[-32.92,-3.98,8.11],[-37.7,-6.27,7.94]],
        shopSteps:[440,[-40.74,-3.46,2.97]],
        shopLanding:[441,[-40.78,-9.11,6.31]],
        fountain:[140,[21.74,-3.65,3.51],[41.83,-16.11,3.46],[22.21,-15.92,4.39],
            [29.79,-3.72,3.93],[36.42,-4.03,3.62],[26.74,-10.34,3.46]],
        // The trees overhang most of the outer pavement. Keep its clear gaps.
        extension:[149,...[-44,-37,-30,-23,-17,17,23,30,37,44].map(x=>[x,-1.86,4.43]),
            ...[-44,-30,30,44].map(x=>[x,12.14,4.36])],
        garden:[126,[-4.57,-9.19,3.42],[4.45,-5.64,3.1],[4.32,-9.57,2.89]],
        arbor:[129,[-4.39,4.54,2.53],[-4.22,7.92,2.7],[4.53,4.49,2.68],[4.51,8.15,2.88]],
        school:[80,[-26.38,-13.56,3.37],[-10.6,-22.1,3.43],[-11.16,-13.53,3.48],[-26.46,-22.15,3.55]],
        court:[84,[-26.22,-10.53,3.68],[-10.28,-12.56,3.67],[-9.05,-5.92,4.35],[-14.63,5.87,5.36],[-19.04,-8.43,4.76]],
        film:[91, [8.73,-5.84,3.41],[19.28,-14.06,3.51],[19.23,-5.54,3.55],[8.94,-14.16,3.53]],
        lane:[95,[-5.54,-18.37,3.83],[7.33,-9.3,4.56],[6.01,-.84,4.71],[-5.99,3.81,5.31],[-6,-15,4.21]],
        estate:[102,[9.01,-4.14,3.7],[19.21,-4.36,3.8],[16.61,6.89,4.7],[21.55,.41,2.72],[29.42,-3.46,2.61]],
        path:[108,...[-29,-21,-13,-5,3,11,19,27].map(x=>[x,17.69,4.17]),
            ...[-29,-21,-13,-5,3,19,27].map(x=>[x,8.3,4.82])],
        avenue:[10,[2.92,10.3,4.5],[-12.3,-1.38,4.1],
            [-3,-1.24,4.5],[4.8,-1.32,4.2],[11.94,-1.53,4.3],[18.36,4.8,5.38],
            [4.9,10.48,3.4],[10.3,9.02,2.78],[13.79,9.52,3.32],[-18.24,-.54,3.54]],
        cafe:[23,[-15.38,-5.92,3.687],[-6.63,-11.5,3.53],[-10.13,-3.84,3.65],[-11.79,-11.62,3.38]],
        records:[27,[4.49,-3.61,3.39],[-4.36,-10.81,3.47],[-3.08,-3.66,3.26],[3.81,-10.5,3.42]],
        arcade:[31,[6.62,-3.97,3.58],[14.78,-11.34,3.49],[14.85,-3.9,3.58],[7.39,-10.16,3.75]],
        home:[35,[4.42,3.23,3.35],[-4.34,-3.9,3.31],[-4.33,3.4,3.35],[4.42,-4.21,3.32]],
        sky:[39,[5.61,3.48,4.25],[5.57,-4.12,4.16],[10.64,8.19,4.5],[18.83,-1.25,4.65],
            [20.36,3.57,4.76],[12.9,-9.44,4.31],[16.37,8.04,4.21],[5.77,-8.85,4.17]],
        hall:[47,[-2.54,12.6,3.52],[3.82,9.84,3.43],[-2.56,3.08,2.78],[3.54,-1.95,3.52],
            [-2.62,-3.86,3.56],[3.86,-12,3.47],[-2.62,-14.72,3.52],[3.71,-21.61,3.51],[-2.62,-23,3.57]],
        workshop:[56,[-5.53,-5.78,3.4],[-15,-12.29,3.47],[-5.35,-12.38,3.46],[-14.34,-5.56,3.58]],
        booth:[64,[-5.66,-24.55,3.38],[5.87,-30.75,3.36],[5.21,-24.63,3.45]],
        passage:[68,[4.99,-20.54,3.26],[12.25,-16.52,3.31],[11.81,-20.27,3.47]],
        south:[67,[4.94,-7.65,3.42],[12.15,-10.38,3.43],[11.9,-7.63,3.43]],
        deep:[79,[-4.36,18.6,3.67],[2.14,11.7,2.57],[-2.04,6.42,2.66],[2.15,.42,2.41],
            [-2.05,-5.34,2.57],[2.14,-11.71,2.51],[-4.63,-13.28,3.34]],
        moon:[86,[3.16,-13.11,2.97],[-5.5,-13.5,3.49],[-5.53,-21.23,3.86],[2.29,-21.5,3.54]],
        gifts:[90,[3.46,-13.1,3.47],[10.89,-12.83,3.69],[10.93,-20.79,3.69],[3.22,-19.6,2.6]],
        platform:[71,[13.03,-14.68,3.36],[18.56,-28.91,3.49],[13.04,-28.84,3.3],[18.73,-15.05,3.36],
            [13.26,-21.82,3.35],[18.88,-6.47,3.62],[13.07,-6.57,3.51]]
    };
    function sector(s){
        const {floor,x,z}=s;
        if(floor==='harbor'){
            if(Harbor.indoors(x,z))return 'laundry';
            if(z>10.65&&Math.abs(x-Skiff.stops.harbor.x)<2.18)return 'landingBay';
            return z>=3?'quay':x>9?'wheel':'pier';
        }
        if(floor==='aero')return !Aero.inside(x,z)?'grass':Aero.ground(s)>6.3?'terrace':s.deck||Aero.ground(s)>1.82?'deck':'atrium';
        if(floor==='ocean')return z>=-12?'deep':x>3.23?'gifts':'moon';
        if(floor==='river'){
            if(z>14.71&&Math.abs(x-Skiff.stops.river.x)<2.46)return 'landingRiver';
            if(z>=7.8)return 'path';
            if(x< -8)return z< -13?'school':'court';
            if(x>8)return z< -5?'film':'estate';
            return 'lane';
        }
        if(floor==='street'){
            if(z>=-3)return Math.abs(x)>18.7?'extension':'avenue';
            return x<-21?'store':x>20?'fountain':x<-5?'cafe':x>5?'arcade':'records';
        }
        if(floor==='roof')return x>=5?'sky':z< -5?'garden':z>4?'arbor':'home';
        if(x>=Station.platform.west)return 'platform';
        if(z < -24)return 'booth';
        if(x>4.5 && z< -13)return 'passage';
        return x < -4.5?'workshop':x>4.5?'south':'hall';
    }
    // Overhead obstacles can hide the player even when the pavement is clear.
    const ray=new T.Ray(),hit=new T.Vector3();
    function overhead(group){
        const boxes=[...(group.userData.sightBlocks||[])];
        group.updateWorldMatrix(true,true);
        group.traverseVisible(mesh=>{
            if(mesh.userData.canopy)boxes.push(new T.Box3().setFromObject(mesh).expandByScalar(.18));
        });
        return boxes;
    }
    function framing(d){
        return Math.abs(d-6.8)+Math.max(0,3.7-d)*3.8;
    }
    function obscured([x,z,y],px,pz,blocks,lift,blocked){
        const dx=px-x,dz=pz-z;
        ray.origin.set(x,y,z);
        ray.direction.set(dx,lift+1.18-y,dz).normalize();
        for(const box of blocks){
            if(box.containsPoint(ray.origin)||(ray.intersectBox(box,hit)&&hit.distanceToSquared(ray.origin)<dx*dx+dz*dz+(lift+1.18-y)**2))return true;
        }
        // Prefer a clear line to the face and chest, including over low furniture.
        for(let i=1;i<24;i++){
            const f=i/24,h=y+(lift+.82-y)*f;
            if(!Station.canWalk(x+dx*f,z+dz*f,.082,h)||blocked?.(x+dx*f,h,z+dz*f))return true;
        }
        return false;
    }
    function create(){
        const focus=new T.Vector3(),goal=new T.Vector3();
        let bank,base,contender,age,elapsed,stable;
        let lastX,lastZ,vx,vz,yaw=0;
        function reset(){
            bank=base=contender=null;
            elapsed=age=stable=vx=vz=0;
        }
        reset();
        function choose(s,camera,blocks,next,lift,barrier,stairs){
            const oldDistance=base?Math.hypot(s.x-base[0],s.z-base[1]):0;
            const blocked=base&&obscured(base,s.x,s.z,blocks,lift,barrier);
            // On a switchback the nearest corner changes twice at the turn.
            // Keep the current landing in view until the next run hides it.
            if(stairs&&base&&!blocked&&(stairs.includes(base)||Stairwell.atEntry(stairs))){
                contender=null;stable=0;return;
            }
            const aheadX=s.x+.72*vx,aheadZ=s.z+.72*vz;
            const moving=Math.hypot(vx,vz)>.6&&Station.canWalk(aheadX,aheadZ);
            const tooClose=base&&Math.min(oldDistance,Math.hypot(base[0]-aheadX,base[1]-aheadZ))<2.25;
            const urgent=blocked||tooClose;
            const leaving=bank!==next||oldDistance>11.5;
            // At a doorway or behind a wall we need a new angle sooner.
            const stairCut=(stairs||bank?.[0]>=406)&&blocked;
            const hold=stairCut?.16:urgent ? .98 : leaving ? 1.25 : 2.85;
            if(base&&age<hold){contender=null;stable=0;return}
            let best=Infinity,winner=null;
            for(let i=1;i<next.length;i++){
                const candidate=next[i],dx=candidate[0]-s.x,dz=candidate[1]-s.z;
                const d=Math.hypot(dx,dz);
                const hidden=candidate===base?blocked:obscured(candidate,s.x,s.z,blocks,lift,barrier);
                let score=framing(d)+(hidden?24:0);
                // Prefer a view that stays clear as the player runs.
                if(moving){
                    const ahead=Math.hypot(candidate[0]-aheadX,candidate[1]-aheadZ);
                    score+=.55*(framing(ahead)-framing(d));
                    if(!hidden&&obscured(candidate,aheadX,aheadZ,blocks,lift,barrier))score+=7;
                }
                if(candidate===base)score-=4.25;
                else if(base){
                    const dot=dx*(base[0]-s.x)+dz*(base[1]-s.z);
                    score+=1.1*(1-dot/Math.max(.01,d*oldDistance));
                }
                if(score<best){winner=candidate;best=score}
            }
            if(winner===base){contender=null;stable=0;return}
            // A brief loss of sight or a step back across a boundary is not a cut.
            if(contender!==winner){contender=winner;stable=0}
            else stable+=elapsed;
            const confirmation=stairCut?0:urgent ? .10 : leaving ? .20 : .32;
            if(base&&stable<confirmation)return;
            base=winner;bank=next;age=stable=0;contender=null;
            document.getElementById('stage').dataset.viewpoint=
                String(bank[0]+bank.indexOf(base)-1).padStart(2,'0');
            camera.position.set(base[0],base[2],base[1]);
        }
        function aim(view,offset,weight){
            const d=view.position.distanceTo(focus);
            const lens=T.MathUtils.clamp(T.MathUtils.clamp(59-(d-5)*3.1,36,68)+offset,26,88);
            view.fov+=weight*(lens-view.fov);
            view.updateProjectionMatrix();
            view.lookAt(focus);
            view.updateMatrixWorld();
        }
        function update(s,camera,dt,level,lift=0,ground=0){
            const shopping=s.floor==='street'&&s.x< -22&&s.z< -3;
            const stairs=shopping&&s.x< -39.42&&s.z> -14.75&&s.z< -4.08&&(ground>0||s.z> -6)?
                (s.z< -10.88?banks.shopLanding:banks.shopSteps):level.stairwell&&Stairwell.cameraBank(s.x,s.z,ground);
            const next=stairs||(shopping&&ground>4.6?banks.toys:s.floor==='flat'?Apartment.cameraBank(s.x,s.z):banks[sector(s)]);
            const blocks=level.viewBlocks??=overhead(level.group);
            age+=dt;elapsed+=dt;
            const old=base;
            if(base&&dt>0){
                vx=T.MathUtils.damp(vx,(s.x-lastX)/dt,6,dt);
                vz=T.MathUtils.damp(vz,(s.z-lastZ)/dt,6,dt);
            }
            lastX=s.x;lastZ=s.z;
            if(!base||elapsed>=(stairs?.05:.12)){
                choose(s,camera,blocks,next,stairs||shopping||s.floor==='aero'?lift:0,level.blocked,stairs);
                elapsed=0;
            }
            goal.set(s.x,.85+lift*(stairs||shopping||s.floor==='aero'?1:.55),s.z);
            focus.lerp(goal,old?1-Math.exp(-6.4*dt):1);
            // Cut directly to the new lens. Only ease zoom within a shot.
            aim(camera,s.fovOffset,old===base?1-Math.exp(-3.6*dt):1);
            const eye=camera.position;
            yaw=Math.atan2(focus.x-eye.x,eye.z-focus.z);
        }
        return {reset,update,get yaw(){return yaw}};
    }
    return {create};
})();
