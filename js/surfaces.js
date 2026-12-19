// Paint at native texel density. The scale on each surface is its tile size in metres.
const Surfaces=(()=>{
    const {rect,path,text,grain,textured}=Art;
    let seed=128;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function tile(size,base,paint,rough=.1){
        const map=textured(128,128,(g,w,h)=>{
            rect(g,0,0,w,h,base);
            paint(g);
            for(let i=0;i<3200;i++)rect(g,rand()*w,rand()*h,1,1,
                'rgba('+(rand()<.5?'0,0,6,':'255,243,231,')+rand()*rough+')');
        },true);
        map.userData.scale=size;
        return map;
    }
    const asphalt=tile(4,'#535366',g=>{
        for(let i=0;i<900;i++)rect(g,rand()*128,rand()*128,rand()*3,1,i%3?'#7f869233':'#2e334057');
        path(g,[[2,78],[15,74],[21,75],[27,70],[32,71],[51,59],[55,61],[58,58]],'#262539aa');
        path(g,[[26,72],[31,77],[33,86],[31,87],[32,91]],'#31354696');
        for(const j of [16,103]) for(let x=0;x<128;x+=4)rect(g,x,j+rand()*2,3,3,'#21223320');
    },.23);
    const paving=tile(2.6,'#43465a',g=>{
        for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
            const x=i*32+(j%2)*16,y=j*16;
            rect(g,x,y,31,15,['#737582','#696b7b','#646a7a','#717483'][Math.floor(rand()*4)]);
            rect(g,x,y,31,1,'#a8a2ab89');rect(g,x+1,y+1,1,12,'#adb4ba61');
        }
    },.14);
    const planks=tile(2.65,'#74503d',g=>{
        for(let j=0;j<10;j++){
            const y=j*13;
            rect(g,0,y,128,12,['#bd8965','#a87857','#cd997a','#bc8868'][j%4]);
            rect(g,0,y,128,1,'#dfb597');
            for(let i=0;i<28;i++)rect(g,rand()*128,y+rand()*11,4+rand()*31,1,i%2?'#6a45282e':'#ffd69d23');
            const x=rand()*122;rect(g,x,y,1,12,'#6e5340');rect(g,x+2,y+3,1,1,'#6e5340');
        }
    });
    const wallpaper=tile(1.86,'#c2b89e',g=>{
        for(let i=0;i<4;i++){
            rect(g,i*32,0,12,128,'#d6ccb4');rect(g,i*32+2,0,2,128,'#e2d8c3');
            for(let j=0;j<4;j++){
                const x=i*32+22,y=j*32+(i%2?22:10);
                path(g,[[x,y-5],[x+3,y],[x,y+5],[x-3,y],[x,y-5]],'#9f9f83',true);
            }
        }
    },.06);
    const quilt=tile(1.4,'#747cad',g=>{
        for(let j=0;j<4;j++){
            rect(g,32*j,0,14,128,'#cfbbdb69');rect(g,32*j+20,0,2,128,'#fceadd9e');
            rect(g,0,32*j,128,14,'#c2c5df72');rect(g,0,32*j+20,128,2,'#fffbdc77');
        }
        for(let j=0;j<128;j+=2)rect(g,0,j,128,1,'#2d275217');
    });
    const brick=tile(2.4,'#c4af98',g=>{
        for(let y=0;y<128;y+=8)for(let x=-16+(y%16);x<128;x+=16){
            rect(g,x,y,15,7,['#934f49','#ad675b','#b7765f','#bf836b'][Math.floor(rand()*4)]);
            rect(g,x,y,15,1,'#67383377');
        }
    },.19);
    const foam=tile(1.68,'#38314f',g=>{
        for(let y=0;y<128;y+=16)for(let x=0;x<128;x+=16)for(let j=0;j<4;j++){
            const v=(x+y)%32;
            rect(g,x+(v?0:j*4),y+(v?j*4:0),v?15:2,v?2:15,'#656965');
            rect(g,x+(v?0:j*4),y+(v?j*4:0),v?15:1,v?1:15,'#8f9789');
        }
    });
    const carpet=tile(3.2,'#4b3b36',g=>{
        for(let i=0;i<42;i++){
            const x=rand()*120+4,y=rand()*120+4;
            const c=['#a47251','#648f87','#af9e6e','#936451'][i%4];
            if(i%3===0)path(g,[[x-3,y],[x+1,y-3],[x+3,y+4],[x-3,y]],c,false,1.3);
            else if(i%3===1)path(g,[[x-5,y],[x-1,y+2],[x+1,y-1],[x+6,y+1]],c,false,1.4);
            else {rect(g,x-2,y,5,1,c);rect(g,x,y-2,1,5,c)}
        }
    });
    const checker=tile(2.24,'#36384d',g=>{
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
            rect(g,i*32+1,j*32+1,31,31,(i+j)%2?'#95968c':'#d1c6ac');
            rect(g,i*32+2,j*32+2,29,1,'#fff7d276');
        }
    });
    const rubber=tile(1.35,'#4f5661',g=>{
        for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
            rect(g,x+2,y+2,5,5,'#292b38');rect(g,x+1,y+1,5,5,'#737b89');
            rect(g,x+2,y+1,3,1,'#a3a6ad');
        }
    });
    const steel=tile(1.76,'#747e86',g=>{
        for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
            const s=(x+y)%16?1:-1;
            path(g,[[x+4-2*s,y+2],[x+4+2*s,y+6]],'#434657',false,3);
            path(g,[[x+3-2*s,y+1],[x+3+2*s,y+5]],'#bbc4c7',false,2);
        }
        for(let i=0;i<3;i++){rect(g,i*64,0,1,128,'#394051');rect(g,0,i*64,128,1,'#394051')}
    },.18);
    const roof=tile(4.3,'#64626d',g=>{
        for(let j=0;j<4;j++){
            rect(g,j*32,0,2,128,'#494655');rect(g,j*32+2,0,1,128,'#8a8292');
            rect(g,j*32,23+(j%3)*33,32,2,'#424257');
            for(let i=0;i<7;i++)rect(g,j*32+4+rand()*18,rand()*121,rand()*8,4,'#49485651');
        }
    },.24);
    const ivory=tile(.74,'#e3dccc',g=>{
        for(let j=0;j<64;j++)rect(g,0,j*2,128,1,'#fffae710');
    },.062);
    const vent=tile(.92,'#2a353f',g=>{
        for(let j=0;j<64;j++){
            rect(g,0,j*2,128,1,'#616978');
            for(let i=0;i<32;i++)rect(g,i*4+(j%2)*2,j*2,2,2,'#141721');
        }
    });
    const slip=tile(2.3,'#8c919f',g=>{
        for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){
            rect(g,x,y,31,31,'#727b87');
            rect(g,x+1,y+1,29,29,'#8c9199');
            for(const i of [3,28])for(const j of [3,28])rect(g,x+i,y+j,1,1,'#262d3e');
        }
    });
    const grainBoard=vertical=>tile(1.48,'#bc7c4c',g=>{
        if(vertical){g.translate(128,0);g.rotate(Math.PI/2)}
        for(let y=0;y<128;y++){
            const v=Math.sin(.24*y)+.3*Math.cos(.45*y)+.12*Math.sin(2.1*y);
            rect(g,0,y,128,1,'rgb('+[181+14*v,111+14*v,69+11*v].map(Math.round)+')');
        }
        for(let i=0;i<80;i++){
            const y=rand()*128,d=rand()*1.8;
            const points=Array.from({length:17},(_,j)=>{
                const u=j*8,k=1.9*Math.sin(u*Math.PI/64);
                const knot=Math.exp(-((u-81)**2/277+(y-46)**2/78));
                return [u,y+k+.7*Math.sin(d+u*Math.PI/32)+6*knot*Math.sign(y-46)];
            });
            path(g,points,i%3?'#6733213c':'#ffe2a83b',false,.7+rand()*.69);
        }
        g.fillStyle='#71311d69';g.beginPath();g.ellipse(81,45,7,2,0,0,7);g.fill();
    },0);
    const oak=grainBoard(false),upright=grainBoard(true);
    const satin=tile(1.84,'#afbbc3',g=>{
        for(let y=0;y<128;y++) {
            const k=182+Math.floor(rand()*15);
            rect(g,0,y,128,1,'rgb('+[k-11,k-3,k+5]+')');
            for(let j=0;j<4;j++)rect(g,rand()*128,y,rand()*43,1,j%2?'#fff4e913':'#2e44550a');
        }
    },0);
    satin.userData.finish=.26;
    const plaster=tile(3.7,'#d4cbb5',g=>{
        for(let i=0;i<70;i++)rect(g,rand()*124,rand()*128,rand()*9,rand()*16,'#8170550d');
        for(let i=0;i<30;i++)rect(g,rand()*128,0,rand()*3,rand()*32,'#71675221');
        path(g,[[0,40],[17,43],[23,40],[27,45],[29,54],[34,56]],'#5745384d');
        path(g,[[28,49],[19,52],[12,50]],'#57453840');
    },.09);
    const patina=tile(1.68,'#98998e',g=>{
        for(let i=0;i<110;i++)rect(g,rand()*128,rand()*128,1,rand()*58,'#544e4518');
        for(let i=0;i<23;i++){
            const x=rand()*128,y=rand()*128;
            rect(g,x,y,2,rand()*25,'#81432833');
            for(let j=0;j<22;j++)rect(g,x+rand()*6-3,y+rand()*4,1,1,j%3?'#884525a3':'#cc834aa6');
        }
    });
    patina.userData.finish=.1;
    const oxide=textured(320,128,(g,w,h)=>{
        rect(g,0,0,w,h,'#929e9c');
        for(let i=0;i<440;i++)rect(g,rand()*w,rand()*h,1+rand()*5,rand()*58,'#3a413f16');
        for(let y=0;y<128;y+=18){
            rect(g,0,y,w,3,'#462b2352');
            for(let i=0;i<19;i++){
                const x=rand()*w;
                rect(g,x,y,1+rand()*4,rand()*21,'#a34c2450');
                for(let j=0;j<32;j++)rect(g,x+rand()*8-3,y+rand()*5,1,1,j%2?'#743924a3':'#d58a4eb0');
            }
        }
        for(let x=0;x<w;x+=40){
            rect(g,x,0,1,h,'#433d366b');
            for(let y=0;y<h;y+=9)rect(g,x+2,y,1,2,'#34333890');
        }
        grain(g,w,h,4200,.17);
    });
    oxide.userData.finish=.12;
    const linen=tile(.94,'#ebe2dc',g=>{
        for(let i=0;i<128;i+=2) {
            rect(g,i,0,1,128,'#a4919321');
            rect(g,0,i,128,1,'#fffcdf4c');
        }
    },0);
    const paper=tile(.76,'#f7eee0',g=>{
        for(let i=0;i<55;i++)rect(g,rand()*121,rand()*126,rand()*5,1,'#a1857117');
    },0);
    const kraft=tile(1.12,'#ce9b65',g=>{
        for(let i=0;i<128;i+=3)rect(g,i,0,1,128,'#f2ce9318');
    },.051);
    const upholstery=tile(.56,'#b7c0c5',g=>{
        for(let i=0;i<128;i+=4) {
            rect(g,i,0,1,128,'#e2f7ff38');
            rect(g,0,i,128,1,'#67707938');
        }
    },.033);
    function snowMap(left,top,width,depth,threshold){
        const scale=16;
        let densityAt;
        const map=textured(Math.round(width*scale),Math.round(depth*scale),(g,w,h)=>{
            // Seeded value noise at four scales, down to individual flecks of powder.
            let seed=7361;
            const field=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
            const at=(x,y)=>field[(x&255)+((y&255)<<8)];
            function noise(x,y){
                const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
                return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
            }
            densityAt=(i,j)=>{
                const x=left+(i+.5)/scale,z=top+(j+.5)/scale,cut=threshold(x,z);
                if(cut>=1)return 0;
                const grain=at(i,j);
                const mass=.49*noise(i/35,j/25)+.26*noise(i/11,j/8)+.15*noise(i/3,j/3)+.1*grain;
                return Math.min(1,(mass-cut+.067)*6);
            };
            const pixels=g.createImageData(w,h),data=pixels.data;
            for(let j=0;j<h;j++)for(let i=0;i<w;i++){
                const density=densityAt(i,j);
                if(density<=0)continue;
                const n=4*(j*w+i),ice=176+57*density+at(i,j)*18;
                data[n]=ice-13;data[n+1]=ice;data[n+2]=ice+19;data[n+3]=density*221;
            }
            g.putImageData(pixels,0,0);
        });
        map.userData.snowAt=(x,z)=>densityAt(Math.floor((x-left)*scale),Math.floor((z-top)*scale))>.32;
        return map;
    }
    // Full-face UVs keep worn varnish and chipped enamel on the edges of each seat.
    function seatFinish(wood,index){
        const map=textured(wood?192:96,wood?36:80,(g,w,h)=>{
            if(wood){
                g.drawImage(oak.image,0,16+index*31,128,32,0,0,w,h);
                rect(g,0,0,w,h,'#977c6140');
            }else{
                const shade=g.createLinearGradient(0,0,0,h);
                for(const [v,c] of [[0,'#899396'],[.06,'#a3abaf'],[.62,'#b5bab7'],[.96,'#adb3b3'],[1,'#858c8c']])
                    shade.addColorStop(v,c);
                rect(g,0,0,w,h,shade);
            }
            g.save();g.scale(w,h);
            const u=.41+.08*index,polish=g.createRadialGradient(u,.61,.05,u,.61,.45);
            polish.addColorStop(0,wood?'#ffe0a92c':'#ffffee52');polish.addColorStop(1,'#fff5dc00');
            g.fillStyle=polish;g.fillRect(0,0,1,1);g.restore();
            for(const y of [0,h-1]){
                rect(g,0,y,w,1,wood?'#f4cf9077':'#e3d9c579');
                for(let i=0;i<9;i++){
                    const x=rand()*w,b=2+rand()*(wood?25:10);
                    rect(g,x,y,b,1,wood?'#ffdb9ca3':'#9e7255b3');
                    rect(g,x+1,y?y-1:1,b*.55,1,wood?'#ffd88e77':'#eae4c99d');
                }
            }
            for(let j=0;j<(wood?21:9);j++){
                const x=w*rand(),y=3+rand()*(h-6),b=(wood?29:12)*rand()+2;
                path(g,[[x,y],[x+b,y+(wood?1:6)*(rand()-.5)]],
                    wood?'#f7d39677':j%3?'#fff1d869':'#5a524c54',false,.8);
            }
        });
        if(!wood)map.userData.finish=.074;
        return map;
    }
    const seatMetal=[0,1,2].map(i=>seatFinish(false,i)),seatWood=[0,1,2].map(i=>seatFinish(true,i));
    return {seatMetal,seatWood,snowMap,asphalt,paving,planks,wallpaper,quilt,brick,foam,carpet,checker,rubber,steel,roof,ivory,vent,slip,
        oak,upright,satin,linen,paper,kraft,upholstery,plaster,patina,oxide};
})();
