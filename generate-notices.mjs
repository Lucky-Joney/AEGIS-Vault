import {readFile,readdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
export async function writeNotices(destination='dist/THIRD-PARTY-LICENSES.txt') {
  const lock=JSON.parse(await readFile('package-lock.json','utf8'));
  const lines=['AEGIS Vault — Third-party licenses','Runtime dependencies from the committed lockfile, including transitive dependencies.','The complete package license/notice files below are collected from the installed packages.','Build-only dependencies are listed in THIRD_PARTY_NOTICES.md in the source repository.','This notice does not grant any rights to AEGIS Vault project code.',''];
  const upstream=await readFile('THIRD_PARTY_NOTICES.md','utf8');
  const fallback={'libsodium-sumo':'0.8.4','libsodium-wrappers-sumo':'0.8.4','@noble/post-quantum':'0.7.1','@noble/curves':'2.4.0','@noble/hashes':'2.4.0','@noble/ciphers':'2.4.0'};
  for(const [dir,entry] of Object.entries(lock.packages).sort(([a],[b])=>a.localeCompare(b))) {
    if(!dir||entry.dev)continue;
    if(!dir.startsWith('node_modules/')||dir.split('/').includes('..'))throw Error('Invalid package path');
    const pkg=JSON.parse(await readFile(path.join(dir,'package.json'),'utf8'));
    if(pkg.version!==entry.version)throw Error(`License package version mismatch: ${dir}`);
    const names=(await readdir(dir,{withFileTypes:true})).filter(e=>e.isFile()&&/^(?:licen[cs]e|copying|notice|copyright)(?:[._-].*|$)/i.test(e.name)).map(e=>e.name).sort();
    // npm packages normally contain their license; do not silently omit a missing notice.
    if(!names.length&&fallback[pkg.name]!==pkg.version)throw Error(`No packaged license/notice file: ${pkg.name}`);
    lines.push('='.repeat(70),`${pkg.name} @ ${pkg.version} — ${pkg.license??entry.license??'See license text'}`);
    if(!names.length)lines.push('See exact-version upstream license in the appendix below.');
    for(const name of names)lines.push(`--- ${name} ---`,await readFile(path.join(dir,name),'utf8'),'');
  }
  lines.push('='.repeat(70),'Upstream notices and license reference appendix:',upstream);
  await writeFile(destination,lines.join('\n'),'utf8');
}
