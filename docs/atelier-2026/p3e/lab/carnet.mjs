const maxBytes=2*1024*1024;
const labs=['rle','references','sql'];
const contracts=['initial','transfert'];
const auteurs={annotation:'eleve',preparation:'eleve',autoevaluation:'eleve',
  autoexplication:'eleve',hypothese:'eleve',strategie:'eleve',appreciation:'enseignant',observation:'moteur'};
const bytes=value=>new TextEncoder().encode(JSON.stringify(value)).length;
const range=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
export const contextKey=contexte=>JSON.stringify([contexte.laboratoire,contexte.contrat,
  contexte.essai,contexte.cas,contexte.etat,contexte.question]);
export function validateCarnet(book){
  if(book?.version!==1||!Array.isArray(book.entrees)||book.entrees.length>500||bytes(book)>maxBytes)
    throw Error('Carnet v1 attendu, au plus 500 entrées et 2 Mio.');
  const keys=new Set();
  for(const entry of book.entrees){
    const c=entry?.contexte;
    if(!c||!labs.includes(c.laboratoire)||!contracts.includes(c.contrat)||
      !(c.essai===null||typeof c.essai==='string'&&/^[\w-]{1,80}$/.test(c.essai))||
      !(c.cas===null||range(c.cas,1,100))||!(c.etat===null||range(c.etat,0,159))||
      !(c.question===null||typeof c.question==='string'&&/^[a-z-]{1,50}$/.test(c.question))||
      (c.cas!==null&&c.essai===null)||(c.etat!==null&&c.cas===null)||
      !Object.hasOwn(auteurs,entry.type)||entry.auteur!==auteurs[entry.type]||
      typeof entry.texte!=='string'||!entry.texte.trim()||entry.texte.length>100000||
      (entry.type==='annotation'&&c.etat===null)||
      (entry.type==='observation'&&c.essai===null))
      throw Error('Entrée de carnet invalide.');
    const key=entry.type+contextKey(c);
    if(keys.has(key))throw Error('Le carnet contient une entrée en double.');
    keys.add(key);
  }
  return book;
}
export function createCarnet(){
  let book={version:1,entrees:[]};
  const get=(type,c)=>book.entrees.find(e=>e.type===type&&contextKey(e.contexte)===contextKey(c));
  function put(type,contexte,texte){
    const previous=get(type,contexte);
    const entries=book.entrees.filter(e=>e!==previous);
    if(texte.trim())entries.push({type,auteur:auteurs[type],contexte:{...contexte},texte});
    book=validateCarnet({version:1,entrees:entries});
  }
  return {get,put,read:()=>structuredClone(book),restore:input=>{book=structuredClone(validateCarnet(input));}};
}
