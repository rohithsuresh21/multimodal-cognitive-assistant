import {hero} from './hero.js';
hero((T,g)=>{const cards=[];for(let i=0;i<60;i++){const m=new T.Mesh(new T.PlaneGeometry(1.4,1.9),new T.MeshBasicMaterial({color:i%7?0x3f6b5c:0xc8f169,transparent:true,opacity:i%7?.45:.9,side:T.DoubleSide}));g.add(m);cards.push(m)}
return(t,mx,my)=>{cards.forEach((m,i)=>{const a=i*.55+t*.25,y=(i-30)*.28;m.position.set(Math.cos(a)*6,y+Math.sin(t+i)*.15,Math.sin(a)*6);m.rotation.y=-a+Math.PI/2});g.rotation.set(my*.3,mx*.6,.15)}});
const $=id=>document.getElementById(id),chunks=[];
const STOP=new Set('a an the is are was were of to in on for and or what which who how does do did with by it this that be as at from when where why'.split(' '));
const tok=s=>(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!STOP.has(w)).map(w=>w.length>3?w.replace(/(ing|ed|es|s)$/,''):w);
async function text(f){const ext=f.name.split('.').pop().toLowerCase();
 if(ext==='pdf'){const p=await import('./vendor/pdf.min.mjs');p.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';const d=await p.getDocument({data:await f.arrayBuffer()}).promise;let o='';for(let i=1;i<=d.numPages;i++)o+=(await(await d.getPage(i)).getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':'')).join(' ')+'\n';return o}
 if(ext==='docx')return(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;
 if(['txt','csv','md'].includes(ext))return f.text();throw Error('unsupported type')}
function add(name,t){const w=t.split(/\s+/).filter(Boolean);for(let i=0;i<w.length;i+=90){const s=w.slice(i,i+120).join(' ');chunks.push({name,text:s,tf:tok(s)});if(i+120>=w.length)break}return w.length}
async function take(list){for(const f of list){const li=document.createElement('li');li.textContent=`Reading ${f.name}`;$('files').append(li);try{const n=add(f.name,await text(f));li.textContent=n?`${f.name}: ${n} words`:`${f.name}: no text found. Scanned pages are not supported.`}catch(e){console.error(e);li.textContent=`${f.name}: could not read it. Use PDF, DOCX, TXT, MD or CSV.`}}}
function search(q){const terms=[...new Set(tok(q))],N=chunks.length,avg=chunks.reduce((a,c)=>a+c.tf.length,0)/N;
 const idf=Object.fromEntries(terms.map(t=>{const n=chunks.filter(c=>c.tf.includes(t)).length;return[t,Math.log(1+(N-n+.5)/(n+.5))]}));
 return chunks.map(c=>({c,s:terms.reduce((a,t)=>{const f=c.tf.filter(x=>x===t).length;return a+idf[t]*f*2.5/(f+1.5*(.25+.75*c.tf.length/avg))},0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3).map(({c})=>{
  const best=c.text.split(/(?<=[.!?])\s+/).map((s,i)=>({s,i,v:tok(s).reduce((a,t)=>a+(idf[t]||0),0)})).sort((a,b)=>b.v-a.v).slice(0,2).sort((a,b)=>a.i-b.i);return{name:c.name,quote:best.map(x=>x.s).join(' '),terms}})}
function el(tag,cls,t){const e=document.createElement(tag);e.className=cls;e.textContent=t||'';return e}
$('ask').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(!q)return;const log=$('log');log.append(el('p','q',q));
 const hits=chunks.length?search(q):[];if(!hits.length)log.append(el('p','a',chunks.length?'Your files do not mention that. Try the words the document would use.':'Add a file first, or press Try a sample.'));
 hits.forEach(h=>{const d=el('div','a');h.quote.split(/(\s+)/).forEach(w=>d.append(tok(w).some(t=>h.terms.includes(t))?el('mark','',w):w));d.append(el('small','',h.name));log.append(d)});log.scrollTop=log.scrollHeight;$('q').value=''};
$('pick').onclick=()=>$('file').click();$('file').onchange=e=>take(e.target.files);
const dr=$('drop');dr.ondragover=e=>{e.preventDefault();dr.classList.add('on')};dr.ondragleave=()=>dr.classList.remove('on');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('on');take(e.dataTransfer.files)};
$('sample').onclick=()=>{$('sample').disabled=true;take([new File(['Annealing is a heat treatment that softens a metal and relieves internal stress. The steel is heated above its recrystallisation temperature, held there, and cooled slowly in the furnace. Quenching cools the steel rapidly in water or oil, which forms hard and brittle martensite. Tempering reheats quenched steel to a lower temperature to recover toughness.'],'heat-treatment.txt')])};
