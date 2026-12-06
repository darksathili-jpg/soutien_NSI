import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {jobs as historical, examples} from '../../p3c/recette/corpus.mjs';
import {assess, probes} from '../lab/diagnostic.mjs';

const [sql,agregation,references,rle]=await Promise.all(
  ['sql-jointure','sql-agregation','references-transfert','rle-fondamental']
    .map(name=>readFile(new URL('../lab/solutions/'+name+'.py',import.meta.url),'utf8')));
const additions=[
  ['rle','rle-fondamental',rle,false,'Référence à boucles explicites',true],
  ['sql','type-reel',sql.replace('SELECT e.code, e.jour','SELECT e.code, CAST(e.jour AS REAL)'),false,'Flottant numériquement égal'],
  ['sql','type-texte',sql.replace('SELECT e.code, e.jour','SELECT e.code, CAST(e.jour AS TEXT)'),false,'Jour projeté comme texte'],
  ['sql','agregat-reel',agregation.replace('COUNT(*)','CAST(COUNT(*) AS REAL)'),true,'Effectif flottant'],
  ['sql','agregat-distinct',agregation.replace('COUNT(*)','COUNT(DISTINCT e.objet)'),true,'Multiplicity perdue au transfert'],
  ['references','reattachement-absent',references.replace('faces[1][1] = sommets[0]','pass'),true,'Seconde face laissée sur l’ancienne instance'],
  ['references','reattachement-mauvais',references.replace('faces[1][1] = sommets[0]','faces[0][0] = sommets[0]'),true,'Réattachement de la mauvaise face'],
].map(([lab,id,code,transfer,modification,reference])=>({lab,id,code,transfer,modification,reference,
  inputs:probes(lab,lab==='sql'&&transfer?{
    objets:[['T','technique'],['A','arts']], emprunts:[['Z','T',12],['X','A',12],['Y','T',13]]
  }:examples[lab],transfer)}));
export const jobs=[...historical,...additions];
export function analyze(job,observations){
  const summary=assess(job.lab,observations.map((observation,i)=>({...observation,input:job.inputs[i]})),job.transfer).summary;
  assert.equal(summary.code==='conforme',Boolean(job.reference||job.equivalent),job.id);
  return {id:job.id,reference:!!job.reference,equivalent:!!job.equivalent,transfer:!!job.transfer,
    modification:job.modification,diagnostic:summary};
}
export function totals(records) {
  return {references:records.filter(r=>r.reference).length,equivalents:records.filter(r=>r.equivalent).length,
    mutants:records.filter(r=>!r.reference&&!r.equivalent).length,
    detectes:records.filter(r=>!r.reference&&!r.equivalent&&r.diagnostic.code!=='conforme').length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='--jobs')console.log(JSON.stringify(jobs));
  else{
    const input=JSON.parse(await readFile(process.argv[2],'utf8'));
    const records=jobs.map((job,index)=>analyze(job,input.resultats[index]));
    console.log(JSON.stringify({moteur:'CPython',sqlite:input.sqlite,totaux:totals(records),records},null,2));
  }
}
