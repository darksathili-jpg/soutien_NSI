import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {missions} from '../lab/missions.mjs';
import {probes} from '../lab/diagnostic.mjs';
import {jobs as historique,analyze,totals} from './corpus.mjs';

const read=file=>readFile(new URL('../lab/'+file,import.meta.url),'utf8');
function input(lab,transfer){
  const values=missions[lab][transfer?'next':'initial'];
  if(lab!=='rle')return values;
  return {bits:values.bits,pixels:values.recipe.split(',').flatMap(part=>{
    const [count,value]=part.trim().split(':').map(Number);
    return Array(count).fill(value);
  })};
}
const tests=[
 ['rle','01-stockage','solutions/rle-fondamental.py',false,true],
 ['rle','01-ecretage','rle.py',false,false],
 ['rle','01-transfert','solutions/rle-fractionne.py',true,true],
 ['references','02-registre','solutions/references-slice.py',false,true],
 ['references','02-transfert','solutions/references-transfert.py',true,true],
 ['references','02-ancien-lien','references.py',true,false],
 ['sql','03-tri','solutions/sql-jointure.py',false,true],
 ['sql','03-variante','solutions/sql-sous-requete.py',false,true],
 ['sql','03-transfert','solutions/sql-agregation.py',true,true],
];
export const jobs=await Promise.all(tests.map(async([lab,id,file,transfer,reference])=>({
  lab,id,code:await read(file),transfer,reference,inputs:probes(lab,input(lab,transfer),transfer)
})));
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='--jobs')console.log(JSON.stringify([...historique,...jobs]));
  else{
    const input=JSON.parse(await readFile(process.argv[2],'utf8'));
    const records=[...historique,...jobs].map((job,i)=>analyze(job,input.resultats[i]));
    console.log(JSON.stringify({moteur:'CPython',sqlite:input.sqlite,
      historique:totals(records.slice(0,historique.length)),nouveaux:totals(records.slice(historique.length)),records},null,2));
  }
}
