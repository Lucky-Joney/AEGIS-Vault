import sodium from 'libsodium-wrappers-sumo';
export const MAGIC=new TextEncoder().encode('AEGIS02!');
export const PROFILES=Object.freeze({1:Object.freeze({ops:3,mem:64*1024*1024}),2:Object.freeze({ops:4,mem:128*1024*1024})});
const MAX=50*1024*1024+2052, HEADER=57, TAG=32;
const enc=new TextEncoder();
export async function ready(){await sodium.ready;if(typeof sodium.crypto_aead_aegis256_encrypt!=='function'||typeof sodium.crypto_aead_aegis256_decrypt!=='function'||typeof sodium.crypto_pwhash!=='function'||sodium.crypto_aead_aegis256_ABYTES!==TAG||sodium.crypto_aead_aegis256_KEYBYTES!==32||sodium.crypto_aead_aegis256_NPUBBYTES!==32||sodium.crypto_pwhash_SALTBYTES!==16||sodium.crypto_pwhash_ALG_ARGON2ID13!==2)throw Error('密碼學核心不符合安全規格。');}
function concat(a,b){const out=new Uint8Array(a.length+b.length);out.set(a);out.set(b,a.length);return out;}
function derive(p,salt,profile){const spec=PROFILES[profile];if(!spec)throw Error('不支援的安全規格');const bytes=enc.encode(p);try{return sodium.crypto_pwhash(32,bytes,salt,spec.ops,spec.mem,sodium.crypto_pwhash_ALG_ARGON2ID13);}finally{bytes.fill(0)}}
export async function seal(data,p,profile=2){await ready();if(!(data instanceof Uint8Array)||data.length>MAX||!PROFILES[profile])throw Error('資料大小或安全規格不支援');const h=new Uint8Array(HEADER);h.set(MAGIC);h[8]=profile;h.set(sodium.randombytes_buf(16),9);h.set(sodium.randombytes_buf(32),25);let k;try{k=derive(p,h.subarray(9,25),profile);return concat(h,sodium.crypto_aead_aegis256_encrypt(data,h,null,h.subarray(25),k));}finally{k?.fill(0)}}
export async function openVault(data,p){await ready();if(!(data instanceof Uint8Array)||data.length<HEADER+TAG||data.length>MAX+HEADER+TAG||!MAGIC.every((v,i)=>v===data[i])||!PROFILES[data[8]])throw Error('不支援的加密格式');const h=data.subarray(0,HEADER);let k;try{k=derive(p,h.subarray(9,25),h[8]);return sodium.crypto_aead_aegis256_decrypt(null,data.subarray(HEADER),h,h.subarray(25),k);}catch{throw Error('密碼錯誤、資料已損壞或裝置記憶體不足。');}finally{k?.fill(0)}}
