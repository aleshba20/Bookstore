/* Shared local-only data layer for the Hikaya preview.
   There is no real authentication or payment processing in this demo. */
(() => {
  'use strict';
  const keys={books:'hikaya.preview.books.v1',orders:'hikaya.preview.orders.v1',cart:'hikaya.preview.cart.v1'};
  const initial={id:'things-we-never-said',title:'The things we never said.',arabic:'ما لم نقله',description:'Poems on love, loss, and the quiet things we carry.',price:49,status:'published',cover:'assets/book.webp',pdf:'assets/demo-ebook.pdf',sample:'assets/demo-sample.pdf',samplePoem:true};
  let local={};
  function get(key,fallback){try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v)}catch{return local[key]??fallback}}
  function put(key,value){local[key]=value;try{localStorage.setItem(key,JSON.stringify(value))}catch(e){throw new Error('Browser storage is unavailable or full. Please use a normal browser window and try again.')}window.dispatchEvent(new CustomEvent('hikaya-data',{detail:key}))}
  function books(){return get(keys.books,[{...initial}])}
  // Only canonical HTTPS Gumroad product URLs are accepted. Discard untrusted parameters.
  function normalizeGumroadUrl(value){
    if(typeof value!=='string'||!value.trim())return null;
    try{
      const u=new URL(value.trim());
      if(u.protocol!=='https:'||u.username||u.password||u.port||!(/^(?:[a-z0-9-]+\.)?gumroad\.com$/i.test(u.hostname))||!(/^\/l\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)))return null;
      u.pathname=u.pathname.replace(/\/$/,'');u.hash='';u.search='';u.searchParams.set('wanted','true');
      return u.href;
    }catch{return null}
  }
  function checkoutUrl(book){
    if(!book)return null;
    const links=window.HIKAYA_PAYMENTS?.productLinks??{};
    const published=Object.prototype.hasOwnProperty.call(links,book.id)?links[book.id]:null;
    return normalizeGumroadUrl(published)||normalizeGumroadUrl(book.gumroadUrl);
  }
  function orders(){return get(keys.orders,[])}
  function cart(){return get(keys.cart,[])}
  const price=n=>new Intl.NumberFormat('en-QA',{style:'currency',currency:'QAR',currencyDisplay:'code',minimumFractionDigits:2}).format(Number(n)).replace(/\u00a0/g,' ');
  function id(){return crypto.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2)}
  let dbPromise;
  function db(){if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(new Error('File storage is unavailable in this browser.'));const req=indexedDB.open('hikaya-preview-assets',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return dbPromise}
  async function saveFile(file){const d=await db();const key=id();return new Promise((resolve,reject)=>{const tx=d.transaction('files','readwrite');tx.objectStore('files').put(file,key);tx.oncomplete=()=>resolve('local:'+key);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(new Error('Could not store the file.'))})}
  async function getFile(ref){if(!ref?.startsWith('local:'))return null;const d=await db();return new Promise((resolve,reject)=>{const req=d.transaction('files','readonly').objectStore('files').get(ref.slice(6));req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error)})}
  const urls=new Map();
  async function url(ref){if(!ref)return null;if(!ref.startsWith('local:'))return ref;if(urls.has(ref))return urls.get(ref);const file=await getFile(ref);if(!file)return null;const out=URL.createObjectURL(file);urls.set(ref,out);return out}
  async function download(ref,title){const href=await url(ref);if(!href)throw new Error('File not available in this browser.');const a=document.createElement('a');a.href=href;a.download=title.replace(/[^\w -]/g,'').trim()||'Hikaya ebook';if(!a.download.endsWith('.pdf'))a.download+='.pdf';document.body.appendChild(a);a.click();a.remove()}
  let timer;
  function toast(message){const t=document.getElementById('toast');if(!t)return;t.textContent=message;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3500)}
  function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e}
  function button(text,cls,fn){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b}
  async function cover(img,book){try{img.src=(await url(book.cover))||'assets/book.webp'}catch{img.src='assets/book.webp'}img.alt='Cover of '+book.title}
  function show(d){if(!d.open)d.showModal()}
  function bindClose(){document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}))}
  window.Hikaya={keys,initial,books,orders,cart,normalizeGumroadUrl,checkoutUrl,saveBooks:v=>put(keys.books,v),saveOrders:v=>put(keys.orders,v),saveCart:v=>put(keys.cart,v),saveFile,getFile,url,download,price,id,toast,el,button,cover,show,bindClose};
})();
