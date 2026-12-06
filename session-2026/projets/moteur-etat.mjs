export const states = Object.freeze(Object.fromEntries([
  'NON_INITIALISE','INITIALISATION','DEPENDANCES','PRET','EXECUTION','ARRET','REINITIALISATION','ERREUR'
].map(name => [name,name])));

const s = states;
const next = {
  [s.NON_INITIALISE]: [s.INITIALISATION],
  [s.INITIALISATION]: [s.PRET,s.DEPENDANCES,s.ARRET,s.REINITIALISATION],
  [s.DEPENDANCES]: [s.PRET,s.ARRET,s.REINITIALISATION],
  [s.PRET]: [s.EXECUTION,s.ARRET,s.REINITIALISATION],
  [s.EXECUTION]: [s.ARRET,s.REINITIALISATION],
  [s.ARRET]: [s.REINITIALISATION],
  [s.REINITIALISATION]: [s.NON_INITIALISE,s.ERREUR],
  [s.ERREUR]: [s.INITIALISATION,s.NON_INITIALISE]
};

export function transition(from,to) {
  if (!next[from]?.includes(to)) throw new Error(`Transition Python interdite : ${from} → ${to}`);
  return to;
}

export function accepts(current,worker,message,state) {
  if (!current || current.worker !== worker || current.id !== message?.id) return false;
  if (message.type === 'ready') return state === s.INITIALISATION;
  if (message.type === 'prepared') return state === s.DEPENDANCES;
  if (message.type === 'result' || message.type === 'output') return state === s.EXECUTION;
  return message.type === 'fault' && [s.INITIALISATION,s.DEPENDANCES,s.PRET,s.EXECUTION].includes(state);
}
