import catalog from './oracles-v2.json' with {type:'json'};

const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const array = Array.isArray;
const owns = (object,key) => Object.hasOwn(object,key);
const max = bits => (2 ** bits) - 1;

export const categories = {
  syntaxe:['Le programme a été refusé à la compilation.','Un programme Python compilable.','Relevez la ligne signalée et lisez aussi la précédente.'],
  exception:['Le programme s’est interrompu pendant son exécution.','Une exécution qui produit un résultat.','Isolez le plus petit cas qui provoque le même message.'],
  dependance:['Le moteur ou une dépendance n’a pas pu être chargé.','Les composants locaux vérifiés.','Vérifiez la préparation et les ressources du serveur local.'],
  delai:['Le délai de cette phase est dépassé.','Une réponse dans le délai.','Réduisez le cas d’essai et recherchez une opération qui se répète.'],
  arret:['Vous avez interrompu l’exécution.','Un essai complet si vous souhaitez le vérifier.','Vous pouvez reprendre avec le même programme.'],
  format:['Le résultat ne suit pas le contrat de représentation.','Une observation structurée exploitable.','Vérifiez les clés, les types et la structure de resultat.'],
  precondition:['L’entrée n’est pas dans le domaine.','Une entrée respectant les préconditions.','Corrigez les données, puis relancez.'],
  incorrect:['Le résultat diffère du témoin indépendant.','Le résultat du contrat sur le cas indiqué.','Comparez un cas minimal à son résultat calculé à la main.'],
  invariant:['Un invariant mesurable est violé.','L’invariant doit être conservé.','Repérez la première étape où l’invariant cesse d’être vrai.'],
  conforme:['Le résultat est conforme sur les cas vérifiés.','Les observations attendues pour ces cas.','Expliquez pourquoi un cas différent pourrait encore être utile.'],
  insuffisant:['Les observations ne permettent pas d’isoler une cause.','Des essais qui départagent les hypothèses.','Changez une seule donnée et comparez les observations.'],
};

export function diagnostic(code, contrat, obtenu, details = {}) {
  const [observation,attendu,action] = categories[code];
  return {code,contrat,observation,attendu,obtenu:obtenu??null,action,
    portee:'Ce constat porte sur cet essai. Il ne prouve ni la cause du résultat ni la correction générale.',
    ...details};
}

const rle = (input,result,_transfer,execution) => {
  const id = 'RLE-stockage v1';
  if (!result || !array(result.stockes) || !array(result.sortie)) return diagnostic('format',id,result);
  if(execution?.entiers!==true)
    return diagnostic('invariant',id,execution,{attendu:'Compteurs, pixels et restitution de type int dans Python.'});
  const expanded = [];
  for (const couple of result.stockes) {
    if (!array(couple) || couple.length !== 2 || !couple.every(Number.isInteger))
      return diagnostic('invariant',id,couple,{attendu:'Deux entiers par couple.'});
    const [count,value] = couple;
    if (count < 1 || count > max(input.bits) || value < 0 || value > 5)
      return diagnostic('invariant',id,couple,{attendu:`Compteur de 1 à ${max(input.bits)} et pixel de 0 à 5.`});
    if (expanded.length + count > input.pixels.length)
      return diagnostic('invariant',id,expanded.length+count,{attendu:`Restitution d’au plus ${input.pixels.length} valeurs.`});
    expanded.push(...Array(count).fill(value));
  }
  if (owns(result,'identique') && result.identique !== (equal(expanded,input.pixels) && equal(expanded,result.sortie)))
    return diagnostic('invariant',id,result.identique,{observation:'Le drapeau déclaré contredit le décodage indépendant du stockage.',
      attendu:equal(expanded,input.pixels) && equal(expanded,result.sortie),action:'Comparez le stockage décodé à l’entrée avant de calculer le drapeau.'});
  if (!equal(expanded,result.sortie))
    return diagnostic('invariant',id,result.sortie,{observation:'La sortie annoncée ne correspond pas au décodage des couples stockés.',
      attendu:expanded,action:'Décodez uniquement la liste stockée sur un cas qui franchit la borne.'});
  if (!equal(expanded,input.pixels))
    return diagnostic('incorrect',id,expanded,{attendu:input.pixels,action:'Comparez la longueur d’une seule suite avant et après stockage.'});
  return null;
};

function references(input,result,transfer) {
  const id = 'Références v1';
  if (!result || !['avant','apres'].every(key => array(result[key]) && result[key].length===3 &&
    result[key].every((row,i)=>array(row) && row.length===[3,2,2][i] &&
      row.every(item => Number.isInteger(item?.instance) && Number.isFinite(item.x)))))
    return diagnostic('format',id,result);
  if(result.declarations!=null && (typeof result.declarations!=='object' ||
      ['partage','meme_instance_faces','remplace'].some(key=>owns(result.declarations,key)&&
        !equal(result.declarations[key],result[key]))))
    return diagnostic('invariant',id,result.declarations,{observation:'Une déclaration contredit les identités mesurées dans Python.',
      attendu:{partage:result.partage,meme_instance_faces:result.meme_instance_faces,remplace:result.remplace}});
  const check = (rows,pattern,positions) => {
    const cells = rows.flat();
    return cells.every((cell,i) => cell.x===positions[i] && cells.every((other,j) =>
      (cell.instance===other.instance)===(pattern[i]===pattern[j])));
  };
  const labels=[0,1,2,0,1,2,0], old=labels.map(i=>input.positions[i]);
  if (!check(result.avant,labels,old)) return diagnostic('invariant',id,result.avant,
    {attendu:'Trois instances distinctes; les deux assemblages partagent le sommet 0, même si deux coordonnées coïncident.'});
  const replacing = input.operation==='remplacer';
  const after = [...labels];
  if (replacing) after[0]=3;
  if (replacing && transfer) after[6]=3;
  const values=after.map(index=>index===3 || (!replacing && index===0) ? input.positions[0]+4 : input.positions[index]);
  if (!check(result.apres,after,values) || (replacing && result.avant[0][0].instance===result.apres[0][0].instance) ||
      (!replacing && result.avant.flat().some((item,i)=>item.instance!==result.apres.flat()[i].instance)) ||
      (replacing && [1,2,3,4,5].some(i=>result.avant.flat()[i].instance!==result.apres.flat()[i].instance)))
    return diagnostic('invariant',id,result.apres,{attendu:values,observation:'Les identités ou les coordonnées ne correspondent pas à l’opération.',
      action:'Tracez séparément le registre, les assemblages et les instances avant et après.'});
  return null;
}

function expectedSql(input,transfer) {
  const lookup = new Map(input.objets);
  const cmp=(a,b)=>a===b ? 0 : a<b ? -1 : 1;
  let expected;
  if (transfer) {
    const groups = new Map();
    for (const [,key,day] of input.emprunts) {
      if (day>=12 && lookup.has(key)) {
        const section=lookup.get(key);
        groups.set(section,(groups.get(section) ?? 0)+1);
      }
    }
    expected=[...groups].sort(([a],[b])=>cmp(a,b));
  } else {
    expected=input.emprunts.filter(([,key,day])=>lookup.get(key)==='science'&&day>6)
      .map(([code,,day])=>[code,day]).sort(([a,x],[b,y])=>x-y||cmp(a,b));
  }
  return expected;
}

function sql(input,result,transfer,execution) {
  const id = 'SQL-centre de prêt v1';
  if (!result || !array(result.colonnes) || !array(result.lignes) || !result.lignes.every(array))
    return diagnostic('format',id,result);
  if (!execution || !equal(result.lignes,execution.lignes) || !equal(result.colonnes,execution.colonnes))
    return diagnostic('invariant',id,result.lignes,{attendu:'Une projection issue de la requête SQLite réellement observée.'});
  const expected = expectedSql(input,transfer);
  if (result.colonnes.length!==2 || result.lignes.some(row=>row.length!==2))
    return diagnostic('incorrect',id,result.colonnes,{attendu:'Deux colonnes, avec les valeurs du contrat dans l’ordre demandé.'});
  const validTypes=types=>array(types) && types.length===expected.length &&
    types.every(row=>equal(row,['str','int']));
  if (equal(expected,result.lignes) && (!validTypes(execution.types) || !validTypes(execution.typesInverse)))
    return diagnostic('invariant',id,execution.types,{attendu:'Texte dans la première colonne, entier Python dans la seconde.',
      observation:'Les valeurs coïncident, mais le type SQL/Python observé contrevient au contrat.',
      action:'Vérifiez le type de la projection et retirez les conversions incompatibles.'});
  if (!equal(expected,execution.inverse) && equal(expected,result.lignes))
    return diagnostic('invariant',id,execution.inverse,{attendu:expected,observation:'L’ordre observé change sous perturbation SQLite.',
      action:'Vérifiez les clés de tri et l’ordre du résultat de la requête extérieure.'});
  if (!equal(expected,result.lignes)) {
    const sameRows=equal(expected.map(JSON.stringify).sort(),result.lignes.map(JSON.stringify).sort());
    return diagnostic(sameRows?'invariant':'incorrect',id,result.lignes,{attendu:expected,
      observation:sameRows?'Les mêmes tuples sont présents dans un ordre différent.':'Les tuples ou leur multiplicité diffèrent.',
      action:sameRows?'Comparez deux tuples qui ont la même première clé de tri.':'Isolez un emprunt à la frontière et un objet d’une autre section, puis comparez leur présence.'});
  }
  return null;
}

const adapters = {rle,references,sql};

export function assess(lab, observations, transfer=false) {
  const descriptor=adapters[lab];
  if (!owns(adapters,lab) || !observations.length)
    return {cases:[],summary:diagnostic('insuffisant','Observation v1',null)};
  const contract=lab==='sql'?(transfer?'SQL-agrégation v2':'SQL-emprunts v2'):
    lab==='references'?(transfer?'Références-réattachement v2':'Références-transformation v2'):'RLE-stockage v2';
  const cases=observations.map((observation,index)=>{
    const error=descriptor(observation.input,observation.result,transfer,observation.execution);
    const id=index+1;
    const outcome=error ? {...error,contrat:contract,cas:id,portee:`Écart sur le cas ${id}. ${error.portee}`} :
      diagnostic('conforme',contract,'Conforme',{cas:id,portee:`Cas ${id} uniquement. Les autres entrées demeurent à vérifier.`});
    const expected=lab==='rle'?observation.input.pixels:lab==='sql'?expectedSql(observation.input,transfer):
      {x:observation.input.positions[0]+4,partage:observation.input.operation==='modifier'?[true,true]:[false,transfer],
        meme_instance_faces:!(transfer&&observation.input.operation==='remplacer'),remplace:observation.input.operation==='remplacer'};
    return {...observation,id,outcome,expected,invariants:catalog.contrats[lab].invariants};
  });
  const first=cases.find(entry=>entry.outcome.code!=='conforme');
  return {cases,summary:first?.outcome ?? diagnostic('conforme',contract,`${cases.length} cas conformes.`)};
}

export function probes(lab,input,transfer) {
  if(lab==='rle') return [input,{bits:2,pixels:[2,2,2,3,3,3,3,1]}, {bits:1,pixels:[]},
    {bits:8,pixels:[...Array(256).fill(5), ...Array(3).fill(1)]}];
  if(lab==='references' && !transfer)
    return [input,{operation:'modifier',positions:[4,4,0]},{operation:'remplacer',positions:[1,1,2]}];
  if(lab==='references') return [input,{operation:'remplacer',positions:[1,1,2]}];
  if(lab==='sql' && !transfer) return [input,
    {objets:[['N','science'],['X','arts']], emprunts:[['N','X',8],['N0','N',6],['N1','N',8],['N2','N',8]]},
    {objets:[['Z','arts']],emprunts:[['N','Z',8]]},
    {objets:[['Z','science'],['A','science']],emprunts:[['W','Z',15],['B','A',8],['A','Z',8],['F','A',7]]}];
  return [input,{objets:[['N','zoologie'],['Z','astronomie']],emprunts:[['N1','N',14],['N2','Z',12],['N3','N',12]]}];
}

export function help(issue,mode) {
  if(!issue || !['apprentissage','entrainement'].includes(mode)) return [];
  const prompts=issue.contrat.includes('agrégation') ? [
    'Prévoyez quels groupes changent si on ajoute un deuxième emprunt le même jour.',
    'Testez d’abord le filtre temporel, puis comptez les lignes par section. Vérifiez le tri final.',
  ] : issue.contrat.includes('réattachement') ? [
    'Prévoyez quel assemblage conservera le lien vers l’ancienne instance.',
    'Suivez séparément le lien du registre et les deux liens des assemblages.',
  ] : issue.contrat.startsWith('RLE') ? [
    'Prévoyez le résultat pour une suite juste à la borne, puis ajoutez un pixel de la même valeur.',
    'Faites la distinction entre regrouper les pixels et représenter leurs compteurs dans le stockage.',
  ] : /références/i.test(issue.contrat) ? [
    'Prévoyez ce qui se passe si deux tuiles ont la même coordonnée mais des identités distinctes.',
    'Dessinez un lien par emplacement, puis suivez chaque lien après l’opération.',
  ] : /sql/i.test(issue.contrat) ? [
    'Prévoyez l’effet d’un emprunt supplémentaire au jour frontière avant de modifier la requête.',
    'Séparez jointure, prédicat, projection et tri. Vérifiez une propriété à la fois.',
  ] : [
    'Faites une prédiction pour cette entrée réduite. Quelle observation permettrait de départager deux explications ?',
    'Isolez la transformation concernée et vérifiez son invariant avant de reconnecter les étapes.',
  ];
  return [
    `Reformulez le contrat « ${issue.contrat} ». Que devez-vous pouvoir vérifier ?`,
    issue.action,
    ...prompts,
  ].slice(0,mode==='entrainement'?2:4);
}
