import {build} from 'esbuild';
import {writeNotices} from './generate-notices.mjs';
import {mkdir,copyFile,rm,readFile,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const sri=s=>createHash('sha256').update(s).digest('base64');
await rm('dist',{recursive:true,force:true});await mkdir('dist');
const assets=['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
for(const name of assets)await copyFile('src/'+name,'dist/'+name);
await writeNotices();assets.push('THIRD-PARTY-LICENSES.txt');
await build({entryPoints:['src/worker.js'],outfile:'dist/worker.js',bundle:true,platform:'browser',format:'iife',target:['safari15','chrome100'],minify:true,legalComments:'eof'});
const worker='worker-'+hash(await readFile('dist/worker.js')).slice(0,24)+'.js';await rename('dist/worker.js','dist/'+worker);
let html=(await readFile('src/index.html','utf8')).replace('__WORKER__',worker);
for(const tag of ['script','style']){const content=html.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))[1];html=html.replace(new RegExp(tag+"-src 'sha256-[^']+'"),tag+"-src 'sha256-"+sri(content)+"'")}
await writeFile('dist/index.html',html);assets.push(worker,'index.html');
const map={};for(const name of assets)map[name]=hash(await readFile('dist/'+name));
const template=await readFile('src/sw.js','utf8');const release='2.4.1-'+hash(JSON.stringify(map)+template).slice(0,24);await writeFile('dist/sw.js',template.replace('__RELEASE__',release).replace('__ASSETS__',JSON.stringify(map)));console.log('Release',release);
