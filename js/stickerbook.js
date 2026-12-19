// Save the four settings, not a second copy of each photo. Reprint at any time from the original mesh.
const StickerBook=(()=>{
    const $=id=>document.getElementById(id),T=THREE,K=PhotoSticker;
    const poses=[
        ['正面',0,0,0,2.588,7.54],['左转',-.51,.054,-.11,2.515,7.91],
        ['右转',.48,-.016,.077,2.5,7.97],['歪头',.079,.047,.198,2.54,7.68]
    ];
    const marks=['小鲸鱼','草莓','星星','雏菊','无','电脑','磁带','小兔'];
    const souvenirs=['蓝港网吧 · 玩扫雷','星河音像 · 试听磁带','街机厅 · 夹到小兔'];
    const copy=p=>({theme:p.theme,moods:p.moods.slice(),marks:p.marks.slice(),poses:p.poses.slice()});
    function recover(value){
        const four=(a,count)=>Array.isArray(a)&&a.length===4&&a.every(i=>Number.isInteger(i)&&i>=0&&i<count);
        return Array.isArray(value)?value.filter(p=>p&&Number.isInteger(p.theme)&&K.frames[p.theme]&&
            four(p.moods,Fish.moods.length)&&four(p.marks,marks.length)&&four(p.poses,poses.length)).slice(0,8).map(copy):[];
    }
    function create({renderer,portrait,scene,camera,skin,open,save,state}){
        const cache=new Map(),lens=new T.PerspectiveCamera(32,1,.01,40);
        const flash=new T.DirectionalLight('#fff4ec',1.91);
        flash.position.set(.5,.03,5);
        const sheetFace=Art.canvas(64,64,()=>{}),ink=Art.tex(sheetFace);
        ink.magFilter=ink.minFilter=T.NearestFilter;ink.generateMipmaps=false;
        // Only the tiny avatar canvas is borrowed. Restore its atlas, pose and size in the same turn.
        function paint(recipe){
            const prev=portrait.material.map,size=renderer.getSize(new T.Vector2());
            const rot=portrait.rotation.clone(),pos=portrait.position.clone();
            let borrowed=false;
            try{
                return K.sheet(recipe,(mood,i)=>{
                    const key=mood*10+i;
                    if(cache.has(key))return cache.get(key);
                    if(!borrowed){
                        borrowed=true;
                        scene.add(flash);
                        renderer.setSize(192,192,false);
                        portrait.material.map=ink;
                    }
                    Fish.draw(sheetFace.getContext('2d'),skin,mood,0);ink.needsUpdate=true;
                    const [,yaw,pitch,roll,y,d]=poses[i];
                    portrait.rotation.set(pitch,yaw,roll,'ZXY');
                    // Rotate around the eyes, not around the feet.
                    portrait.position.set(0,-2.54,0).applyQuaternion(portrait.quaternion);
                    portrait.position.y+=2.54;
                    lens.position.set(0,2.84,d);lens.lookAt(0,y,0);
                    renderer.render(scene,lens);
                    const image=Art.canvas(192,192,g=>g.drawImage(renderer.domElement,0,0));
                    cache.set(key,image);return image;
                });
            }finally{
                if(borrowed){
                    scene.remove(flash);
                    portrait.material.map=prev;portrait.rotation.copy(rot);portrait.position.copy(pos);
                    renderer.setSize(size.x,size.y,false);renderer.render(scene,camera);
                }
            }
        }
        let output=null,attached=null;
        function refresh(level,printing=false){
            const first=state.stickers[0];
            const paper=level.group.getObjectByName(state.floor==='roof'?K.clipPrint:K.boothPrint);
            if(!paper)return;
            paper.visible=!!first;
            if(!first)return;
            if(first!==attached){output=paint(first);attached=first}
            paper.material.map.image=output;paper.material.map.needsUpdate=true;
            if(printing)paper.userData.start=performance.now()/1000;
        }
        function saveFile(canvas){
            const large=Art.canvas(canvas.width*3,canvas.height*3,(g,w,h)=>g.drawImage(canvas,0,0,w,h));
            const a=document.createElement('a');
            a.download='午夜频段-小鱼的四格贴纸.png';a.href=large.toDataURL('image/png');
            a.click();
        }
        function album(level,index=0,fromShop=false,fresh=false){
            const pages=state.stickers;
            if(!pages.length)return;
            let selected=index;
            open(fromShop?'南方百货　/　取片口':'床尾　/　照片夹',
                '<div class="photoProof"><div class="paperWrap"><canvas width="428" height="498" id="stickerPrint" aria-label="小鱼的大头贴成片"></canvas></div>'+
                '<div class="proofTools"><div class="proofIndex" id="proofIndex" aria-live="polite"></div>'+
                '<div id="proofChoices" class="proofChoices"></div><button id="pinSheet" class="miniKey"></button>'+
                '<button id="saveSheet" class="miniKey primary">保存图片</button>'+
                (fromShop?'<button id="moreSheet" class="miniKey">再拍一版</button>':'')+'</div></div>','stickers');
            const cv=$('stickerPrint'),choices=$('proofChoices');
            if(fresh)cv.classList.add('developing');
            function show(){
                const card=pages[selected],img=paint(card);
                cv.getContext('2d').drawImage(img,0,0);
                $('proofIndex').textContent=K.frames[card.theme].name+'　'+(selected+1)+' / '+pages.length;
                $('pinSheet').textContent=selected?'挂到床尾':'已挂在床尾';
                $('pinSheet').disabled=selected===0;
                [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
            }
            pages.forEach((p,i)=>{
                const b=document.createElement('button');
                b.style.setProperty('--accent',K.frames[p.theme].accent);
                b.textContent='0'+(i+1);b.className='miniKey';b.ariaLabel='翻到第'+(i+1)+'版';
                b.onclick=()=>{selected=i;show()};choices.appendChild(b);
            });
            $('saveSheet').onclick=()=>saveFile(cv);
            $('pinSheet').onclick=()=>{
                if(!selected)return;
                pages.unshift(...pages.splice(selected,1));save();refresh(level);Radio.paper();
                album(level,0,fromShop);
            };
            if(fromShop)$('moreSheet').onclick=()=>shoot(level);
            show();
        }
        function shoot(level){
            let chosen=0;
            const card=K.sample(),duplicate=card.moods.indexOf(state.mood);
            if(duplicate>0)card.moods[duplicate]=0;
            card.moods[0]=state.mood;
            open('星光大头贴　/　南方百货 2F',
                '<div class="photoProof"><div class="paperWrap"><canvas id="stickerPreview" width="428" height="498" aria-label="四格预览"></canvas>'+
                '<div class="focusSquare">'+Array.from({length:4},(_,i)=>'<button aria-label="第 '+(i+1)+' 格"></button>').join('')+'</div></div>'+
                '<div class="proofTools"><div class="proofLegend">相纸</div><div class="frameNames" id="paperThemes"></div>'+
                '<div class="proofLegend" id="proofNumber"></div><div class="facePicker" id="facePicker"></div>'+
                '<div class="editKeys"><button id="poseSheet" class="miniKey"></button><button id="markSheet" class="miniKey"></button></div>'+
                '<div class="markStrip" id="markStrip" aria-label="贴纸"></div>'+
                '<button id="exposeSheet" class="miniKey primary">拍下并冲印</button>'+
                (state.stickers.length?'<button id="prevSheet" class="miniKey">翻看相片</button>':'')+'</div></div>','stickers');
            const canvas=$('stickerPreview'),squares=[...document.querySelectorAll('.focusSquare button')];
            const buttons=(id,list,f)=>{
                const collection=[];
                list.forEach((name,i)=>{
                    const b=document.createElement('button');
                    b.className='miniKey';b.textContent=name;b.onclick=()=>{f(i);draw()};
                    if(id==='paperThemes')b.style.setProperty('--accent',K.frames[i].accent);
                    $(id).appendChild(b);collection.push(b);
                });
                return collection;
            };
            const themes=buttons('paperThemes',K.frames.map(f=>f.name),i=>{card.theme=i});
            const moods=buttons('facePicker',Fish.moods,i=>{card.moods[chosen]=i});
            const earned=[state.triedMines,state.triedTapes,!!state.bunny];
            const icons=buttons('markStrip',marks,i=>{card.marks[chosen]=i});
            icons.forEach((b,i)=>{
                b.disabled=i>=5&&!earned[i-5];
                b.title=b.disabled?souvenirs[i-5]:marks[i];
                b.setAttribute('aria-label',b.title);
                b.replaceChildren(Art.canvas(52,52,g=>{
                    if(i===4){
                        g.strokeStyle='#76647a';g.lineWidth=3;
                        g.beginPath();g.arc(26,26,16,0,2*Math.PI);g.stroke();
                        Art.path(g,[[15,37],[37,15]],'#76647a',false,3);
                    }else K.sticker(g,i,i===0?31:26,27,i===0?.89:.98);
                }));
            });
            function draw(){
                for(const [items,n] of [[moods,card.moods[chosen]],[themes,card.theme],[squares,chosen],[icons,card.marks[chosen]]])
                    items.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
                $('proofNumber').textContent='第 '+(chosen+1)+' 格　·　表情';
                $('poseSheet').textContent='角度　'+poses[card.poses[chosen]][0];
                $('markSheet').textContent='贴纸　'+marks[card.marks[chosen]];
                canvas.getContext('2d').drawImage(paint(card),0,0);
            }
            squares.forEach((b,i)=>b.onclick=()=>{chosen=i;draw()});
            $('poseSheet').onclick=()=>{card.poses[chosen]=(card.poses[chosen]+1)%poses.length;draw()};
            $('markSheet').onclick=()=>{
                let n=card.marks[chosen];
                do n=(n+1)%icons.length;while(icons[n].disabled);
                icons[n].click();
            };
            if($('prevSheet'))$('prevSheet').onclick=()=>album(level,0,true);
            $('exposeSheet').onclick=()=>{
                Radio.shutter();
                const id=JSON.stringify(card),pages=state.stickers.filter(p=>JSON.stringify(p)!==id);
                state.stickers=[copy(card),...pages].slice(0,8);
                save();refresh(level,true);album(level,0,true,true);
                setTimeout(()=>{if($('stickerPrint')&&$('modal').open)Radio.foley('printer')},365);
            };
            draw();
        }
        return {shoot,album,refresh};
    }
    return {create,recover};
})();
