/* Zaaina Jewelss: shared data layer for the website, the app and the admin panel.
   Everything lives in localStorage so an order placed on the shop or in the app shows up in the admin (same origin). Keys are prefixed "zj1_".
   DATA NOTES: the photographs come from the label's own Instagram. Piece NAMES, descriptions and PRICES are concept values written for this demo (polki and kundan pieces from Rs 98,000 to Rs 8,45,000, set against nearby heritage jewellers) and are NOT Zaaina's real catalogue. Lead times, shipping, stock policy and the seed orders / customers are made up for the demo. */
(function(){
const K={products:'zj1_products',orders:'zj1_orders',customers:'zj1_customers',appts:'zj1_appts',coupons:'zj1_coupons',settings:'zj1_settings',news:'zj1_news',cart:'zj1_cart',wish:'zj1_wish',user:'zj1_user',seeded:'zj1_seed_v2',notes:'zj1_notes'};
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SIZES=['As shown'];
const CATS=[['necklaces','Necklace sets'],['chokers','Chokers'],['earrings','Earrings'],['rings','Rings'],['bracelets','Bracelets & pendants']];
const OCCASIONS=['Wedding','Reception','Sangeet','Engagement','Gifting'];
const STATUSES=['New','Confirmed','In production','Ready to ship','Shipped','Delivered','Cancelled'];

const RS=['10','12','14','16'];
const P0=[
 {id:1,slug:'heritage-green-set',name:'Heritage Green Set',cat:'necklaces',coll:'Heritage collection',price:485000,a:'heritage',b:'m_green',colour:'Polki, emerald green, pearl drops',occ:['Wedding','Reception'],tag:'Heritage',blurb:'A broad polki collar hung with emerald-green enamel drops and pearl, with matching drop earrings. Made for the bride who wears her grandmother\'s sense of occasion.'},
 {id:2,slug:'rani-haar-set',name:'Rani Haar Set',cat:'necklaces',coll:'Heritage collection',price:845000,a:'rani',b:'m_haar',colour:'Layered kundan and green beads',occ:['Wedding'],tag:'Bridal',blurb:'Three layers of kundan, pearl and green beads falling to the waist, with earrings to match. The centrepiece of a bridal set.'},
 {id:3,slug:'emerald-bead-haar',name:'Emerald Bead Haar',cat:'necklaces',coll:'Bridal & heirloom',price:395000,a:'haar',b:'m_75',colour:'Emerald beads, gold, ruby',occ:['Wedding','Engagement'],tag:'Pink velvet signature',blurb:'Two strands of emerald beads ending in an antique-gold pendant set with ruby, sapphire and polki, finished with pearl drops.'},
 {id:4,slug:'jadau-pearl-choker',name:'Jadau Pearl Choker',cat:'chokers',coll:'Jewellery that tells your story',price:265000,a:'tales',b:'m_95',colour:'Antique gold, pearl',occ:['Wedding','Reception'],tag:'Heirloom',blurb:'An antique-gold choker with a cascade of pearl drops. Timeless elegance, modern you.'},
 {id:5,slug:'moti-emerald-choker',name:'Moti Emerald Choker',cat:'chokers',coll:'Elegance reimagined',price:220000,a:'moti',b:'m_100',colour:'Pearl, emerald, green beads',occ:['Engagement','Wedding'],tag:'New',blurb:'Rows of seed pearl and green beads around an emerald centre, with a pearl tassel. Tradition, designed for today.'},
 {id:6,slug:'polki-collar',name:'Polki Collar',cat:'chokers',coll:'Heritage collection',price:365000,a:'statement',b:null,colour:'Polki, pearl, antique gold',occ:['Wedding','Reception'],tag:'Statement',blurb:'Handcrafted pearl work above intricate polki settings, emerald green accents and an antique gold finish.'},
 {id:7,slug:'emerald-drop-choker',name:'Emerald Drop Choker',cat:'chokers',coll:'A touch of royalty',price:310000,a:'m_27',b:null,colour:'Emerald, polki',occ:['Reception','Sangeet'],tag:'Statement',blurb:'A fine polki line with emerald drops that rests at the collarbone and lifts any outfit.'},
 {id:8,slug:'moonlit-choker',name:'Moonlit Choker',cat:'chokers',coll:'Adorned in opulence',price:285000,a:'m_21',b:null,colour:'Polki, white stones',occ:['Wedding','Engagement'],tag:'Bridal',blurb:'A luminous choker of white polki and fine stone work, worn here against deep red.'},
 {id:9,slug:'mor-jhumka',name:'Mor Jhumka',cat:'earrings',coll:'Earrings',price:135000,a:'peacock',b:null,colour:'Peacock motif, enamel, polki',occ:['Wedding','Sangeet'],tag:'New',blurb:'A peacock in enamel and polki that frames the face. Light enough to wear all evening.'},
 {id:10,slug:'chandbali-pair',name:'Chandbali Pair',cat:'earrings',coll:'Heritage collection',price:165000,a:'m_101',b:null,colour:'Green drops, polki',occ:['Wedding','Reception'],tag:'Heritage',blurb:'Large crescent chandbalis with green drops and polki, made to be seen across the room.'},
 {id:11,slug:'mint-polki-ring',name:'Mint Polki Ring',cat:'rings',coll:'Timeless elegance',price:98000,a:'ring',b:null,colour:'Mint stone, polki, gold',occ:['Engagement','Gifting'],tag:'Heirloom',ring:true,blurb:'A pale mint stone ringed by polki in a gold setting. A cocktail ring with the weight of an heirloom.'},
 {id:12,slug:'emerald-halo-ring',name:'Emerald Halo Ring',cat:'rings',coll:'A statement of emerald elegance',price:125000,a:'emerald_ring',b:null,colour:'Emerald, diamond-cut halo',occ:['Engagement','Gifting'],tag:'New',ring:true,blurb:'An emerald in a star-cut halo, set by hand. Shown in the workshop, next to its pencil sketch.'},
 {id:13,slug:'ruby-kada-stack',name:'Ruby Kada Stack',cat:'bracelets',coll:'Intricately exquisite',price:175000,a:'kada',b:null,colour:'Gold bangles, ruby, polki',occ:['Wedding','Sangeet'],tag:'Bridal',blurb:'Stacked gold bangles and a polki kada with ruby, shown with two statement rings.'},
 {id:14,slug:'emerald-drop-pendant',name:'Emerald Drop Pendant',cat:'bracelets',coll:'Gifting',price:145000,a:'pendant',b:null,colour:'Emerald chain, pearl drop',occ:['Gifting','Engagement'],tag:'Gift',blurb:'A fine emerald chain with a polki and pearl drop pendant. A gift she will keep.'}
];
P0.forEach(p=>{p.sku='ZJ-'+String(p.id).padStart(3,'0');p.published=true;p.sizes=p.ring?RS:['As shown'];p.mto=true;p.weeks=p.ring?'3 to 4':'4 to 6';p.stock=null});

const COUPONS0=[
 {code:'WELCOME5',type:'percent',value:5,min:90000,active:true,uses:0,note:'5% off your first piece'},
 {code:'ZAAINA2026',type:'flat',value:5000,min:200000,active:true,uses:0,note:'Rs 5,000 off orders above Rs 2,00,000'},
 {code:'FREESHIP',type:'ship',value:0,min:0,active:false,uses:0,note:'Free shipping'}
];
const SETTINGS0={name:'Zaaina Jewelss',email:'orders@zaainajewelss.demo',phone:'+91 98110 28155',address:'Regency One, Chhatarpur, New Delhi (exact shop number to confirm)',
 ship:{freeAbove:100000,standard:0,express:2500,pickup:0},advancePct:50,gst:'Prices include GST (to confirm)',currency:'INR',
 payments:{upi:true,card:true,netbanking:true,cod:false},tz:'Asia/Kolkata'};

/* seeded PRNG so the demo data is stable */
function rng(seed){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
const NAMES=['Aanya Kapoor','Ishita Malhotra','Meera Sethi','Tanya Arora','Riya Chawla','Simran Bedi','Kritika Anand','Naina Khanna','Prisha Bansal','Avni Gupta','Sara Mehra','Diya Oberoi','Kiara Sood','Mahi Luthra','Anika Dhawan','Zoya Rastogi','Tara Bhasin','Ira Sahni','Vanya Jain','Myra Taneja','Sneha Verma','Pooja Nagpal','Ritika Suri','Jasleen Gill','Aditi Rao'];
const CITIES=[['New Delhi','Delhi','110074'],['Gurugram','Haryana','122001'],['Noida','Uttar Pradesh','201301'],['Jaipur','Rajasthan','302001'],['Chandigarh','Chandigarh','160017'],['Mumbai','Maharashtra','400050'],['Ludhiana','Punjab','141001'],['Kolkata','West Bengal','700019'],['Hyderabad','Telangana','500034'],['Dubai','UAE','00000'],['London','UK','W1U 8EW'],['Toronto','Canada','M5V 2T6']];
function seed(){
 const r=rng(20261202),now=Date.now(),D=864e5,orders=[],cust={};
 let n=1041;
 for(let i=0;i<58;i++){
  const age=Math.floor(Math.pow(r(),.9)*58);               // days ago
  const t=now-age*D-Math.floor(r()*D*.9);
  const nm=NAMES[Math.floor(r()*NAMES.length)],c=CITIES[Math.floor(r()*CITIES.length)];
  const k=1+(r()<.18?1:0),items=[];
  for(let j=0;j<k;j++){const p=P0[Math.floor(r()*P0.length)];if(items.some(x=>x.pid===p.id))continue;
   const size=p.sizes[Math.floor(r()*p.sizes.length)];items.push({pid:p.id,name:p.name,size,qty:1,price:p.price,img:p.a,mto:p.mto})}
  const sub=items.reduce((a,b)=>a+b.price*b.qty,0);
  const intl=['UAE','UK','Canada'].includes(c[1]);
  const method=intl?'International':(r()<.2?'Express':(r()<.15?'Studio pickup':'Standard'));
  const fee=sub>=100000&&method==='Standard'?0:(method==='Express'?2500:method==='Studio pickup'?0:(intl?0:1500));
  const code=r()<.15&&sub>=90000?'WELCOME5':'';const disc=code?Math.round(sub*.05):0;
  const total=sub-disc+fee;
  const hasMto=items.some(x=>x.mto);
  let status;
  if(age>30)status=r()<.08?'Cancelled':'Delivered';
  else if(age>18)status=r()<.7?'Delivered':'Shipped';
  else if(age>10)status=['Shipped','In production','Ready to ship','Delivered'][Math.floor(r()*4)];
  else if(age>3)status=['In production','Confirmed','Ready to ship'][Math.floor(r()*3)];
  else status=['New','New','Confirmed'][Math.floor(r()*3)];
  if(!hasMto&&status==='In production')status='Confirmed';
  const advance=hasMto&&status!=='Delivered'&&status!=='Cancelled'&&status!=='Shipped'&&r()<.7;
  const payStatus=status==='Cancelled'?'Refunded':(advance?'Advance paid':(status==='New'&&r()<.2?'Pending':'Paid'));
  const paid=payStatus==='Paid'?total:payStatus==='Advance paid'?Math.round(total*.5):payStatus==='Refunded'?0:0;
  const method2=['UPI','UPI','Card','Netbanking','Card'][Math.floor(r()*5)];
  const tl=[{s:'New',t}];
  const idx=STATUSES.indexOf(status);
  if(status==='Cancelled'){tl.push({s:'Cancelled',t:t+D*1.2})}
  else for(let q=1;q<=idx;q++)tl.push({s:STATUSES[q],t:t+q*D*(1+r()*2)});
  const email=nm.toLowerCase().replace(' ','.')+'@example.com',phone='+91 9'+String(100000000+Math.floor(r()*899999999)).slice(0,9);
  orders.push({id:'ZJ-'+(n+i),created:t,status,items,customer:{name:nm,email,phone},ship:{addr:(10+Math.floor(r()*80))+', Sample Street',city:c[0],state:c[1],pin:c[2],country:intl?c[1]:'India',method,fee},
   subtotal:sub,discount:disc,code,total,pay:{method:method2,status:payStatus,paid,advancePct:advance?50:0},notes:'',tracking:['Shipped','Delivered'].includes(status)?'DEMO'+Math.floor(1e7+r()*9e7):'',timeline:tl,demo:true});
  const c0=cust[email]||(cust[email]={email,name:nm,phone,city:c[0],since:t,marketing:r()<.7,demo:true});
  c0.since=Math.min(c0.since,t);
 }
 orders.sort((a,b)=>b.created-a.created);
 const appts=[];const base=new Date();base.setHours(0,0,0,0);
 [['Aanya Kapoor','Wedding / bridal',1,'12:00'],['Meera Sethi','Reception',2,'14:00'],['Riya Chawla','Sangeet',2,'16:00'],['Naina Khanna','Wedding / bridal',4,'12:00'],['Zoya Rastogi','Video call',5,'18:00'],['Avni Gupta','Engagement',7,'14:00']].forEach(([nm,occ,d,tm],i)=>{
  const dt=new Date(base.getTime()+d*D);appts.push({id:'AP-'+(210+i),name:nm,phone:'+91 98'+(10000000+i*1234567),date:dt.toISOString().slice(0,10),time:tm,occasion:occ,note:'',status:i<3?'Confirmed':'Requested',created:now-i*D*.5,demo:true})});
 write(K.orders,orders);write(K.customers,Object.values(cust));write(K.appts,appts);write(K.products,P0);write(K.coupons,COUPONS0);write(K.settings,SETTINGS0);write(K.news,[{email:'guest1@example.com',t:now-5*D},{email:'guest2@example.com',t:now-2*D}]);write(K.seeded,1);
}
if(!read(K.seeded,0))seed();
const reset=()=>{[K.orders,K.customers,K.appts,K.products,K.coupons,K.settings,K.news,K.cart,K.wish,K.user,K.seeded,K.notes].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});seed()};
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const date=(t,o)=>new Date(t).toLocaleDateString('en-IN',o||{day:'numeric',month:'short',year:'numeric'});
const dtime=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
window.HT={K,read,write,SIZES,CATS,OCCASIONS,STATUSES,money,date,dtime,reset,
 products:()=>read(K.products,P0),saveProducts:v=>write(K.products,v),
 orders:()=>read(K.orders,[]),saveOrders:v=>write(K.orders,v),
 customers:()=>read(K.customers,[]),saveCustomers:v=>write(K.customers,v),
 appts:()=>read(K.appts,[]),saveAppts:v=>write(K.appts,v),
 coupons:()=>read(K.coupons,COUPONS0),saveCoupons:v=>write(K.coupons,v),
 settings:()=>read(K.settings,SETTINGS0),saveSettings:v=>write(K.settings,v),
 catName:s=>(CATS.find(c=>c[0]===s)||[0,s])[1],
 inStock:p=>p.mto||Object.values(p.stock||{}).some(v=>v>0)};
})();
