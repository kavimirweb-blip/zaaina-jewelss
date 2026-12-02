/* Zaaina Jewelss storefront (demo). Single-page app on hash routes; data from assets/data.js */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {money,date,dtime,SIZES,CATS,OCCASIONS,STATUSES}=HT;
const WA='919811028155',im=k=>'img/'+k+'.jpg',still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const app=$('#app');
let cart=HT.read(HT.K.cart,[]),wish=HT.read(HT.K.wish,[]),user=HT.read(HT.K.user,null),recent=HT.read('zj1_recent',[]);
const saveCart=()=>{HT.write(HT.K.cart,cart);badges()};
const saveWish=()=>{HT.write(HT.K.wish,wish);badges()};
const allP=()=>HT.products();const livP=()=>allP().filter(p=>p.published!==false);
const byId=id=>allP().find(p=>p.id===id),bySlug=s=>allP().find(p=>p.slug===s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stockOf=(p,s)=>p.mto?999:((p.stock&&p.stock[s])||0);
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)}
window.toast=toast;
const mdl=(html)=>{const m=$('#mdl');m.innerHTML=`<div class="in"><button class="x" data-closem aria-label="Close">×</button>${html}</div>`;m.classList.add('on');document.body.style.overflow='hidden'};
const closeM=()=>{$('#mdl').classList.remove('on');if(!$('#bag').classList.contains('on'))document.body.style.overflow=''};

/* ---------- pricing ---------- */
function lines(){return cart.map(c=>{const p=byId(c.pid);return p?{...c,p,line:p.price*c.qty}:null}).filter(Boolean)}
function calc(o={}){const L=lines(),S=HT.settings(),sub=L.reduce((a,b)=>a+b.line,0);
 let disc=0,code=(o.code||'').toUpperCase(),cp=null,msg='';
 if(code){cp=HT.coupons().find(c=>c.code===code&&c.active);if(!cp)msg='This code is not valid.';else if(sub<cp.min){msg='Add '+money(cp.min-sub)+' more to use '+code+'.';cp=null}else{disc=cp.type==='percent'?Math.round(sub*cp.value/100):cp.type==='flat'?cp.value:0}}
 const intl=o.country&&o.country!=='India',method=o.method||(intl?'International':'Standard');
 let fee=0;if(method==='Standard')fee=sub-disc>=S.ship.freeAbove||(cp&&cp.type==='ship')?0:S.ship.standard;if(method==='Express')fee=S.ship.express;
 const total=sub-disc+fee;const mtoN=L.filter(x=>x.p.mto).length;
 return {L,sub,disc,fee,total,cp,code,msg,method,intl,mto:mtoN>0,free:S.ship.freeAbove,S,count:L.reduce((a,b)=>a+b.qty,0)}}

/* ---------- badges ---------- */
function badges(){const n=cart.reduce((a,b)=>a+b.qty,0);const b=$('#bagCount');b.hidden=!n;b.textContent=n;const w=$('#wishCount');w.hidden=!wish.length;w.textContent=wish.length;$('#mbBag').textContent=n?'Bag ('+n+')':'Bag'}

/* ---------- product card ---------- */
function card(p){const out=!HT.inStock(p),w=wish.includes(p.id);
 return `<article class="card"><a class="ph" href="#/product/${p.slug}" aria-label="${esc(p.name)}"><img src="${im(p.a)}" alt="${esc(p.name)}" loading="lazy">${p.b?`<img class="b" src="${im(p.b)}" alt="" loading="lazy">`:''}<span class="tag">${out?'Sold out':p.compareAt?'Sale':p.tag}</span>
  <button class="wish" data-wish="${p.id}" aria-pressed="${w}" aria-label="Save ${esc(p.name)}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
  <span class="qa"><button type="button" data-quick="${p.id}">Quick add</button></span></a>
  <a href="#/product/${p.slug}"><h4>${esc(p.name)}</h4></a><div class="pr"><b>${money(p.price)}</b>${p.compareAt?`<s>${money(p.compareAt)}</s>`:''}</div><span class="sw">${esc(p.colour)}</span></article>`}

/* ---------- global click handling ---------- */
document.addEventListener('click',e=>{
 const w=e.target.closest('[data-wish]');if(w){e.preventDefault();e.stopPropagation();const id=+w.dataset.wish;wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];saveWish();$$(`[data-wish="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',wish.includes(id)));toast(wish.includes(id)?'Saved to your wishlist':'Removed from wishlist');if(location.hash.startsWith('#/wishlist'))render();return}
 const q=e.target.closest('[data-quick]');if(q){e.preventDefault();e.stopPropagation();quick(+q.dataset.quick);return}
 if(e.target.closest('[data-closem]')||e.target===$('#mdl')){closeM();return}
 if(e.target.closest('[data-close]')||e.target.id==='scrim'){closeLayers();return}
 const a=e.target.closest('a[href^="#/"]');if(a){closeLayers();closeM()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeLayers();closeM()}});
function closeLayers(){['#bag','#search'].forEach(s=>{$(s).classList.remove('on');$(s).setAttribute('aria-hidden','true')});$('#scrim').classList.remove('on');if(!$('#mdl').classList.contains('on'))document.body.style.overflow=''}
function openLayer(s){$(s).classList.add('on');$(s).setAttribute('aria-hidden','false');$('#scrim').classList.add('on');document.body.style.overflow='hidden'}

/* ---------- cart ops ---------- */
function addToCart(pid,size,qty=1){const p=byId(pid);const ex=cart.find(c=>c.pid===pid&&c.size===size);const have=ex?ex.qty:0;
 if(!p.mto&&have+qty>stockOf(p,size)){toast('Only '+stockOf(p,size)+' left in size '+size);return false}
 ex?ex.qty+=qty:cart.push({pid,size,qty});saveCart();return true}
function quick(id){const p=byId(id);if(p.mto||HT.inStock(p)){mdl(`<h3>${esc(p.name)}</h3><p style="color:var(--muted)">${money(p.price)} · made to order</p><div class="szrow" id="qsz" style="margin:18px 0">${p.sizes.map(s=>{const o=stockOf(p,s)<1;return `<button class="sz${o?' out':''}" ${o?'disabled':''} data-s="${s}">${s}</button>`}).join('')}</div><button class="btn dark" id="qadd" style="width:100%">Add to bag</button><a class="link" style="display:inline-block;margin-top:16px" href="#/product/${p.slug}">View full details</a>`);
  let sel='';$$('#qsz .sz').forEach(b=>b.onclick=()=>{sel=b.dataset.s;$$('#qsz .sz').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#qadd').onclick=()=>{if(!sel){toast('Please choose a size');return}if(addToCart(id,sel)){closeM();openBag()}}}else toast('This piece is sold out')}

/* ---------- bag drawer ---------- */
function bagHTML(){const t=calc();if(!t.L.length)return {items:'<div class="bagempty"><span class="ser">Your bag is empty</span>Find a piece you love and it will wait for you here.<br><a class="btn dark" style="margin-top:22px" href="#/shop">Shop new arrivals</a></div>',foot:''};
 const left=Math.max(0,t.free-t.sub),pct=Math.min(100,t.sub/t.free*100);
 return {items:`<div style="padding:14px 0 6px;font-size:12.5px;color:var(--muted)">${left>0?`Add <b style="color:var(--ink);font-weight:500">${money(left)}</b> more for free shipping in India`:'You have free shipping in India'}<div class="freebar"><i style="width:${pct}%"></i></div></div>`+t.L.map((l,i)=>`<div class="it"><a href="#/product/${l.p.slug}"><img src="${im(l.p.a)}" alt=""></a><div><h4>${esc(l.p.name)}</h4><small>Size ${l.size} · ${l.p.mto?'Made to order':'Ready to ship'}</small><div class="qty"><button data-bq="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-bq="${i}" data-d="1" aria-label="More">+</button></div></div><div style="text-align:right"><div>${money(l.line)}</div><button class="rm" data-brm="${i}">Remove</button></div></div>`).join(''),
  foot:`<div class="row"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="row"><span>Shipping</span><span>Calculated at checkout</span></div><a class="btn dark" href="#/checkout">Checkout</a><a class="btn ghost" style="margin-top:8px" href="#/cart">View bag</a>`}}
function renderBag(){const h=bagHTML();$('#bagItems').innerHTML=h.items;$('#bagFoot').innerHTML=h.foot;$('#bagFoot').style.display=h.foot?'':'none';
 $$('[data-bq]').forEach(b=>b.onclick=()=>{const c=cart[+b.dataset.bq],p=byId(c.pid),n=c.qty+ +b.dataset.d;if(n<1)return;if(!p.mto&&n>stockOf(p,c.size)){toast('Only '+stockOf(p,c.size)+' left');return}c.qty=n;saveCart();renderBag()});
 $$('[data-brm]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.brm,1);saveCart();renderBag()})}
function openBag(){renderBag();openLayer('#bag')}
$('#openBag').onclick=openBag;$('#mbBag').onclick=e=>{e.preventDefault();openBag()};

/* ---------- search ---------- */
function doSearch(){const v=$('#q').value.toLowerCase().trim();const r=livP().filter(p=>!v||(p.name+' '+HT.catName(p.cat)+' '+p.colour+' '+p.occ.join(' ')).toLowerCase().includes(v)).slice(0,6);
 $('#sres').innerHTML=r.map(p=>`<a href="#/product/${p.slug}"><img src="${im(p.a)}" alt=""><span>${esc(p.name)}</span><small style="color:var(--muted)">${money(p.price)}</small></a>`).join('')||'<p class="note">No pieces match. Try "lehenga" or "onyx".</p>'}
$('#openSearch').onclick=()=>{openLayer('#search');setTimeout(()=>$('#q').focus(),300);doSearch()};$('#closeSearch').onclick=closeLayers;$('#q').oninput=doSearch;
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('#q').value.trim()){closeLayers();location.hash='#/search?q='+encodeURIComponent($('#q').value.trim())}});
$('#burger').onclick=()=>{openLayer('#search');$('#sres').innerHTML=[['Explore the collection','#/shop'],['Necklace sets','#/shop/necklaces'],['Chokers','#/shop/chokers'],['Earrings','#/shop/earrings'],['Rings','#/shop/rings'],['Our story','#/page/about'],['Book a viewing','#/appointment'],['Track order','#/track']].map(([a,h])=>`<a href="${h}" style="font-family:var(--ser);font-size:28px;grid-column:span 3;padding:6px 0;border-bottom:1px solid var(--line)">${a}</a>`).join('')};
$('#wishBtn').onclick=()=>{location.hash='#/wishlist'};
$('#acctBtn').onclick=()=>{location.hash=user?'#/account':'#/account'};

/* ---------- shared bits ---------- */
const crumbs=a=>`<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="#/">Home</a>${a.map(([t,h])=>`<span>/</span>${h?`<a href="${h}">${t}</a>`:t}`).join('')}</nav>`;
function stitle(k,h,p){return `<div class="stitle"><p class="caps gold">${k}</p><h2>${h}</h2>${p?`<p>${p}</p>`:''}</div>`}
function stats(){}
function apptForm(){return `<form id="apptForm" class="fgrid" novalidate>
 <div class="f"><label for="an">Your name</label><input id="an" required autocomplete="name"></div>
 <div class="f"><label for="ap">Phone</label><input id="ap" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91"></div>
 <div class="f"><label for="ad">Preferred date</label><input id="ad" type="date" min="${new Date().toISOString().slice(0,10)}"></div>
 <div class="f"><label for="ao">Occasion</label><select id="ao"><option>Wedding / bridal</option><option>Reception</option><option>Sangeet</option><option>Mehendi / Haldi</option><option>Cocktail</option><option>Engagement</option><option>Something else</option></select></div>
 <div class="f full"><label>Time</label><div class="slots" id="slots"><button type="button" aria-pressed="true">12:00</button><button type="button" aria-pressed="false">14:00</button><button type="button" aria-pressed="false">16:00</button><button type="button" aria-pressed="false">18:00</button><button type="button" aria-pressed="false">Video call</button></div></div>
 <div class="f full"><label for="am">Anything we should know?</label><textarea id="am" rows="2" placeholder="Wedding date, colours you love, budget"></textarea></div></form>
 <button class="btn dark" id="apptBtn" type="button">Request appointment</button><p class="note">We confirm every slot on WhatsApp. Time slots are examples <span class="tbd">to confirm</span></p>`}
function bindAppt(){let slot='12:00';$$('#slots button').forEach(b=>b.onclick=()=>{slot=b.textContent;$$('#slots button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#apptBtn').onclick=()=>{const n=$('#an').value.trim();if(!n){$('#an').focus();toast('Please add your name');return}
  const a={id:'AP-'+(210+HT.appts().length),name:n,phone:$('#ap').value.trim(),date:$('#ad').value,time:slot,occasion:$('#ao').value,note:$('#am').value.trim(),status:'Requested',created:Date.now()};
  const all=HT.appts();all.unshift(a);HT.saveAppts(all);
  const m='Hi Zaaina Jewelss, I just requested an appointment on your website ('+a.id+').\nName: '+a.name+'\nDate: '+(a.date||'flexible')+' at '+slot+'\nOccasion: '+a.occasion+(a.note?'\nNote: '+a.note:'');
  $('#apptForm').outerHTML=`<div class="banner" style="margin-top:30px"><b>Request received (${a.id}).</b> The store will confirm your slot. You can also message us now.</div>`;$('#apptBtn').outerHTML=`<a class="btn dark" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(m)}">Confirm on WhatsApp</a>`}}
function promises(){return `<section class="prom"><div><b>Authentic polki</b><span>Handcrafted polki and kundan. Certification details <span class="tbd">to confirm</span></span></div><div><b>By appointment</b><span>Private viewings in Chhatarpur, or on a video call.</span></div><div><b>Insured shipping</b><span>Across India and worldwide.</span></div><div><b>Secure payment</b><span>UPI, cards and netbanking <span class="tbd">gateway to connect</span></span></div></section>`}

/* ---------- HOME ---------- */
function home(){document.title='Zaaina Jewelss | Polki Jewellery, Chhatarpur';
 if(window.__scrubOff){window.__scrubOff();window.__scrubOff=null}
 const L=livP(),min=c=>Math.min(...L.filter(p=>p.cat===c).map(p=>p.price));
 const roman=n=>['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv'][n]||n+1;
 const CT=[['necklaces','Necklace <em>sets</em>','rani'],['chokers','<em>Chokers</em>','m_95'],['earrings','<em>Earrings</em>','peacock'],['rings','<em>Rings</em>','emerald_ring'],['bracelets','Bracelets &amp; <em>pendants</em>','kada']];
 app.innerHTML=`<section class="scrub" id="scrub" aria-label="A necklace assembles itself"><div class="stage">
  <div class="bgword" aria-hidden="true">ZAAINA</div><div class="glow"></div>
  <div class="txt">
   <div class="beat on" data-b="0"><p class="kick">Zaaina Jewelss · Polki jewellery</p><h1>Luxury you <em>can trust</em></h1><p class="sub">Bridal and heirloom collections from Regency One, Chhatarpur. Scroll, and watch one piece come together.</p></div>
   <div class="beat" data-b="1"><p class="kick">i. Emerald</p><h2>Two strands of <em>emerald</em></h2><p class="sub">Green beads, strung by hand and brought down to rest on velvet.</p></div>
   <div class="beat" data-b="2"><p class="kick">ii. Antique gold</p><h2>A frame of <em>antique gold</em></h2><p class="sub">The pendant glides into place, set with ruby, sapphire and polki.</p></div>
   <div class="beat" data-b="3"><p class="kick">iii. Polki</p><h2>Uncut diamonds, <em>set the old way</em></h2><p class="sub">Polki catches the light differently. It is why it has been worn for centuries.</p></div>
   <div class="beat" data-b="4"><p class="kick">iv. Pearl</p><h2>Made to be <em>inherited</em></h2><p class="sub">Pearl drops fall into place, and the piece is complete.</p><div class="cta"><a class="btn lt" href="#/shop">Explore the collection</a><a class="btn lt" href="#/appointment">Book a private viewing</a></div></div>
  </div>
  <div class="archw" id="archw"><i class="archline b"></i><i class="archline"></i><div class="arch"><canvas id="cv" width="720" height="960" aria-label="A polki necklace assembling on a pink velvet bust"></canvas></div>
   <div class="tags"><span class="tag2" style="top:30%;left:100%;margin-left:34px" data-t="1">Emerald beads</span><span class="tag2" style="top:50%;left:100%;margin-left:34px" data-t="2">Antique gold frame</span><span class="tag2" style="top:62%;left:100%;margin-left:34px" data-t="3">Polki and ruby</span><span class="tag2" style="top:78%;left:100%;margin-left:34px" data-t="4">Pearl drops</span></div></div>
  <div class="steps" id="steps"><span>Emerald</span><span>Gold</span><span>Polki</span><span>Pearl</span></div>
  <div class="scrollcue" id="cue">Scroll<i></i></div>
 </div></section>

 <section class="statement"><div class="wrap"><div class="orn">✦</div><p class="caps gold">The house</p><h2>Jewels that celebrate <em>heritage, royalty</em> and the grandeur of every occasion.</h2><p>Bridal and heirloom polki, crafted by hand and designed to be worn, then passed down.</p><a class="link" href="#/page/about">Read our story</a></div></section>

 <section class="cats5" aria-label="Shop by type">${CT.map(c=>`<a href="#/shop/${c[0]}"><img src="${im(c[2])}" alt="" loading="lazy"><div class="lab"><p class="caps" style="color:var(--goldl)">${L.filter(p=>p.cat===c[0]).length} pieces</p><h3>${c[1]}</h3><span class="link">from ${money(min(c[0]))}</span></div></a>`).join('')}</section>

 <section class="lookbook"><div class="wrap lbh"><div><p class="caps gold">The pieces</p><h2>Fourteen <em>jewels</em></h2></div><a class="link" href="#/shop">View all</a></div>
  <div class="lbrail" id="lbrail">${L.map((p,i)=>`<a class="lbi" href="#/product/${p.slug}"><div class="im"><img src="${im(p.a)}" alt="${esc(p.name)}" loading="lazy"><i class="glint"></i></div><div class="meta"><span class="n">${roman(i)}.</span><b>${esc(p.name)}</b><span class="pr">${money(p.price)}</span></div><p>${esc(p.colour)}</p></a>`).join('')}</div></section>

 <section class="band" aria-label="Polki film"><img class="poster" src="media/spark.jpg" alt=""><video data-autoplay muted loop playsinline preload="metadata" poster="media/spark.jpg" src="media/spark.mp4"></video><div class="txt"><p class="caps">Mint polki ring · ${money(byId(11).price)}</p><h2>Polki is made to <em>catch the light</em></h2><a class="btn lt" href="#/product/mint-polki-ring">View the ring</a></div></section>

 <section class="polki"><div class="wrap grid2"><div class="arc"><img id="plimg" class="pimg" src="media/polki.jpg" alt=""><video data-autoplay muted loop playsinline preload="metadata" poster="media/polki.jpg" src="media/polki.mp4" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video></div><div><p class="caps gold">The art of polki</p><h2>Crafted by hand, <em>made with heart</em></h2><p>Polki is uncut diamond, set in gold the way jewellers have done it for generations. Each stone is placed by hand, so no two pieces are exactly alike.</p><p>Zaaina designs heritage-inspired pieces with a modern line, for brides, for gifting and for the woman who simply loves fine jewellery.</p><div class="facts"><div><b>Polki</b><span>Uncut diamond, set by hand</span></div><div><b>Kundan</b><span>Gold-foil setting, in the old way</span></div><div><b>Meena</b><span>Enamel colour, finished by hand <span class="tbd">to confirm</span></span></div></div></div></div></section>

 <section class="duo2"><a class="pane" href="#/shop/necklaces"><img src="${im('e74')}" alt="" loading="lazy"><div class="lab"><p class="caps" style="color:var(--goldl)">Bridal &amp; heirloom</p><h3>The <em>bridal</em> edit</h3><span class="btn lt">Shop necklace sets</span></div></a><a class="pane" href="#/shop/earrings"><img src="${im('e91')}" alt="" loading="lazy"><div class="lab"><p class="caps" style="color:var(--goldl)">Earrings</p><h3>Frame the <em>face</em></h3><span class="btn lt">Shop earrings</span></div></a></section>

 <section class="apptsec" id="appointment"><div class="wrap apg"><div><p class="caps gold">By appointment</p><h2>See it in <em>person</em>, or on a video call</h2><p class="sub">Visit the store at Regency One in Chhatarpur, or call us to plan a viewing. Video calls are available for brides who are not in Delhi.</p>
  <div class="vrow"><span>Call</span><div><a href="tel:+919811028155">+91 98110 28155</a></div></div><div class="vrow"><span>Store</span><div>Regency One, Chhatarpur, New Delhi <span class="tbd">exact address to confirm</span></div></div><div class="vrow"><span>Hours</span><div>By appointment <span class="tbd">hours to confirm</span></div></div></div>
  <div class="apform">${apptForm()}</div></div></section>

 <section class="visit"><div class="wrap vgrid"><div><p class="caps gold">Find us</p><h2>Regency One, <em>Chhatarpur</em></h2><p class="sub">Regency One, Chhatarpur, New Delhi</p><a class="btn ghost" style="margin-top:20px" href="https://maps.app.goo.gl/RuQDy7uvz8kYzVe27" target="_blank" rel="noopener">Get directions</a></div><iframe class="map" title="Map to Zaaina Jewelss" loading="lazy" src="https://www.google.com/maps?q=Regency+One+Chhatarpur+New+Delhi&output=embed"></iframe></div></section>

 <section class="igsec"><div class="stitle" style="margin:80px 0 30px"><p class="caps gold">Follow along</p><h2><a href="https://www.instagram.com/zaainajewelss/" target="_blank" rel="noopener">@zaainajewelss</a></h2></div><div class="igrow">${['m_green','m_haar','m_95','e8','e5','e88'].map(k=>`<a href="https://www.instagram.com/zaainajewelss/" target="_blank" rel="noopener" aria-label="Instagram"><img src="${im(k)}" alt="" loading="lazy"></a>`).join('')}</div></section>`;
 bindAppt();initScrub();vids()}

function initScrub(){const sec=$('#scrub');if(!sec)return;const cv=$('#cv'),ctx=cv.getContext('2d'),N=95,fr=new Array(N);
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const src=i=>'media/seq/f'+String(i+1).padStart(3,'0')+'.webp';
 let loaded=0;const load=i=>{if(fr[i])return;const im=new Image();im.decoding='async';im.onload=()=>{loaded++;if(i===0||i===cur)paint(cur)};im.src=src(i);fr[i]=im};
 load(0);for(let i=1;i<N;i+=1)setTimeout(()=>load(i),i*18);
 let cur=0,target=0,lastDrawn=-1,raf=0,run=true;
 const paint=f=>{let k=Math.round(f);k=Math.max(0,Math.min(N-1,k));let j=k;while(j>0&&!(fr[j]&&fr[j].complete&&fr[j].naturalWidth))j--;const im=fr[j];if(im&&im.complete&&im.naturalWidth&&j!==lastDrawn){ctx.drawImage(im,0,0,cv.width,cv.height);lastDrawn=j}};
 const beats=[...sec.querySelectorAll('.beat')],tags=[...sec.querySelectorAll('.tag2')],steps=[...sec.querySelectorAll('#steps span')],aw=$('#archw'),cue=$('#cue');
 const T=[0,.11,.36,.6,.82];let lastB=-1;
 const setB=p=>{let b=0;for(let i=0;i<T.length;i++)if(p>=T[i])b=i;if(b===lastB)return;lastB=b;beats.forEach((e,i)=>e.classList.toggle('on',i===b));tags.forEach(e=>e.classList.toggle('on',+e.dataset.t===b));steps.forEach((e,i)=>e.classList.toggle('on',i+1<=b))};
 const tick=()=>{if(!run)return;const r=sec.getBoundingClientRect(),h=sec.offsetHeight-innerHeight;let p=h>0?Math.max(0,Math.min(1,-r.top/h)):1;if(still)p=1;target=p;cur+=(target-cur)*(still?1:.14);if(Math.abs(target-cur)<.0004)cur=target;
  const fp=Math.max(0,Math.min(1,cur/.86));paint(fp*(N-1));setB(cur);
  const e=cur,sx=innerWidth<860?0:1;aw.style.setProperty('--as',(.9+.14*Math.min(1,e*1.15)).toFixed(3));aw.style.setProperty('--ar',((-1.8+1.8*Math.min(1,e*1.6))).toFixed(2)+'deg');aw.style.setProperty('--ay',((.5-e)*40).toFixed(1)+'px');aw.style.setProperty('--ax',(sx*(Math.sin(e*Math.PI)*-1.6)).toFixed(2)+'vw');
  aw.style.setProperty('--lx',(Math.sin(e*6.283)*8).toFixed(1)+'px');aw.style.setProperty('--ly',(Math.cos(e*6.283)*-6).toFixed(1)+'px');
  steps.forEach((s,i)=>{const a=T[i+1],b=i+2<T.length?T[i+2]:1;s.style.setProperty('--fill',Math.max(0,Math.min(1,(e-a)/(b-a))).toFixed(3))});
  if(cue)cue.style.opacity=e>.03?0:1;
  raf=requestAnimationFrame(tick)};
 if(still){sec.classList.add('static');paint(N-1);beats.forEach((e,i)=>e.classList.toggle('on',i===4));const l=new Image();l.onload=()=>ctx.drawImage(l,0,0,cv.width,cv.height);l.src=src(N-1);return}
 raf=requestAnimationFrame(tick);
 {const pp=new URLSearchParams(location.search).get('p');if(pp)setTimeout(()=>{cur=target=+pp;window.scrollTo(0,(sec.offsetHeight-innerHeight)*+pp)},60)}
 window.__scrubOff=()=>{run=false;cancelAnimationFrame(raf)}}

function vids(){const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!still)v.play().catch(()=>{});else v.pause()}),{threshold:.2});$$('video[data-autoplay]').forEach(v=>vio.observe(v));
 const hv=$('#heroVid');if(hv){if(innerWidth<760){hv.poster='media/hero_m.jpg';hv.src='media/hero_m.mp4';hv.previousElementSibling.src='media/hero_m.jpg'}if(still)hv.pause()}
 $$('video').forEach(v=>v.addEventListener('playing',()=>{const p=v.previousElementSibling;if(p&&p.classList.contains('poster'))p.style.opacity=0}));
 const touch=matchMedia('(hover: none)').matches;$$('.reel').forEach(r=>{const v=r.querySelector('video');if(!touch){r.addEventListener('mouseenter',()=>v.play().catch(()=>{}));r.addEventListener('mouseleave',()=>v.pause())}});
 if(touch){const so=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');e.intersectionRatio>.7&&!still?v.play().catch(()=>{}):v.pause()}),{threshold:[0,.7]});$$('.reel').forEach(r=>so.observe(r))}}

/* ---------- COLLECTION ---------- */
const PRICE_BANDS=[['Under ₹30,000',0,30000],['₹30,000 – ₹60,000',30000,60000],['₹60,000 – ₹1,00,000',60000,100000],['Above ₹1,00,000',100000,1e9]];
function shop(cat,q){const all=livP();const cname=cat&&cat!=='all'?HT.catName(cat):'All pieces';document.title=cname+' | Zaaina Jewelss';
 const st={cat:cat||'all',sort:q.sort||'featured',occ:q.occ||'',band:q.band==null?'':+q.band,rts:q.rts==='1',sale:q.sale==='1'};
 app.innerHTML=crumbs([['Shop',cat?'#/shop':''],...(cat?[[cname]]:[])])+`<div class="wrap page"><div class="colhead"><div><p class="caps gold">${cat?'Collection':'New arrivals'}</p><h1 class="ptitle">${cname}</h1><p class="psub" id="cnt"></p></div>
 <div class="coltools"><button class="btn ghost fbtn" id="fbtn">Filters</button><select class="sel" id="sort" aria-label="Sort"><option value="featured">Featured</option><option value="new">New first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></div></div>
 <div class="collayout"><aside class="filters" id="filters"></aside><div><div class="grid colgrid" id="pgrid"></div></div></div></div>`;
 $('#sort').value=st.sort;
 const list=()=>{let r=all.filter(p=>(st.cat==='all'||p.cat===st.cat)&&(!st.occ||p.occ.includes(st.occ))&&(st.band===''||(p.price>=PRICE_BANDS[st.band][1]&&p.price<PRICE_BANDS[st.band][2]))&&(!st.rts||(!p.mto&&HT.inStock(p)))&&(!st.sale||p.compareAt));
  if(st.sort==='price-asc')r.sort((a,b)=>a.price-b.price);if(st.sort==='price-desc')r.sort((a,b)=>b.price-a.price);if(st.sort==='new')r.sort((a,b)=>b.id-a.id);return r};
 const draw=()=>{const r=list();$('#pgrid').innerHTML=r.map(card).join('')||'<div class="nores" style="grid-column:1/-1"><p class="ser" style="font-size:28px;color:var(--ink)">No pieces match these filters</p><p style="margin-top:10px">Try removing a filter.</p></div>';$('#cnt').textContent=r.length+' piece'+(r.length===1?'':'s');
  $('#filters').innerHTML=`<div class="fgroup"><h6>Category</h6>${[['all','All pieces'],...CATS].map(c=>`<a class="fopt" href="#/shop${c[0]==='all'?'':'/'+c[0]}" style="${st.cat===c[0]?'color:var(--w700);font-weight:500':''}">${c[1]}<em>${all.filter(p=>c[0]==='all'||p.cat===c[0]).length}</em></a>`).join('')}</div>
  <div class="fgroup"><h6>Occasion</h6>${OCCASIONS.map(o=>`<label class="fopt"><input type="radio" name="occ" value="${o}" ${st.occ===o?'checked':''}>${o}</label>`).join('')}${st.occ?'<button class="link" id="clrocc" style="margin-top:8px">Clear</button>':''}</div>
  <div class="fgroup"><h6>Price</h6><div class="pricebtns">${PRICE_BANDS.map((b,i)=>`<button data-band="${i}" aria-pressed="${st.band===i}">${b[0]}</button>`).join('')}</div></div>
  <div class="fgroup"><h6>Availability</h6><label class="fopt"><input type="checkbox" id="frts" ${st.rts?'checked':''}>Ready to ship</label><label class="fopt"><input type="checkbox" id="fsale" ${st.sale?'checked':''}>On sale</label></div>`;
  $$('[name=occ]').forEach(i=>i.onchange=()=>{st.occ=i.value;draw()});const c=$('#clrocc');if(c)c.onclick=()=>{st.occ='';draw()};
  $$('[data-band]').forEach(b=>b.onclick=()=>{st.band=st.band===+b.dataset.band?'':+b.dataset.band;draw()});$('#frts').onchange=e=>{st.rts=e.target.checked;draw()};$('#fsale').onchange=e=>{st.sale=e.target.checked;draw()}};
 $('#sort').onchange=e=>{st.sort=e.target.value;draw()};$('#fbtn').onclick=()=>$('#filters').classList.toggle('on');draw()}

/* ---------- SEARCH / WISHLIST ---------- */
function searchPage(_,q){const v=(q.q||'').toLowerCase();const r=livP().filter(p=>(p.name+' '+HT.catName(p.cat)+' '+p.colour+' '+p.occ.join(' ')).toLowerCase().includes(v));document.title='Search | Zaaina Jewelss';
 app.innerHTML=crumbs([['Search']])+`<div class="wrap page"><p class="caps gold">Search</p><h1 class="ptitle">Results for “${esc(q.q||'')}”</h1><p class="psub">${r.length} piece${r.length===1?'':'s'}</p><div class="grid colgrid" style="margin-top:36px">${r.map(card).join('')||'<p class="nores" style="grid-column:1/-1">Nothing found. Try “lehenga” or “onyx”.</p>'}</div></div>`}
function wishlist(){document.title='Wishlist | Zaaina Jewelss';const r=wish.map(byId).filter(Boolean);
 app.innerHTML=crumbs([['Wishlist']])+`<div class="wrap page"><p class="caps gold">Saved</p><h1 class="ptitle">Your wishlist</h1>${r.length?`<div class="grid colgrid" style="margin-top:36px">${r.map(card).join('')}</div>`:'<div class="emptycart"><h2>Nothing saved yet</h2><p class="psub" style="margin:0 auto 22px">Tap the heart on any piece to save it.</p><a class="btn dark" href="#/shop">Browse the collection</a></div>'}</div>`}

/* ---------- PRODUCT ---------- */
function product(slug){const p=bySlug(slug);if(!p||p.published===false){app.innerHTML=`<div class="wrap page nores"><h1 class="ptitle">Piece not found</h1><a class="btn dark" href="#/shop">Back to the collection</a></div>`;return}
 document.title=p.name+' | Zaaina Jewelss';recent=[p.id,...recent.filter(x=>x!==p.id)].slice(0,8);HT.write('zj1_recent',recent);
 const imgs=[p.a,p.b].filter(Boolean);let sel=p.sizes.length<2?p.sizes[0]:'',qty=1,cur=0;const out=!HT.inStock(p);
 const sizeBtn=s=>{const n=stockOf(p,s),o=!p.mto&&n<1;return `<button class="sz${o?' out':''}" data-sz="${s}" ${o?'disabled aria-disabled="true"':''} aria-pressed="false">${s}${!p.mto&&n>0&&n<=2?`<small>${n} left</small>`:''}</button>`};
 const rel=livP().filter(x=>x.id!==p.id&&(x.cat===p.cat||x.occ.some(o=>p.occ.includes(o)))).slice(0,4);const rv=recent.filter(x=>x!==p.id).map(byId).filter(Boolean).slice(0,4);
 app.innerHTML=crumbs([['Shop','#/shop'],[HT.catName(p.cat),'#/shop/'+p.cat],[esc(p.name)]])+`<div class="wrap"><div class="pdp"><div class="gal"><div class="thumbs">${imgs.map((k,i)=>`<button data-th="${i}" aria-current="${i===0}" aria-label="Photo ${i+1}"><img src="${im(k)}" alt=""></button>`).join('')}</div><div class="main" id="main"><span class="tag">${out?'Sold out':p.compareAt?'Sale':p.tag}</span><img id="mainimg" src="${im(p.a)}" alt="${esc(p.name)}"></div></div>
 <div class="info"><p class="caps gold">${HT.catName(p.cat)} · ${esc(p.colour)}</p><h1>${esc(p.name)}</h1><div class="price"><b style="font-weight:400">${money(p.price)}</b>${p.compareAt?`<s>${money(p.compareAt)}</s><span class="pill warn">Save ${money(p.compareAt-p.price)}</span>`:''}<small>Inclusive of taxes <span class="tbd">to confirm</span></small></div>
 <p class="lead">${esc(p.blurb)}</p>
 <div class="opt"${p.sizes.length<2?' hidden':''}><div class="lbl"><span>Ring size</span><a data-sg>Ring size guide</a></div><div class="szrow" id="szrow">${p.sizes.map(sizeBtn).join('')}</div><p class="note" id="szmsg" style="margin-top:8px"></p></div>
 ${p.mto?`<div class="mto"><b>Made to order.</b> Crafted by hand in about <b>${p.weeks} weeks</b>. We confirm length, finish and ring size on WhatsApp after you order. <span class="tbd">timeline to confirm</span></div>`:`<div class="mto"><b>Ready to ship.</b> Dispatched in 2 to 3 working days from Delhi. <span class="tbd">to confirm</span></div>`}
 <div class="buy"><div class="qtyb"><button id="qm" aria-label="Less">−</button><span id="qn">1</span><button id="qp" aria-label="More">+</button></div><button class="btn dark" id="addb" ${out?'disabled':''}>${out?'Sold out':'Add to bag'}</button></div>
 <div class="buy2"><button class="btn ghost" id="buynow" ${out?'disabled':''}>Buy it now</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Zaaina Jewelss, I am interested in: '+p.name+' ('+p.sku+')')}">Ask the store on WhatsApp</a></div>
 <div class="opt"><div class="lbl"><span>Delivery estimate</span></div><div class="pin"><input id="pin" inputmode="numeric" maxlength="6" placeholder="Enter pincode" aria-label="Pincode"><button class="btn ghost" id="pinb">Check</button></div><div class="pinres" id="pinres"></div></div>
 <div class="trust"><div>Ships worldwide</div><div>Made to measure</div><div>Secure checkout</div></div>
 <div class="acc"><details open><summary>Details</summary><ul><li>Colour: ${esc(p.colour)}</li><li>SKU: ${p.sku}</li><li>Occasion: ${p.occ.join(', ')}</li><li>${p.mto?'Made to order':'Ready to ship'}</li></ul></details><details><summary>Fabric &amp; care</summary><p>Fabric and care details are shared by the store at order. <span class="tbd">to confirm</span></p></details><details><summary>Shipping</summary><p>Ships worldwide. Standard delivery within India is free above ${money(HT.settings().ship.freeAbove)}. International rates are quoted by the store.</p></details><details><summary>Returns &amp; exchanges</summary><p>Made-to-order pieces are customised. Exchange and return terms are shared at order. <span class="tbd">policy to confirm</span></p></details></div></div></div>
 ${rel.length?`<div class="rel">${stitle('You may also love','Complete the look')}<div class="grid">${rel.map(card).join('')}</div></div>`:''}${rv.length?`<div class="rel">${stitle('Recently viewed','Pick up where you left off')}<div class="grid">${rv.map(card).join('')}</div></div>`:''}</div>
 <div class="stickybuy"><b>${money(p.price)}</b><button class="btn dark" id="addb2" ${out?'disabled':''}>${out?'Sold out':'Add to bag'}</button></div>`;
 document.body.classList.add('pdpm');
 $$('[data-th]').forEach(b=>b.onclick=()=>{cur=+b.dataset.th;$('#mainimg').src=im(imgs[cur]);$$('[data-th]').forEach(x=>x.setAttribute('aria-current',x===b))});
 const mn=$('#main');mn.onmousemove=e=>{if(innerWidth<900)return;const r=mn.getBoundingClientRect(),i=$('#mainimg');mn.classList.add('zoom');i.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'};mn.onmouseleave=()=>mn.classList.remove('zoom');
 $$('[data-sz]').forEach(b=>b.onclick=()=>{if(b.disabled)return;sel=b.dataset.sz;$$('[data-sz]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#szmsg').textContent=''});
 $('#qm').onclick=()=>{qty=Math.max(1,qty-1);$('#qn').textContent=qty};$('#qp').onclick=()=>{qty=Math.min(5,qty+1);$('#qn').textContent=qty};
 const need=()=>{if(!sel){$('#szmsg').textContent='Please choose a size.';$('#szmsg').style.color='#c0392b';$('#szrow').scrollIntoView({block:'center',behavior:'smooth'});return false}return true};
 const add=go=>{if(!need())return;if(addToCart(p.id,sel,qty)){go?location.hash='#/checkout':openBag()}};
 $('#addb').onclick=()=>add(false);$('#addb2').onclick=()=>add(false);$('#buynow').onclick=()=>add(true);
 $('[data-sg]').onclick=sizeGuide;
 $('#pinb').onclick=()=>{const v=$('#pin').value.trim();const r=$('#pinres');if(!/^\d{6}$/.test(v)){r.style.color='#c0392b';r.textContent='Enter a valid 6-digit pincode.';return}r.style.color='#2c6b43';const ncr=/^(110|122|201)/.test(v);
  r.textContent=p.mto?'Delivery in about '+p.weeks+' weeks after you order, then '+(ncr?'2 to 3':'4 to 6')+' days in transit.':'Delivery in '+(ncr?'3 to 5':'5 to 8')+' working days to '+v+'.'};
 vids()}
function sizeGuide(){mdl(`<h3>Ring size guide</h3><p class="note" style="margin-bottom:14px">Indian ring sizes with inner diameter in mm. <span class="tbd">studio to confirm</span> We confirm your size on WhatsApp, or you can visit the store to be measured.</p><table class="sizes"><tr><th>Size</th><th>Inner diameter</th></tr>${[['10','16.5 mm'],['12','17.3 mm'],['14','18.1 mm'],['16','18.9 mm']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><a class="btn dark" style="width:100%;margin-top:22px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Zaaina Jewelss, can you help me with my ring size?')}">Ask the store for help</a>`)}

/* ---------- CART PAGE ---------- */
let cartCode='';
function cartPage(){document.title='Your bag | Zaaina Jewelss';document.body.classList.remove('pdpm');const t=calc({code:cartCode});
 if(!t.L.length){app.innerHTML=crumbs([['Bag']])+`<div class="wrap page"><div class="emptycart"><h2>Your bag is empty</h2><p class="psub" style="margin:0 auto 24px">Find a piece you love and it will wait for you here.</p><a class="btn dark" href="#/shop">Shop new arrivals</a></div></div>`;return}
 const left=Math.max(0,t.free-t.sub);
 app.innerHTML=crumbs([['Bag']])+`<div class="wrap page"><p class="caps gold">Shopping bag</p><h1 class="ptitle">Your bag <span style="color:var(--muted);font-size:.5em">(${t.count})</span></h1><div class="cartgrid"><div>
 <div style="font-size:13px;color:var(--muted);padding:6px 0">${left>0?`Add <b style="color:var(--ink);font-weight:500">${money(left)}</b> more for free shipping in India`:'You have free shipping in India'}<div class="freebar"><i style="width:${Math.min(100,t.sub/t.free*100)}%"></i></div></div>
 ${t.L.map((l,i)=>`<div class="line"><a href="#/product/${l.p.slug}"><img src="${im(l.p.a)}" alt=""></a><div><h4>${esc(l.p.name)}</h4><small>${esc(l.p.colour)} · Size ${l.size}<br>${l.p.mto?'Made to order · about '+l.p.weeks+' weeks':'Ready to ship'}</small><div class="qty" style="margin-top:14px"><button data-cq="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-cq="${i}" data-d="1" aria-label="More">+</button></div><button class="rm" data-crm="${i}">Remove</button></div><div style="text-align:right;font-size:16px">${money(l.line)}${l.qty>1?`<small>${money(l.p.price)} each</small>`:''}</div></div>`).join('')}
 <div class="f" style="margin-top:26px"><label for="onote" style="font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)">Order note (event date, measurements, gift message)</label><textarea id="onote" rows="3" style="border:1px solid var(--line);padding:12px;font-size:15px;outline:none;width:100%;margin-top:8px">${esc(HT.read('zj1_note',''))}</textarea></div></div>
 <aside class="box"><h3>Order summary</h3><div class="sumrow"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc?`<div class="sumrow dis"><span>Discount (${t.code})</span><span>− ${money(t.disc)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>Calculated at checkout</span></div>
 <div class="coupon"><input id="cc" placeholder="Discount code" value="${esc(cartCode)}" aria-label="Discount code"><button class="btn ghost" id="ca">Apply</button></div>${t.msg?`<p class="note" style="color:#c0392b;margin:-6px 0 10px">${t.msg}</p>`:cartCode&&t.cp?`<p class="note" style="color:#2c6b43;margin:-6px 0 10px">${esc(t.cp.note)}</p>`:`<p class="note" style="margin:-6px 0 10px">Try WELCOME10 on orders above ₹20,000.</p>`}
 <div class="sumrow tot"><span>Estimated total</span><span>${money(t.sub-t.disc)}</span></div>${t.mto?`<p class="note">Made-to-order pieces can be reserved with a ${t.S.advancePct}% advance at checkout.</p>`:''}
 <a class="btn dark" style="width:100%;margin-top:16px" href="#/checkout" id="gco">Proceed to checkout</a><a class="link" style="display:inline-block;margin-top:16px" href="#/shop">Continue shopping</a></aside></div></div>`;
 $$('[data-cq]').forEach(b=>b.onclick=()=>{const c=cart[+b.dataset.cq],p=byId(c.pid),n=c.qty+ +b.dataset.d;if(n<1)return;if(!p.mto&&n>stockOf(p,c.size)){toast('Only '+stockOf(p,c.size)+' left');return}c.qty=n;saveCart();cartPage()});
 $$('[data-crm]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.crm,1);saveCart();cartPage()});
 $('#ca').onclick=()=>{cartCode=$('#cc').value.trim().toUpperCase();cartPage()};$('#onote').oninput=e=>HT.write('zj1_note',e.target.value)}

/* ---------- CHECKOUT ---------- */
const STATES=['Delhi','Haryana','Uttar Pradesh','Punjab','Rajasthan','Maharashtra','Karnataka','Gujarat','Uttarakhand','Chandigarh','Himachal Pradesh','Madhya Pradesh','West Bengal','Tamil Nadu','Telangana','Other'];
function checkout(){document.title='Checkout | Zaaina Jewelss';document.body.classList.remove('pdpm');
 if(!cart.length){location.hash='#/cart';return}
 const S=HT.settings(),u=user||{};const f={email:u.email||'',phone:'',name:u.name||'',addr:'',city:'',state:'Delhi',pin:'',country:'India',method:'Standard',pay:'upi',advance:false,code:cartCode};
 const draw=()=>{const t=calc({code:f.code,method:f.method,country:f.country});if(f.country!=='India'&&f.method!=='International')f.method='International';if(f.country==='India'&&f.method==='International')f.method='Standard';
  const T=calc({code:f.code,method:f.method,country:f.country}),payNow=T.mto&&f.advance?Math.round(T.total*S.advancePct/100):T.total;
  const ship=T.intl?[['International','International shipping','Quoted by the store on WhatsApp after you order',0]]:[['Standard','Standard (7 to 10 days after dispatch)','Free above '+money(S.ship.freeAbove),null],['Express','Express (2 to 4 days after dispatch)','Priority courier',S.ship.express],...(f.state==='Delhi'?[['Studio pickup','Collect from the Chhatarpur store','Regency One',0]]:[])];
  app.innerHTML=`<div class="cohead2"><div class="in"><a class="brand" href="#/"><img src="img/logo.png" alt="Zaaina Jewelss" style="height:36px;width:auto"></a><span class="secure">Secure checkout (demo)</span><a class="link" href="#/cart">Back to bag</a></div></div>
  <div class="cogrid2"><form class="coform" id="coform" novalidate><div class="banner"><b>Demo checkout.</b> No real payment is taken. Orders you place here appear in the admin panel.</div>
  <div class="cosec"><h3><i>1</i>Contact</h3><div class="fl"><div class="f full"><input id="em" type="email" placeholder="Email" value="${esc(f.email)}" autocomplete="email"><small>Enter a valid email</small></div><div class="f full"><input id="ph" type="tel" placeholder="Phone (WhatsApp)" value="${esc(f.phone)}" autocomplete="tel"><small>Enter a valid phone number</small></div></div></div>
  <div class="cosec"><h3><i>2</i>Shipping address</h3><div class="fl"><div class="f full"><input id="nm" placeholder="Full name" value="${esc(f.name)}" autocomplete="name"><small>Required</small></div><div class="f full"><input id="ad" placeholder="Address" value="${esc(f.addr)}" autocomplete="street-address"><small>Required</small></div><div class="f"><input id="ct" placeholder="City" value="${esc(f.city)}"><small>Required</small></div><div class="f"><select id="co"><option ${f.country==='India'?'selected':''}>India</option><option ${f.country==='United Arab Emirates'?'selected':''}>United Arab Emirates</option><option ${f.country==='United Kingdom'?'selected':''}>United Kingdom</option><option ${f.country==='United States'?'selected':''}>United States</option><option ${f.country==='Canada'?'selected':''}>Canada</option></select></div>${f.country==='India'?`<div class="f"><select id="st">${STATES.map(s=>`<option ${s===f.state?'selected':''}>${s}</option>`).join('')}</select></div>`:'<div class="f"><input id="st" placeholder="State / region" value="'+esc(f.state==='Delhi'?'':f.state)+'"></div>'}<div class="f"><input id="pn" placeholder="PIN / postal code" value="${esc(f.pin)}"><small>Required</small></div></div></div>
  <div class="cosec"><h3><i>3</i>Delivery</h3><div class="opts">${ship.map(s=>`<label class="optrow"><input type="radio" name="sm" value="${s[0]}" ${f.method===s[0]?'checked':''}><span>${s[1]}<small>${s[2]}</small></span><span class="r">${s[3]===null?(calc({code:f.code,method:'Standard',country:f.country}).fee?money(S.ship.standard):'Free'):(s[3]?money(s[3]):'Free')}</span></label>`).join('')}</div></div>
  <div class="cosec"><h3><i>4</i>Payment</h3><div class="opts">
   <label class="optrow"><input type="radio" name="pm" value="upi" ${f.pay==='upi'?'checked':''}><span>UPI<small>Google Pay, PhonePe, Paytm and any UPI app</small></span></label><div class="payform ${f.pay==='upi'?'on':''}"><div class="f"><input id="vpa" placeholder="yourname@upi" autocomplete="off"></div></div>
   <label class="optrow"><input type="radio" name="pm" value="card" ${f.pay==='card'?'checked':''}><span>Credit or debit card<small>Visa, Mastercard, RuPay, Amex</small></span></label><div class="payform ${f.pay==='card'?'on':''}"><div class="fl"><div class="f full"><input id="cn" placeholder="Card number (demo)" inputmode="numeric" autocomplete="off"></div><div class="f"><input id="cx" placeholder="MM / YY" autocomplete="off"></div><div class="f"><input id="cv" placeholder="CVV" inputmode="numeric" autocomplete="off"></div></div></div>
   <label class="optrow"><input type="radio" name="pm" value="netbanking" ${f.pay==='netbanking'?'checked':''}><span>Netbanking<small>All major Indian banks</small></span></label><div class="payform ${f.pay==='netbanking'?'on':''}"><div class="f"><select id="bk"><option>HDFC Bank</option><option>ICICI Bank</option><option>State Bank of India</option><option>Axis Bank</option><option>Kotak Mahindra Bank</option></select></div></div>
   </div>${T.mto?`<div class="opts" style="margin-top:14px"><label class="optrow"><input type="radio" name="adv" value="0" ${!f.advance?'checked':''}><span>Pay in full<small>Pay the whole amount now</small></span><span class="r">${money(T.total)}</span></label><label class="optrow"><input type="radio" name="adv" value="1" ${f.advance?'checked':''}><span>Reserve with ${S.advancePct}% advance<small>Pay the balance before your made-to-order piece ships</small></span><span class="r">${money(Math.round(T.total*S.advancePct/100))}</span></label></div>`:''}</div>
  <button class="btn dark paybtn" id="paybtn" type="submit">Pay ${money(payNow)}</button><p class="note" style="text-align:center;margin-top:14px">Prefer to talk first? <a class="link" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Zaaina Jewelss, I would like to place an order and need help.')}">Order on WhatsApp</a></p></form>
  <aside class="cosum">${T.L.map(l=>`<div class="citem"><div class="im"><img src="${im(l.p.a)}" alt=""><span class="q">${l.qty}</span></div><div><h5>${esc(l.p.name)}</h5><small>Size ${l.size}</small></div><div>${money(l.line)}</div></div>`).join('')}
  <div class="coupon"><input id="cc" placeholder="Discount code" value="${esc(f.code)}"><button class="btn ghost" type="button" id="ca">Apply</button></div>${T.msg?`<p class="note" style="color:#c0392b;margin:-6px 0 8px">${T.msg}</p>`:''}
  <div class="sumrow"><span>Subtotal</span><span>${money(T.sub)}</span></div>${T.disc?`<div class="sumrow dis"><span>Discount (${T.code})</span><span>− ${money(T.disc)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>${T.intl?'To be quoted':(T.fee?money(T.fee):'Free')}</span></div><div class="sumrow tot"><span>Total</span><span>${money(T.total)}</span></div>${T.mto&&f.advance?`<div class="sumrow"><span>Due now</span><span>${money(payNow)}</span></div><div class="sumrow"><span>Balance later</span><span>${money(T.total-payNow)}</span></div>`:''}<p class="note">${esc(S.gst)}</p></aside></div>`;
  const grab=()=>{f.email=$('#em').value.trim();f.phone=$('#ph').value.trim();f.name=$('#nm').value.trim();f.addr=$('#ad').value.trim();f.city=$('#ct').value.trim();f.country=$('#co').value;f.state=$('#st').value;f.pin=$('#pn').value.trim()};
  $('#co').onchange=()=>{grab();if(f.country!=='India')f.state='';draw()};if($('#st').tagName==='SELECT')$('#st').onchange=()=>{grab();draw()};
  $$('[name=sm]').forEach(r=>r.onchange=()=>{grab();f.method=r.value;draw()});$$('[name=pm]').forEach(r=>r.onchange=()=>{grab();f.pay=r.value;draw()});$$('[name=adv]').forEach(r=>r.onchange=()=>{grab();f.advance=r.value==='1';draw()});
  $('#ca').onclick=()=>{grab();f.code=$('#cc').value.trim().toUpperCase();cartCode=f.code;draw()};
  $('#coform').onsubmit=e=>{e.preventDefault();grab();let ok=true;const bad=(id,c)=>{const el=$('#'+id).closest('.f');el.classList.toggle('err',!c);if(!c)ok=false};
   bad('em',/^\S+@\S+\.\S+$/.test(f.email));bad('ph',f.phone.replace(/\D/g,'').length>=10);bad('nm',f.name.length>1);bad('ad',f.addr.length>3);bad('ct',f.city.length>1);bad('pn',f.pin.length>=4);
   if(f.pay==='upi'&&!/^[\w.\-]+@[\w]+$/.test($('#vpa').value.trim())){ok=false;$('#vpa').closest('.f').classList.add('err');toast('Enter a UPI ID, for example name@upi')}
   if(f.pay==='card'&&($('#cn').value.replace(/\D/g,'').length<12||!$('#cx').value||$('#cv').value.length<3)){ok=false;toast('Enter the card details to continue')}
   if(!ok){const e1=$('.f.err');if(e1)e1.scrollIntoView({block:'center',behavior:'smooth'});return}
   const btn=$('#paybtn');btn.disabled=true;btn.textContent='Processing payment…';setTimeout(()=>place(T,f,payNow),1300)};
 };draw();window.scrollTo(0,0)}
function place(T,f,payNow){const orders=HT.orders(),max=orders.reduce((a,o)=>Math.max(a,+o.id.split('-')[1]||0),1040);const id='ZJ-'+(max+1);
 const advance=T.mto&&f.advance;
 const o={id,created:Date.now(),status:'New',items:T.L.map(l=>({pid:l.pid,name:l.p.name,size:l.size,qty:l.qty,price:l.p.price,img:l.p.a,mto:l.p.mto})),customer:{name:f.name,email:f.email,phone:f.phone},
  ship:{addr:f.addr,city:f.city,state:f.state,pin:f.pin,country:f.country,method:T.method,fee:T.fee},subtotal:T.sub,discount:T.disc,code:T.cp?T.code:'',total:T.total,
  pay:{method:{upi:'UPI',card:'Card',netbanking:'Netbanking'}[f.pay],status:advance?'Advance paid':'Paid',paid:payNow,advancePct:advance?HT.settings().advancePct:0},notes:HT.read('zj1_note',''),tracking:'',timeline:[{s:'New',t:Date.now()}]};
 orders.unshift(o);HT.saveOrders(orders);
 const ps=allP();T.L.forEach(l=>{const p=ps.find(x=>x.id===l.pid);if(p&&!p.mto&&p.stock)p.stock[l.size]=Math.max(0,(p.stock[l.size]||0)-l.qty)});HT.saveProducts(ps);
 const cs=HT.customers();if(!cs.some(c=>c.email===f.email)){cs.unshift({email:f.email,name:f.name,phone:f.phone,city:f.city,since:Date.now(),marketing:true});HT.saveCustomers(cs)}
 if(T.cp){const cp=HT.coupons();const c=cp.find(x=>x.code===T.code);if(c)c.uses=(c.uses||0)+1;HT.saveCoupons(cp)}
 cart=[];saveCart();cartCode='';try{localStorage.removeItem('zj1_note')}catch(e){}
 if(!user){user={email:f.email,name:f.name};HT.write(HT.K.user,user)}
 location.hash='#/order/'+id+'?new=1'}

/* ---------- ORDER + TRACK ---------- */
const FLOW=['New','Confirmed','In production','Ready to ship','Shipped','Delivered'];
function timeline(o){if(o.status==='Cancelled')return `<div class="tline">${o.timeline.map(x=>`<div class="tl done"><i>✓</i><div><b>${x.s}</b><small>${dtime(x.t)}</small></div></div>`).join('')}</div>`;
 const flow=o.items.some(i=>i.mto)?FLOW:FLOW.filter(s=>s!=='In production');const idx=flow.indexOf(o.status);
 return `<div class="tline">${flow.map((s,i)=>{const hit=o.timeline.find(x=>x.s===s);const c=i<idx||(i===idx&&s==='Delivered')?'done':i===idx?'cur':'pend';return `<div class="tl ${c}"><i>${c==='done'?'✓':''}</i><div><b>${s}</b><small>${hit?dtime(hit.t):(c==='pend'?'Pending':'')}</small></div></div>`}).join('')}</div>`}
const stPill=s=>`<span class="pill ${({New:'blue',Confirmed:'blue','In production':'warn','Ready to ship':'warn',Shipped:'blue',Delivered:'ok',Cancelled:'bad'})[s]||''}">${s}</span>`;
function orderBody(o){const bal=o.total-o.pay.paid-(o.pay.status==='Refunded'?0:0);
 return `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:50px;margin-top:20px" class="ordgrid"><div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${stPill(o.status)}<span class="pill ${o.pay.status==='Paid'?'ok':o.pay.status==='Refunded'?'bad':'warn'}">${o.pay.status}</span></div>${timeline(o)}${o.tracking?`<p class="note">Tracking number: <b>${o.tracking}</b> (demo)</p>`:''}</div>
 <div class="box" style="position:static"><h3>Order ${o.id}</h3><p class="note" style="margin:-8px 0 14px">Placed ${dtime(o.created)}</p>${o.items.map(i=>`<div class="citem"><div class="im"><img src="${im(i.img)}" alt=""><span class="q">${i.qty}</span></div><div><h5>${esc(i.name)}</h5><small>Size ${i.size} · ${i.mto?'Made to order':'Ready to ship'}</small></div><div>${money(i.price*i.qty)}</div></div>`).join('')}
 <div class="sumrow"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount?`<div class="sumrow dis"><span>Discount ${o.code}</span><span>− ${money(o.discount)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>${o.ship.fee?money(o.ship.fee):(o.ship.method==='International'?'To be quoted':'Free')}</span></div><div class="sumrow tot"><span>Total</span><span>${money(o.total)}</span></div>
 <div class="sumrow"><span>Paid (${o.pay.method})</span><span>${money(o.pay.paid)}</span></div>${o.pay.status==='Advance paid'?`<div class="sumrow"><span>Balance due</span><span>${money(o.total-o.pay.paid)}</span></div>`:''}
 <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><p style="font-size:14px;line-height:1.7;color:var(--muted)"><b style="color:var(--ink);font-weight:500">${esc(o.customer.name)}</b><br>${esc(o.ship.addr)}, ${esc(o.ship.city)}${o.ship.state?', '+esc(o.ship.state):''} ${esc(o.ship.pin)}<br>${esc(o.ship.country)} · ${esc(o.ship.method)}</p>
 <a class="btn ghost" style="width:100%;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Zaaina Jewelss, I have a question about order '+o.id)}">Message the store about this order</a></div></div>`}
function orderPage(id,q){const o=HT.orders().find(x=>x.id===id);document.title='Order '+id+' | Zaaina Jewelss';
 if(!o){app.innerHTML=`<div class="wrap page nores"><h1 class="ptitle">Order not found</h1><a class="btn dark" href="#/track">Track an order</a></div>`;return}
 app.innerHTML=crumbs([['Order '+id]])+`<div class="wrap page">${q.new?`<div class="done2"><div class="check">✓</div><p class="caps gold">Order placed</p><h1 class="ptitle">Thank you, ${esc(o.customer.name.split(' ')[0])}</h1><p class="psub" style="margin:0 auto">Your order <b>${o.id}</b> is with the store. We have sent the details to ${esc(o.customer.email)} and will message you on WhatsApp to confirm ${o.items.some(i=>i.mto)?'your measurements and timeline':'dispatch'}.</p></div><div style="margin-top:40px"></div>`:`<p class="caps gold">Your order</p><h1 class="ptitle">${o.id}</h1>`}${orderBody(o)}<div style="text-align:center;margin-top:50px"><a class="btn ghost" href="#/shop">Continue shopping</a></div></div>`}
function track(){document.title='Track order | Zaaina Jewelss';
 app.innerHTML=crumbs([['Track order']])+`<div class="wrap page"><p class="caps gold">Order tracking</p><h1 class="ptitle">Track your order</h1><p class="psub">Enter your order number and the email or phone you ordered with.</p><div class="card2" style="margin-top:30px"><div class="fl"><div class="f full"><input id="to" placeholder="Order number (for example ZJ-1050)"></div><div class="f full"><input id="te" placeholder="Email or phone"></div></div><button class="btn dark" id="tg" style="width:100%;margin-top:16px">Track</button><p class="note" style="margin-top:14px">Demo: try an order number from your account page.</p><div id="tres"></div></div></div>`;
 $('#tg').onclick=()=>{const id=$('#to').value.trim().toUpperCase(),c=$('#te').value.trim().toLowerCase();const o=HT.orders().find(x=>x.id===id&&(x.customer.email.toLowerCase()===c||x.customer.phone.replace(/\D/g,'').endsWith(c.replace(/\D/g,'').slice(-10))&&c.replace(/\D/g,'').length>=10));
  $('#tres').innerHTML=o?`<div class="banner" style="margin-top:16px">Found ${o.id}. <a class="link" href="#/order/${o.id}">View order</a></div>`:`<p class="note" style="color:#c0392b;margin-top:14px">We could not find that order. Check the number and email or phone.</p>`}}

/* ---------- ACCOUNT ---------- */
function signin(then){mdl(`<h3>Sign in</h3><p class="note" style="margin-bottom:16px">We will send a one-time code to your email. <span class="tbd">demo</span></p><div class="f"><input id="se" type="email" placeholder="Email" style="border:1px solid var(--line);padding:14px;width:100%;font-size:15px;outline:none"></div><div id="sotp" style="display:none;margin-top:12px"><input id="so" placeholder="6-digit code" inputmode="numeric" style="border:1px solid var(--line);padding:14px;width:100%;font-size:15px;outline:none"></div><button class="btn dark" id="sb" style="width:100%;margin-top:14px">Send code</button><p class="note" style="margin-top:12px">Demo: any email works and the code is <b>123456</b>. Try <b>aanya.kapoor@example.com</b> to see sample orders.</p>`);
 let step=1;$('#sb').onclick=()=>{const e=$('#se').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){toast('Enter a valid email');return}
  if(step===1){step=2;$('#sotp').style.display='block';$('#sb').textContent='Verify and sign in';$('#so').focus();return}
  if($('#so').value.trim()!=='123456'){toast('That code is not right');return}
  const c=HT.customers().find(x=>x.email===e);user={email:e,name:c?c.name:e.split('@')[0].replace(/[._]/g,' ').replace(/\b\w/g,m=>m.toUpperCase())};HT.write(HT.K.user,user);closeM();toast('Signed in');account(then||'orders')}}
function account(tab){document.title='My account | Zaaina Jewelss';document.body.classList.remove('pdpm');tab=tab||'orders';
 if(!user){app.innerHTML=crumbs([['Account']])+`<div class="wrap page"><p class="caps gold">My account</p><h1 class="ptitle">Welcome back</h1><p class="psub">Sign in to see your orders, wishlist and saved addresses.</p><div style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn dark" id="si">Sign in</button><a class="btn ghost" href="#/track">Track an order</a></div></div>`;$('#si').onclick=()=>signin(tab);return}
 const orders=HT.orders().filter(o=>o.customer.email.toLowerCase()===user.email.toLowerCase());
 const tabs=[['orders','Orders'],['wishlist','Wishlist'],['addresses','Addresses'],['profile','Profile']];
 let body='';
 if(tab==='orders')body=orders.length?orders.map(o=>`<div class="ordc"><div class="h"><span><b>${o.id}</b> · ${date(o.created)}</span><span>${stPill(o.status)} <b>${money(o.total)}</b></span></div><div class="b">${o.items.map(i=>`<img src="${im(i.img)}" alt="">`).join('')}<span style="flex:1;color:var(--muted);font-size:13.5px">${o.items.map(i=>esc(i.name)).join(', ')}</span><a class="btn ghost" href="#/order/${o.id}">View order</a></div></div>`).join(''):`<div class="nores"><p class="ser" style="font-size:28px;color:var(--ink)">No orders yet</p><a class="btn dark" style="margin-top:18px" href="#/shop">Start shopping</a></div>`;
 if(tab==='wishlist'){const r=wish.map(byId).filter(Boolean);body=r.length?`<div class="grid colgrid">${r.map(card).join('')}</div>`:'<div class="nores">Your wishlist is empty.</div>'}
 if(tab==='addresses'){const last=orders[0];body=last?`<div class="ordc"><div class="h"><b>Default address</b></div><div class="b" style="line-height:1.7;color:var(--muted)">${esc(last.customer.name)}<br>${esc(last.ship.addr)}, ${esc(last.ship.city)} ${esc(last.ship.pin)}<br>${esc(last.ship.country)}</div></div>`:'<div class="nores">Addresses you use at checkout are saved here.</div>'}
 if(tab==='profile')body=`<div class="card2"><div class="fl"><div class="f full"><input id="pn2" value="${esc(user.name)}" placeholder="Full name"></div><div class="f full"><input value="${esc(user.email)}" disabled></div></div><button class="btn dark" id="ps" style="margin-top:16px">Save</button> <button class="btn ghost" id="so2" style="margin-top:16px">Sign out</button></div>`;
 app.innerHTML=crumbs([['Account']])+`<div class="wrap page"><p class="caps gold">My account</p><h1 class="ptitle">Hello, ${esc(user.name.split(' ')[0])}</h1><div class="acctgrid"><nav class="acctnav">${tabs.map(t=>`<button data-t="${t[0]}" aria-current="${t[0]===tab}">${t[1]}</button>`).join('')}</nav><div>${body}</div></div></div>`;
 $$('[data-t]').forEach(b=>b.onclick=()=>{location.hash='#/account/'+b.dataset.t});
 const ps=$('#ps');if(ps){ps.onclick=()=>{user.name=$('#pn2').value.trim()||user.name;HT.write(HT.K.user,user);toast('Saved')};$('#so2').onclick=()=>{user=null;try{localStorage.removeItem(HT.K.user)}catch(e){}toast('Signed out');location.hash='#/'}}}

/* ---------- INFO PAGES ---------- */
const PAGES={
 about:['Our story',()=>`<div class="atelier" style="margin:30px 0 0"><div class="ph"><img src="${im('e3')}" alt=""></div><div class="attext"><img class="mono" src="img/logo.png" alt="Zaaina Jewelss" style="width:170px;height:auto;margin-bottom:22px"><p class="caps gold">Luxury you can trust</p><h2>Heritage, <em>made modern</em></h2><p>Zaaina Jewelss makes bridal and heirloom polki jewellery in Chhatarpur, New Delhi. Heritage-inspired pieces with a modern line, designed for the grandeur of every occasion.</p><p>Every piece is crafted by hand, from the first sketch to the last pearl.</p><a class="btn dark" href="#/appointment">Book a viewing</a></div></div>`],
 shipping:['Shipping',()=>`<div class="richtext"><h2>Within India</h2><ul><li>Fully insured shipping is free on orders above ${money(HT.settings().ship.freeAbove)}, otherwise ${money(HT.settings().ship.standard)}.</li><li>Express insured shipping is ${money(HT.settings().ship.express)}.</li><li>Collecting from the Chhatarpur store is free.</li></ul><h2>Made to order</h2><p>Each piece is made after you order. The timeline is confirmed with you. <span class="tbd">to confirm</span></p><h2>International</h2><p>We ship worldwide. International rates and duties are quoted by the store after you order.</p></div>`],
 returns:['Returns & exchanges',()=>`<div class="richtext"><p>Our jewellery is made to order. Terms for resizing, exchanges and returns are shared at the time of order. <span class="tbd">policy to confirm with the store</span></p><p>If something is not right when your piece arrives, call or message the store within 48 hours with photos.</p></div>`],
 'size-guide':['Ring size guide',()=>`<div class="richtext"><p>Indian ring sizes with inner diameter. <span class="tbd">store to confirm</span> We confirm your size on WhatsApp, or you can be measured at the store.</p><table class="sizes"><tr><th>Size</th><th>Inner diameter</th></tr>${[['10','16.5 mm'],['12','17.3 mm'],['14','18.1 mm'],['16','18.9 mm']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>`],
 contact:['Contact',()=>`<div class="richtext"><p>The store replies fastest by phone or WhatsApp.</p><p><a class="btn dark" href="tel:+919811028155">Call +91 98110 28155</a></p><p><a class="link" target="_blank" rel="noopener" href="https://wa.me/${WA}">WhatsApp</a> <span class="tbd">number to confirm</span></p><p>Store: Regency One, Chhatarpur, New Delhi. <span class="tbd">exact address to confirm</span></p></div>`]};
function infoPage(slug){const pg=PAGES[slug];if(!pg){app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Page not found</h1></div>';return}document.title=pg[0]+' | Zaaina Jewelss';
 app.innerHTML=crumbs([[pg[0]]])+`<div class="wrap page"><p class="caps gold">Zaaina Jewelss</p><h1 class="ptitle">${pg[0]}</h1>${pg[1]()}</div>`}
function apptPage(){document.title='Book an appointment | Zaaina Jewelss';app.innerHTML=`<section class="appt-sec" style="margin-top:0"><div class="form"><p class="caps gold">Private viewing</p><h2>Book an <em>appointment</em></h2><p class="sub">Visit the store in Chhatarpur, or set up a video call if you're outside Delhi. We confirm every slot on WhatsApp.</p>${apptForm()}</div><div class="ph"><img src="${im('e5')}" alt=""></div></section>`;bindAppt()}

/* ---------- router ---------- */
const routes=[[/^\/?$/,home],[/^\/shop(?:\/([\w-]+))?$/,shop],[/^\/product\/([\w-]+)$/,product],[/^\/cart$/,cartPage],[/^\/checkout$/,checkout],[/^\/order\/([\w-]+)$/,orderPage],[/^\/account(?:\/(\w+))?$/,account],[/^\/track$/,track],[/^\/wishlist$/,wishlist],[/^\/search$/,searchPage],[/^\/page\/([\w-]+)$/,infoPage],[/^\/appointment$/,apptPage]];
function render(){closeLayers();closeM();const h=location.hash.slice(1)||'/';const [path,qs]=h.split('?');const q=Object.fromEntries(new URLSearchParams(qs||''));
 document.body.classList.remove('pdpm');document.body.classList.toggle('co-mode',path==='/checkout');if(window.__scrubOff){window.__scrubOff();window.__scrubOff=null}window.__home=(path==='/');document.body.classList.toggle('onhero',path==='/'&&scrollY<60);
 for(const [re,fn] of routes){const m=path.match(re);if(m){try{fn(m[1],q)}catch(e){console.error(e);app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Something went wrong</h1><a class="btn dark" href="#/">Back home</a></div>'}if(path!=='/checkout')window.scrollTo(0,0);return}}
 app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Page not found</h1><a class="btn dark" href="#/">Back home</a></div>'}
window.addEventListener('hashchange',render);
window.addEventListener('scroll',()=>{const sc=document.getElementById('scrub');const lim=sc?sc.offsetHeight-innerHeight*.5:60;document.body.classList.toggle('onhero',!!window.__home&&scrollY<lim)},{passive:true});
window.addEventListener('storage',()=>{cart=HT.read(HT.K.cart,[]);wish=HT.read(HT.K.wish,[]);badges()});
badges();renderBag();render();
})();
