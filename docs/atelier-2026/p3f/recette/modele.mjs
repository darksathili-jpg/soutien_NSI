import assert from 'node:assert/strict';
import {createCarnet,maxBytes,validateCarnet} from '../lab/carnet.mjs';
import {observationQuestion,questions} from '../lab/questions.mjs';
import {decoderStockage,referenceData} from '../lab/sciences.mjs';

const c={laboratoire:'references',contrat:'initial',essai:'e',cas:1,etat:0,question:null};
const book=createCarnet();
const snap={version:1,extrait:'',etat:{source:'harnais',phase:'Avant',ancien:1,
  liens:[[{instance:1,x:4},{instance:2,x:4}],[{instance:1,x:4}],[]]}};
book.put('annotation',c,'Après « essai »\n',snap);
const restored=createCarnet();
restored.restore(JSON.parse(book.export()));
assert.deepEqual(restored.read(),book.read());
assert.deepEqual(restored.get('annotation',c).instantane,snap);
const otherSnapshots=[
 [{...c,laboratoire:'rle'}, {version:1,extrait:'n += 1',etat:{source:'python',phase:'line',ligne:6,fonction:'encoder',variables:{n:2}}}],
 [{...c,laboratoire:'sql'}, {version:1,extrait:'',etat:{source:'sqlite-guide',phase:'Sélection',requete:'SELECT 1',colonnes:['1'],lignes:[[1]]}}]
];
for(const [context,instantane] of otherSnapshots){
 const independent=createCarnet();
 independent.put('annotation',context,'État conservé.',instantane);
 const again=createCarnet();
 again.restore(JSON.parse(independent.export()));
 assert.deepEqual(again.get('annotation',context).instantane,instantane);
}
const entry=book.read().entrees[0];
for(const patch of [{type:'observation'},{auteur:'moteur'},{instantane:{...snap,extrait:5}},{extra:1},
  {contexte:{...c,cas:null}},{contexte:{...c,essai:null}},{contexte:{...c,extra:1}},
  {contexte:{...c,question:undefined}},{contexte:{...c,laboratoire:'rle'}}]){
 assert.throws(()=>validateCarnet({version:1,entrees:[{...entry,...patch}]}));
}
assert.throws(()=>validateCarnet({version:1,entrees:[entry,entry]}));
assert.throws(()=>validateCarnet({version:1,entrees:[],extra:1}));
assert.throws(()=>validateCarnet({version:1}));
for(const question of ['inconnu','sql-pk','references-transfert'])assert.throws(()=>
 book.put('preparation',{...c,etat:null,question},'Texte'));
for(const [kind,suffix] of [['incorrect','ecart-observe'],['invariant','invariant-observe'],['conforme','cas-conforme']]){
 assert.equal(observationQuestion(c,{code:kind}).id,'references-'+suffix);
}
assert.equal(observationQuestion(c,{code:'insuffisant'}),null);
assert.equal(observationQuestion({...c,cas:null},{code:'conforme'}),null);
assert.equal(questions.length,45);
const graph=referenceData(snap.etat.liens,['Registre','Face 1','Face 2'],1);
assert.deepEqual([...graph.nodes],[[1,4],[2,4]]);
assert.deepEqual(graph.links.map(({target})=>target),[1,2,1,1]);
assert.deepEqual(decoderStockage([[3,2],[1,2]],2,4),[2,2,2,2]);
assert.equal(decoderStockage([[4,2]],2,4),null);

const encoder=new TextEncoder();
const large=createCarnet();
const context=i=>({...c,essai:String(i),cas:null,etat:null});
for(let i=0;i<20;i++)large.put('observation',context(i),'a'.repeat(100000));
large.put('observation',context(20),'😀é"\\\n');
const length=encoder.encode(large.export()).length;
const edge='😀é"\\\n'+'a'.repeat(maxBytes-length);
large.put('observation',context(20),edge);
assert.equal(encoder.encode(large.export()).length,maxBytes);
assert.throws(()=>large.put('observation',context(20),edge+'X'));
assert.equal(large.get('observation',context(20)).texte,edge);
const copy=createCarnet();
copy.restore(JSON.parse(large.export()));
assert.equal(copy.export(),large.export());
const many=createCarnet();
many.restore({version:1,entrees:Array.from({length:500},(_,i)=>
 ({type:'observation',auteur:'moteur',contexte:context(i),texte:'Témoin'}))});
assert.throws(()=>many.put('observation',context(500),'501e entrée'));
assert.equal(many.read().entrees.length,500);
console.log('PASS 2 097 152 octets UTF-8 exactement, échappements, quotas, rejet atomique et instantané');
