import {build} from 'esbuild';
import {mkdir,copyFile,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of ['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','sw.js'])await copyFile('src/'+name,'dist/'+name);
await build({entryPoints:['src/worker.js'],outfile:'dist/worker.js',bundle:true,platform:'browser',format:'iife',target:['safari15','chrome100'],minify:true,legalComments:'eof'});
