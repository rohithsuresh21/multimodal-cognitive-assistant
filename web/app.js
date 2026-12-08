import {hero} from './hero.js';
hero((T,g)=>{const cards=[];for(let i=0;i<60;i++){const m=new T.Mesh(new T.PlaneGeometry(1.4,1.9),new T.MeshBasicMaterial({color:i%7?0x3f6b5c:0xc8f169,transparent:true,opacity:i%7?.45:.9,side:T.DoubleSide,depthWrite:false}));g.add(m);cards.push(m)}
return(t,mx,my)=>{cards.forEach((m,i)=>{const a=i*.55+t*.25,y=(i-30)*.28;m.position.set(Math.cos(a)*6,y+Math.sin(t+i)*.15,Math.sin(a)*6);m.rotation.y=-a+Math.PI/2});g.rotation.set(my*.3,mx*.6,.15)}});
const $=id=>document.getElementById(id),chunks=[];
const STOP=new Set('a an the is are was were of to in on for and or what which who how does do did with by it this that be as at from when where why'.split(' '));
const notes=new Map(),GENERIC=/^(please |can you )?(explain|summari[sz]e|overview|describe|tell me about|what is (this|it) about)( (this|it|the|my))?( (file|document|pdf|notes))?[\s?.!]*$/i;
const tok=s=>(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!STOP.has(w)).map(w=>w.length>3?w.replace(/(ing|ed|es|s)$/,''):w);
async function text(f){const ext=f.name.split('.').pop().toLowerCase();
 if(ext==='pdf'){const p=await import('./vendor/pdf.min.mjs');p.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';const d=await p.getDocument({data:await f.arrayBuffer()}).promise;let o='',blank=0;for(let i=1;i<=d.numPages;i++){const t=(await(await d.getPage(i)).getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':'')).join(' ');if(t.trim().split(/\s+/).length<8)blank++;o+=t+'\n'}if(blank)notes.set(f,`${blank} of ${d.numPages} pages have little or no typed text (scans, photos or handwriting). Add a free Gemini key below to read them.`);return o}
 if(ext==='docx')return(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;
 if(['txt','csv','md'].includes(ext))return f.text();if(['jpg','jpeg','png'].includes(ext))return'';throw Error('unsupported type')}
function add(name,t){const w=t.split(/\s+/).filter(Boolean);for(let i=0;i<w.length;i+=90){const s=w.slice(i,i+120).join(' ');chunks.push({name,text:s,tf:tok(s)});if(i+120>=w.length)break}return w.length}
const raw=[];
async function take(list){for(const f of list){raw.push(f);const li=document.createElement('li');li.textContent=`Reading ${f.name}`;$('files').append(li);try{const n=add(f.name,await text(f));li.textContent=n?`${f.name}: ${n} words`:`${f.name}: no typed text`;if(notes.has(f))li.textContent+=`. ${notes.get(f)}`}catch(e){console.error(e);li.textContent=`${f.name}: could not read it. Use PDF, DOCX, TXT, MD or CSV.`}}}
function search(q){const terms=[...new Set(tok(q))],N=chunks.length,avg=chunks.reduce((a,c)=>a+c.tf.length,0)/N;
 const idf=Object.fromEntries(terms.map(t=>{const n=chunks.filter(c=>c.tf.includes(t)).length;return[t,Math.log(1+(N-n+.5)/(n+.5))]}));
 return chunks.map(c=>({c,s:terms.reduce((a,t)=>{const f=c.tf.filter(x=>x===t).length;return a+idf[t]*f*2.5/(f+1.5*(.25+.75*c.tf.length/avg))},0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3).map(({c})=>{
  const best=c.text.split(/(?<=[.!?])\s+/).map((s,i)=>({s,i,v:tok(s).reduce((a,t)=>a+(idf[t]||0),0)})).sort((a,b)=>b.v-a.v).slice(0,2).sort((a,b)=>a.i-b.i);return{name:c.name,quote:best.map(x=>x.s).join(' '),terms}})}
function el(tag,cls,t){const e=document.createElement(tag);e.className=cls;e.textContent=t||'';return e}
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
const uploaded=new Map();
async function upload(f,mime,key){const old=uploaded.get(f);if(old&&old.key===key)return old.uri;
 const bd='b'+Date.now(),body=new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({file:{display_name:f.name}})}\r\n--${bd}\r\nContent-Type: ${mime}\r\n\r\n`,f,`\r\n--${bd}--`]);
 const r=await fetch('https://generativelanguage.googleapis.com/upload/v1beta/files',{method:'POST',headers:{'x-goog-api-key':key,'X-Goog-Upload-Protocol':'multipart','Content-Type':`multipart/related; boundary=${bd}`},body});const d=await r.json();
 if(!r.ok||!d.file?.uri)throw Error(d.error?.message||'Could not upload '+f.name);uploaded.set(f,{key,uri:d.file.uri});return d.file.uri}
async function gemini(q,key){const parts=[];let size=0;
 for(const f of raw){const ext=f.name.split('.').pop().toLowerCase(),mime={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'}[ext],typed=!mime||(ext==='pdf'&&!notes.has(f)&&chunks.some(c=>c.name===f.name));
  if(typed)parts.push({text:`File ${f.name}:\n`+chunks.filter(c=>c.name===f.name).map(c=>c.text).join('\n')});
  else if(size+f.size<=14e6){size+=f.size;parts.push({inline_data:{mime_type:mime,data:await b64(f)}})}
  else{if(f.size>50e6)throw Error(f.name+' is over 50 MB. Split it and add the parts.');parts.push({file_data:{mime_type:mime,file_uri:await upload(f,mime,key)}})}}
 parts.push({text:`Answer from the attached files, including any handwriting. Say so if they do not cover it. Question: ${q}`});
 let last;for(const model of ['gemini-3.8-flash','gemini-3.5-flash-lite']){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts}]})});const d=await r.json();
  if(r.ok){const t=d.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');if(t)return t;throw Error('Gemini returned no answer. Rephrase the question.')}last=d.error?.message||r.status;if(![404,429,503].includes(r.status))break}
 throw Error(last)}
try{$('key').value=sessionStorage.gk||''}catch{}
$('key').oninput=()=>{try{sessionStorage.gk=$('key').value}catch{}};
$('ask').onsubmit=async e=>{e.preventDefault();const q=$('q').value.trim();if(!q)return;const log=$('log');log.append(el('p','q',q));
 const key=$('key').value.trim();if(key&&raw.length){log.querySelector('.intro')?.remove();$('q').value='';const d=el('div','a','Reading your files. Large PDFs can take a minute.');d.style.whiteSpace='pre-wrap';log.append(d);log.scrollTop=log.scrollHeight;
  try{d.textContent=await gemini(q,key);d.append(el('small','','Written by Gemini. Check it against your file.'))}catch(x){d.textContent='Gemini could not answer: '+x.message}return}
 $('log').querySelector('.intro')?.remove();if(chunks.length&&GENERIC.test(q)){log.append(el('p','a','I can quote your files but not explain them in my own words. Here is how each one begins. Then ask about a term in it.'));for(const name of new Set(chunks.map(c=>c.name))){const d=el('div','a',chunks.find(c=>c.name===name).text.slice(0,300));d.append(el('small','',name));log.append(d)}log.scrollTop=log.scrollHeight;$('q').value='';return}
 const hits=chunks.length?search(q):[];if(!hits.length)log.append(el('p','a',chunks.length?'Your files do not mention that. Try the words the document would use.':'Add a file first, or press Try a sample.'));
 hits.forEach(h=>{const d=el('div','a');h.quote.split(/(\s+)/).forEach(w=>d.append(tok(w).some(t=>h.terms.includes(t))?el('mark','',w):w));d.append(el('small','',h.name));log.append(d)});log.scrollTop=log.scrollHeight;$('q').value=''};
$('pick').onclick=()=>$('file').click();$('file').onchange=e=>take(e.target.files);
const dr=$('drop');dr.ondragover=e=>{e.preventDefault();dr.classList.add('on')};dr.ondragleave=()=>dr.classList.remove('on');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('on');take(e.dataTransfer.files)};
$('sample').onclick=()=>{$('sample').disabled=true;take([new File(['Annealing is a heat treatment that softens a metal and relieves internal stress. The steel is heated above its recrystallisation temperature, held there, and cooled slowly in the furnace. Quenching cools the steel rapidly in water or oil, which forms hard and brittle martensite. Tempering reheats quenched steel to a lower temperature to recover toughness.'],'heat-treatment.txt')])};
