import {validateCarnet} from './carnet.mjs';

export const missions=['rle','references','sql'];
export const themes=['clair','sombre','projecteur'];
export const modes=['apprentissage','entrainement'];
export const profiles=['A','B','C'];
export const spaces=['','#pilotage','#studio','#scientifique','#paco','#carnet'];
export const maxWorkBytes=4*1024*1024;
const encoder=new TextEncoder();
const inputNames={rle:['bits','recipe'],references:['operation'],sql:[]};
const exact=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const text=(value,n)=>typeof value==='string'&&encoder.encode(value).length<=n;

export function validateWork(input){
  if(!exact(input,['version','mission','theme','mode','guide','carnet','espace','largeur','brouillons'])||
    input.version!==1||!missions.includes(input.mission)||!themes.includes(input.theme)||
    !modes.includes(input.mode)||!spaces.includes(input.espace)||typeof input.guide!=='boolean'||
    !Number.isInteger(input.largeur)||input.largeur<45||input.largeur>65||
    !input.brouillons||typeof input.brouillons!=='object'||Array.isArray(input.brouillons))
    throw Error('Document de travail P3-G v1 invalide.');
  for(const [mission,draft] of Object.entries(input.brouillons)){
    if(!missions.includes(mission)||!exact(draft,['code','baseline','prediction','explanation','strategy','step','values'])||
      !text(draft.code,98304)||!text(draft.baseline,98304)||!text(draft.prediction,4000)||
      !text(draft.explanation,4000)||!text(draft.strategy,4000)||![0,2,3,4].includes(draft.step)||
      !Array.isArray(draft.values)||draft.values.length>8||draft.values.some(item=>
        !Array.isArray(item)||item.length!==2||!inputNames[mission].includes(item[0])||!text(item[1],4000))||
      new Set(draft.values.map(([id])=>id)).size!==draft.values.length||
      draft.values.some(([id,value])=>id==='operation'&&!['modifier','remplacer'].includes(value)))
      throw Error('Brouillon de mission invalide ou trop volumineux.');
  }
  validateCarnet(input.carnet);
  if(encoder.encode(JSON.stringify(input)).length>maxWorkBytes)throw Error('Document de travail supérieur à 4 Mio.');
  return input;
}

export function createSaveQueue(storage,profile,initialRevision,report){
  let revision=initialRevision, queued, pending, failed=false;
  async function flush(){
    if(pending)return pending;
    if(!queued)return;
    pending=(async()=>{
      while(queued){
        const value=queued;
        queued=undefined;
        report('enregistrement','Enregistrement en cours…');
        try {
          await storage.saveMission(profile,revision,value);
          revision++;
          failed=false;
        }catch(error){
          queued??=value;
          failed=true;
          report('erreur',error.name==='QuotaExceededError'?'Quota local dépassé. Exportez votre travail.':
            error.message||'La transaction IndexedDB a échoué.');
          break;
        }
      }
      if(!failed)report('confirme','Travail sauvegardé sur ce navigateur.');
    })();
    try {await pending;} finally {pending=undefined;}
  }
  return {
    enqueue(value){queued=validateWork(value);void flush();},
    flush,
    busy:()=>Boolean(pending||queued),
    revision:()=>revision,
  };
}
