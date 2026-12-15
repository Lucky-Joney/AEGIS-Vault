// AEGIS03! — project-specific hybrid KEM + AEGIS-256 envelope.
// Not an interoperable X-Wing implementation or a FIPS-certified module.
import sodium from 'libsodium-wrappers-sumo';
import {ml_kem1024} from '@noble/post-quantum/ml-kem.js';
import {createKitchenSink, _ecdhKem} from '@noble/post-quantum/hybrid.js';
import {x25519} from '@noble/curves/ed25519.js';
import {shake256} from '@noble/hashes/sha3.js';
import {sha256} from '@noble/hashes/sha2.js';
import {ready} from './core.js';
const kem=createKitchenSink('AEGIS-Vault-03-MLKEM1024-X25519-AEGIS256',ml_kem1024,_ecdhKem(x25519),shake256,sha256);
export const MAGIC_PQ=new TextEncoder().encode('AEGIS03!');
export const PQ_PUBLIC=1600, PQ_SECRET=32, PQ_CT=1600, PQ_HEADER=8+32+PQ_CT;
const MAX=50*1024*1024+2052, TAG=32;
const wipe=(...args)=>args.forEach(a=>a?.fill(0));
function concat(...arrays){const a=new Uint8Array(arrays.reduce((n,x)=>n+x.length,0));let offset=0;for(const x of arrays){a.set(x,offset);offset+=x.length}return a}
function parseKey(value,prefix,size){if(typeof value!=='string'||!value.startsWith(prefix))throw Error('後量子金鑰格式錯誤。');const s=value.slice(prefix.length);if(s.length!==Math.ceil(size*8/6)||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('後量子金鑰格式錯誤。');let k;try{k=sodium.from_base64(s,sodium.base64_variants.URLSAFE_NO_PADDING);if(k.length!==size||sodium.to_base64(k,sodium.base64_variants.URLSAFE_NO_PADDING)!==s)throw Error();return k}catch{wipe(k);throw Error('後量子金鑰格式錯誤。')}}
let init;
export function pqReady(){return init??=(async()=>{await ready();if(kem.lengths.publicKey!==PQ_PUBLIC||kem.lengths.secretKey!==PQ_SECRET||kem.lengths.cipherText!==PQ_CT)throw Error('後量子核心規格不符。');let keys,a,b;try{keys=kem.keygen();a=kem.encapsulate(keys.publicKey);b=kem.decapsulate(a.cipherText,keys.secretKey);if(a.sharedSecret.length!==32||b.length!==32||!sodium.memcmp(a.sharedSecret,b))throw Error('後量子核心自我測試失敗。');}finally{wipe(keys?.secretKey,a?.sharedSecret,b)}})()}
export async function pqKeygen(){await pqReady();const k=kem.keygen();try{return concat(k.publicKey,k.secretKey)}finally{wipe(k.secretKey)}}
export async function pqSeal(data,p){await pqReady();if(!(data instanceof Uint8Array)||data.length>MAX)throw Error('資料大小或安全規格不支援');let pub,k;try{pub=parseKey(p,'AEGISPQPK1:',PQ_PUBLIC);const a=kem.encapsulate(pub);k=a.sharedSecret;if(k.length!==32||a.cipherText.length!==PQ_CT)throw Error('後量子核心規格不符。');const nonce=sodium.randombytes_buf(32);const h=concat(MAGIC_PQ,nonce,a.cipherText);return concat(h,sodium.crypto_aead_aegis256_encrypt(data,h,null,nonce,k))}finally{wipe(pub,k)}}
export async function pqOpen(data,p){await pqReady();if(!(data instanceof Uint8Array)||data.length<PQ_HEADER+TAG||data.length>MAX+PQ_HEADER+TAG||!MAGIC_PQ.every((v,i)=>data[i]===v))throw Error('不支援的加密格式');let sk,k;try{sk=parseKey(p,'AEGISPQSK1:',PQ_SECRET);const h=data.subarray(0,PQ_HEADER);k=kem.decapsulate(h.subarray(40),sk);if(k.length!==32)throw Error();return sodium.crypto_aead_aegis256_decrypt(null,data.subarray(PQ_HEADER),h,h.subarray(8,40),k)}catch{throw Error('後量子私鑰錯誤或資料已損壞。')}finally{wipe(sk,k)}}
