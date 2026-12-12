const KEY="laundry-rumahan-v1";
const ST=["Antrian","Dicuci","Disetrika","Siap diambil","Selesai"];
let db={seq:0,orders:[],exp:[],user:"Admin",outlet:"Laundry Saya",svc:[
  {n:"Cuci + setrika",p:7000,u:"kg",d:2},{n:"Cuci saja",p:5000,u:"kg",d:2},
  {n:"Setrika saja",p:4000,u:"kg",d:1},{n:"Express (1 hari)",p:10000,u:"kg",d:1},
  {n:"Bedcover / selimut",p:25000,u:"pcs",d:3},{n:"Karpet",p:15000,u:"m",d:3}]};
try{const r=localStorage.getItem(KEY);if(r){const j=JSON.parse(r);if(j&&Array.isArray(j.orders)&&Array.isArray(j.svc)&&j.svc.length)db=Object.assign(db,j)}}catch(e){}
if(!Array.isArray(db.exp))db.exp=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
let tab="home",filter="all";
const $=s=>document.querySelector(s);
const rp=n=>"Rp"+Math.round(n).toLocaleString("id-ID");
const nf=n=>n.toLocaleString("id-ID",{maximumFractionDigits:1});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fd=iso=>new Date(iso).toLocaleDateString("id-ID",{day:"numeric",month:"short"});
const sod=d=>{d=new Date(d);d.setHours(0,0,0,0);return d.getTime()};
const late=x=>x.s<4&&sod(x.due)<=sod(new Date());
const F={all:()=>true,"0":x=>x.s===0,proc:x=>x.s===1||x.s===2,"3":x=>x.s===3,"4":x=>x.s===4,late};
const CH=[["all","Semua"],["0","Antrian"],["proc","Proses"],["3","Siap diambil"],["4","Selesai"],["late","Deadline"]];

function msg(x){return `Halo ${x.name}, cucian ${x.id} `+(x.s>=3?"sudah siap diambil.":`sedang dalam tahap ${ST[x.s].toLowerCase()}, target selesai ${fd(x.due)}.`)+` Total ${rp(x.total)}${x.paid?" (sudah lunas)":" (belum dibayar)"}. Terima kasih!`}
function waUrl(x){let n=x.hp.replace(/\D/g,"");if(n.startsWith("0"))n="62"+n.slice(1);else if(n.startsWith("8"))n="62"+n;return "https://wa.me/"+n+"?text="+encodeURIComponent(msg(x))}

function renderHome(){
  $("#hi").textContent="Hi, "+(me?me.name:"");
  $("#dt").textContent=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long"});
  $("#outlet").textContent=db.outlet;
  const o=db.orders,c=[0,1,2,3].map((_,i)=>o.filter([F["0"],F.proc,F["3"],F.late][i]).length);
  c.forEach((n,i)=>{const b=$("#b"+i);b.textContent=n;b.hidden=!n});
  const t=o.filter(x=>sod(x.in)===sod(new Date())),s=u=>t.filter(x=>x.u===u).reduce((a,x)=>a+x.qty,0);
  const cell=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
  $("#sum").innerHTML=cell(t.length,"Transaksi")+(OWN?cell(rp(t.reduce((a,x)=>a+x.total,0)),"Nominal")+cell(rp(t.filter(x=>x.paid).reduce((a,x)=>a+x.total,0)),"Pendapatan"):"")+cell(nf(s("kg"))+" kg","Kiloan")+cell(nf(s("pcs"))+" pcs","Satuan")+cell(nf(s("m"))+" meter","Meteran");
}
function renderTrx(){
  $("#chips").innerHTML=CH.map(([k,l])=>`<button class="chip" data-f="${k}" aria-pressed="${k===filter}">${l} (${db.orders.filter(F[k]).length})</button>`).join("");
  const q=$("#q").value.trim().toLowerCase();
  const rows=db.orders.filter(x=>F[filter](x)&&(!q||x.name.toLowerCase().includes(q)||x.id.toLowerCase().includes(q)))
    .sort((a,b)=>(a.s===4)-(b.s===4)||(a.s===4?new Date(b.in)-new Date(a.in):new Date(a.due)-new Date(b.due)));
  $("#list").innerHTML=rows.length?rows.map(x=>`<div class="card">
    <div class="t"><div><div class="name">${esc(x.name)}</div><div class="mut">${x.id}, masuk ${fd(x.in)}${x.by?`, oleh ${esc(x.by)}`:""}</div></div>
    <div style="text-align:right"><div class="price">${rp(x.total)}</div>${x.paid?'<span class="tag ok">Lunas</span>':'<span class="tag bad">Belum bayar</span>'}</div></div>
    <div class="mut" style="margin-top:6px">${esc(x.sv)}, ${x.qty} ${x.u}</div>
    <div class="mut"><b style="color:var(--ink)">${ST[x.s]}</b>${x.s<4?`, deadline ${fd(x.due)} ${late(x)?`<span class="tag bad">${sod(x.due)<sod(new Date())?"Terlambat":"Hari ini"}</span>`:""}`:""}</div>
    ${x.note?`<div class="mut">Catatan: ${esc(x.note)}</div>`:""}
    <div class="acts">
      ${x.s<4?`<button class="btn sm" data-act="next" data-id="${x.id}">Pindah ke ${ST[x.s+1]}</button>`:""}
      ${x.paid?"":`<button class="btn ghost sm" data-act="pay" data-id="${x.id}">Tandai lunas</button>`}
      ${x.hp?`<a class="btn ghost sm" href="${waUrl(x)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="btn ghost sm" data-act="copy" data-id="${x.id}">Salin pesan</button>`:""}
      <button class="btn ghost sm" data-act="edit" data-id="${x.id}">Ubah</button>${OWN?`<button class="btn ghost sm del" data-act="del" data-id="${x.id}">Hapus</button>`:""}</div></div>`).join(""):'<div class="none">Tidak ada transaksi di sini.</div>';
}
function renderRep(){
  const p=$("#per").value,now=new Date();let from=sod(now);
  if(p==="7")from-=6*864e5;else if(p==="m")from=sod(new Date(now.getFullYear(),now.getMonth(),1));
  const o=db.orders.filter(x=>sod(x.in)>=from),e=db.exp.filter(x=>sod(x.t)>=from);
  const inc=o.filter(x=>x.paid).reduce((a,x)=>a+x.total,0),ex=e.reduce((a,x)=>a+x.amt,0);
  const cell=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
  $("#rsum").innerHTML=cell(o.length,"Transaksi")+cell(rp(inc),"Pendapatan")+cell(rp(ex),"Pengeluaran")+cell(rp(inc-ex),"Laba bersih")+cell(rp(o.filter(x=>!x.paid).reduce((a,x)=>a+x.total,0)),"Belum dibayar");
  $("#elist").innerHTML=e.length?e.slice().reverse().map(x=>`<div class="row"><div>${esc(x.note)}<div class="mut">${fd(x.t)}</div></div><div style="text-align:right"><b>${rp(x.amt)}</b><br><button class="btn ghost sm" data-editexp="${x.id}">Ubah</button> <button class="btn ghost sm del" data-delexp="${x.id}">Hapus</button></div></div>`).join(""):'<div class="none">Belum ada pengeluaran pada periode ini.</div>';
}
function svcRows(){
  $("#svcs").innerHTML=db.svc.map((s,i)=>`<div class="srow">
    <input data-i="${i}" data-k="n" value="${esc(s.n)}" aria-label="Nama layanan">
    <input data-i="${i}" data-k="p" type="number" min="0" value="${s.p}" aria-label="Harga">
    <input data-i="${i}" data-k="d" type="number" min="0" value="${s.d}" aria-label="Hari pengerjaan">
    <select data-i="${i}" data-k="u" aria-label="Satuan">${["kg","pcs","m"].map(u=>`<option ${s.u===u?"selected":""}>${u}</option>`).join("")}</select>
    <button class="x" data-del="${i}" aria-label="Hapus layanan">×</button></div>`).join("");
}
function fillSvc(){
  const cur=$("#svc").value;
  $("#svc").innerHTML=db.svc.map((s,i)=>`<option value="${i}">${esc(s.n)} (${rp(s.p)}/${s.u})</option>`).join("");
  if(cur&&db.svc[cur])$("#svc").value=cur;preview();
}
let editId=null,oldSvc=null,editExp=null;function curSvc(){return $("#svc").value==="old"&&oldSvc?oldSvc:(db.svc[+$("#svc").value]||db.svc[0])}
let dlT=false;function setDl(){const s=curSvc(),d=new Date(Date.now()+s.d*864e5),p=n=>String(n).padStart(2,"0");if(!dlT)$("#dl").value=d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())}
function preview(){setDl();
  const s=curSvc();
  $("#qtyl").textContent=s.u==="kg"?"Berat (kg)":s.u==="m"?"Ukuran (meter)":"Jumlah (pcs)";
  $("#tot").textContent=rp(Math.max(0,s.p*(+$("#qty").value||0)-(+$("#ex").value||0)));
}
function customers(){
  const m={};
  db.orders.forEach(x=>{const k=x.name.toLowerCase(),c=m[k]||(m[k]={name:x.name,hp:"",n:0,tot:0});c.n++;c.tot+=x.total;if(x.hp)c.hp=x.hp});
  return Object.values(m).sort((a,b)=>b.n-a.n);
}
function render(){
  document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==tab);
  document.querySelectorAll("#nav button").forEach(b=>b.dataset.tab===tab?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  if(tab==="home")renderHome();else if(tab==="trx")renderTrx();else if(tab==="rep")renderRep();
}
function go(t,f){tab=t;if(f!==undefined)filter=f;render();window.scrollTo(0,0)}

document.addEventListener("click",e=>{
  const o=e.target.closest("[data-open]");
  if(o){const id=o.dataset.open;
    if(id==="dcus"){const c=customers();$("#cus").innerHTML=c.length?c.map(x=>`<div class="row"><div><b>${esc(x.name)}</b><div class="mut">${esc(x.hp||"Tanpa nomor")}</div></div><div style="text-align:right">${x.n}x transaksi<div class="mut">${rp(x.tot)}</div></div></div>`).join(""):'<div class="none">Belum ada pelanggan.</div>'}
    if(id==="dtrx"){editId=null;oldSvc=null;$("#f").reset();$("#ex").value=0;fillSvc();$("#dT").textContent="Tambah transaksi";dlT=false;setDl()}if(id==="dexp"){editExp=null;$("#fe").reset();$("#xT").textContent="Tambah pengeluaran"}if(id==="dtrx")$("#cl").innerHTML=customers().map(x=>`<option value="${esc(x.name)}">`).join("");
    $("#"+id).showModal();return}
  const c=e.target.closest("[data-close]");if(c){c.closest("dialog").close();return}
  const t=e.target.closest("[data-tab]");
  if(t){go(t.dataset.tab,t.dataset.f);return}
  const ch=e.target.closest(".chip");if(ch){filter=ch.dataset.f;renderTrx()}
});
$("#srch").onclick=()=>{go("trx","all");$("#q").focus()};
$("#q").addEventListener("input",renderTrx);
$("#per").addEventListener("change",renderRep);
$("#nama").addEventListener("change",()=>{const c=customers().find(x=>x.name.toLowerCase()===$("#nama").value.trim().toLowerCase());if(c&&!$("#hp").value)$("#hp").value=c.hp});
["svc","qty","ex"].forEach(id=>$("#"+id).addEventListener("input",preview));$("#dl").addEventListener("input",()=>{dlT=true});

$("#f").addEventListener("submit",e=>{
  e.preventDefault();
  const s=curSvc(),qty=+$("#qty").value;if(!(qty>0))return;const exv=+$("#ex").value||0;if(editId){const x=db.orders.find(o=>o.id===editId);if(x){const dd=new Date($("#dl").value+"T12:00:00");const same=x.sv===s.n&&x.qty===qty&&(x.ex||0)===exv;x.name=$("#nama").value.trim();x.hp=$("#hp").value.trim();x.sv=s.n;x.u=s.u;x.qty=qty;x.ex=exv;if(!same)x.total=Math.max(0,s.p*qty-exv);x.paid=$("#paid").checked;x.note=$("#note").value.trim();if(!isNaN(dd))x.due=dd.toISOString()}editId=null;save();render();$("#dtrx").close();return}
  const now=new Date();db.seq++;
  db.orders.push({id:"LD-"+String(db.seq).padStart(4,"0"),name:$("#nama").value.trim(),hp:$("#hp").value.trim(),sv:s.n,u:s.u,qty,
    ex:exv,total:Math.max(0,s.p*qty-exv),s:0,paid:$("#paid").checked,note:$("#note").value.trim(),by:me?me.name:"",in:now.toISOString(),due:(()=>{const d=new Date($("#dl").value+"T12:00:00");return(isNaN(d)?new Date(now.getTime()+s.d*864e5):d).toISOString()})()});
  save();e.target.reset();$("#ex").value=0;preview();render();$("#dtrx").close();
});
$("#fe").addEventListener("submit",e=>{
  e.preventDefault();
  if(editExp){const x=db.exp.find(y=>y.id===editExp);if(x){x.note=$("#en").value.trim();x.amt=+$("#ea").value}editExp=null}else db.exp.push({id:"E"+Date.now(),t:new Date().toISOString(),note:$("#en").value.trim(),amt:+$("#ea").value});
  save();e.target.reset();render();$("#dexp").close();
});
$("#list").addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const x=db.orders.find(o=>o.id===b.dataset.id);if(!x)return;
  const a=b.dataset.act;
  if(a==="edit"){openEdit(x.id);return}
  if(a==="copy"){
    const t=msg(x),done=()=>{b.textContent="Tersalin"};
    const fb=()=>{try{const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();done()}catch(_){b.textContent="Gagal menyalin"}};
    try{navigator.clipboard.writeText(t).then(done,fb)}catch(_){fb()}
    return;
  }
  if(a==="next"&&x.s<4)x.s++;
  else if(a==="pay")x.paid=true;
  else if(a==="del"){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Yakin hapus?";return}db.orders=db.orders.filter(o=>o!==x)}
  save();render();
});
$("#elist").addEventListener("click",e=>{const eb=e.target.closest("[data-editexp]");if(eb){const x=db.exp.find(y=>y.id===eb.dataset.editexp);if(x){editExp=x.id;$("#en").value=x.note;$("#ea").value=x.amt;$("#xT").textContent="Ubah pengeluaran";$("#dexp").showModal()}return}const b=e.target.closest("[data-delexp]");if(!b)return;
  if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Yakin hapus?";return}
  db.exp=db.exp.filter(x=>x.id!==b.dataset.delexp);save();render()});
$("#svcs").addEventListener("change",e=>{
  const t=e.target,i=t.dataset.i;if(i===undefined)return;const k=t.dataset.k;
  db.svc[i][k]=(k==="p"||k==="d")?Math.max(0,+t.value||0):t.value.trim()||db.svc[i][k];save();fillSvc();
});
$("#svcs").addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(!b||db.svc.length<2)return;db.svc.splice(+b.dataset.del,1);save();svcRows();fillSvc()});
$("#addsvc").onclick=()=>{db.svc.push({n:"Layanan baru",p:5000,u:"kg",d:2});save();svcRows();fillSvc()};
$("#on").value=db.outlet;

$("#on").addEventListener("change",e=>{db.outlet=e.target.value.trim()||"Laundry Saya";save();render()});

fillSvc();svcRows();
let me=null,OWN=false;const SK='laundry-session';
async function hp(pin,salt){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pin));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'p'+salt+pin}}
const okPin=p=>/^[0-9]{4,8}$/.test(p);
function authMode(){
  const setup=!db.users.length;
  document.body.classList.add('locked');$('#auth').hidden=false;
  $('#aT').textContent=setup?'Buat akun pemilik':'Masuk';
  $('#aS').textContent=setup?'Akun pertama menjadi pemilik. Akun pekerja bisa ditambah nanti.':'Pilih akun lalu masukkan PIN.';
  $('#aoR').hidden=!setup;$('#anR').hidden=!setup;$('#ap2R').hidden=!setup;$('#auR').hidden=setup;
  if(!setup)$('#au').innerHTML=db.users.map(u=>`<option value="${u.id}">${esc(u.name)} (${u.role==='owner'?'pemilik':'pekerja'})</option>`).join('');
  $('#ae').textContent='';$('#ap').value='';$('#ap2').value='';
}
function login(u){
  me=u;OWN=u.role==='owner';try{localStorage.setItem(SK,u.id)}catch(e){}
  document.body.classList.remove('locked');$('#auth').hidden=true;
  document.querySelectorAll('[data-owner]').forEach(el=>el.hidden=!OWN);
  ['on','svcs'].forEach(id=>$('#'+id).closest('.panel').hidden=!OWN);
  $('#me').textContent=me.name+' ('+(OWN?'pemilik':'pekerja')+')';
  $('#on').value=db.outlet;renderUsers();tab='home';render();window.scrollTo(0,0);
}
function logout(){me=null;OWN=false;try{localStorage.removeItem(SK)}catch(e){}authMode()}
function renderUsers(){
  $('#ulist').innerHTML=db.users.map(u=>`<div class="row"><div><b>${esc(u.name)}</b><div class="mut">${u.role==='owner'?'Pemilik':'Pekerja'}</div></div><div>${u.role==='worker'?`<button class="btn ghost sm del" data-du="${u.id}">Hapus</button>`:''}</div></div>`).join('');
}
$('#af').addEventListener('submit',async e=>{
  e.preventDefault();
  const pin=$('#ap').value,err=m=>{$('#ae').textContent=m};
  if(!okPin(pin))return err('PIN harus 4 sampai 8 angka.');
  if(!db.users.length){
    const n=$('#an').value.trim();
    if(!n)return err('Isi nama Anda.');
    if(pin!==$('#ap2').value)return err('Ulangi PIN dengan sama persis.');
    const u={id:'u'+Date.now(),name:n,role:'owner'};u.h=await hp(pin,u.id);
    db.users=[u];db.outlet=$('#ao').value.trim()||db.outlet;save();login(u);return;
  }
  const u=db.users.find(x=>x.id===$('#au').value);
  if(!u||(await hp(pin,u.id))!==u.h)return err('PIN salah.');
  login(u);
});
$('#lo').onclick=logout;
$('#pf').addEventListener('submit',async e=>{
  e.preventDefault();const pm=$('#pm');if(!$('#ps1').hidden){if((await hp($('#op').value,me.id))!==me.h){pm.textContent='PIN saat ini salah.';return}$('#ps1').hidden=true;$('#ps2').hidden=false;$('#pb').textContent='Simpan PIN baru';pm.textContent='';$('#np').focus();return}const p=$('#np').value;if(p!==$('#np2').value){pm.textContent='Ulangi PIN baru dengan sama persis.';return}if(p===$('#op').value){pm.textContent='PIN baru harus berbeda dari PIN lama.';return}
  if(!okPin(p)){$('#pm').textContent='PIN harus 4 sampai 8 angka.';return}
  me.h=await hp(p,me.id);save();e.target.reset();$('#ps1').hidden=false;$('#ps2').hidden=true;$('#pb').textContent='Lanjut';$('#pm').textContent='PIN berhasil diganti.';
});
$('#wf').addEventListener('submit',async e=>{
  e.preventDefault();
  const n=$('#wn').value.trim(),p=$('#wp').value,m=$('#wm');
  if(!n||!okPin(p)){m.textContent='Isi nama dan PIN 4 sampai 8 angka.';return}
  if((await hp($('#wo').value,me.id))!==me.h){m.textContent='PIN pemilik salah.';return}
  let u=db.users.find(x=>x.role==='worker'&&x.name.toLowerCase()===n.toLowerCase());
  if(!u){
    if(db.users.some(x=>x.name.toLowerCase()===n.toLowerCase())){m.textContent='Nama sudah dipakai.';return}
    u={id:'u'+Date.now(),name:n,role:'worker'};db.users.push(u);
  }
  u.h=await hp(p,u.id);save();e.target.reset();m.textContent='Tersimpan.';renderUsers();
});
$('#ulist').addEventListener('click',e=>{
  const b=e.target.closest('[data-du]');if(!b)return;
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Yakin hapus?';return}
  db.users=db.users.filter(u=>u.id!==b.dataset.du);save();renderUsers();
});
function openEdit(id){const x=db.orders.find(o=>o.id===id);if(!x)return;editId=id;dlT=true;oldSvc=null;fillSvc();const i=db.svc.findIndex(s=>s.n===x.sv&&s.u===x.u);if(i<0){oldSvc={n:x.sv,u:x.u,p:(x.total+(x.ex||0))/x.qty,d:0};$('#svc').insertAdjacentHTML('afterbegin',`<option value="old">${esc(x.sv)} (layanan lama)</option>`);$('#svc').value='old'}else $('#svc').value=String(i);$('#nama').value=x.name;$('#hp').value=x.hp||'';$('#qty').value=x.qty;$('#ex').value=x.ex||0;$('#note').value=x.note||'';$('#paid').checked=!!x.paid;const d=new Date(x.due),p=n=>String(n).padStart(2,'0');$('#dl').value=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());$('#dT').textContent='Ubah transaksi '+x.id;preview();$('#dtrx').showModal()}
function boot(){
  if(!Array.isArray(db.users))db.users=[];
  let sid=null;try{sid=localStorage.getItem(SK)}catch(e){}
  const u=db.users.find(x=>x.id===sid);
  if(u)login(u);else authMode();
}
boot();
