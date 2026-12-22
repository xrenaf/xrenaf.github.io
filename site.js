const modal=document.querySelector('dialog'), pre=modal.querySelector('pre'), copy=modal.querySelector('#copy');
for(const article of document.querySelectorAll('article')){
  const button=document.createElement('button');
  button.innerHTML='<svg aria-hidden="true"><use href="#cite"/></svg>BibTeX';
  const title=article.querySelector('h3').textContent;
  button.setAttribute('aria-label','BibTeX for '+title.split(':')[0]);
  button.onclick=()=>{
    const authors=article.querySelector('.authors').textContent.split(', ');
    const venue=article.querySelector('.venue').firstChild.textContent.trim();
    const {year:reviewYear,arxiv}=article.dataset;
    const year=reviewYear||venue.slice(-4);
    const key=authors[0].split(' ').pop().toLowerCase()+year+article.id;
    const type=arxiv||reviewYear?'misc':'inproceedings';
    const source=arxiv?'eprint = {'+arxiv+'},\n  archivePrefix = {arXiv}':
      reviewYear?'note = {Under review}':'booktitle = {'+venue.slice(0,-5)+'}';
    pre.textContent='@'+type+'{'+key+',\n  title = {{'+title+'}},\n  author = {'+authors.join(' and ')+'},\n  '+source+',\n  year = {'+year+'},\n  url = {'+article.querySelector("h3 a").href+'}\n}';
    copy.textContent='Copy citation';
    modal.showModal();
  };
  article.querySelector('.actions').append(button);
}
modal.querySelector('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(pre.textContent);copy.textContent='Copied!'}
  catch{const range=document.createRange();range.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Selected — press ⌘C or Ctrl+C'}
};

// Project a trefoil as a bundle of fine curves, sorting short arcs by depth.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const {sin,cos,PI}=Math;
function draw(ax,ay){
  const arcs=[];
  for(let j=0;j<56;j++){
    const phase=j/56*2*PI;
    let last;
    for(let i=0;i<=240;i++){
      const t=i*2*PI/240, u=phase+2*t;
      const r=2+.82*cos(3*t)+.59*cos(u);
      const x=r*cos(2*t+.34),y=r*sin(2*t+.34),z=1.18*sin(3*t)+.59*sin(u);
      const a=x*cos(ay)+z*sin(ay),b=z*cos(ay)-x*sin(ay);
      const p=[480+127*a,420+124*(y*cos(ax)-b*sin(ax)),y*sin(ax)+b*cos(ax)];
      if(last)arcs.push([last,p]);
      last=p;
    }
  }
  arcs.sort((a,b)=>a[0][2]-b[0][2]);
  ctx.clearRect(0,0,960,840);
  ctx.lineCap='round';
  ctx.lineWidth=1.65;
  for(const [a,b] of arcs){
    ctx.strokeStyle='hsla(228,85%,'+(51-a[2]*6)+'%,'+(.64+a[2]*.12)+')';
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  }
}
draw(.63,.18);
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  let frame;
  function move(x,y){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>draw(.63+y*.35,.18+x*.45));
  }
  canvas.onpointermove=e=>move(e.offsetX/canvas.clientWidth-.5,e.offsetY/canvas.clientHeight-.5);
  canvas.onpointerleave=()=>move(0,0);
}
