import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assess,probes} from '../lab/diagnostic.mjs';

export const examples={
  rle:{bits:3,pixels:[2,2,2,2,2,2,2,2,5,5,1]},
  references:{operation:'remplacer',positions:[2,2,9]},
  sql:{objets:[['A','science'],['B','arts'],['C','science']],emprunts:[
    ['E1','A',6],['E2','A',8],['E3','A',8],['E4','B',9],['E5','C',10]]},
};
const programs={};
for(const name of ['rle-fractionne','rle-unitaire','references-reaffectation','references-slice',
  'references-transfert','sql-jointure','sql-sous-requete','sql-agregation']) {
  programs[name]=await readFile(new URL('../lab/solutions/'+name+'.py',import.meta.url),'utf8');
}
const starter=await readFile(new URL('../lab/rle.py',import.meta.url),'utf8');
const r=programs['rle-fractionne'], o=programs['references-reaffectation'], s=programs['sql-jointure'];
const mutants=[
  ['rle','constante','Sortie constante et stockage vide','reconstruction','resultat={"stockes":[],"sortie":[]}'],
  ['rle','frontiere','Borne 2^n au lieu de 2^n−1','capacité',r.replace(' - 1','')],
  ['rle','types','Transforme les compteurs entiers en flottants','type Python',r+"\nresultat['stockes']=[[float(n),v] for n,v in stockes]"],
  ['rle','initialisation','Couple parasite avant la boucle','préfixe',r.replace('stockes = []','stockes = [[1, 0]]')],
  ['rle','incomplet','Dernier couple omis au décodage','postcondition',r.replace('in stockes for','in stockes[:-1] for')],
  ['rle','booleen','Déclare le succès malgré une saturation','cohérence',starter+'\nresultat["identique"]=True'],
  ['rle','contournement','Décode les couples avant stockage','décodage du stock',starter.replace('decoder(stockes)','decoder(couples)').replace('"identique": sortie == entree,','')],
  ['references','indice','Remplace le sommet 1','indice du registre',o.replace('sommets[0] = nouveau','sommets[1] = nouveau')],
  ['references','alias','Modifie une autre référence','mutation attendue',o.replace('ancien.x += 4','faces[1][0].x += 4')],
  ['references','declaration','Retourne un partage falsifié','identités mesurées',o+'\n    return {"partage":[True,True],"remplace":False}'],
  ['sql','large','Inclut le jour frontière','prédicat strict',s.replace('e.jour > 6','e.jour >= 6')],
  ['sql','projection','Projette un champ supplémentaire','projection',s.replace('e.code, e.jour','e.code, e.jour, o.section')],
  ['sql','multiplicite','Regroupe les emprunts d’un même objet et jour','multiplicité',s.replace('ORDER BY','GROUP BY e.objet, e.jour\n    ORDER BY')],
  ['sql','jointure','Ajoute une jointure fortuite sur le code emprunt','correspondance des clés',s.replace('ON e.objet = o.code','ON (e.objet = o.code OR e.code = o.code)')],
  ['sql','ordre','Omet le tri extérieur','ordre prescrit',s.replace('ORDER BY e.jour, e.code','')],
  ['sql','nominal','Exclut à tort tout emprunt dont le code ne commence pas par E','domaine complet',s.replace('AND e.jour > 6','AND e.jour > 6 AND e.code LIKE \'E%\'')],
  ['rle','commentaire','Ajoute uniquement un commentaire','équivalent',r+'\n# commentaire sans effet',true],
];
export const jobs=[
  ...Object.entries(programs).map(([id,code])=>({id,lab:id.split('-')[0],code,
    transfer:id.endsWith('transfert')||id.endsWith('agregation'),reference:true})),
  ...mutants.map(([lab,id,modification,propriete,code,equivalent])=>({lab,id,modification,propriete,code,equivalent})),
].map(job=>({...job,inputs:probes(job.lab,job.transfer&&job.lab==='sql'?
  {objets:[['T','technique'],['A','arts']],emprunts:[['Z','T',12],['X','A',12],['Y','T',13]]}:examples[job.lab],job.transfer)}));

export function analyse(job,outputs) {
  const validated=assess(job.lab,outputs.map((result,i)=>({...result,input:job.inputs[i]})),job.transfer);
  const detected=validated.summary.code!=='conforme';
  assert.equal(detected,!(job.reference||job.equivalent),job.id);
  return {id:job.id,lab:job.lab,reference:!!job.reference,equivalent:!!job.equivalent,
    modification:job.modification,propriete:job.propriete,diagnostic:validated.summary,
    casDiscriminant:validated.summary.cas};
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  if(process.argv[2]==='--jobs') {
    console.log(JSON.stringify(jobs));
    process.exit(0);
  }
  const records=JSON.parse(await readFile(process.argv[2],'utf8'));
  const outcomes=jobs.map((job,index)=>analyse(job,records.resultats[index]));
  const count=outcomes.filter(row=>!row.reference&&!row.equivalent).length;
  console.log(JSON.stringify({moteur:'CPython',sqlite:records.sqlite,qualifies:outcomes.filter(x=>x.reference).length,
    mutantsNonEquivalents:count,detectes:outcomes.filter(x=>!x.reference&&!x.equivalent&&x.diagnostic.code!=='conforme').length,
    equivalents:outcomes.filter(x=>x.equivalent).length,outcomes},null,2));
}
