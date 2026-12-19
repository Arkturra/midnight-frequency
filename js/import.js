// Convert static Wavefront OBJ and uncompressed binary glTF to portable triangle buffers.
const MeshImport=(()=>{
    const T=THREE, limit=250000;
    function encode(bytes){
        let s='';
        for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
        return btoa(s);
    }
    const pack=values=>encode(new Uint8Array(new Float32Array(values).buffer));
    function part(){return {pos:[],uv:[],normal:[]}}
    function obj(source){
        const vertices=[],uv=[],normals=[],out=part();
        const get=(list,index)=>list[Number(index)<0?list.length+Number(index):Number(index)-1];
        function vertex(s){
            const [v,t,n]=s.split('/'),p=get(vertices,v);
            if(!p||p.length<3)throw Error('OBJ 顶点索引无效');
            out.pos.push(...p);
            if(t)out.uv.push(...get(uv,t));
            if(n)out.normal.push(...get(normals,n));
        }
        for(const line of source.split(/\r?\n/)){
            const [key,...args]=line.split('#')[0].trim().split(/\s+/);
            if(key==='v')vertices.push(args.slice(0,3).map(Number));
            if(key==='vt')uv.push(args.slice(0,2).map(Number));
            if(key==='vn')normals.push(args.slice(0,3).map(Number));
            if(key==='f')for(let i=2;i<args.length;i++){
                if(out.pos.length>=9*limit)throw Error('请先将模型简化到 25 万个三角面以内');
                vertex(args[0]);vertex(args[i-1]);vertex(args[i]);
            }
        }
        return [out];
    }
    function glb(buffer){
        const v=new DataView(buffer);
        if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2)throw Error('请选择 GLB 2.0 文件');
        const len=v.getUint32(12,true),data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));
        const start=28+len;
        if(!data.meshes||data.buffers?.some(b=>b.uri)||data.extensionsRequired?.some(ext=>/draco|meshopt/i.test(ext)))
            throw Error('请选择未压缩、资源内嵌的 GLB');
        const types={5120:[1,'getInt8',127],5121:[1,'getUint8',255],5122:[2,'getInt16',32767],5123:[2,'getUint16',65535],5125:[4,'getUint32',4294967295],5126:[4,'getFloat32',1]};
        function accessor(index,size){
            if(index===undefined)return;
            const a=data.accessors[index],b=data.bufferViews[a.bufferView];
            if(!b||a.sparse||b.extensions?.EXT_meshopt_compression)throw Error('请导出未压缩的普通网格');
            const [step,method,max]=types[a.componentType],stride=b.byteStride||step*size,base=start+(b.byteOffset||0)+(a.byteOffset||0);
            return (i,k=0)=>{
                if(i<0||i>=a.count)throw Error('模型顶点索引无效');
                const n=v[method](base+i*stride+step*k,true);
                return a.normalized?Math.max(-1,n/max):n;
            };
        }
        const parts=[],seen=new Set();
        let count=0;
        function visit(index,parent){
            if(seen.has(index))return;
            seen.add(index);
            const node=data.nodes[index],local=new T.Matrix4();
            if(node.matrix)local.fromArray(node.matrix);
            else local.compose(new T.Vector3(...(node.translation||[0,0,0])),new T.Quaternion(...(node.rotation||[0,0,0,1])),new T.Vector3(...(node.scale||[1,1,1])));
            const world=local.premultiply(parent),normalMat=new T.Matrix3().getNormalMatrix(world),point=new T.Vector3();
            for(const child of node.children||[])visit(child,world);
            if(node.mesh==null)return;
            for(const prim of data.meshes[node.mesh].primitives){
                if((prim.mode??4)!==4)continue;
                const attr=prim.attributes,out=part();
                const pos=accessor(attr.POSITION,3),uv=accessor(attr.TEXCOORD_0,2),normal=accessor(attr.NORMAL,3),indexAt=accessor(prim.indices,1);
                const num=data.accessors[prim.indices??attr.POSITION].count;
                if((count+=num)>3*limit)throw Error('请先将模型简化到 25 万个三角面以内');
                for(let j=0;j<num;j++){
                    const i=indexAt?indexAt(j):j;
                    point.set(pos(i),pos(i,1),pos(i,2)).applyMatrix4(world);
                    out.pos.push(point.x,point.y,point.z);
                    if(uv)out.uv.push(uv(i),1-uv(i,1));
                    if(normal){
                        point.set(normal(i),normal(i,1),normal(i,2)).applyNormalMatrix(normalMat);
                        out.normal.push(point.x,point.y,point.z);
                    }
                }
                const pbr=data.materials?.[prim.material]?.pbrMetallicRoughness,base=pbr?.baseColorFactor;
                if(base)out.tint='#'+new T.Color().fromArray(base).getHexString();
                if(pbr?.baseColorTexture){
                    const image=data.images[data.textures[pbr.baseColorTexture.index].source];
                    if(image.bufferView!=null){
                        const b=data.bufferViews[image.bufferView];
                        out.texture='data:'+image.mimeType+';base64,'+encode(new Uint8Array(buffer,start+(b.byteOffset||0),b.byteLength));
                    }else if(image.uri?.startsWith('data:image/'))out.texture=image.uri;
                }
                parts.push(out);
            }
        }
        const roots=data.scenes?.[data.scene||0]?.nodes||data.nodes.map((_,i)=>i);
        for(const i of roots)visit(i,new T.Matrix4());
        return parts;
    }
    async function load(file){
        if(file.size>50*1024*1024)throw Error('模型文件过大，请使用 50 MB 以内的模型');
        const parts=/\.obj$/i.test(file.name)?obj(await file.text()):glb(await file.arrayBuffer());
        const box=new T.Box3(),v=new T.Vector3();
        let triangles=0;
        for(const p of parts){
            if(p.pos.length%9||!p.pos.every(Number.isFinite))throw Error('模型顶点数据无效');
            triangles+=p.pos.length/9;
            for(let i=0;i<p.pos.length;i+=3)box.expandByPoint(v.fromArray(p.pos,i));
        }
        const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),max=Math.max(size.x,size.y,size.z);
        if(!max||!triangles)throw Error('没有找到可用三角面');
        center.y=box.min.y;
        for(const p of parts){
            for(let i=0;i<p.pos.length;i+=3)v.fromArray(p.pos,i).sub(center).multiplyScalar(2/max).toArray(p.pos,i);
            p.uv=p.uv.length*3===p.pos.length*2?pack(p.uv):undefined;
            p.normal=p.normal.length===p.pos.length?pack(p.normal):undefined;
            p.pos=pack(p.pos);
        }
        return {name:file.name.replace(/\.[^.]+$/,''),triangles,parts};
    }
    return {load};
})();
