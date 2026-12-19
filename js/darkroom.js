// Personal negatives live separately from the small localStorage story save.
// Each self-contained export gets its own roll. Editor previews never write it.
const Darkroom=(()=>{
    const $=id=>document.getElementById(id);
    function create({storeKey,preview,displayModal,notify,actionButton,print,landmarks}){
        let roll=[],db=null,nextShot=0,generation=0,selected=0;
        const pad=n=>String(n).padStart(2,'0');
        const read=async()=>{
            if(preview||!window.indexedDB)return;
            const request=indexedDB.open(storeKey+'.film',1);
            request.onupgradeneeded=()=>request.result.createObjectStore('frames',{keyPath:'number'});
            db=await new Promise((resolve,reject)=>{
                request.onsuccess=()=>resolve(request.result);
                request.onerror=()=>reject(request.error);
            });
            const query=db.transaction('frames').objectStore('frames').getAll();
            roll=await new Promise((resolve,reject)=>{
                query.onsuccess=()=>resolve(query.result);
                query.onerror=()=>reject(query.error);
            });
            selected=Math.max(0,roll.length-1);
        };
        const loaded=read().catch(()=>{db=null});
        async function save(item){
            if(!db)return false;
            try{
                const tx=db.transaction('frames','readwrite');
                const table=tx.objectStore('frames');
                if(item)table.put(item);
                else table.clear();
                return await new Promise(resolve=>{
                    tx.oncomplete=()=>resolve(true);
                    tx.onabort=()=>resolve(false);
                });
            }catch{return false}
        }
        const makeCanvas=(w,h)=>{
            const c=document.createElement('canvas');c.width=w;c.height=h;return c;
        };
        function ready(){return performance.now()>=nextShot}
        async function record(item,session){
            await loaded;
            if(session!==generation)return;
            item.number=roll.length+1;
            selected=roll.length;
            roll.push(item);
            const stored=await save(item);
            if(session===generation)notify('第 '+pad(item.number)+' 张  ·  '+item.place+(stored?'　L 看底片':'　仅本次有效，请及时冲印'));
        }
        function capture(canvas,place,lens,portrait=false){
            const session=generation,small=makeCanvas(136,102);
            const scale=Math.max(136/canvas.width,102/canvas.height);
            const w=canvas.width*scale,h=canvas.height*scale;
            small.getContext('2d').drawImage(canvas,(136-w)/2,(102-h)/2,w,h);
            const thumb=small.toDataURL('image/jpeg',.83);
            const {width,height}=canvas;
            nextShot=performance.now()+470;
            // Copy the WebGL buffer while the unmarked frame is still current.
            canvas.toBlob(file=>{
                if(!file)return notify('快门卡住了，再拍一张吧。');
                record({file,thumb,width,height,place,lens,portrait,printed:false},session);
            },'image/jpeg',.96);
            Radio.shutter(-1);
            $('world').animate([{opacity:.23},{opacity:1}],210);
        }
        function readFile(blob){
            const reader=new FileReader();
            return new Promise((resolve,reject)=>{
                reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);
                reader.readAsDataURL(blob);
            });
        }
        function paper(item,img){
            const w=Math.max(960,item.width),h=Math.round(w*item.height/item.width);
            const edge=Math.round(w*.033),c=makeCanvas(w+edge*2,h+Math.round(edge*4.2));
            const g=c.getContext('2d');
            g.fillStyle='#faf3db';g.fillRect(0,0,c.width,c.height);
            g.imageSmoothingEnabled=false;
            g.drawImage(img,edge,edge,w,h);
            const y=h+edge*2.95;
            g.fillStyle='#363327';g.font='bold '+Math.round(edge*.9)+'px SimSun,serif';
            g.fillText(item.place,edge,y);
            g.font=Math.round(edge*.62)+'px SimSun,serif';
            g.textAlign='right';g.fillStyle='#a74e38';
            g.fillText('春 光 照 相 馆    /    COLOR  35    '+pad(item.number),w+edge,y);
            return c.toDataURL('image/jpeg',.96);
        }
        // Cut marks stay in the gutters of the studio's souvenir four-up sheet.
        function portraits(img){
            const w=504,h=560,margin=38,gap=26;
            const sheet=makeCanvas(w*2+gap+margin*2,h*2+gap+margin*2+62);
            const g=sheet.getContext('2d');
            g.fillStyle='#fff8e8';g.fillRect(0,0,sheet.width,sheet.height);
            g.imageSmoothingEnabled=false;
            const sw=Math.min(img.naturalWidth,img.naturalHeight*w/h),sh=sw*h/w;
            const sx=(img.naturalWidth-sw)*.5,sy=(img.naturalHeight-sh)*.5;
            for(let i=0;i<4;i++){
                const x=margin+(w+gap)*(i%2),y=margin+(h+gap)*Math.floor(i/2);
                g.drawImage(img,sx,sy,sw,sh,x,y,w,h);
                g.fillStyle='#786f61';
                for(const a of [x,x+w])for(const b of [y,y+h]){
                    g.fillRect(a+(a===x?-12:3),b,9,1);
                    g.fillRect(a,b+(b===y?-12:3),1,9);
                }
            }
            g.fillStyle='#983b29';g.font='bold 30px SimSun,serif';
            g.fillText('春 光 照 相 馆',margin,sheet.height-36);
            g.textAlign='right';g.font='21px monospace';
            g.fillText('南塘里    /    PORTRAIT   04',sheet.width-margin,sheet.height-36);
            return sheet.toDataURL('image/jpeg',.97);
        }
        function download(url,name){
            const link=document.createElement('a');
            link.download=name.replace(/[\\/:*?"<>|]/g,'-')+'.jpg';
            link.href=url;$('modalBody').append(link);link.click();link.remove();
        }
        // Only the developed sheet enters the browser's print dialog. The game
        // remains in the parent document, with the film strip on the same frame.
        async function printSheet(url,title,button){
            const frame=document.createElement('iframe');
            frame.className='filmPrintDocument';frame.title=title;frame.tabIndex=-1;
            $('modalBody').append(frame);
            const page=frame.contentDocument,win=frame.contentWindow;
            page.title=title;
            const image=page.createElement('img');image.src=url;
            image.style.cssText='display:block;margin:auto;width:152mm;max-width:100%;height:auto';
            page.body.style.margin='0';page.body.append(image);
            win.addEventListener('afterprint',()=>frame.remove(),{once:true});
            try{
                await image.decode();
                if(frame.isConnected&&$('modal').open)win.print();
            }catch{
                frame.remove();
                if(button.isConnected)button.textContent='请保存相纸版后打印';
            }
        }
        async function open(counter=false,index){
            await loaded;
            selected=Math.max(0,Math.min(index??selected,roll.length-1));
            const photo=roll[selected];
            displayModal('春光照相馆   /   35 mm', '<h2>'+(counter?'彩色冲印台':'随身底片袋')+'</h2>','film');
            const root=$('modalBody');
            if(!photo){
                const empty=document.createElement('div');
                empty.className='filmEmpty';
                empty.innerHTML='<strong>135　/　彩色负片</strong><span>还没有底片。按 V 选好视角，按 P 拍照。</span>';
                root.append(empty);
            }else{
                const card=document.createElement('div');
                card.className='filmFrame';
                card.innerHTML='<div class="filmLine"><strong></strong><span></span></div><div class="filmImage"><img><em></em></div><div class="filmLine"><small></small><span></span></div>';
                root.append(card);
                const img=card.querySelector('img'),tag=card.querySelector('em');
                img.alt=photo.place;img.src=photo.thumb;
                card.querySelector('strong').textContent=photo.place;
                const [no,pixels]=card.querySelectorAll('span');
                no.textContent=pad(selected+1)+' / '+pad(roll.length);
                pixels.textContent=photo.width+' × '+photo.height;
                card.querySelector('small').textContent=photo.lens;
                tag.textContent=photo.printed?'已冲印':'底片';
                card.classList.toggle('negative',!photo.printed);
                const strip=document.createElement('div');strip.className='filmStrip';
                for(let i=roll.length-1;i>=0;i--){
                    const b=document.createElement('button');
                    b.setAttribute('aria-label','第 '+(i+1)+' 张，'+roll[i].place);
                    b.setAttribute('aria-current',String(i===selected));
                    b.innerHTML='<img alt=""><b>'+pad(i+1)+(roll[i].printed?' ✓':'')+'</b>';
                    b.firstChild.src=roll[i].thumb;
                    b.onclick=()=>open(counter,i);strip.append(b);
                }
                root.append(strip);
                const active=strip.children[roll.length-1-selected];
                strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
                const original=readFile(photo.file);
                original.then(url=>{if(card.isConnected)img.src=url});
                const title='午夜频段 · '+photo.place+' · '+pad(photo.number);
                function downloads(){
                    const printer=document.createElement('button');
                    printer.type='button';printer.className='filmPrint';printer.textContent='打印相片';
                    printer.title='打开浏览器打印预览';
                    printer.onclick=async()=>{
                        await original;await img.decode();
                        if(!printer.isConnected)return;
                        await printSheet(paper(photo,img),title,printer);
                    };
                    root.querySelector('h2').append(printer);
                    actionButton('保存相纸版',async()=>{
                        await original;await img.decode();download(paper(photo,img),title+' · 春光冲印');
                    });
                    actionButton('保存原图',async()=>download(await original,title));
                    if(photo.portrait)actionButton('保存四连照',async()=>{
                        await original;await img.decode();download(portraits(img),title+' · 四连照');
                    });
                }
                if(photo.printed)downloads();
                else if(counter){
                    actionButton('冲洗并印相',async()=>{
                        const session=generation;
                        button.disabled=true;button.textContent='正在显影…';
                        const url=await original;
                        if(session!==generation||!card.isConnected||!$('modal').open)return;
                        print(url);
                        Radio.foley('printer');
                        card.classList.remove('negative');card.classList.add('developing');
                        tag.textContent='显影中';
                        photo.printed=true;
                        const persisted=await save(photo);
                        setTimeout(()=>{
                            if(!card.isConnected||!$('modal').open||session!==generation)return;
                            button.remove();story.remove();
                            tag.textContent=persisted?'已冲印':'请及时下载';active.lastChild.textContent=pad(photo.number)+' ✓';
                            downloads();root.append(story);
                        },1450);
                    });
                    const button=root.lastElementChild;
                }else{
                    const line=document.createElement('p');line.className='filmTip';
                    line.textContent='带回南塘里春光照相馆，在冲印机前按 E 取相。';
                    root.append(line);
                }
            }
            actionButton('地标相册',()=>landmarks(counter));
            const story=root.lastElementChild;
        }
        async function reset(){
            generation++;await loaded;selected=0;roll=[];await save(null);
        }
        return {ready,capture,open,reset};
    }
    return {create};
})();
