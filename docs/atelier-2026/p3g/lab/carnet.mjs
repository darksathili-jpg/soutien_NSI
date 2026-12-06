import {byId,forContext} from './questions.mjs';

export const maxBytes=2*1024*1024;
const labs=['rle','references','sql'];
const contracts=['initial','transfert'];
const auteurs={annotation:'eleve',preparation:'eleve',autoevaluation:'eleve',
  autoexplication:'eleve',hypothese:'eleve',strategie:'eleve',appreciation:'enseignant',observation:'moteur'};
const contextFields=['laboratoire','contrat','essai','cas','etat','question'];
const size=value=>new TextEncoder().encode(value).length;
const range=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const keys=(value,required,allowed=required)=>object(value)&&required.every(key=>Object.hasOwn(value,key))&&
  Object.keys(value).every(key=>allowed.includes(key));
export const contextKey=c=>JSON.stringify(contextFields.map(key=>c[key]));

function stateValid(instantane,c){
  if(!keys(instantane,['version','etat','extrait'],['version','etat','extrait','contexte'])||
    (Object.hasOwn(instantane,'contexte')&&(!keys(instantane.contexte,contextFields)||
      contextKey(instantane.contexte)!==contextKey(c)))||instantane.version!==1||
    typeof instantane.extrait!=='string'||instantane.extrait.length>1000)return false;
  const state=instantane.etat;
  if(!object(state)||typeof state.phase!=='string'||size(JSON.stringify(instantane))>16384)return false;
  if(c.laboratoire==='rle')return state.source==='python'&&keys(state,['source','phase','ligne','fonction','variables'])&&
    range(state.ligne,1,100000)&&typeof state.fonction==='string'&&object(state.variables);
  if(c.laboratoire==='references')return state.source==='harnais'&&keys(state,['source','phase','liens','ancien'])&&
    range(state.ancien,1,100)&&Array.isArray(state.liens)&&state.liens.length===3&&
    state.liens.every(row=>Array.isArray(row)&&row.length<=20&&row.every(item=>
      keys(item,['instance','x'])&&range(item.instance,1,100)&&Number.isFinite(item.x)));
  return c.contrat==='initial'&&state.source==='sqlite-guide'&&keys(state,['source','phase','requete','colonnes','lignes'])&&
    typeof state.requete==='string'&&Array.isArray(state.colonnes)&&state.colonnes.every(col=>typeof col==='string')&&
    Array.isArray(state.lignes)&&state.lignes.every(row=>Array.isArray(row)&&row.length===state.colonnes.length&&
      row.every(v=>v===null||typeof v==='string'||Number.isFinite(v)));
}
export function serializeCarnet(book){
  const text=JSON.stringify(book);
  if(size(text)>maxBytes)throw Error('Carnet au-delà de 2 Mio. Exportez le carnet actuel avant de poursuivre.');
  return text;
}
export function validateCarnet(book){
  if(!keys(book,['version','entrees'])||book.version!==1||!Array.isArray(book.entrees)||book.entrees.length>500)
    throw Error('Carnet v1 attendu, au plus 500 entrées.');
  const seen=new Set();
  for(const entry of book.entrees){
    const c=entry?.contexte;
    if(!keys(entry,['type','auteur','contexte','texte'],['type','auteur','contexte','texte','instantane'])||
      !keys(c,contextFields)||!labs.includes(c.laboratoire)||!contracts.includes(c.contrat)||
      !(c.essai===null||typeof c.essai==='string'&&/^[\w-]{1,80}$/.test(c.essai))||
      !(c.cas===null||range(c.cas,1,100))||!(c.etat===null||range(c.etat,0,159))||
      (c.cas!==null&&c.essai===null)||(c.etat!==null&&c.cas===null)||
      !Object.hasOwn(auteurs,entry.type)||entry.auteur!==auteurs[entry.type]||
      typeof entry.texte!=='string'||!entry.texte.trim()||[...entry.texte].length>100000)
      throw Error('Entrée de carnet ou contexte invalide.');
    const question=byId.get(c.question);
    const oral=['preparation','autoevaluation','appreciation'].includes(entry.type);
    if((oral&&(!question||!forContext(question,c)))||(!oral&&c.question!==null)||
      ((question?.observation||question?.id.endsWith('-observation'))&&c.cas===null)||
      (entry.type==='annotation'&&c.etat===null)||(entry.type!=='annotation'&&c.etat!==null)||
      (entry.type==='observation'&&c.essai===null)||
      (Object.hasOwn(entry,'instantane')&&(entry.type!=='annotation'||!stateValid(entry.instantane,c))))
      throw Error('Type, question ou instantané incompatible avec le contexte.');
    const key=entry.type+contextKey(c);
    if(seen.has(key))throw Error('Le carnet contient une entrée en double.');
    seen.add(key);
  }
  serializeCarnet(book);
  return book;
}
export function createCarnet(){
  let book={version:1,entrees:[]};
  const get=(type,c)=>book.entrees.find(e=>e.type===type&&contextKey(e.contexte)===contextKey(c));
  function put(type,contexte,texte,instantane){
    const previous=get(type,contexte);
    const entries=book.entrees.filter(e=>e!==previous);
    if(texte.trim())entries.push({type,auteur:auteurs[type],contexte:{...contexte},texte,
      ...(instantane?{instantane:structuredClone(instantane)}:{})});
    book=validateCarnet({version:1,entrees:entries});
  }
  return {get,put,read:()=>structuredClone(book),export:()=>serializeCarnet(book),
    restore:input=>{book=structuredClone(validateCarnet(input));}};
}
