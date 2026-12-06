const svgNS='http://www.w3.org/2000/svg';
const html=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
const svg=(tag,attrs,text)=>{
  const element=document.createElementNS(svgNS,tag);
  for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
  if(text!==undefined)element.textContent=text;
  return element;
};

export function referenceData(rows,names,ancestor){
  const nodes=new Map();
  const links=[];
  rows.forEach((row,index)=>row.forEach(({instance,x},position)=>{
    nodes.set(instance,x);
    links.push({name:names[index]+' ['+position+']',target:instance});
  }));
  if(nodes.has(ancestor))links.push({name:'Nom du harnais · ancien',target:ancestor});
  return {nodes,links};
}

export function referenceGraph(data){
  return linkGraphic(data,(id,value)=>'Instance #'+id+' · x = '+value);
}

export function linkGraphic({nodes,links},label){
  const height=Math.max(108,links.length*34+24);
  const chart=svg('svg',{viewBox:'0 0 568 '+height,'aria-hidden':'true',class:'reference-graph'});
  const positions=new Map([...nodes.keys()].map((id,i)=>[id,(i+1)*height/(nodes.size+1)]));
  links.forEach(({target},index)=>{
    const y=25+index*34, dest=positions.get(target);
    chart.append(svg('path',{d:`M 207 ${y} C 290 ${y} 285 ${dest} 373 ${dest}`,class:'ref-edge'}));
  });
  links.forEach(({name,target},index)=>{
    const y=25+index*34;
    chart.append(svg('rect',{x:2,y:y-14,width:205,height:28,class:'ref-slot'}),
      svg('text',{x:12,y:y+4},name),svg('circle',{cx:206,cy:y,r:3,class:'ref-port','data-instance':target}));
  });
  for(const [id,value] of nodes){
    const y=positions.get(id);
    chart.append(svg('rect',{x:373,y:y-15,width:190,height:30,class:'ref-instance','data-instance':id}),
      svg('text',{x:383,y:y+4},label(id,value)));
  }
  return chart;
}

export function pixelsComparison(series){
  const count=Math.max(...series.map(([,values])=>values.length));
  const root=html('section');
  root.className='pixel-comparison';
  let offset=0, windowSize=32;
  const settings=html('div');
  settings.className='actions';
  const position=html('input');
  position.type='range';position.min=1;position.step=1;
  const posLabel=html('label','Premier pixel affiché ');
  posLabel.append(position);
  const zoom=html('select');
  const zoomLabel=html('label','Taille de la fenêtre ');
  for(const n of [16,32,64,128])zoom.append(new Option(n+' pixels',n));
  zoom.value=String(windowSize);
  zoomLabel.append(zoom);
  const live=html('p');
  live.setAttribute('role','status');
  const charts=html('div');
  settings.append(posLabel,zoomLabel);
  root.append(settings,live,charts);
  function paint(){
    const last=Math.max(0,count-windowSize);
    offset=Math.min(last,offset);
    position.max=last+1;
    position.value=offset+1;
    position.disabled=!last;
    live.textContent=count?`Positions ${offset+1} à ${Math.min(offset+windowSize,count)} sur ${count} pour la bande la plus longue`:'Aucun pixel dans ces bandes.';
    charts.replaceChildren();
    series.forEach(([title,values],index)=>{
      const label=html('h4',title+' · '+values.length+' pixels');
      const band=html('div');
      band.className='pixel-numerals';
      values.slice(offset,offset+windowSize).forEach((value,i)=>{
        const pixel=html('span',String(value));
        pixel.className='value-pixel';
        pixel.dataset.value=String(value);
        if(index&&series[0][1][offset+i]!==value)pixel.dataset.difference='true';
        band.append(pixel);
      });
      if(!band.childNodes.length)band.append(html('p','Aucun pixel dans cette fenêtre.'));
      charts.append(label,band);
    });
  }
  position.addEventListener('input',()=>{offset=Number(position.value)-1;paint();});
  zoom.addEventListener('change',()=>{windowSize=Number(zoom.value);paint();});
  paint();
  return root;
}

export function decoderStockage(stock,bits,maxLength){
  const output=[];
  for(const couple of stock){
    if(!Array.isArray(couple)||couple.length!==2)return null;
    const [n,v]=couple;
    if(!Number.isInteger(n)||n<1||n>=2**bits||!Number.isInteger(v)||v<0||v>5||output.length+n>maxLength)return null;
    output.push(...Array(n).fill(v));
  }
  return output;
}
