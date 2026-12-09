import sodium from 'libsodium-wrappers-sumo';
export const MAGIC=new TextEncoder().encode('AEGIS02!');
export const RAW=128;
export const PROFILES=Object.freeze({1:Object.freeze({ops:3,mem:64*1024*1024}),2:Object.freeze({ops:4,mem:128*1024*1024}),3:Object.freeze({ops:6,mem:256*1024*1024}),4:Object.freeze({ops:8,mem:512*1024*1024})});
const MAX=50*1024*1024+2052, HEADER=57, TAG=32;
const enc=new TextEncoder(),hex=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16)),equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const allowed=p=>Number.isInteger(p)&&(p===RAW||Object.hasOwn(PROFILES,p));
let init;
export function ready(){return init??=(async()=>{await sodium.ready;
 if(typeof sodium.crypto_aead_aegis256_encrypt!=='function'||typeof sodium.crypto_aead_aegis256_decrypt!=='function'||typeof sodium.crypto_pwhash!=='function'||sodium.crypto_aead_aegis256_ABYTES!==TAG||sodium.crypto_aead_aegis256_KEYBYTES!==32||sodium.crypto_aead_aegis256_NPUBBYTES!==32||sodium.crypto_pwhash_SALTBYTES!==16||sodium.crypto_pwhash_ALG_ARGON2ID13!==2)throw Error('密碼學核心不符合安全規格。');
 const k=Uint8Array.from({length:32},(_,i)=>i),n=Uint8Array.from({length:32},(_,i)=>i+32),m=enc.encode('AEGIS Vault 2.1 self-test'),ad=enc.encode('AEGIS known answer');
 const expected=hex('fd4001c46d96b24596a935519ffcc3140000599e760c08fd92b9fad43bf08824f4911fc7fe8d7f64e2e8ffceb2a544d2488e69b2b11c18af7d');
 const a=sodium.crypto_aead_aegis256_encrypt(m,ad,null,n,k);
 if(!equal(a,expected)||!equal(sodium.crypto_aead_aegis256_decrypt(null,a,ad,n,k),m))throw Error('AEGIS-256 自我測試失敗');
 a[0]^=1;let rejected=false;try{sodium.crypto_aead_aegis256_decrypt(null,a,ad,n,k)}catch{rejected=true}if(!rejected)throw Error('完整性自我測試失敗');
 const d=sodium.crypto_pwhash(32,enc.encode('AEGIS Vault KDF self-test'),Uint8Array.from({length:16},(_,i)=>i),2,8*1024*1024,2);
 try{if(!equal(d,hex('f7d055074106cda5859d87a401e53680c784539eaf91a7731da5fefc8803eef5')))throw Error('Argon2id 自我測試失敗')}finally{d.fill(0)}
 })()}
function concat(a,b){const out=new Uint8Array(a.length+b.length);out.set(a);out.set(b,a.length);return out;}
function derive(p,salt,profile){if(typeof p!=='string'||p.length>4096)throw Error('金鑰或密碼格式錯誤');if(profile===RAW){if(!/^AEGISKEY1:[A-Za-z0-9_-]{43}$/.test(p))throw Error('請輸入完整 AEGISKEY1 隨機金鑰');const v=p.slice(10),k=sodium.from_base64(v,sodium.base64_variants.URLSAFE_NO_PADDING);if(k.length!==32||sodium.to_base64(k,sodium.base64_variants.URLSAFE_NO_PADDING)!==v){k.fill(0);throw Error('金鑰格式錯誤')}return k}const spec=PROFILES[profile];if(!spec)throw Error('不支援的安全規格');const bytes=enc.encode(p);try{return sodium.crypto_pwhash(32,bytes,salt,spec.ops,spec.mem,sodium.crypto_pwhash_ALG_ARGON2ID13);}finally{bytes.fill(0)}}
export async function seal(data,p,profile=2){await ready();if(!(data instanceof Uint8Array)||data.length>MAX||!allowed(profile))throw Error('資料大小或安全規格不支援');if(profile!==RAW&&(typeof p!=='string'||p.length<16||p.startsWith('AEGISKEY1:')))throw Error('請使用至少 16 字元的密碼，或選擇隨機金鑰模式');const h=new Uint8Array(HEADER);h.set(MAGIC);h[8]=profile;h.set(sodium.randombytes_buf(16),9);h.set(sodium.randombytes_buf(32),25);let k;try{k=derive(p,h.subarray(9,25),profile);return concat(h,sodium.crypto_aead_aegis256_encrypt(data,h,null,h.subarray(25),k));}finally{k?.fill(0)}}
export function inspect(data){if(!(data instanceof Uint8Array)||data.length<HEADER+TAG||data.length>MAX+HEADER+TAG||!MAGIC.every((v,i)=>v===data[i])||!allowed(data[8]))throw Error('不支援的加密格式');return data[8]}
export async function openVault(data,p){await ready();const profile=inspect(data),h=data.subarray(0,HEADER);let k;try{k=derive(p,h.subarray(9,25),profile);return sodium.crypto_aead_aegis256_decrypt(null,data.subarray(HEADER),h,h.subarray(25),k);}catch{throw Error('密碼／金鑰錯誤、資料損壞或裝置記憶體不足。');}finally{k?.fill(0)}}
