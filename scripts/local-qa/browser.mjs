import { spawn } from 'node:child_process';
import { mkdtempDisposableSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';
const base = "http://127.0.0.1:58124", control = "node_modules/.cache/pie-qa-control/";
const profile = mkdtempDisposableSync(join(tmpdir(), "pie-chrome-"));
const dir = profile.path;
const exe = process.env.QA_BROWSER || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const simulated = process.argv[2] === 'media' ? ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] : [];
const chrome = spawn(exe, [...simulated, '--headless=new', '--no-first-run', '--disable-default-apps', '--disable-extensions', '--disable-background-networking', '--disable-sync', '--no-default-browser-check', '--disable-component-update', '--disable-gpu', '--disable-dev-shm-usage', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--user-data-dir=' + dir, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore', windowsHide: true });
let ws, seq = 0;
const pending = new Map(), faults = [], seen = [];
function send(method, params = {}) {
    const id = ++seq;
    return new Promise((ok, fail) => {
        const timer = setTimeout(() => { pending.delete(id); fail(Error(method + ' timed out')); }, 30000);
        pending.set(id, x => {
            pending.delete(id);
            clearTimeout(timer);
            x.error ? fail(Error(x.error.message)) : ok(x.result);
        });
        ws.send(JSON.stringify({ id, method, params }));
    });
}
async function until(fn, label, ms = 35000) {
    const end = Date.now() + ms;
    do {
        if (await fn())
            return;
        await wait(180);
    } while (Date.now() < end);
    throw Error('Timed out waiting for ' + label);
}
async function boot() {
    const portFile = join(dir, 'DevToolsActivePort');
    await until(() => existsSync(portFile), 'new Chrome profile');
    const port = readFileSync(portFile, 'utf8').trim().split(/\r?\n/)[0];
    const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const page = pages.find(t => t.type === 'page');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
    ws.onmessage = ({ data }) => {
        const x = JSON.parse(data);
        if (x.id)
            return pending.get(x.id)?.(x);
        const p = x.params;
        if (x.method === 'Network.responseReceived' && p.response.url.startsWith(base)) {
            const { status, url } = p.response, path = new URL(url).pathname;
            if (path.startsWith('/api/'))
                seen.push([path, status]);
            if (status >= 400)
                faults.push([path, status]);
        }
        if (x.method === 'Runtime.exceptionThrown')
            faults.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 180));
        if (x.method === 'Runtime.consoleAPICalled' && p.type === 'error')
            faults.push('console: ' + p.args.map(a => a.description ?? a.value).join(' ').slice(0, 170));
    };
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map(x => send(x)));
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await size(1440, 900);
}
const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
async function js(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails)
        throw Error(exceptionDetails.exception?.description?.slice(0, 240) || exceptionDetails.text);
    return result.value;
}
const body = () => js("document.body?.innerText||''");
const waitJs = (expr, name) => until(async () => { try {
    return await js(expr);
}
catch {
    return false;
} }, name || expr);
const has = async (text) => until(async () => (await body()).toLowerCase().includes(text.toLowerCase()), text);
const find = sel => 'document.querySelector(' + JSON.stringify(sel) + ')';
async function go(path) {
    await send('Page.navigate', { url: base + path });
    const destination = ['/old', '/new', '/new2'].includes(path) ? '/' : path.split(/[?#]/)[0];
    await waitJs("location.pathname===" + JSON.stringify(destination) + " && document.readyState==='complete'", path);
    await waitJs("document.body.innerText.trim().length>18 && !/^loading/i.test(document.body.innerText.trim())", "initial render");
}
async function snapshot(label) {
    await wait(350);
    const state = await js("({path:location.pathname,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,heading:document.querySelector('h1')?.innerText,summary:document.body.innerText.replace(/\\s+/g,' ').slice(0,130)})");
    console.log(label, JSON.stringify(state));
    if (state.overflow > 2)
        faults.push("overflow " + state.path + " " + state.width + " +" + state.overflow);
    if (/could not be loaded|page not found/i.test(state.summary))
        throw Error("Unrenderable route " + state.path);
}
async function hit(expr) {
    await waitJs("!!(" + expr + ")", "click target " + expr);
    await js("(" + expr + ").scrollIntoView({block:'center',behavior:'instant'})");
    await wait(460);
    const point = await js("(()=>{const el=" + expr + ";const b=el.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()");
    const reached = await js("(" + expr + ").contains(document.elementFromPoint(" + point.x + "," + point.y + "))");
    if (!reached)
        throw Error("Click blocked at " + JSON.stringify(point) + " " + expr + " by " + await js("document.elementFromPoint(" + point.x + "," + point.y + ")?.outerHTML.slice(0,100)"));
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await send("Input.dispatchMouseEvent", { ...point, type, button: 'left', clickCount: 1 });
}
const button = label => hit("[...document.querySelectorAll('button')].find(e=>e.offsetWidth && (e.innerText.trim().toLowerCase()===" + JSON.stringify(label.toLowerCase()) + " || e.getAttribute('aria-label')===" + JSON.stringify(label) + "))");
async function fill(sel, value) {
    await waitJs('!!' + find(sel), sel);
    await js(find(sel) + '.focus();' + find(sel) + '.select()');
    await send("Input.insertText", { text: value });
}
async function login(name) {
    await go('/login');
    await fill('input[type=email]', name + '@example.com');
    await fill('input[type=password]', readFileSync(control + 'password', 'utf8'));
    await hit(find('form button[type=submit]'));
    await waitJs("document.querySelectorAll('input[inputmode=numeric]').length===6", "OTP");
    for (const digit of readFileSync(control + name + '.otp', 'utf8'))
        await send('Input.insertText', { text: digit });
    await waitJs("location.pathname.startsWith('/admin')", "admin");
    await has(name);
    await snapshot('Signed in');
}
try {
    await boot();
    const suite = process.argv[2];
    switch (suite) {
        case "public": {
            for (const [w, h] of [[1440, 900], [360, 800], [768, 1000]]) {
                await size(w, h);
                for (const path of ['/', '/old', '/new', '/new2', '/login']) {
                    await go(path);
                    await wait(400);
                    await snapshot(path);
                    assert((await body()).length > 100);
                    if (path !== '/login') {
                        await has('Hire with');
                        assert.equal(await js("location.pathname"), '/');
                    }
                    if (path === '/new2') {
                        await js("window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})");
                        await wait(400);
                        assert((await body()).includes('Hiring workspace') || /workspace/i.test(await body()));
                    }
                }
            }
            await go('/hire/candidate-enhancements?phase=B');
            await has('incomplete');
            await snapshot('incomplete invitation');
            break;
        }
        case "performance": {
            await size(390, 844);
            await send('Network.setCacheDisabled', {cacheDisabled:true});
            await send('Emulation.setCPUThrottlingRate', {rate:4});
            await send('Network.emulateNetworkConditions', {
                offline:false, latency:80, downloadThroughput:1250000, uploadThroughput:375000
            });
            await send('Page.addScriptToEvaluateOnNewDocument', {source:`
                window.lab = {lcp:0, cls:0};
                let start=0,last=0,value=0;
                new PerformanceObserver(list=>{
                    for (const e of list.getEntries()) window.lab.lcp = Math.round(e.startTime);
                }).observe({type:'largest-contentful-paint',buffered:true});
                new PerformanceObserver(list=>{
                    for(const e of list.getEntries()) {
                        if(e.hadRecentInput) continue;
                        if(e.startTime - last >= 1000 || e.startTime - start >= 5000){
                            start=e.startTime;value=0;
                        }
                        last=e.startTime;
                        value+=e.value;
                        window.lab.cls=Math.max(window.lab.cls,value);
                    }
                }).observe({type:'layout-shift',buffered:true});
            `});
            const metrics = {};
            for (let run = 0; run < 3; run++) for (const path of ['/', '/login']) {
                await go(path);
                await waitJs("window.lab.lcp>0", "first contentful element");
                await wait(5000);
                await snapshot(path);
                const result = await js('window.lab');
                (metrics[path] ??= []).push(result);
                console.log(path, result);
            }
            for (const [path, values] of Object.entries(metrics)) {
                const median = values.map(v => v.lcp).sort((a,b) => a-b)[1];
                console.log(path, 'median LCP ms', median, 'max CLS', Math.max(...values.map(v => v.cls)));
            }
            break;
        }
        case "hydration": {
            await go('/');
            await has('Hire with');
            await waitJs("performance.getEntriesByType('resource').some(r=>r.name.includes('/motionEngine-'))", "hydration");
            const pageTheme = "document.querySelector('.ph-page')?.dataset.mode";
            assert.equal(await js(pageTheme), 'dark');
            assert.equal(await js("performance.getEntriesByType('resource').some(r=>r.name.includes('__federation_'))"), false);
            await hit(find('button[aria-label="Switch to light theme"]'));
            await waitJs(pageTheme + "==='light'", 'theme change');
            await go('/login');
            await has('Login');
            await go('/');
            await waitJs(pageTheme + "==='light'", 'saved theme');
            await hit(find('button[aria-label="Switch to dark theme"]'));
            await waitJs(pageTheme + "==='dark'", 'second theme change');
            assert.equal(await js("document.querySelectorAll('#hero-title').length"), 1);
            console.log('Homepage hydration, shell isolation and theme persistence passed');
            break;
        }
        case "motion": {
            const preference = value => send('Emulation.setEmulatedMedia', {
                features: [{name:'prefers-reduced-motion', value}]
            });
            await preference('reduce');
            await go('/');
            await has('Hire with');
            await wait(500);
            const downloaded = "performance.getEntriesByType('resource').some(r=>r.name.includes('/motionEngine-'))";
            assert.equal(await js(downloaded), false);
            await preference('no-preference');
            await waitJs(downloaded, 'deferred motion chunk');
            await waitJs("document.querySelector('.ph-progress')?.style.transform && getComputedStyle(document.documentElement).scrollBehavior==='smooth'", "scroll triggers");
            await js("window.scrollTo({top: document.body.scrollHeight / 2,behavior:'instant'})");
            await waitJs("document.querySelector('.ph-progress')?.getBoundingClientRect().width > 10", 'scroll progress');
            await preference('reduce');
            await waitJs("!document.querySelector('.ph-progress')?.style.transform && getComputedStyle(document.documentElement).scrollBehavior==='auto'", 'motion cleanup');
            console.log('Reduced motion, deferred download, scroll progress and cleanup passed');
            break;
        }
        case "media": {
            await go('/login');
            const result = await js(`(async () => {
                const stream = await navigator.mediaDevices.getUserMedia({audio:true,video:true});
                const tracks = stream.getTracks();
                try {
                    return tracks.map(t => ({kind:t.kind,live:t.readyState==='live'}));
                } finally {
                    tracks.forEach(t=>t.stop());
                }
            })()`);
            assert.deepEqual(result.filter(t=>t.live).map(t=>t.kind).sort(), ['audio','video']);
            console.log('Simulated tracks started and stopped');
            break;
        }
        case "invitation": {
            const token = readFileSync(control + 'invite', 'utf8');
            await size(360, 800);
            await go('/hire/a/' + encodeURIComponent(token));
            await has('QA Developer');
            await has('Step 1 of 4');
            await snapshot('public candidate');
            await fill('input[autocomplete=name]', 'Jordan Example');
            await fill('input[type=email]', 'applicant@example.com');
            await fill('input[type=tel]', '2025550149');
            await button('Continue');
            await has('Step 2 of 4');
            await snapshot('screening');
            break;
        }
        case "firstVisit": {
            await login("cedar");
            await has("Candidate Pool");
            await button('Hire Dashboard');
            await has("AI Interviews");
            for (const rpc of ['fnListInterviews', 'fnListJobs', 'fnListReports']) {
                await until(() => seen.some(([name, status]) => name.endsWith('/' + rpc) && status === 200), rpc);
                assert.equal(seen.filter(([name]) => name.endsWith('/' + rpc)).length, 1);
            }
            await snapshot('first visit');
            await wait(1800);
            assert(!/couldn.t load|something went wrong/i.test(await body()));
            break;
        }
        case "account": {
            await login("acorn");
            await has('Acorn Demo');
            await button("Candidates");
            // The shared pool includes 24 screening records and 29 ATS applicants.
            await has('of 53 candidates');
            await wait(600);
            await button('Next page');
            await has("Page 2 of");
            await snapshot("page 2");
            await fill('input[type=search]', 'Acorn Demo 00021');
            await waitJs("document.querySelectorAll('[data-testid=pool-row]').length===1", "one row");
            await has('Acorn Demo 00021');
            await fill('input[type=search]', '');
            await has('Page 1 of 3');
            for (const phone of ['202-555-01-42', '2025550142']) {
                await button("Add candidate");
                await fill("#pool-name", "Taylor QA");
                await fill("#pool-phone", phone);
                await button("Save to pool");
                await waitJs("!document.querySelector('#pool-name')", "save");
                await has('of 54 candidates');
                console.log('saved', (await body()).match(/Showing [^\n]+/)?.[0]);
            }
            await fill('input[type=search]', 'Taylor QA');
            await waitJs("document.querySelectorAll('[data-testid=pool-row]').length===1", "one row");
            assert((await body()).includes("Taylor QA"));
            await button("Dashboard");
            await has("Acorn Demo");
            await snapshot('dashboard after create');
            await waitJs("document.querySelector('[data-testid=unified-loading]')===null", "dashboard refreshed");
            await button('Logout');
            await hit("[...document.querySelectorAll('[role=dialog] button')].find(e=>e.innerText==='Logout')");
            await waitJs("location.pathname==='/'", "logout");
            await login("birch");
            await has("Candidate Pool");
            await snapshot("HIRE-only");
            assert(!(await body()).includes("Acorn Demo"));
            assert(!/new cv analysis/i.test(await body()));
            await button("Candidates");
            await has("Birch Demo");
            assert(!(await body()).includes("Taylor QA"));
            await snapshot('switched tenants');
            break;
        }
        case "intel": {
            await login("acorn");
            await has("Acorn Demo");
            await go('/hire/ats/intelligence-settings');
            const toggle = '[aria-label="Enable Candidate Intelligence"]';
            await waitJs('!!' + find(toggle), 'intelligence settings');
            if (await js(find(toggle) + '.getAttribute("aria-checked")!=="true"')) {
                await hit(find(toggle));
                await button('Enable');
            }
            await has('Open Candidate Intelligence');
            await hit("[...document.querySelectorAll('a')].find(e=>e.innerText.includes('Open Candidate Intelligence'))");
            await waitJs("!!document.querySelector('input[aria-label=\"Search intelligence\"]')", 'search bar');
            await has('1–25 of 29');
            const names = () => js("[...document.querySelectorAll('tbody tr a')].map(a=>a.innerText)");
            const first = await names();
            assert.equal(first.length, 25);
            await button('Next page');
            await has('26–29 of 29');
            assert.equal(new Set([...first, ...await names()]).size, 29);
            await fill('input[aria-label="Search intelligence"]', 'NobodyHere');
            await has('No applications match');
            await fill('input[aria-label="Search intelligence"]', 'Alpha');
            await waitJs("location.search.includes('Alpha')", "debounced URL update");
            await has('1–1 of 1');
            assert.deepEqual(await names(), ['Alpha Applicant']);
            await button('Job');
            await waitJs("location.search.includes('sort=job')", "job sort");
            await waitJs("document.querySelector('[aria-busy=false] table') !== null", "sorted results");
            await button('Clear filters');
            await waitJs("!location.search", "cleared");
            await has('1–25 of 29');
            const selected = (await names())[0];
            await hit(find('tbody tr a'));
            await has('Application ID');
            await has(selected);
            await until(() => seen.some(([name, code]) => name.endsWith('/fnBhSettings') && code === 200), 'enhancement settings');
            await snapshot('intelligence');
            assert(!seen.some(([name]) => name.endsWith('/fnBhList')), 'Evidence is disabled in the test company');
            console.log("intelligence reads", seen.filter(r => r[0].endsWith('IntelligenceRead')));
            break;
        }
        case "jobflow": {
            await login("acorn");
            await has("Acorn Demo");
            await button("Job Descriptions");
            await has('Acorn Backend Engineer');
            await button('Add job description');
            await fill('#job-title', 'QA Browser Developer');
            for (const field of ['department', 'experience']) {
                await hit(find('#job-' + field));
                await hit(find('[role=option]'));
                await wait(400);
            }
            await fill("#job-description", "Build reliable backend systems in Python and PostgreSQL. Maintain automated test coverage and improve performance.");
            await fill("#job-skills", "Python, SQL");
            await hit(find('[role=dialog] button[type=submit]'));
            await waitJs("!document.querySelector('#job-title')", "created");
            await has('QA Browser Developer');
            await snapshot("new job");
            await go("/admin/jobs");
            await has("QA Browser Developer");
            await snapshot("persisted");
            await go("/hire/dashboard");
            await has('AI interviews');
            await wait(1700);
            await snapshot("Hire");
            await go("/admin/analysis");
            await has("Select JD");
            await snapshot("CV analysis");
            await size(360, 800);
            for (const path of ['/admin', '/admin/candidates', '/hire/dashboard', '/hire/ats']) {
                await go(path);
                await wait(1100);
                await snapshot(path);
            }
            break;
        }
        default: throw Error('Choose public, invitation, firstVisit, account, intel or jobflow');
    }
    console.log("API", JSON.stringify(seen.slice(-32)));
    console.log("FAULTS", JSON.stringify(faults.slice(0, 14)));
    if (faults.length)
        process.exitCode = 2;
}
catch (err) {
    console.error("FAIL", err.message);
    if (ws?.readyState === 1)
        console.log("PAGE", (await body().catch(() => '')).slice(-620));
    console.log(JSON.stringify(seen.slice(-15)), JSON.stringify(faults.slice(0, 9)));
    process.exitCode = 1;
}
finally {
    if (ws?.readyState === 1) {
        ws.send(JSON.stringify({ id: ++seq, method: "Browser.close" }));
        for (let i = 0; i < 20 && chrome.exitCode === null; i++) await wait(150);
        ws.close();
    }
    if (chrome.exitCode === null)
        chrome.kill();
    // Chromium child processes can hold file handles briefly after the main process exits.
    for (let i = 0; i < 8; i++) {
        try {
            profile.remove();
            break;
        } catch {
            if (i === 7) console.warn('Windows is still releasing this test profile', dir);
            else await wait(500);
        }
    }
}
