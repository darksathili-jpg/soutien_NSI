const provenance={
  python:'Trace réellement capturée dans Python',
  harnais:'Identités observées par le harnais Python',
  'sqlite-guide':'Requête guidée réellement exécutée par SQLite · étape logique illustrée',
};
const node=(tag,text)=>{
  const item=document.createElement(tag);
  if(text!==undefined)item.textContent=text;
  return item;
};

export function createTimeline(root,{table,links,notesFor,recordNote}) {
  let trace, position=0, context, url;
  const cleanup=()=>{
    if(url)URL.revokeObjectURL(url);
    url=null;
  };
  function clear(){
    cleanup();
    trace=context=undefined;
    position=0;
    root.replaceChildren();
    root.hidden=true;
  }
  function show(next, tryContext){
    clear();
    if(next?.version!==1||!next.etats.length)return;
    trace=next;
    context=tryContext;
    render();
  }
  function render(){
    root.hidden=false;
    const state=trace.etats[position];
    const heading=node('h3','Chronologie enregistrée');
    const counter=node('p',`État ${position+1} sur ${trace.etats.length} · ${provenance[state.source]}`);
    counter.setAttribute('role','status');
    const controls=node('div');
    controls.className='actions';
    for(const [caption,target] of [['État précédent',position-1],['Pas suivant enregistré',position+1],['Aller à la fin',trace.etats.length-1]]) {
      const button=node('button',caption);
      button.type='button';
      button.className='outline';
      button.disabled=target<0||target>=trace.etats.length||target===position;
      button.addEventListener('click',()=>{
        position=target;
        render();
        const buttons=[...root.querySelectorAll('button')];
        (buttons.find(b=>b.textContent===caption&&!b.disabled) ?? buttons.find(b=>!b.disabled))?.focus();
      });
      controls.append(button);
    }
    const label=node('label','Votre prédiction ou annotation sur cet état ');
    const note=node('input');
    note.maxLength=240;
    note.value=notesFor(context,position)??'';
    note.addEventListener('input',()=>recordNote(context,position,note.value,{version:1,etat:state,
      extrait:state.source==='python'?(context.code.split('\n')[state.ligne-1]??'').slice(0,1000):''}));
    label.append(note);
    const exportButton=node('button','Exporter les observations');
    exportButton.type='button';
    exportButton.className='outline';
    exportButton.addEventListener('click',()=>{
      cleanup();
      const contents=JSON.stringify({version:1,essai:context,trace,annotations:trace.etats.flatMap((_,i)=>notesFor(context,i)?[[i,notesFor(context,i)]]:[])},null,2);
      url=URL.createObjectURL(new Blob([contents],{type:'application/json'}));
      const link=node('a');
      link.href=url;
      link.download='observations-atelier.json';
      link.click();
    });
    controls.append(exportButton);
    root.replaceChildren(heading,counter,controls,label);
    if(trace.tronquee)root.append(node('p','Limite de trace atteinte. Le dernier état affiché peut précéder la fin du calcul.'));
    if(state.source==='python') {
      root.append(node('p',`Ligne ${state.ligne} · ${state.fonction} · ${state.phase==='return'?'sortie de fonction':'avant la ligne'}`),
        node('pre',context.code.split('\n')[state.ligne-1]??''));
      const values=Object.entries(state.variables).map(([key,value])=>[key,JSON.stringify(value)]);
      if(values.length)root.append(table('Variables et listes capturées (aperçu)', ['Nom','Valeur'],values));
    }
    if(state.source==='harnais')root.append(node('p',state.phase),links(state.liens,state.phase,state.ancien));
    if(state.source==='sqlite-guide')root.append(node('h3',state.phase),node('pre',state.requete),
      table('Résultat de cette requête guidée',state.colonnes,state.lignes));
  }
  return {show,clear};
}
