(() => {
  'use strict';
  const H=window.Hikaya,$=id=>document.getElementById(id);
  let activeId=H.initial.id,activeBook=null;
  const liveBooks=()=>H.books().filter(b=>b.status==='published');
  const demoBooks=()=>liveBooks().filter(b=>!H.checkoutUrl(b));
  const liveCTA=$('gumroad-buy'),demoCTA=$('buy-button');
  function configureCheckout(book){
    const link=H.checkoutUrl(book);
    liveCTA.hidden=!link;demoCTA.hidden=!!link;
    if(link)liveCTA.href=link;else liveCTA.removeAttribute('href');
    $('checkout-disclosure').hidden=!link;
    $('format-detail').textContent=link?'Digital edition · E-book PDF':'Digital PDF (e-book) · Instant download after purchase.';
    // A real product is handled by Gumroad, never by the simulated cart.
    $('cart-button').hidden=liveBooks().length>0&&demoBooks().length===0;
  }
  const product=$('books'),grid=$('book-grid'),cartDialog=$('cart-dialog'),cartContent=$('cart-content'),sampleDialog=$('sample-dialog');
  H.bindClose();
  function render(){
    const all=liveBooks();activeBook=all.find(b=>b.id===activeId)||all[0];
    if(!activeBook){configureCheckout(null);product.hidden=true;$('collection').hidden=false;grid.replaceChildren(H.el('p','No books have been published yet.','muted'));return}
    activeId=activeBook.id;product.hidden=false;configureCheckout(activeBook);
    H.cover($('hero-cover'),activeBook);$('book-title').textContent=activeBook.title;$('arabic-title').textContent=activeBook.arabic||'';$('arabic-title').hidden=!activeBook.arabic;$('book-description').textContent=activeBook.description;$('book-price').textContent=H.price(activeBook.price);
    $('sample-button').hidden=!activeBook.sample&&!activeBook.samplePoem;
    const others=all.filter(b=>b.id!==activeId);$('collection').hidden=!others.length;grid.replaceChildren();
    others.forEach(b=>{const tile=H.button('', 'book-tile',()=>{activeId=b.id;render();product.scrollIntoView({behavior:'smooth'})});const img=H.el('img');H.cover(img,b);tile.append(img,H.el('strong',b.title),H.el('span',H.price(b.price)));grid.append(tile)});
    const n=H.cart().filter(id=>demoBooks().some(b=>b.id===id)).length;$('cart-count').textContent=n;$('cart-count').hidden=n===0;
  }
  function add(){if(!activeBook||H.checkoutUrl(activeBook))return;try{let ids=H.cart();if(!ids.includes(activeBook.id))H.saveCart([...ids,activeBook.id]);render();renderCart();H.show(cartDialog)}catch(e){H.toast(e.message)}}
  $('buy-button').addEventListener('click',add);
  $('cart-button').addEventListener('click',()=>{renderCart();H.show(cartDialog)});
  $('about-button').addEventListener('click',()=>H.show($('about-dialog')));
  $('sample-button').addEventListener('click',async()=>{
    if(!activeBook)return;const b=activeBook,content=$('sample-content');content.replaceChildren();
    if(b.samplePoem){const paper=H.el('div',null,'sample-poem');paper.append(H.el('h2','What remains'),H.el('p','I kept the words I could not say,'),H.el('p','like letters folded in the dark.'),H.el('p','Some found their way back into light.'),H.el('p','Some learned to live without a mark.'));const paras=paper.querySelectorAll('p');paras.forEach(p=>p.style.marginBottom='0');content.append(paper,H.el('p','An original placeholder poem for this demo.','sample-caption'))}
    else{content.append(H.el('h2',b.title),H.el('p','Open the free sample PDF to discover the book.'))}
    const actions=H.el('div',null,'sample-actions');
    if(b.sample)actions.append(H.button('Download sample PDF','text-button',async()=>{try{await H.download(b.sample,b.title+' - sample')}catch(e){H.toast(e.message)}}));
    const link=H.checkoutUrl(b);
    if(link){
      const anchor=H.el('a','Buy e-book','primary gumroad-checkout');anchor.href=link;
      anchor.setAttribute('data-gumroad-single-product','true');
      anchor.addEventListener('click',()=>sampleDialog.close());actions.append(anchor);
    }else actions.append(H.button('Buy e-book','primary',()=>{sampleDialog.close();add()}));
    content.append(actions);H.show(sampleDialog);
  });
  function renderCart(){
    $('cart-title').textContent='Your bag';cartContent.replaceChildren();
    const items=H.cart().map(id=>demoBooks().find(b=>b.id===id)).filter(Boolean);
    if(!items.length){cartContent.append(H.el('p','Your bag is empty.','muted'),H.button('Continue reading','primary full',()=>cartDialog.close()));return}
    items.forEach(b=>{const row=H.el('div',null,'cart-line'),img=H.el('img'),info=H.el('div');H.cover(img,b);info.append(H.el('h3',b.title),H.el('p','Digital PDF'),H.button('Remove','text-button',()=>{H.saveCart(H.cart().filter(x=>x!==b.id));render();renderCart()}));row.append(img,info,H.el('strong',H.price(b.price)));cartContent.append(row)});
    const total=items.reduce((s,b)=>s+Number(b.price),0),sum=H.el('div',null,'cart-total');sum.append(H.el('span','Total'),H.el('span',H.price(total)));cartContent.append(sum,H.el('p','Preview only. No payment is collected and no card or bank information is requested.','demo-note'),H.button('Continue to demo checkout','primary full',()=>checkout(items,total)),H.button('Continue shopping','text-button',()=>cartDialog.close()));
  }
  function checkout(items,total){
    $('cart-title').textContent='Demo checkout';cartContent.replaceChildren();
    cartContent.append(H.el('p','Experience how digital delivery will work once a payment provider is connected.','muted'));
    items.forEach(b=>{const row=H.el('div',null,'cart-total');row.append(H.el('span',b.title),H.el('span',H.price(b.price)));cartContent.append(row)});
    const sum=H.el('div',null,'cart-total');sum.append(H.el('span','Total (simulated)'),H.el('span',H.price(total)));cartContent.append(sum,H.el('p','No real payment. Do not enter payment details.','demo-note'),H.button('Simulate successful payment','primary full',()=>complete(items,total)),H.button('Back to bag','text-button',renderCart));
  }
  function complete(items,total){
    if(items.some(b=>H.checkoutUrl(b))){renderCart();return H.toast('This book is now handled by Gumroad. Please use its official checkout.');}
    try{const order={id:'DEMO-'+H.id().slice(0,8).toUpperCase(),created:new Date().toISOString(),items:items.map(b=>({title:b.title,price:b.price,id:b.id})),total,status:'Simulated'};H.saveOrders([order,...H.orders()]);H.saveCart([]);render();$('cart-title').textContent='';cartContent.replaceChildren();const body=H.el('div',null,'success-content');body.append(H.el('div','✓','success-mark'),H.el('h2','Your story awaits.'),H.el('p','Demo order complete. Download your sample digital edition below.','muted'),H.el('p',order.id,'muted'));const list=H.el('div',null,'download-list');items.forEach(b=>list.append(H.button('Download '+b.title,'primary',async()=>{try{await H.download(b.pdf,b.title)}catch(e){H.toast(e.message)}})));body.append(list,H.button('Back to the bookstore','text-button',()=>cartDialog.close()));cartContent.append(body)}catch(e){H.toast(e.message)}
  }
  window.addEventListener('storage',render);
  render();
})();
