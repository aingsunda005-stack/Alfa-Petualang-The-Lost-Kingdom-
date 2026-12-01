export type PlayerSave = {
 version:number;
 account:{uid:string;provider:'google'|'email'|'guest';email:string;joinedAt:string};
 profile:{name:string;avatar:string;frame:string;createdAt:string}|null;
 progress:{level:number;exp:number;gold:number;crystals:number;tickets:number;chapter:number;playSeconds:number;characters:number;achievements:number;dungeons:number;monsters:number};
 settings:{graphics:'low'|'medium'|'high';music:boolean;sound:boolean};
 gameData:Record<string,unknown>;
};
const DB_NAME='alfa-petualang-save', STORE='players', DB_VERSION=1;
function openDb():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'uid'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
export async function getSave(uid:string):Promise<PlayerSave|null>{try{const db=await openDb();return await new Promise((resolve,reject)=>{const r=db.transaction(STORE,'readonly').objectStore(STORE).get(uid);r.onsuccess=()=>resolve(r.result?.data??null);r.onerror=()=>reject(r.error)})}catch{return null}}
export async function putSave(uid:string,data:PlayerSave):Promise<void>{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put({uid,data,updatedAt:new Date().toISOString()});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})}
export function makeGuestSave(uid:string):PlayerSave{return {version:2,account:{uid,provider:'guest',email:'',joinedAt:new Date().toISOString()},profile:null,progress:{level:1,exp:0,gold:1200,crystals:80,tickets:2,chapter:1,playSeconds:0,characters:0,achievements:0,dungeons:0,monsters:0},settings:{graphics:'medium',music:true,sound:true},gameData:{}}}
export function createBackup(uid:string,data:PlayerSave):void{try{const key=`alfa-backup-${uid}-${Date.now()}`;const request=indexedDB.open(DB_NAME,DB_VERSION);request.onsuccess=()=>{const db=request.result;const storeName='backups';if(!db.objectStoreNames.contains(storeName)){const version=db.version+1;db.close();const upgrade=indexedDB.open(DB_NAME,version);upgrade.onupgradeneeded=()=>upgrade.result.createObjectStore(storeName,{keyPath:'id'});upgrade.onsuccess=()=>{const tx=upgrade.result.transaction(storeName,'readwrite');tx.objectStore(storeName).put({id:key,uid,data,createdAt:new Date().toISOString()})};return}db.transaction(storeName,'readwrite').objectStore(storeName).put({id:key,uid,data,createdAt:new Date().toISOString()})}}catch{/* Backup failure never overwrites the active save without user confirmation. */}}
