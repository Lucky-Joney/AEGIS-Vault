import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const p=JSON.parse(readFileSync('package.json','utf8'));
const l=JSON.parse(readFileSync('package-lock.json','utf8'));
assert.equal(l.lockfileVersion,3);
assert.equal(l.name,p.name);assert.equal(l.version,p.version);
const root=l.packages[''];assert.equal(root.name,p.name);assert.equal(root.version,p.version);
for(const field of ['dependencies','devDependencies','optionalDependencies']) assert.deepEqual(root[field]??{},p[field]??{});
for(const [name,version] of Object.entries({...p.dependencies,...p.devDependencies})) {
  assert.match(version,/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
  assert.equal(l.packages['node_modules/'+name]?.version,version,`Direct version: ${name}`);
}
for(const [name,d] of Object.entries(l.packages)) {
  if(!name)continue;
  assert.ok(name.startsWith('node_modules/')&&!name.split('/').includes('..'),`Unexpected package path: ${name}`);
  assert.ok(!d.link&&typeof d.resolved==='string'&&d.resolved.startsWith('https://registry.npmjs.org/'),`Unexpected registry: ${name}`);
  assert.match(d.integrity??'',/^sha512-[A-Za-z0-9+/]+=*$/,`Missing SHA-512 integrity: ${name}`);
  assert.equal(Buffer.from(d.integrity.slice(7),'base64').length,64,`Invalid SHA-512 integrity: ${name}`);
}
console.log(`Validated ${Object.keys(l.packages).length-1} locked dependency records for ${p.version}`);
