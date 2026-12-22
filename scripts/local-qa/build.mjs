// Only the paths under test. Production asset bases with a local API.
process.env.VITE_API_BASE_URL = '/api/v1';
process.env.VITE_PUBLIC_ORIGIN = 'http://127.0.0.1:58124';
process.env.LOCAL_DEV = '0';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const list = ['root', 'auth', 'website', 'dashboard', 'candidates', 'job-descriptions', 'hire-dashboard', 'intelligence', 'candidate-enhancements', 'hire-public', 'cv-analysis', 'ats'];
const out = resolve('node_modules/.cache/pie-qa-web');
async function worker() {
    while (list.length) {
        const name = list.shift();
        const base = name === 'root' ? '/' : '/remotes/' + name + '/';
        const options = { base, logLevel: 'error', build: { outDir: resolve(out, '.' + base) } };
        const code = "import { build } from 'vite';await build(" + JSON.stringify(options) + ")";
        await new Promise((ok, fail) => {
            const child = spawn(process.execPath, ['--input-type=module', '-e', code], {
                cwd: resolve(name),
                stdio: 'inherit',
            });
            child.on('exit', status => status === 0 ? ok() : fail(Error(name + ' failed')));
            child.on('error', fail);
        });
        console.log("BUILT", name);
    }
}
await Promise.all([worker(), worker(), worker()]);
