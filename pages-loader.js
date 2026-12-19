// Injected into the head of the public page by publish.cjs.
async function loadGame(scripts) {
    const match = /^([\w-]+)\.github\.io$/i.exec(location.hostname);
    const project = location.pathname.split('/')[1];
    const cdn = match && /^[\w.-]+$/.test(project) && window.fetch && window.AbortController &&
        'integrity' in Request.prototype && location.protocol === 'https:'
        ? 'https://cdn.jsdmirror.com/gh/' + match[1] + '/' + project + '@main/docs/' : '';
    const ready = document.readyState === 'loading'
        ? new Promise(done => document.addEventListener('DOMContentLoaded', done, {once:true}))
        : Promise.resolve();
    const downloads = scripts.map(async ({url, integrity}) => {
        if (!cdn) return null;
        const controller = new AbortController();
        const deadline = setTimeout(() => controller.abort(), 2200);
        try {
            const response = await fetch(cdn + url, {
                credentials: 'omit', referrerPolicy: 'no-referrer', integrity, signal: controller.signal
            });
            if (!response.ok) return null;
            const code = await response.arrayBuffer();
            return URL.createObjectURL(new Blob([code], {type:'text/javascript'}));
        } catch {
            return null;
        } finally {
            clearTimeout(deadline);
        }
    });
    // Prepare both sources concurrently, but execute Three.js before the game.
    function run(url, integrity) {
        return new Promise((resolve, reject) => {
            const element = document.createElement('script');
            if (integrity && location.protocol !== 'file:') element.integrity = integrity;
            element.onload = resolve;
            element.onerror = reject;
            element.src = url;
            document.head.appendChild(element);
        });
    }
    function preload(url, integrity) {
        if (location.protocol === 'file:') return;
        const link = document.createElement('link');
        Object.assign(link, {rel:'preload', as:'script', href:url, integrity});
        document.head.appendChild(link);
    }
    const sources = downloads.map(async (download, i) => {
        const cached = await download;
        if (!cached) preload(scripts[i].url, scripts[i].integrity);
        return cached;
    });
    function streamAudio(audio) {
        // Keep native seeking, Web Audio and media gestures. Let the browser
        // try Pages when it cannot open or decode the mirror's stream.
        const path = audio.dataset.track;
        const mirror = cdn + path;
        audio.crossOrigin = 'anonymous';
        for (const src of [mirror, path]) {
            const source = document.createElement('source');
            source.src = src;
            source.type = 'audio/mpeg';
            audio.appendChild(source);
        }
        let timer;
        function cancel() { clearTimeout(timer); }
        function waiting() {
            cancel();
            if (audio.paused || audio.readyState >= 3) return;
            timer = setTimeout(() => {
                if (audio.paused || audio.readyState >= 3 || audio.currentSrc !== mirror) return;
                const position = audio.currentTime;
                audio.src = path;
                if (position > 0) audio.currentTime = position;
                audio.play().catch(() => {});
            }, 4000);
        }
        for (const event of ['play', 'waiting']) audio.addEventListener(event, waiting);
        for (const event of ['playing', 'pause', 'ended']) audio.addEventListener(event, cancel);
    }
    await ready;
    try {
        const useMirror = cdn && (await Promise.all(sources)).every(Boolean);
        for (const audio of document.querySelectorAll('audio[data-track]')) {
            if (useMirror) streamAudio(audio);
            else audio.src = audio.dataset.track;
        }
        for (let i = 0; i < scripts.length; i++) {
            const blob = await sources[i];
            const {url, integrity} = scripts[i];
            if (blob) {
                try { await run(blob); continue; } catch { /* Local copy below. */ }
            }
            await run(url, integrity);
        }
    } catch {
        const retry = document.createElement('button');
        retry.textContent = '连接中断 · 重新加载';
        retry.style.cssText = 'position:fixed;inset:0;margin:auto;z-index:9999;width:14em;height:3.5em;background:#142735;color:white;border:1px solid #a6dfe7;border-radius:10px';
        retry.onclick = () => location.reload();
        document.body.appendChild(retry);
    } finally {
        for (const pending of sources) {
            const url = await pending;
            if (url) URL.revokeObjectURL(url);
        }
    }
}
