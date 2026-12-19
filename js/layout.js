// A versioned layout overlay shared by the game and the stand-alone editor.
// The original levels are never serialized. Only changed transforms and additions travel.
const Layout=(()=>{
    const T=THREE;
    const editor=!!document.getElementById('editorCanvas');
    const config=JSON.parse(document.getElementById('layout-data').textContent);
    const materials={brick:'红砖',plaster:'灰泥',oak:'橡木',planks:'木板',satin:'金属',patina:'旧铁',linen:'棉麻',roof:'水泥',ivory:'塑料',none:'纯色'};
    const props={wall:'砖墙',room:'平房',pillar:'圆柱',crate:'木箱',bench:'木凳',tree:'香樟树',lamp:'路灯',board:'广告牌',cube:'方块',floor:'地面'};
    const pins={street:['pc-14.02--6.24','disc','arc11--10.56'],roof:['radio','desk'],harbor:['laundryDrum','pierBell','wheelGate']};
    function base(id,name,x=0,z=0){
        return {id,name,x,z,y:0,angle:0,sx:1,sy:1,sz:1,solid:true};
    }
    function fresh(type,x,z){
        const material={wall:'brick',room:'plaster',pillar:'plaster',crate:'planks',cube:'plaster',bench:'oak',tree:'oak',lamp:'patina',board:'planks',floor:'planks'}[type]||'none';
        return {...base('add-'+crypto.randomUUID(),props[type]||'自定义模型',x,z),type,material,color:'#d3c5ae',solid:type!=='floor'};
    }
    const rad=n=>n*Math.PI/180;
    function set(node,spec){
        node.position.set(spec.x,spec.y,spec.z);
        node.rotation.y=rad(spec.angle);
        node.scale.set(spec.sx,spec.sy,spec.sz);
        node.visible=!spec.deleted;
        node.updateMatrixWorld(true);
    }
    // A thin wall described by its two end posts. Retain those points across editor transforms.
    function panel(ax,az,bx,bz,depth,h){
        const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),r=depth*.5;
        const bounds=[Math.min(ax,bx)-r,Math.max(ax,bx)+r,Math.min(az,bz)-r,Math.max(az,bz)+r,h];
        bounds.axes={cx:(ax+bx)*.5,cz:(az+bz)*.5,c:dx/len,s:-dz/len,w:len*.5,l:r};
        bounds.posts=[ax,az,bx,bz,depth];
        return bounds;
    }
    function collision(entry,spec){
        if(spec.deleted||!spec.solid)return [];
        const {x,z}=entry.home,c=Math.cos(rad(spec.angle)),s=Math.sin(rad(spec.angle));
        return entry.walls.map(wall=>{
            const [a,b,d,e,h,bottom=0]=wall;
            if(wall.posts){
                const [ax,az,bx,bz,depth]=wall.posts;
                const post=(px,pz)=>{
                    const u=(px-x)*spec.sx,v=(pz-z)*spec.sz;
                    return [spec.x+c*u+s*v,spec.z-s*u+c*v];
                };
                const bounds=panel(...post(ax,az),...post(bx,bz),depth*Math.max(spec.sx,spec.sz),h*spec.sy+spec.y);
                bounds[5]=spec.y;return bounds;
            }
            const u=((a+b)/2-x)*spec.sx,v=((d+e)/2-z)*spec.sz;
            const cx=spec.x+c*u+s*v,cz=spec.z-s*u+c*v;
            const w=(Math.abs(c)*(b-a)*spec.sx+Math.abs(s)*(e-d)*spec.sz)/2;
            const l=(Math.abs(s)*(b-a)*spec.sx+Math.abs(c)*(e-d)*spec.sz)/2;
            const bounds=[cx-w,cx+w,cz-l,cz+l,h*spec.sy+spec.y,bottom*spec.sy+spec.y];
            if(wall.surface)bounds.surface=wall.surface;
            if(wall.rise!==undefined)bounds.rise=wall.rise*spec.sy;
            if(Math.abs(s*c)>.00001||bounds.rise)
                bounds.axes={cx,cz,c,s,w:(b-a)*spec.sx/2,l:(e-d)*spec.sz/2};
            return bounds;
        });
    }
    function wrap(home,content,walls){
        const node=new T.Group();
        content.position.set(-home.x,0,-home.z);
        node.add(content);
        node.name=home.name;
        node.userData.pick=home.id;
        set(node,home);
        return {node,home,walls};
    }
    const textureCache=new Map();
    function imageTexture(uri){
        if(!uri?.startsWith('data:image/'))return null;
        if(!textureCache.has(uri)){
            const t=new T.TextureLoader().load(uri);
            t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;
            textureCache.set(uri,t);
        }
        return textureCache.get(uri);
    }
    function floats(b64){
        const s=atob(b64),buf=new Uint8Array(s.length);
        for(let i=0;i<s.length;i++)buf[i]=s.charCodeAt(i);
        return new Float32Array(buf.buffer);
    }
    function addition(spec,entries,assets){
        const home=base(spec.id,spec.name);
        if(spec.source){
            const source=entries.get(spec.source);
            if(!source)return null;
            const node=source.node.clone();
            node.userData.pick=spec.id;
            return {node,home:{...source.home,id:spec.id,name:spec.name},walls:source.walls};
        }
        const g=new T.Group(),walls=[];
        function mesh(geometry,x,y,z,color,mat,texture){
            const map=texture?imageTexture(texture):Surfaces[mat];
            const m=new T.Mesh(geometry,new T.MeshLambertMaterial({color,map:map||null,side:T.DoubleSide,alphaTest:.32}));
            m.position.set(x,y,z);g.add(m);return m;
        }
        function box(x,y,z,w,h,d,c=spec.color,m=spec.material){return mesh(new T.BoxGeometry(w,h,d),x,y,z,c,m)}
        function post(x,y,z,r,h,c=spec.color,m=spec.material){return mesh(new T.CylinderGeometry(r,r,h,12),x,y,z,c,m)}
        const block=(w,h,d)=>walls.push([-w/2,w/2,-d/2,d/2,h]);
        switch(spec.type){
            case 'wall': box(0,1.5,0,4,3,.24);block(4,3,.24);break;
            case 'floor':box(0,-.046,0,4,.1,4);block(4,.004,4);break;
            case 'pillar':post(0,1.6,0,.25,3.2);block(.5,3.2,.5);break;
            case 'tree':
                g.add(Trees.create(Array.from(spec.id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0),4.345,false,
                    spec.material==='oak'?null:Surfaces[spec.material],spec.color==='#d3c5ae'?'#92725a':spec.color));
                block(.62,3.6,.62);break;
            case 'room':
                box(0,1.74,0,6,3.48,4);box(0,3.55,0,6.47,.22,4.49,'#434346','roof');
                box(0,1.14,2.06,1.19,2.28,.16,'#715645','upright');
                for(const d of [-1,1]){
                    box(d*1.79,1.84,2.02,1.53,1.55,.09,'#4a514e');
                    box(d*1.79,1.84,2.08,1.41,1.43,.05,'#edc27c');
                    box(d*1.79,1.84,2.12,.055,1.5,.05,'#514131');
                }block(6,3.66,4.08);break;
            case 'bench':
                for(let i=-1;i<=1;i++)box(0,.49,i*.17,2.1,.102,.155);
                for(const d of [-1,1])box(d*.81,.232,0,.119,.47,.456,'#746e64','patina');
                block(2.1,.54,.5);break;
            case 'lamp':
                post(0,2.1,0,.07,4.2);box(0,4.12,.34,.1,.1,.83);
                box(0,4.06,.79,.39,.19,.81);
                box(0,3.954,.79,.33,.071,.71,'#ffce91').material.emissive.set('#ffc780');
                block(.17,4.2,.17);break;
            case 'board':
                for(const d of [-1,1])post(d*1.05,.89,0,.052,1.78);
                box(0,2,0,2.63,1.283,.185);
                if(spec.texture)mesh(new T.PlaneGeometry(2.51,1.177),0,2,.106,'white',null,spec.texture);
                block(2.63,2.6,.185);break;
            case 'model':{
                const asset=assets[spec.asset];
                if(!asset)throw Error('找不到模型 '+spec.name);
                for(const p of asset.parts){
                    const geo=new T.BufferGeometry();
                    geo.setAttribute('position',new T.BufferAttribute(floats(p.pos),3));
                    if(p.uv)geo.setAttribute('uv',new T.BufferAttribute(floats(p.uv),2));
                    if(p.normal)geo.setAttribute('normal',new T.BufferAttribute(floats(p.normal),3));else geo.computeVertexNormals();
                    const result=mesh(geo,0,0,0,spec.color,spec.material,spec.texture||p.texture);
                    if(!spec.texture&&p.tint)result.material.color.multiply(new T.Color(p.tint));
                }
                const dims=new T.Box3().setFromObject(g).getSize(new T.Vector3());
                block(dims.x,dims.y,dims.z);break;
            }
            default:box(0,.5,0,1,1,1);block(1,1,1);break;
        }
        return wrap(home,g,walls);
    }
    function read(doc){
        if(!doc||doc.version!==1||!doc.levels||!doc.assets)throw Error('请选择午夜频段的 scene.json 工程');
        for(const [level,records] of Object.entries(doc.levels)){
            if(!['station','street','roof','river','ocean','aero','harbor','flat'].includes(level))throw Error('未知场景');
            for(const [id,obj] of Object.entries(records)){
                if(!obj||typeof obj!=='object'||obj.id!==id||typeof obj.name!=='string'||!['x','z','y','angle','sx','sy','sz'].every(k=>Number.isFinite(obj[k]))||['sx','sy','sz'].some(k=>obj[k]<=0))throw Error('坐标数据损坏');
                if(obj.type==='model'&&!doc.assets[obj.asset])throw Error('工程缺少模型');
            }
        }
        return doc;
    }
    function finish(level,entries,name){
        const data=editor?{}:config.levels[name]||{};
        if(!editor)for(const spec of Object.values(data)){
            if(!spec.id.startsWith('add-')||spec.deleted)continue;
            const item=addition(spec,entries,config.assets);
            if(!item)continue;
            set(item.node,spec);level.group.add(item.node);
            level.solids.push(...collision(item,spec));
        }
        level.entries=entries;
        if(!editor)level.linkPoles?.(entries);
        level.point=(key,x,z)=>{
            const spec=data[key],source=entries.get(key);
            if(!spec||!source)return [x,z];
            if(spec.deleted)return [1e5,1e5];
            const p=new T.Vector3(x-source.home.x,0,z-source.home.z).applyMatrix4(source.node.matrix);
            return [p.x,p.z];
        };
        level.pins?.forEach(({position:p},i)=>{
            [p.x,p.z]=level.point(pins[name][i],p.x,p.z);
        });
        if(name==='river'&&level.markers){
            const p=level.markers[3].position;
            [p.x,p.z]=level.point('counter',p.x,p.z);
        }
        if(editor)for(const p of level.pins||[])p.visible=false;
    }
    return {pins,base,editor,config,materials,props,fresh,read,wrap,set,collision,addition,finish,panel};
})();
