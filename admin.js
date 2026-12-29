(() => {
  'use strict';
  const H=window.Hikaya,$=id=>document.getElementById(id);
  let page='books',editing=null;
  const app=$('admin-app'),login=$('login'),area=$('admin-page'),dialog=$('book-dialog'),form=$('book-form');
  function enter(){sessionStorage.setItem('hikaya-demo-owner','true');login.hidden=true;app.hidden=false;render()}
  $('demo-login').addEventListener('click',enter);
  $('signout').addEventListener('click',()=>{sessionStorage.removeItem('hikaya-demo-owner');app.hidden=true;login.hidden=false});
  if(sessionStorage.getItem('hikaya-demo-owner')==='true')enter();
  document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>{page=b.dataset.page;render()}));
  function heading(title,sub){area.append(H.el('h1',title),H.el('p',sub,'sub'))}
  function render(){
    document.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
    $('crumb').textContent=page[0].toUpperCase()+page.slice(1);area.replaceChildren();
    if(page==='books')booksPage();else if(page==='overview')overview();else if(page==='orders')ordersPage();else settings();
  }
  function table(headers){const sc=H.el('div',null,'table-scroll'),t=H.el('table'),head=H.el('thead'),tr=H.el('tr'),body=H.el('tbody');headers.forEach(s=>{const th=H.el('th',s);th.scope='col';tr.append(th)});head.append(tr);t.append(head,body);sc.append(t);area.append(sc);return body}
  function booksPage(){
    heading('My books','Manage the titles in your online bookstore.');
    area.append(H.button('+ Add a book','primary',()=>openEditor(null)));
    const books=H.books();if(!books.length){area.append(H.el('div','No books yet. Add your first book to get started.','empty'));return}
    const body=table(['Book','Format','Price','Status','Actions']);
    books.forEach(b=>{const row=H.el('tr'),book=H.el('td'),cell=H.el('div',null,'book-cell'),img=H.el('img');H.cover(img,b);const detail=H.el('div',null,'book-cell-detail');detail.append(H.el('strong',b.title),H.el('small',H.checkoutUrl(b)?'Gumroad checkout':'Demo checkout','checkout-status'));cell.append(img,detail);book.append(cell);const status=H.el('td');status.append(H.el('span',b.status==='published'?'Published':'Draft','status'));const actions=H.el('td',null,'actions-cell');actions.append(H.button('Edit','text-button',()=>openEditor(b)),H.button('Delete','delete-button',()=>{if(confirm('Remove "'+b.title+'" from this demo catalogue?')){H.saveBooks(H.books().filter(x=>x.id!==b.id));H.toast('Book removed.');render()}}));row.append(book,H.el('td','PDF'),H.el('td',H.price(b.price)),status,actions);body.append(row)});
  }
  function overview(){
    heading('Overview','A quick look at your digital bookstore.');
    const orders=H.orders(),books=H.books(),metrics=H.el('div',null,'metrics');
    [['Published books',books.filter(b=>b.status==='published').length],['Demo orders',orders.length],['Simulated revenue',H.price(orders.reduce((a,o)=>a+o.total,0))]].forEach(([label,val])=>{const card=H.el('div',null,'metric');card.append(H.el('span',label),H.el('strong',String(val)));metrics.append(card)});area.append(metrics);
    const p=H.el('div',null,'settings-panel');p.append(H.el('h2','Manage your collection'),H.el('p','Add a title or make changes to a published book. Changes in this preview are local to your browser.'),H.button('Manage books','primary',()=>{page='books';render()}));area.append(p);
  }
  function ordersPage(){
    heading('Orders','Review simulated e-book purchases.');
    const orders=H.orders();if(!orders.length){area.append(H.el('div','No demo orders yet. Complete a simulated purchase in the storefront to see it here.','empty'));return}
    const body=table(['Order','Date','Books','Total','Status']);orders.forEach(o=>{const row=H.el('tr');row.append(H.el('td',o.id),H.el('td',new Date(o.created).toLocaleDateString('en-GB')),H.el('td',o.items.map(i=>i.title).join(', ')),H.el('td',H.price(o.total)),H.el('td','Simulated'));body.append(row)});
  }
  function settings(){
    heading('Settings','Manage your store and preview configuration.');
    const p=H.el('div',null,'settings-panel');p.append(H.el('h2','Demo environment'),H.el('p','The owner login and orders shown here are demo-only. Gumroad checkout is prepared: add a valid product link in the book editor to preview it locally. Live shared links must be published through the website configuration. Real sales and file delivery are handled by Gumroad, not this demo dashboard.'),H.el('h2','Reset local preview'),H.el('p','Restore the sample book and clear simulated orders and shopping bag on this device.'),H.button('Reset demo data','secondary',()=>{if(confirm('Reset all local demo books and orders to the initial sample?')){H.saveBooks([{...H.initial}]);H.saveOrders([]);H.saveCart([]);H.toast('Demo reset.');page='books';render()}}));area.append(p);
  }
  const fileSpec={cover:{id:'cover',types:['image/png','image/jpeg','image/webp'],max:5*1024*1024},pdf:{id:'pdf',types:['application/pdf'],max:20*1024*1024},sample:{id:'sample',types:['application/pdf'],max:10*1024*1024}};
  function openEditor(b){
    editing=b;form.reset();$('editor-title').textContent=b?'Edit book':'Add a book';$('title').value=b?.title??'';$('description').value=b?.description??'';$('price').value=b?.price??'';$('gumroad-url').value=b?.gumroadUrl??H.checkoutUrl(b)??'';$('editor-error').hidden=true;
    $('cover-label').textContent=b?.cover?'Current cover · click to replace':'Upload book cover';
    $('pdf-label').textContent=b?.pdf?'Current PDF · click to replace':'Upload PDF';
    $('sample-label').textContent=b?.sample?'Current sample · click to replace':'Upload sample PDF';dialog.showModal();
  }
  $('close-editor').addEventListener('click',()=>dialog.close());
  Object.values(fileSpec).forEach(spec=>$(spec.id).addEventListener('change',e=>{const f=e.target.files[0];if(f)$(spec.id+'-label').textContent=f.name}));
  function validFile(field){const spec=fileSpec[field],f=$(spec.id).files[0];if(!f)return null;if(!spec.types.includes(f.type)||f.size>spec.max)throw new Error('Please choose a valid '+(field==='cover'?'image':'PDF')+' within the displayed size limit.');return f}
  form.addEventListener('submit',async e=>{
    e.preventDefault();const status=e.submitter?.value??'draft';const err=$('editor-error');err.hidden=true;
    const submitters=form.querySelectorAll('[type=submit]');submitters.forEach(b=>b.disabled=true);
    try{
      const title=$('title').value.trim(),description=$('description').value.trim(),price=Number($('price').value);
      if(!title||!description||!Number.isFinite(price)||price<=0)throw new Error('Enter a title, description and valid price.');
      const entered=$('gumroad-url').value.trim(),gumroadUrl=entered?H.normalizeGumroadUrl(entered):null;
      if(entered&&!gumroadUrl)throw new Error('Enter a valid HTTPS Gumroad product link, such as https://yourname.gumroad.com/l/your-book.');
      const files={cover:validFile('cover'),pdf:validFile('pdf'),sample:validFile('sample')};
      if(status==='published'&&!files.cover&&!editing?.cover)throw new Error('Upload a book cover before publishing.');
      if(status==='published'&&!gumroadUrl&&!files.pdf&&!editing?.pdf)throw new Error('Upload a demo PDF or supply a valid Gumroad product link.');
      const refs={};for(const field of Object.keys(files))refs[field]=files[field]?await H.saveFile(files[field]):editing?.[field]??null;
      const book={id:editing?.id??H.id(),title,description,price,status,gumroadUrl,arabic:editing?.arabic??'',samplePoem:editing?.samplePoem&&!files.sample,...refs};
      const books=H.books();H.saveBooks(editing?books.map(b=>b.id===editing.id?book:b):[...books,book]);
      dialog.close();page='books';render();H.toast(status==='published'?'Book published in this browser.':'Draft saved.');
    }catch(ex){err.textContent=ex.message??'Unable to save the book.';err.hidden=false}finally{submitters.forEach(b=>b.disabled=false)}
  });
  window.addEventListener('storage',()=>{if(!app.hidden&&!dialog.open)render()});
})();
