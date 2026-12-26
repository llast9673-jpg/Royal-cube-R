const $=s=>document.querySelector(s);
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const sample=(title,img,at)=>({type:'photo',title,img,at,desc:'Sample post',url:'',user:'Royal Cube',likes:0,liked:false,comments:[]});
let view='home',posts=[sample('Beautiful Nature','royal-cube-night-sky.jpg',Date.now()-7200000),sample('Royal Cube Hero','royal-cube-hero.jpg',Date.now()-3600000)],type='all',asc=false,open=false,name='',db;
const save=()=>{try{db.transaction('s','readwrite').objectStore('s').put(posts,'posts')}catch{}};
function close(){$('#modal').hidden=true}
function modal(title,fields,label,run){
  const msg=el('div'),f=el('form',{className:'box'},el('b',{textContent:title}),...fields,msg,el('button',{className:'go',textContent:label}),el('button',{type:'button',textContent:'Close',onclick:close}));
  f.onsubmit=e=>{e.preventDefault();run(t=>msg.textContent=t)};
  $('#modal').replaceChildren(f);$('#modal').hidden=false}
function login(){
  const n=el('input',{placeholder:'Username',required:true,maxLength:30});
  modal('Welcome to Royal Cube (demo login)',[n],'Enter',()=>{name=n.value.trim()||'member';try{localStorage.rcName=name}catch{}close()});
  $('#modal form').lastChild.remove()}
function unlock(){
  const c=el('input',{type:'password',placeholder:'Type any code',required:true});
  modal('Unlock uploading',[c,el('small',{textContent:'The demo accepts any code. The full project checks it on the server.'})],'Verify',()=>{open=true;close();menu()})}
function upload(kind){
  const t=el('input',{placeholder:'Title',required:true,maxLength:120}),d=el('textarea',{placeholder:'Description'}),
  u=el('input',{type:'url',placeholder:'https://',required:kind=='link',pattern:'https?://.+'}),
  file=el('input',{type:'file',required:kind!='link',accept:kind=='video'?'video/*':'image/*'}),prev=el('div');
  file.onchange=()=>{const x=file.files[0];prev.replaceChildren(x?el(kind=='video'?'video':'img',{src:URL.createObjectURL(x),controls:true}):'')};
  modal(kind[0].toUpperCase()+kind.slice(1)+' upload',[...(kind=='link'?[u]:[]),file,prev,t,d],'Publish',()=>{
    posts.push({type:kind,title:t.value,desc:d.value,url:kind=='link'?u.value:'',file:file.files[0],user:name,at:Date.now(),likes:0,liked:false,comments:[]});
    save();close();view='home';type='all';asc=false;$('#q').value='';render()})}
function menu(){
  $('#menu').replaceChildren(...[['code',open?'🔓 Unlocked':'🔒 Uploading'],['link','🔗 Link Upload'],['photo','🖼️ Photo Upload'],['video','🎥 Video Upload']].map(([k,l])=>
    el('button',{textContent:l,onclick:()=>{$('#menu').hidden=true;if(!open)unlock();else if(k!='code')upload(k)}})))}
function card(p){
  const a=el('article');
  if(p.img)a.append(el('img',{src:p.img,alt:p.title}));
  if(p.file){p.src||=URL.createObjectURL(p.file);const m=el(p.type=='video'?'video':'img',{controls:true,alt:p.title});m.src=p.src;a.append(m)}
  a.append(el('small',{textContent:p.user+' · '+new Date(p.at).toLocaleString()}),el('h3',{textContent:p.title}),el('p',{textContent:p.desc}));
  if(p.url)a.append(el('a',{href:p.url,target:'_blank',rel:'noopener',textContent:p.url}));
  const c=el('input',{placeholder:'Add a comment'});
  c.onkeydown=e=>{if(e.key=='Enter'&&c.value.trim()){p.comments.push(name+': '+c.value.trim());save();render()}};
  const share=el('button',{textContent:'Share',onclick:async()=>{try{await navigator.clipboard.writeText(p.url||p.title);share.textContent='Copied'}catch{share.textContent='Could not copy'}}});
  a.append(el('div',{className:'row'},el('button',{textContent:(p.liked?'💙 ':'🤍 ')+p.likes,onclick:()=>{p.liked=!p.liked;p.likes+=p.liked?1:-1;save();render()}}),share),...p.comments.map(x=>el('div',{textContent:x})),c);
  return a}
function render(){
  $('#nav').replaceChildren(...[['home','🏠 Home'],['mine','▶️ My Content'],['fav','💙 Favorites']].map(([k,l])=>el('button',{className:k==view?'on':'',textContent:l,onclick:()=>{view=k;render()}})));
  $('#tabs').replaceChildren(...['all','video','photo','link'].map(t=>el('button',{className:t==type?'on':'',textContent:{all:'All',video:'Videos',photo:'Photos',link:'Links'}[t],onclick:()=>{type=t;render()}})),
    el('button',{textContent:asc?'Oldest':'Latest',onclick:()=>{asc=!asc;render()}}));
  const q=$('#q').value.toLowerCase(),list=posts.filter(p=>(view=='home'||(view=='mine'?p.user==name:p.liked))&&(type=='all'||p.type==type)&&(p.title+p.desc+p.user).toLowerCase().includes(q)).sort((a,b)=>asc?a.at-b.at:b.at-a.at);
  $('#feed').replaceChildren(...(list.length?list.map(card):[el('p',{textContent:'👑 No posts yet. Tap + to publish one.'})]))}
$('#q').oninput=render;$('#plus').onclick=()=>{menu();$('#menu').hidden=!$('#menu').hidden};
try{name=localStorage.rcName||''}catch{}
if(!name)login();render();
try{const r=indexedDB.open('rc',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');
r.onsuccess=()=>{db=r.result;const g=db.transaction('s').objectStore('s').get('posts');g.onsuccess=()=>{if(g.result){posts=g.result.map(p=>({...p,src:''}));render()}}}}catch{}
