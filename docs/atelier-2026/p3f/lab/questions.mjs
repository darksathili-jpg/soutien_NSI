import banque from './questions-v1.json' with {type:'json'};

export const questions=banque.questions;
export const forContext=(q,c)=>q.laboratoire===c.laboratoire&&q.contrats.includes(c.contrat);
export const byId=new Map(questions.map(q=>[q.id,q]));

export function observationQuestion(context,observed){
  if(!context.cas||!context.essai)return null;
  const suffix={conforme:'cas-conforme',incorrect:'ecart-observe',invariant:'invariant-observe'}[observed?.code];
  return suffix?byId.get(context.laboratoire+'-'+suffix):null;
}
