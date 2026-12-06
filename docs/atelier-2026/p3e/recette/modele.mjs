import assert from 'node:assert/strict';
import {createCarnet,validateCarnet} from '../lab/carnet.mjs';
import banque from '../lab/questions-v1.json' with {type:'json'};

const starter={laboratoire:'rle',contrat:'initial',essai:'session-1',cas:1,etat:0,question:null};
const book=createCarnet();
book.put('annotation',starter,'Écart de longueur');
book.put('annotation',{...starter,cas:2},'Motif répété');
book.put('annotation',{...starter,essai:'session-2'},'Autre essai');
book.put('preparation',{...starter,etat:null,question:'rle-observation'},'Même idée avec une autre formulation.');
assert.equal(book.get('annotation',starter).texte,'Écart de longueur');
assert.equal(book.get('annotation',{...starter,contrat:'transfert'}),undefined);
assert.equal(book.get('annotation',{...starter,laboratoire:'sql'}),undefined);
const snapshot=book.read();
const reopened=createCarnet();
reopened.restore(JSON.parse(JSON.stringify(snapshot)));
assert.deepEqual(reopened.read(),snapshot);
assert.throws(()=>validateCarnet({version:1,entrees:[snapshot.entrees[0],snapshot.entrees[0]]}));
assert.throws(()=>validateCarnet({version:1,entrees:[{...snapshot.entrees[0],auteur:'moteur'}]}));
assert.throws(()=>validateCarnet({version:1,entrees:[{...snapshot.entrees[0],contexte:{...starter,essai:null}}]}));
assert.throws(()=>reopened.restore({version:2,entrees:[]}));
assert.deepEqual(reopened.read(),snapshot);
assert.equal(new Set(banque.questions.map(q=>q.id)).size,36);
for(const lab of ['rle','references','sql']){
 const questions=banque.questions.filter(q=>q.laboratoire===lab);
 assert.equal(questions.length,12);
 assert.deepEqual(new Set(questions.map(q=>q.competence)),new Set('PACO'));
 assert(questions.every(q=>q.relances.length===2&&q.elements.length&&q.appreciation.length&&q.transfert.length));
}
console.log('PASS modèle et séparation des contextes, 36 questions structurées');
