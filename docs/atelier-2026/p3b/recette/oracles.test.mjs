import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnostic,evaluate,help,probes,categories} from '../lab/diagnostic.mjs';

const evaluateRle=(input,result)=>evaluate('rle',[{input,result}]);
const input={bits:2,pixels:[2,2,2,2,1]};
test('faux positif, constante, compteurs, valeurs et booléen falsifié',()=>{
  const bypass={stockes:[[3,2],[1,1]],sortie:input.pixels,identique:true};
  assert.equal(evaluateRle(input,bypass).code,'invariant');
  assert.equal(evaluateRle(input,{...bypass,stockes:[[4,2],[1,1]]}).code,'invariant');
  assert.equal(evaluateRle(input,{...bypass,stockes:[[1,8]]}).code,'invariant');
  assert.equal(evaluateRle(input,{...bypass,sortie:[2,2,2,1]}).code,'incorrect');
  assert.equal(evaluateRle(input,{stockes:[],sortie:[],identique:true}).code,'incorrect');
});
test('segmentations alternatives et frontières',()=>{
  for(const entry of probes('rle',input)) {
    const single=entry.pixels.map(x=>[1,x]);
    const grouped=[];
    for(const value of entry.pixels) {
      const pair=grouped.at(-1);
      if(pair?.[1]===value&&pair[0]<(2**entry.bits)-1) pair[0]++;
      else grouped.push([1,value]);
    }
    for(const stockes of [single,grouped])
      assert.equal(evaluateRle(entry,{stockes,sortie:entry.pixels,identique:false}).code,'conforme');
  }
});
test('SQLite : coïncidence sur une entrée, discriminant sur la suivante',()=>{
  const [a,b]=probes('sql',{objets:[['A','science']],emprunts:[['A','A',8]]});
  const result={colonnes:['code','jour'],lignes:[['A',8]]};
  assert.equal(evaluate('sql',[{input:a,result,execution:result}]).code,'conforme');
  const erroneous={...result,lignes:[['N',8]]};
  assert.equal(evaluate('sql',[{input:a,result,execution:result},{input:b,result:erroneous,execution:erroneous}]).code,'incorrect');
});
test('structure, diagnostic ambigu, budget d’aides selon mode',()=>{
  const keys=['contrat','observation','attendu','obtenu','portee','action'];
  for(const category of Object.keys(categories)) {
    const item=diagnostic(category,'Test v1','observé');
    for(const key of keys) assert.ok(item[key]);
  }
  const issue=evaluate('references',[]);
  assert.equal(issue.code,'insuffisant');
  assert.equal(help(issue,'apprentissage').length,4);
  assert.equal(help(issue,'entrainement').length,2);
  assert.deepEqual(help(issue,'simulation'),[]);
});
