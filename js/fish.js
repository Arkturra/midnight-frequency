// Animate the original 64 × 64 atlas. Only the face island changes.
const Fish=(()=>{
    const T=THREE;
    const moods=['自然','灿笑','俏皮','星眸','鼓腮'];
    function draw(g,skin,mood,blink){
        g.imageSmoothingEnabled=false;
        g.drawImage(skin,0,0);
        const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
        const ink='#5b4438',skinTone='#dcc4bc',red='#9b240a',rose='#c76353';
        const pixels=(x,y,rows,palette)=>{
            for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++)
                if(palette[row[i]])dot(x+i,y+j,1,1,palette[row[i]]);
        };
        if(mood) {
            dot(13,10,7,6,skinTone);
            for(let x of [5,23]){
                dot(x,11,5,2,'#d58f7c');
                for(let i=0;i<3;i++) dot(x+2*i,11,1,1,'#b96b63');
            }
            if(mood===4){
                for(const x of [4,21])dot(x,12,8,2,rose);
                pixels(13,10,['#.....#','.#####.','..###..'],{'#':ink});
            }else if(mood===2){
                pixels(13,11,['#..#..#','.##.##.','...++..','...++..'],{'#':ink,'+':rose});
            }else{
                pixels(13,10,['#######','#.....#','##+++##','.#####.','..###..'],{'#':red,'+':rose});
            }
        }
        for(const [i,x] of [4,21].entries()){
            if(blink===2 || (mood===2&&i===1) || mood===1) {
                dot(x-1,2,10,8,skinTone);
                if(blink===2)g.drawImage(skin,x-1,42,10,5,x-1,5,10,5);
                else if(mood===1) pixels(x,4,['..####..','.######.','##....##','#......#'],{'#':ink});
                else pixels(x,4,['......##','...####.','.####...','...####.','......##'],{'#':ink});
            }else if(mood===3) {
                pixels(x,4,['..####..','.##*###.','.#***##.','*******#','.#***#*.','.##*##..'],{'#':'#563e56','*':'#ffe883'});
                dot(x+3,7,1,1,'#fffef0');
            }else if(mood===4){
                dot(x-1,2,10,8,skinTone);
                dot(x+2,5,4,4,'#433346');dot(x+2,5,1,1,'#fff9d9');
                dot(x+(i?0:4),3,4,1,ink);
            }
            if(blink===1){
                g.drawImage(g.canvas,x-1,2,10,8,x-1,6,10,4);
                dot(x-1,2,10,4,skinTone);
            }
        }
    }
    // Both ear fins have a fixed root inside the hair and one flexible outer tip.
    // Keep the headband, bow and hair on their own, completely stationary islands.
    function ears(verts,rest,normal){
        const hinge=1.1662,mid=1.47,baseY=2.27;
        const movable=verts.filter(i=>Math.abs(rest[3*i])>hinge);
        function flex(t){
            if(t<=0||t>=.45)return 0;
            // Brief downward lag, a brighter lift, then a small damped return.
            const strength=.26+.68*T.MathUtils.smoothstep(t,0,.14);
            return -strength*Math.sin(t*26)*Math.exp(-5.5*t)*(1-T.MathUtils.smoothstep(t,.219,.45));
        }
        let bent=false;
        return (age,pos,norm)=>{
            if(!bent&&age>=.29)return; // Stepping off a ledge isn't a jump.
            const bend=flex(age),tip=bend+.44*flex(age-.021);
            bent=!!(bend||tip);
            const c=Math.cos(bend),s=Math.sin(bend),ct=Math.cos(tip),st=Math.sin(tip);
            for(const i of movable){
                const j=i*3,side=Math.sign(rest[j]),x=Math.abs(rest[j]),y=rest[j+1]-baseY;
                const outer=x>1.7,a=outer?ct:c,b=outer?st:s;
                const dx=(outer?mid:x)-hinge,end=outer?x-mid:0;
                pos.setXYZ(i,side*(hinge+dx*c+end*a-y*b),baseY+dx*s+end*b+y*a,rest[j+2]);
                norm.setXYZ(i,normal[j]*a-side*normal[j+1]*b,normal[j+1]*a+side*normal[j]*b,normal[j+2]);
            }
        };
    }
    // The supplied mesh has one joint per arm. Bend its two sleeve sections
    // at the shared elbow ring, keeping the original hands and their UVs.
    function seatedArms(joints,rest,normal){
        const V=T.Vector3,poses=new Map();
        // Local elbow and palm centres. The school desk, computer desks and
        // chess table all have different edge distances and heights.
        const targets={
            lap:  [[.684,1.133,.418],[.364,.889,.837]],
            desk: [[.646,1.441,.488],[.412,1.539,1.018]],
            chess:[[.652,1.363,.431],[.45,1.371,.991]],
            pc:   [[.622,1.489,.636],[.412,1.716,1.374]],
            home: [[.617,1.592,.631],[.417,1.94,1.282]]
        };
        function bend([mid,end]){
            const pose=[];
            for(const [joint,side] of [[1,1],[2,-1]]){
                const at=([x,y,z])=>new V(side*x,y,z);
                const shoulder=at([.478,1.47,.084]),elbow=at(mid),palm=at(end);
                function aim(a,b){
                    const {x,y,z}=b.clone().sub(a);
                    const yaw=-side*Math.atan2(z,x*side),roll=side*Math.atan2(y,Math.hypot(x,z));
                    return new T.Quaternion().setFromEuler(new T.Euler(0,yaw,roll,'YXZ'));
                }
                const upper=aim(shoulder,elbow),lower=aim(elbow,palm);
                const hinge=upper.clone().slerp(lower,.5);
                for(const i of joints[joint]){
                    const j=3*i,x=Math.abs(rest[j]);
                    const q=x<.7?upper:x<1.06?hinge:lower;
                    const center=x<.889?new V().lerpVectors(shoulder,elbow,(x-.478)/.411):
                        new V().lerpVectors(elbow,palm,(x-.889)/.481);
                    const p=new V(0,rest[j+1]-1.47,rest[j+2]).applyQuaternion(q).add(center);
                    const n=new V().fromArray(normal,j).applyQuaternion(q);
                    pose.push({i,p,n});
                }
            }
            return pose;
        }
        return (kind,pos,norm)=>{
            const key=targets[kind]?kind:'lap';
            if(!poses.has(key))poses.set(key,bend(targets[key]));
            for(const {i,p,n} of poses.get(key)){
                pos.setXYZ(i,p.x,p.y,p.z);
                norm.setXYZ(i,n.x,n.y,n.z);
            }
        };
    }
    // Integrate the tangent down the original mesh rings. Fins rotate with the last ring.
    function tail(verts,rest,normal){
        const rings=new Map();
        for(const i of verts){
            const d=Math.min(2.586314,Math.max(0,-rest[3*i+2]-.359693));
            if(!rings.has(d)) rings.set(d,{d,indices:[],rot:new T.Matrix4()});
            rings.get(d).indices.push(i);
        }
        const ordered=[...rings.values()].sort((a,b)=>a.d-b.d);
        const tangent=new T.Vector3(),center=new T.Vector3(),p=new T.Vector3(),angles=new T.Euler();
        return (time,walk,weight,pos,norm,seated=false,resting=null)=>{
            const side=resting?.side;
            center.set(0,.83,-.359693);
            let last=0;
            for(const {d,indices,rot} of ordered){
                const f=d/2.586314;
                const turn=side?side*(1.42+(resting.desk?.52:1.12)*f+.09*Math.sin(time*.0024)*f):
                    (seated?1.31:.86)*f+.27*Math.sin(time*.0024-f*2.4)*f+.35*weight*Math.sin(walk*.75-2.8*f)*f;
                const lift=side?.15+.095*f*Math.sin(time*.0022-f*2):
                    -.29*Math.sin(Math.PI*f*1.46)+.31*f*f+.19*f*Math.sin(time*.0031-f*2.4);
                rot.makeRotationFromEuler(angles.set(lift,-turn,0,'YXZ'));
                tangent.set(0,0,-(d-last)).applyMatrix4(rot);
                center.add(tangent);
                last=d;
                for(const i of indices){
                    p.fromArray(rest,i*3);p.y-=.83;p.z+=d+.359693;
                    p.applyMatrix4(rot).add(center);
                    pos.setXYZ(i,p.x,p.y,p.z);
                    p.fromArray(normal,i*3).applyMatrix4(rot);
                    norm.setXYZ(i,p.x,p.y,p.z);
                }
            }
        };
    }
    return {draw,moods,ears,tail,seatedArms};
})();
