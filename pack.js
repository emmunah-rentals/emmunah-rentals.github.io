/* Emmunah application pack: value + move-in estimate on the form, document upload after signing,
   and one merged PDF the applicant sends. Everything stays on the applicant's phone. */
(function(){
'use strict';
const PDFLIB_URL='https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';
const el=id=>document.getElementById(id);
const money=n=>{const [a,b]=Number(n).toFixed(2).split('.');return 'R'+a.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+'.'+b};
const FEES={admin:1500,facil:1000,depAdmin:385,key:250,vat:0.15,depX:1.5};

/* ---------- styles ---------- */
const css=`
.pk-val{background:var(--gt);border-radius:14px;padding:16px;margin:0 0 16px}
.pk-val h2{margin:0 0 8px;font-size:18px}
.pk-val ul{margin:0;padding:0;list-style:none}
.pk-val li{padding:6px 0 6px 28px;position:relative;font-size:15px}
.pk-val li:before{content:"";position:absolute;left:4px;top:11px;width:12px;height:12px;border-radius:50%;background:var(--g)}
.pk-val li b{display:block}
.pk-est{margin-top:14px;background:var(--card);border-radius:12px;padding:12px 14px;box-shadow:var(--sh)}
.pk-est table{width:100%;border-collapse:collapse;font-size:14.5px}
.pk-est td{padding:4px 0}.pk-est td:last-child{text-align:right;white-space:nowrap}
.pk-est tr.t td{border-top:1px solid var(--hair2);font-weight:700;padding-top:8px}
.pk-est tr.now td{color:var(--g2);font-weight:600}
.pk-disc{font-size:12.5px;color:var(--ink2);margin:10px 0 0;line-height:1.4}
.pk-slot{border:1px solid var(--hair2);border-radius:12px;padding:12px 14px;margin:0 0 10px;background:var(--card)}
.pk-slot.ok{border-color:var(--g);background:var(--gt)}
.pk-slot .hd{display:flex;justify-content:space-between;align-items:center;gap:10px}
.pk-slot .nm{font-weight:600;font-size:15.5px}
.pk-slot .hint{font-size:13px;color:var(--ink2);margin-top:2px}
.pk-slot .st{font-size:12.5px;font-weight:600;color:var(--ink3);white-space:nowrap}
.pk-slot.ok .st{color:var(--g2)}
.pk-add{display:inline-block;margin-top:10px;padding:9px 14px;border-radius:10px;border:1px solid var(--g);color:var(--g2);font-weight:600;font-size:14.5px;background:#fff;cursor:pointer}
.pk-files{margin:8px 0 0;padding:0;list-style:none;font-size:13.5px}
.pk-files li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid var(--hair)}
.pk-files li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pk-files button{border:0;background:none;color:var(--red);font-size:13px;cursor:pointer;padding:0 2px}
.pk-msg{font-size:14px;margin:10px 0 0}
.pk-msg.warn{color:var(--amber)}
.pk-step{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--g2);margin:20px 0 4px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- 1. value + estimate on the form ---------- */
function estimate(rent){
  const dep=rent*FEES.depX, fees=FEES.admin+FEES.facil+FEES.depAdmin, vat=fees*FEES.vat;
  return {dep,rent,admin:FEES.admin,facil:FEES.facil,depAdmin:FEES.depAdmin,key:FEES.key,vat,total:dep+rent+fees+FEES.key+vat};
}
const valCard=document.createElement('section');
valCard.className='pk-val';valCard.id='pkvalue';
function feeNow(){try{return isCo()?750:120}catch(e){return 120}}
function renderValue(){
  let p=null;try{p=curProp()}catch(e){}
  let est='';
  if(p&&p.p){
    const e=estimate(p.p);
    est=`<div class="pk-est"><table>
<tr class="now"><td>Today: credit check fee</td><td>${money(feeNow())}</td></tr>
<tr><td colspan="2" style="padding-top:10px;font-weight:600;text-align:left">Estimated move-in costs if approved</td></tr>
<tr><td>Deposit (1.5 &times; rent)</td><td>${money(e.dep)}</td></tr>
<tr><td>First month&rsquo;s rent</td><td>${money(e.rent)}</td></tr>
<tr><td>Admin fee</td><td>${money(e.admin)}</td></tr>
<tr><td>Agent facilitation fee</td><td>${money(e.facil)}</td></tr>
<tr><td>Deposit admin charge</td><td>${money(e.depAdmin)}</td></tr>
<tr><td>Key deposit</td><td>${money(e.key)}</td></tr>
<tr><td>VAT on fees</td><td>${money(e.vat)}</td></tr>
<tr class="t"><td>Estimated total before move-in</td><td>${money(e.total)}</td></tr>
</table>
<p class="pk-disc"><b>This is an estimate, not your final quote.</b> Your final amount depends on your rental application, your credit check and the landlord&rsquo;s approval. The deposit can change after screening. The credit check fee is non-refundable.</p></div>`;
  } else {
    est=`<div class="pk-est"><table><tr class="now"><td>Today: credit check fee</td><td>${money(feeNow())}</td></tr></table>
<p class="pk-disc">Choose a property above to see the standard move-in estimate. <b>Your final quote depends on your rental application and credit check.</b> The credit check fee is non-refundable.</p></div>`;
  }
  valCard.innerHTML=`<h2>What your ${money(feeNow())} gets you</h2>
<ul>
<li><b>A real answer, fast</b>We run your TPN credit check and screen your application, so you know where you stand instead of waiting on maybe.</li>
<li><b>Your place in the queue</b>Complete applications with documents and proof of payment are screened first. Incomplete ones wait.</li>
<li><b>No surprises</b>You see the full move-in cost below before you pay a cent, and your agent guides you from viewing to keys.</li>
<li><b>Done from your phone</b>Fill in, sign, add your documents and send it all as one file. About 10 minutes.</li>
</ul>${est}`;
}
function placeValue(){
  const pc=el('propcard'); if(!pc)return;
  const sec=pc.closest('section'); if(sec&&sec.parentNode)sec.parentNode.insertBefore(valCard,sec.nextSibling);
  renderValue();
  const prop=el('prop'); if(prop)prop.addEventListener('change',()=>setTimeout(renderValue,0));
  const ty=el('astype'); if(ty)ty.addEventListener('click',()=>setTimeout(()=>{renderValue();renderSlots()},0));
}

/* ---------- 2. documents after signing ---------- */
const SLOTS=[
  {k:'signed',nm:'Your signed form',hint:'A clear photo or scan of the printed form, signed on every page.',handOnly:true},
  {k:'pop',nm:'Proof of payment (credit check fee)',hint:'The POP for the fee above. We can only run your check once this is in.'},
  {k:'id',nm:'ID copy',coNm:'Company registration (CIPC) + director ID',hint:'Both sides of a smart card ID.',coHint:'CIPC documents and the ID of the director signing.'},
  {k:'pay',nm:'Latest 3 months’ payslips',coNm:'Proof of income',hint:'One for each of the last 3 months.',coHint:'Latest management accounts or 3 months of company income.'},
  {k:'bank',nm:'Latest 3 months’ bank statements',hint:'Stamped or downloaded from your banking app. Must show your salary going in.'},
  {k:'por',nm:'Proof of residence',hint:'A utility bill, account statement or letter not older than 3 months.'}
];
const FILES={};SLOTS.forEach(s=>FILES[s.k]=[]);
const TYPEOF={signed:'application',pop:'pop',id:'id',pay:'payslip',bank:'bank',por:'proof'};
const docCard=document.createElement('div');docCard.id='pkdocs';
function isHand(){try{return MODE==='hand'}catch(e){return false}}
function activeSlots(){return SLOTS.filter(s=>!s.handOnly||isHand())}
function slotName(s){let co=false;try{co=isCo()}catch(e){}return co&&s.coNm?s.coNm:s.nm}
function slotHint(s){let co=false;try{co=isCo()}catch(e){}return co&&s.coHint?s.coHint:s.hint}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function renderSlots(){
  const box=el('pkslots'); if(!box)return;
  box.innerHTML=activeSlots().map(s=>{
    const f=FILES[s.k], ok=f.length>0;
    return `<div class="pk-slot${ok?' ok':''}" data-k="${s.k}"><div class="hd"><div><div class="nm">${esc(slotName(s))}</div><div class="hint">${esc(slotHint(s))}</div></div><div class="st">${ok?'Added ✓':'Needed'}</div></div>
${f.length?`<ul class="pk-files">${f.map((x,i)=>`<li><span>${esc(x.name)}</span><button type="button" data-rm="${i}">Remove</button></li>`).join('')}</ul>`:''}
<label class="pk-add">${ok?'+ Add another page':'+ Add photo or PDF'}<input type="file" accept="image/*,application/pdf" multiple hidden></label></div>`;
  }).join('');
  box.querySelectorAll('.pk-slot').forEach(d=>{
    const k=d.dataset.k;
    d.querySelector('input').addEventListener('change',e=>{FILES[k].push(...e.target.files);renderSlots();resetPack()});
    d.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{FILES[k].splice(+b.dataset.rm,1);renderSlots();resetPack()}));
  });
  const n=activeSlots().filter(s=>FILES[s.k].length).length, all=activeSlots().length;
  const c=el('pkcount'); if(c)c.textContent=n+' of '+all+' added';
}
let PACK=null;
function resetPack(){PACK=null;const b=el('pkbtn');if(b)b.textContent='Send my application pack';const m=el('pkmsg');if(m){m.textContent='';m.className='pk-msg'}}

function placeDocs(){
  const sv=el('sendview'); if(!sv)return;
  const card=sv.querySelector('section.card')||sv;
  /* hide the old "attach these in WhatsApp" list and the separate share button */
  const ol=card.querySelector('ol.next'); if(ol){const h=ol.previousElementSibling,p=ol.nextElementSibling;ol.style.display='none';if(h&&h.tagName==='H2')h.style.display='none';if(p&&p.tagName==='P')p.style.display='none'}
  const sw=el('sharewrap'); if(sw)sw.setAttribute('hidden','');
  const pay=card.querySelector('.paybox');
  docCard.innerHTML=`<div class="pk-step">Step 2 &middot; Add your documents</div>
<p class="sub" style="margin:0 0 10px">Add each one below (photos or PDFs). We put them together with your signed application into <b>one file</b>, so nothing gets lost. <span id="pkcount" style="font-weight:600"></span></p>
<div id="pkslots"></div>
<div class="pk-step">Step 3 &middot; Send it</div>
<p class="sub" style="margin:0 0 10px">Tap below and choose <b>WhatsApp</b>, then your chat with your agent. It sends as one PDF.</p>
<button class="btn pri" type="button" id="pkbtn">Send my application pack</button>
<p class="pk-msg" id="pkmsg"></p>
<div style="height:14px"></div>`;
  const wa=el('wa');
  if(pay){
    const s1=document.createElement('div');s1.className='pk-step';s1.innerHTML='Step 1 &middot; Pay the credit check fee';
    const lead=el('sendlead'); const anchor=lead?lead.nextSibling:card.firstChild;
    card.insertBefore(s1,anchor); card.insertBefore(pay,anchor); card.insertBefore(docCard,anchor);
  } else if(wa){card.insertBefore(docCard,wa)}
  /* WhatsApp text message becomes a backup option */
  if(wa){wa.classList.remove('pri');wa.classList.add('sec');const t=document.createElement('p');t.className='fine';t.style.margin='0 0 8px';t.textContent='Other ways to send:';card.insertBefore(t,wa)}
  el('pkbtn').addEventListener('click',sendPack);
  /* refresh when the page shows this view again */
  new MutationObserver(()=>{if(sv.style.display==='block'){renderSlots();const t=el('sendtitle');if(t&&!isHand())t.textContent='Signed. Three quick steps left.';const l=el('sendlead');if(l&&!isHand())l.innerHTML='Pay the fee, add your documents, and send everything as one file.'}}).observe(sv,{attributes:true,attributeFilter:['style']});
  const done=el('done'); if(done)done.addEventListener('click',()=>{SLOTS.forEach(s=>FILES[s.k]=[]);resetPack();renderSlots()});
  const edit=el('edit'); if(edit)edit.addEventListener('click',resetPack);
  renderSlots();
}

/* ---------- 3. build one PDF ---------- */
function loadPdfLib(){
  if(window.PDFLib)return Promise.resolve();
  return new Promise((res,rej)=>{const s=document.createElement('script');s.src=PDFLIB_URL;s.onload=res;s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s)});
}
const win=t=>String(t).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa0-\xff]/g,'');
function fileToImage(file){
  return new Promise((res,rej)=>{const u=URL.createObjectURL(file),img=new Image();img.onload=()=>{res({img,u})};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};img.src=u});
}
async function imageJpeg(file){
  const {img,u}=await fileToImage(file);
  const max=1800, sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
  const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.74));
  return {bytes:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height};
}
function applicantName(){try{return (el('first').value+' '+el('last').value).trim()}catch(e){return ''}}
function packName(){
  let p=null;try{p=curProp()}catch(e){}
  const nm=applicantName().replace(/[^\w \-]/g,'').trim()||'Applicant';
  let lead='Emmunah';
  if(p){const sub=(p.t.split(' · ')[1]||'').replace(/[^\w \-]/g,'').trim();lead=(sub?sub+' ':'')+String(p.n).slice(-6)}
  return lead+' - '+nm+' - Rental application pack.pdf';
}
async function buildPack(){
  await loadPdfLib();
  const {PDFDocument,StandardFonts,rgb}=window.PDFLib;
  const out=await PDFDocument.create(), font=await out.embedFont(StandardFonts.Helvetica), bold=await out.embedFont(StandardFonts.HelveticaBold);
  const A4=[595.28,841.89], extras=[], contents=[];
  let p=null;try{p=curProp()}catch(e){}
  const cover=out.addPage(A4);
  let y=780;
  const line=(t,f,s,c)=>{cover.drawText(win(t),{x:50,y,size:s||11,font:f||font,color:c||rgb(.1,.1,.1)});y-=(s||11)+8};
  line('Emmunah Real Estate',bold,20,rgb(.12,.48,.27));
  line('Rental application pack',bold,15);y-=6;
  line('Applicant: '+(applicantName()||'-'));
  line('Property: '+(p?p.t+' (#'+p.n+')':(el('other')&&el('other').value)||'-'));
  if(p&&p.p)line('Rent: '+money(p.p)+' per month');
  let tel='';try{tel=el('cell')?el('cell').value:''}catch(e){} if(tel)line('Cell: '+tel);
  const d=new Date();line('Sent: '+d.toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));
  y-=10;line('Contents',bold,13);
  const contentsY=y;
  const label=(pg,t)=>{pg.drawRectangle({x:0,y:pg.getHeight()-22,width:pg.getWidth(),height:22,color:rgb(1,1,1),opacity:.85});pg.drawText(win(t),{x:14,y:pg.getHeight()-15,size:8.5,font:bold,color:rgb(.12,.48,.27)})};
  /* hidden tag on every page so the agent suite can sort the pack: [[EMMPACK|type|fNofM|pNofM]] */
  const tag=(pg,type,f,n,p,m)=>pg.drawText('[[EMMPACK|'+type+'|f'+f+'of'+n+'|p'+p+'of'+m+']]',{x:pg.getWidth()-170,y:pg.getHeight()-9,size:3,font,color:rgb(1,1,1)});
  tag(cover,'cover',0,0,1,1);
  /* signed application first */
  let blob=null;try{blob=PDFBLOB}catch(e){}
  if(blob&&!isHand()){
    try{const src=await PDFDocument.load(await blob.arrayBuffer());const pgs=await out.copyPages(src,src.getPageIndices());pgs.forEach((pg,k)=>{out.addPage(pg);tag(pg,'application',1,1,k+1,pgs.length)});contents.push(['Signed rental application',pgs.length+' page'+(pgs.length>1?'s':''),true])}
    catch(e){contents.push(['Signed rental application','could not add',false])}
  }
  for(const s of activeSlots()){
    const files=FILES[s.k], name=slotName(s), ty=TYPEOF[s.k];
    if(!files.length){contents.push([name,'MISSING',false]);continue}
    let pages=0;
    for(let i=0;i<files.length;i++){
      const f=files[i], tg=name+(files.length>1?' ('+(i+1)+' of '+files.length+')':'');
      const isPdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);
      try{
        if(isPdf){
          const src=await PDFDocument.load(await f.arrayBuffer());
          const pgs=await out.copyPages(src,src.getPageIndices());pgs.forEach((pg,k)=>{out.addPage(pg);label(pg,tg);tag(pg,ty,i+1,files.length,k+1,pgs.length)});pages+=pgs.length;
        } else {
          const j=await imageJpeg(f), im=await out.embedJpg(j.bytes), pg=out.addPage(A4);
          const m=36, top=30, sc=Math.min((A4[0]-2*m)/j.w,(A4[1]-2*m-top)/j.h);
          pg.drawImage(im,{x:(A4[0]-j.w*sc)/2,y:(A4[1]-top-j.h*sc)/2,width:j.w*sc,height:j.h*sc});label(pg,tg);tag(pg,ty,i+1,files.length,1,1);pages++;
        }
      }catch(err){
        /* locked bank statements and odd formats go along as separate files */
        extras.push(f);
        const pg=out.addPage(A4);label(pg,tg);tag(pg,ty,i+1,files.length,1,1);
        pg.drawText(win(tg),{x:50,y:760,size:13,font:bold});
        pg.drawText(win('"'+f.name+'" could not be joined into this pack'),{x:50,y:735,size:11,font});
        pg.drawText(win(/password|encrypt/i.test(String(err&&err.message))||isPdf?'(it is probably password-protected). It was sent as a separate file.':'It was sent as a separate file.'),{x:50,y:718,size:11,font});
        pages++;
      }
    }
    contents.push([name,files.length+' file'+(files.length>1?'s':'')+(extras.some(x=>files.includes(x))?' (incl. separate file)':''),true]);
  }
  y=contentsY;
  contents.forEach(([n,info,ok])=>{cover.drawText(win((ok?'[x] ':'[  ] ')+n),{x:56,y,size:11,font:ok?font:bold,color:ok?rgb(.1,.1,.1):rgb(.75,.2,.17)});cover.drawText(win(info),{x:380,y,size:10.5,font,color:ok?rgb(.4,.4,.4):rgb(.75,.2,.17)});y-=19});
  y-=14;
  cover.drawText(win('Prepared on the applicant\'s phone and sent directly to Emmunah Real Estate.'),{x:50,y,size:9,font,color:rgb(.45,.45,.45)});
  const bytes=await out.save();
  return {blob:new Blob([bytes],{type:'application/pdf'}),extras,missing:contents.filter(c=>!c[2]).map(c=>c[0])};
}
async function sendPack(){
  const b=el('pkbtn'),m=el('pkmsg');
  const missing=activeSlots().filter(s=>!FILES[s.k].length).map(slotName);
  if(missing.length&&!b.dataset.confirm){
    b.dataset.confirm='1';m.className='pk-msg warn';
    m.innerHTML='Still missing: <b>'+esc(missing.join(', '))+'</b>. We can only start screening once everything is in. Tap again to send what you have.';
    return;
  }
  delete b.dataset.confirm;
  try{
    if(!PACK){b.classList.add('busy');b.textContent='Putting your pack together…';m.className='pk-msg';m.textContent='This can take a few seconds.';PACK=await buildPack()}
  }catch(e){b.classList.remove('busy');b.textContent='Send my application pack';m.className='pk-msg warn';m.textContent='Something went wrong putting the pack together. Check your connection and try again.';return}
  b.classList.remove('busy');
  const name=packName(), files=[new File([PACK.blob],name,{type:'application/pdf'}),...PACK.extras];
  const mb=(PACK.blob.size/1048576).toFixed(1);
  try{
    if(navigator.canShare&&navigator.canShare({files})){
      await navigator.share({files,title:'Emmunah rental application pack'});
      b.textContent='Sent ✓ Send again';m.className='pk-msg';
      m.innerHTML='Check it arrived in your chat with your agent ('+mb+' MB'+(PACK.extras.length?' plus '+PACK.extras.length+' separate file'+(PACK.extras.length>1?'s':''):'')+').';
      return;
    }
  }catch(e){if(e&&e.name==='AbortError'){b.textContent='Send my application pack';m.textContent='';return}}
  /* no share sheet: save the file(s) */
  for(const f of files){try{await saveFile(f,f.name,m)}catch(e){try{const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000)}catch(_){}}}
  b.textContent='Saved ✓ Save again';m.className='pk-msg';
  m.innerHTML='Saved as <b>'+esc(name)+'</b> ('+mb+' MB). Open WhatsApp, tap 📎, then <b>Document</b>, and send it to your agent.';
}

function init(){placeValue();placeDocs()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
