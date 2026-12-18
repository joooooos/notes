const scrollKey=`notes-scroll:${location.pathname}`;
const readScroll=()=>{try{return sessionStorage.getItem(scrollKey);}catch{return null;}};
const writeScroll=value=>{try{sessionStorage.setItem(scrollKey,value);}catch{}};
let scrollSaveTimer=0;
function saveScroll(){writeScroll(String(Math.round(scrollY)));}
addEventListener('scroll',()=>{clearTimeout(scrollSaveTimer);scrollSaveTimer=setTimeout(saveScroll,120)},{passive:true});
addEventListener('pagehide',saveScroll);
addEventListener('pageshow',event=>{if(event.persisted)return;const saved=readScroll();if(saved!==null){const restore=()=>scrollTo({top:Number(saved),left:0,behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(restore));setTimeout(restore,80);}});

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
document.body.classList.add('js');
const narrow=matchMedia('(max-width:960px)'),toc=$('.toc');
if(toc){
 const resize=()=>toc.open=!narrow.matches;resize();narrow.addEventListener('change',resize);
 document.addEventListener('click',e=>{if(narrow.matches&&(!toc.contains(e.target)||e.target.closest('a')))toc.open=false});
 const heads=all('.body h2,.body h3'),links=all('.toc a');let old=null;
 function follow(){
  const h=heads.filter(e=>e.getBoundingClientRect().top<165).at(-1)||heads[0];
  $('.progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
  if(old===h)return;old=h;const link=links.find(l=>l.hash==='#'+h.id);
  all('.on').forEach(e=>e.classList.remove('on'));all('[aria-current]').forEach(e=>e.removeAttribute('aria-current'));
  link.parentNode.classList.add('on');link.setAttribute('aria-current','location');
  if(!narrow.matches){const box=$('.side'),r=link.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-b.height/2;}
 }
 addEventListener('scroll',follow,{passive:true});follow();
 const jump=(instant)=>{const rawId=location.hash.slice(1).split('?')[0],target=document.getElementById(rawId);if(!target)return;const panel=target.closest('details.extra');if(panel)panel.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:instant?'instant':undefined}));};
 for(const el of all('details.extra'))el.open=el.contains(document.getElementById(location.hash.slice(1).split('?')[0]));
 addEventListener('hashchange',()=>jump(true));addEventListener('load',()=>jump(true),{once:true});
 document.addEventListener('click',event=>{
  const cite=event.target.closest('a.citation');if(cite){const ref=document.getElementById(cite.hash.slice(1));ref.querySelectorAll('.back').forEach(b=>{b.classList.toggle('origin',b.hash==='#'+cite.id);b.textContent=b.classList.contains('origin')?'↩ 返回引用处':'↩'+b.hash.slice(-1)});}
  const l=event.target.closest('a');if(l?.hash&&l.hash.split('?')[0]==='#'+location.hash.slice(1).split('?')[0]&&l.pathname===location.pathname){event.preventDefault();jump(true);}
 });
 for(const pre of all('pre')){const info=document.createElement('div');info.className='codebar';info.textContent=(pre.querySelector('code')?.className.replace('language-','')||'text').toUpperCase();const button=document.createElement('button');button.textContent='复制';info.append(button);pre.before(info);button.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);button.textContent='已复制'}catch{const r=document.createRange();r.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(r);button.textContent='已选中，请手动复制'}setTimeout(()=>button.textContent='复制',2300)};}
 $('.print').hidden=false;$('.print').onclick=()=>print();let shut=[];addEventListener('beforeprint',()=>{shut=all('article details:not([open])');shut.forEach(e=>e.open=true)});addEventListener('afterprint',()=>shut.forEach(e=>e.open=false));
}
const dialog=$('dialog'),input=$('input'),results=$('.hits');let active=0;
function select(i){const links=all('.hits a');if(!links.length)return;active=(i+links.length)%links.length;links.forEach((a,k)=>a.classList.toggle('selected',k===active));links[active].scrollIntoView({block:'nearest'});}
const fold=s=>s.toLocaleLowerCase().normalize('NFKC');
function snippet(text,term,index){const from=Math.max(0,index-34),to=Math.min(text.length,index+term.length+50);return (from?'…':'')+text.slice(from,index)+'\u0000'+text.slice(index,to)+(to<text.length?'…':'');}
function highlight(el,term){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];let node;
 while(node=walker.nextNode()){if(node.parentElement.closest('a,code,pre,script,style'))continue;nodes.push(node);}
 const full=nodes.map(n=>n.nodeValue).join('');const at=fold(full).indexOf(fold(term));if(at<0)return false;
 let start=at,end=at+term.length,offset=0;
 for(const text of nodes){const next=offset+text.nodeValue.length;const a=Math.max(0,start-offset),b=Math.min(text.nodeValue.length,end-offset);if(b>a){const tail=text.splitText(a);tail.splitText(b-a);const mark=document.createElement('mark');mark.className='search-hit';tail.replaceWith(mark);mark.append(tail);}offset=next;}
 return true;
}
function search(){
 const term=input.value.trim(),needle=fold(term);results.replaceChildren();let rows=[];
 if(needle&&typeof searchDocs!=='undefined')for(const doc of searchDocs)for(const block of doc.blocks){
   const haystack=fold([block.text,block.keywords||'',(block.commands||[]).join(' ')].join('\n'));const at=haystack.indexOf(needle);if(at>=0){const inText=fold(block.text).indexOf(needle);rows.push({...block,slug:doc.slug,title:doc.title,series:doc.series,at:inText>=0?inText:0,matched:term,snippet:inText>=0?snippet(block.text,term,inText):`${(block.keywords||'')} ${(block.commands||[]).join(' ')}`.trim()});}
  }
 rows.sort((a,b)=>a.at-b.at);rows=rows.slice(0,40);
 for(const row of rows){
  const a=document.createElement('a');a.href=`${row.slug}.html#${encodeURIComponent(row.anchor||row.id)}?hit=${encodeURIComponent(row.id)}&q=${encodeURIComponent(term)}`;
  const title=document.createElement('strong');title.textContent=row.title;a.append(title);
  const where=document.createElement('small');where.textContent=[row.chapter,row.subsection].filter(Boolean).join(' / ');a.append(where);
  const excerpt=document.createElement('span');excerpt.className='excerpt';const parts=row.snippet.split('\u0000');excerpt.append(document.createTextNode(parts[0]));const hit=document.createElement('mark');hit.textContent=term;excerpt.append(hit,document.createTextNode(parts[1]));a.append(excerpt);
  results.append(a);
 }
 if(!rows.length)results.innerHTML=term?'<p>没有找到这段文字。试试命令、术语或更短的词。</p>':'<p>输入正文中的词句，定位到对应段落。</p>';
 select(0);
}
function landSearchHit(){
 const params=new URLSearchParams(location.hash.split('?')[1]||'');const id=params.get('hit'),term=params.get('q');if(!id||!term)return;
 for(const el of all('.search-hit'))el.replaceWith(document.createTextNode(el.textContent));
 let target=document.getElementById(id);if(!target)return;let actual=target;while(actual&&actual.closest('.body')&&!actual.matches('p,li,blockquote,pre,figure,table,details,h1,h2,h3,h4'))actual=actual.parentElement;if(actual&&actual.closest('.body'))target=actual;
 const panel=target.closest('details.extra');if(panel)panel.open=true;
 if(!highlight(target,term))return;
 const mark=target.querySelector('.search-hit');mark?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
if(typeof searchDocs!=='undefined'){
 const readQuery=()=>{try{return sessionStorage.getItem('notes-search-query')||'';}catch{return '';}};
 const writeQuery=value=>{try{sessionStorage.setItem('notes-search-query',value);}catch{}};
 const savedQuery=readQuery();
 if(savedQuery){input.value=savedQuery;search();}
 $('.search').hidden=false;$('.search').onclick=()=>{dialog.showModal();input.value=readQuery()||input.value;input.focus();search()};input.oninput=()=>{writeQuery(input.value);search()};
 results.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.addEventListener('keydown',e=>{if(e.isComposing)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open)$('.search').click();else dialog.close();}else if(dialog.open&&e.target===input){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(active+(e.key==='ArrowDown'?1:-1));}else if(e.key==='Enter')$('.hits .selected')?.click();}else if(e.key==='Escape'&&toc&&narrow.matches)toc.open=false;});
 addEventListener('hashchange',landSearchHit);addEventListener('load',landSearchHit);
}