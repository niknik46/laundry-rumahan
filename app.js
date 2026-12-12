// API Configuration
const API_URL = '/api';
let accessToken = localStorage.getItem('accessToken');
let refreshToken = localStorage.getItem('refreshToken');

// Utility functions
const $ = s => document.querySelector(s);
const rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");
const nf = n => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fd = iso => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const sod = d => { d = new Date(d); d.setHours(0, 0, 0, 0); return d.getTime() };

// API Helper
async function apiCall(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { 'Authorization': `Bearer ${accessToken}` })
    },
    ...options
  };

  try {
    let response = await fetch(`${API_URL}${endpoint}`, config);

    // If unauthorized, try to refresh token
    if (response.status === 401 && refreshToken) {
      const refreshed = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (refreshed.ok) {
        const data = await refreshed.json();
        accessToken = data.data.accessToken;
        localStorage.setItem('accessToken', accessToken);

        // Retry original request
        config.headers.Authorization = `Bearer ${accessToken}`;
        response = await fetch(`${API_URL}${endpoint}`, config);
      } else {
        // Refresh failed, logout
        logout();
        return null;
      }
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    alert(error.message || 'Terjadi kesalahan. Periksa koneksi internet Anda.');
    return null;
  }
}

// Global state
let me = null;
let OWN = false;
let tab = "home";
let filter = "all";
let db = {
  outlet: { name: 'Laundry Saya' },
  orders: [],
  svc: [],
  users: []
};

const ST = ["Antrian", "Dicuci", "Disetrika", "Siap diambil", "Selesai"];
const F = { all: () => true, "0": x => x.status === 0, proc: x => x.status === 1 || x.status === 2, "3": x => x.status === 3, "4": x => x.status === 4, late: x => x.status < 4 && sod(x.deadline) <= sod(new Date()) };
const CH = [["all", "Semua"], ["0", "Antrian"], ["proc", "Proses"], ["3", "Siap diambil"], ["4", "Selesai"], ["late", "Deadline"]];

// Load data functions
async function loadServices() {
  const result = await apiCall('/services');
  if (result) {
    db.svc = result.data;
    fillSvc();
    svcRows();
  }
}

async function loadTransactions() {
  const result = await apiCall('/transactions?limit=1000');
  if (result) {
    db.orders = result.data.map(t => ({
      id: t.invoice_no,
      name: t.customer_name,
      hp: t.customer_phone || '',
      sv: t.service_name,
      u: t.service_unit,
      qty: t.qty,
      ex: t.discount || 0,
      total: t.total,
      s: t.status,
      paid: t.paid === 1,
      note: t.notes || '',
      by: t.created_by || '',
      in: t.created_at,
      due: t.deadline,
      _dbId: t.id
    }));
    render();
  }
}

async function loadUsers() {
  if (!OWN) return;
  const result = await apiCall('/users');
  if (result) {
    db.users = result.data;
    renderUsers();
  }
}

async function loadOutlet() {
  const result = await apiCall('/outlet');
  if (result) {
    db.outlet = result.data;
    $('#outlet').textContent = db.outlet.name;
    if (OWN) $('#on').value = db.outlet.name;
  }
}

async function loadExpenses(period = 'd') {
  if (!OWN) return;

  let from_date;
  const now = new Date();

  if (period === '7') {
    from_date = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  } else if (period === 'm') {
    from_date = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  } else {
    from_date = now.toISOString().split('T')[0];
  }

  const result = await apiCall(`/expenses?from_date=${from_date}`);
  if (result) {
    db.exp = result.data.map(e => ({
      id: e.id,
      note: e.description,
      amt: e.amount,
      t: e.date
    }));
    renderRep();
  }
}

// Message functions
function msg(x) { return `Halo ${x.name}, cucian ${x.id} ` + (x.s >= 3 ? "sudah siap diambil." : `sedang dalam tahap ${ST[x.s].toLowerCase()}, target selesai ${fd(x.due)}.`) + ` Total ${rp(x.total)}${x.paid ? " (sudah lunas)" : " (belum dibayar)"}. Terima kasih!` }
function waUrl(x) { let n = x.hp.replace(/\D/g, ""); if (n.startsWith("0")) n = "62" + n.slice(1); else if (n.startsWith("8")) n = "62" + n; return "https://wa.me/" + n + "?text=" + encodeURIComponent(msg(x)) }
const late = x => x.s < 4 && sod(x.due) <= sod(new Date());

// Render functions
function renderHome() {
  $("#hi").textContent = "Hi, " + (me ? me.name : "");
  $("#dt").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
  $("#outlet").textContent = db.outlet.name;
  const o = db.orders, c = [0, 1, 2, 3].map((_, i) => o.filter([F["0"], F.proc, F["3"], F.late][i]).length);
  c.forEach((n, i) => { const b = $("#b" + i); b.textContent = n; b.hidden = !n });
  const t = o.filter(x => sod(x.in) === sod(new Date())), s = u => t.filter(x => x.u === u).reduce((a, x) => a + x.qty, 0);
  const cell = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  $("#sum").innerHTML = cell(t.length, "Transaksi") + (OWN ? cell(rp(t.reduce((a, x) => a + x.total, 0)), "Nominal") + cell(rp(t.filter(x => x.paid).reduce((a, x) => a + x.total, 0)), "Pendapatan") : "") + cell(nf(s("kg")) + " kg", "Kiloan") + cell(nf(s("pcs")) + " pcs", "Satuan") + cell(nf(s("m")) + " meter", "Meteran");
}

function renderTrx() {
  $("#chips").innerHTML = CH.map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${l} (${db.orders.filter(F[k]).length})</button>`).join("");
  const q = $("#q").value.trim().toLowerCase();
  const rows = db.orders.filter(x => F[filter](x) && (!q || x.name.toLowerCase().includes(q) || x.id.toLowerCase().includes(q)))
    .sort((a, b) => (a.s === 4) - (b.s === 4) || (a.s === 4 ? new Date(b.in) - new Date(a.in) : new Date(a.due) - new Date(b.due)));
  $("#list").innerHTML = rows.length ? rows.map(x => `<div class="card">
    <div class="t"><div><div class="name">${esc(x.name)}</div><div class="mut">${x.id}, masuk ${fd(x.in)}${x.by ? `, oleh ${esc(x.by)}` : ""}</div></div>
    <div style="text-align:right"><div class="price">${rp(x.total)}</div>${x.paid ? '<span class="tag ok">Lunas</span>' : '<span class="tag bad">Belum bayar</span>'}</div></div>
    <div class="mut" style="margin-top:6px">${esc(x.sv)}, ${x.qty} ${x.u}</div>
    <div class="mut"><b style="color:var(--ink)">${ST[x.s]}</b>${x.s < 4 ? `, deadline ${fd(x.due)} ${late(x) ? `<span class="tag bad">${sod(x.due) < sod(new Date()) ? "Terlambat" : "Hari ini"}</span>` : ""}` : ""}</div>
    ${x.note ? `<div class="mut">Catatan: ${esc(x.note)}</div>` : ""}
    <div class="acts">
      ${x.s < 4 ? `<button class="btn sm" data-act="next" data-id="${x._dbId}">Pindah ke ${ST[x.s + 1]}</button>` : ""}
      ${x.paid ? "" : `<button class="btn ghost sm" data-act="pay" data-id="${x._dbId}">Tandai lunas</button>`}
      ${x.hp ? `<a class="btn ghost sm" href="${waUrl(x)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="btn ghost sm" data-act="copy" data-id="${x._dbId}">Salin pesan</button>` : ""}
      <button class="btn ghost sm" data-act="edit" data-id="${x._dbId}">Ubah</button>${OWN ? `<button class="btn ghost sm del" data-act="del" data-id="${x._dbId}">Hapus</button>` : ""}</div></div>`).join("") : '<div class="none">Tidak ada transaksi di sini.</div>';
}

async function renderRep() {
  const p = $("#per").value;

  // Load financial report
  const periodMap = { d: 'today', '7': 'week', m: 'month' };
  const result = await apiCall(`/reports/financial?period=${periodMap[p]}`);

  if (result) {
    const data = result.data;
    const cell = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
    $("#rsum").innerHTML = cell(data.transaction_count, "Transaksi") + cell(rp(data.income), "Pendapatan") + cell(rp(data.expenses), "Pengeluaran") + cell(rp(data.net_profit), "Laba bersih") + cell(rp(data.unpaid), "Belum dibayar");
  }

  // Expenses list
  if (!db.exp) db.exp = [];
  $("#elist").innerHTML = db.exp.length ? db.exp.slice().reverse().map(x => `<div class="row"><div>${esc(x.note)}<div class="mut">${fd(x.t)}</div></div><div style="text-align:right"><b>${rp(x.amt)}</b><br><button class="btn ghost sm" data-editexp="${x.id}">Ubah</button> <button class="btn ghost sm del" data-delexp="${x.id}">Hapus</button></div></div>`).join("") : '<div class="none">Belum ada pengeluaran pada periode ini.</div>';
}

function svcRows() {
  if (!OWN) return;
  $("#svcs").innerHTML = db.svc.map((s, i) => `<div class="srow">
    <input data-i="${i}" data-k="name" value="${esc(s.name)}" aria-label="Nama layanan">
    <input data-i="${i}" data-k="price" type="number" min="0" value="${s.price}" aria-label="Harga">
    <input data-i="${i}" data-k="duration_days" type="number" min="0" value="${s.duration_days}" aria-label="Hari pengerjaan">
    <select data-i="${i}" data-k="unit" aria-label="Satuan">${["kg", "pcs", "m"].map(u => `<option ${s.unit === u ? "selected" : ""}>${u}</option>`).join("")}</select>
    <button class="x" data-del="${s.id}" aria-label="Hapus layanan">×</button></div>`).join("");
}

function fillSvc() {
  const cur = $("#svc").value;
  $("#svc").innerHTML = db.svc.map((s, i) => `<option value="${i}">${esc(s.name)} (${rp(s.price)}/${s.unit})</option>`).join("");
  if (cur && db.svc[cur]) $("#svc").value = cur; preview();
}

let editId = null, oldSvc = null, editExp = null;
function curSvc() { return $("#svc").value === "old" && oldSvc ? oldSvc : (db.svc[+$("#svc").value] || db.svc[0]) }
let dlT = false;
function setDl() { const s = curSvc(), d = new Date(Date.now() + s.duration_days * 864e5), p = n => String(n).padStart(2, "0"); if (!dlT) $("#dl").value = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) }
function preview() {
  setDl();
  const s = curSvc();
  $("#qtyl").textContent = s.unit === "kg" ? "Berat (kg)" : s.unit === "m" ? "Ukuran (meter)" : "Jumlah (pcs)";
  $("#tot").textContent = rp(Math.max(0, s.price * (+$("#qty").value || 0) - (+$("#ex").value || 0)));
}

function customers() {
  const m = {};
  db.orders.forEach(x => { const k = x.name.toLowerCase(), c = m[k] || (m[k] = { name: x.name, hp: "", n: 0, tot: 0 }); c.n++; c.tot += x.total; if (x.hp) c.hp = x.hp });
  return Object.values(m).sort((a, b) => b.n - a.n);
}

function render() {
  document.querySelectorAll("section").forEach(s => s.hidden = s.id !== tab);
  document.querySelectorAll("#nav button").forEach(b => b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (tab === "home") renderHome();
  else if (tab === "trx") renderTrx();
  else if (tab === "rep") { loadExpenses($("#per").value); renderRep(); }
}

function go(t, f) { tab = t; if (f !== undefined) filter = f; render(); window.scrollTo(0, 0) }

function renderUsers() {
  if (!OWN) return;
  $('#ulist').innerHTML = db.users.map(u => `<div class="row"><div><b>${esc(u.name)}</b><div class="mut">${u.role === 'owner' ? 'Pemilik' : 'Pekerja'}</div></div><div>${u.role === 'worker' ? `<button class="btn ghost sm del" data-du="${u.id}">Hapus</button>` : ''}</div></div>`).join('');
}

// Event handlers
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]");
  if (o) {
    const id = o.dataset.open;
    if (id === "dcus") { const c = customers(); $("#cus").innerHTML = c.length ? c.map(x => `<div class="row"><div><b>${esc(x.name)}</b><div class="mut">${esc(x.hp || "Tanpa nomor")}</div></div><div style="text-align:right">${x.n}x transaksi<div class="mut">${rp(x.tot)}</div></div></div>`).join("") : '<div class="none">Belum ada pelanggan.</div>' }
    if (id === "dtrx") { editId = null; oldSvc = null; $("#f").reset(); $("#ex").value = 0; fillSvc(); $("#dT").textContent = "Tambah transaksi"; dlT = false; setDl() }
    if (id === "dexp") { editExp = null; $("#fe").reset(); $("#xT").textContent = "Tambah pengeluaran" }
    if (id === "dtrx") $("#cl").innerHTML = customers().map(x => `<option value="${esc(x.name)}">`).join("");
    $("#" + id).showModal(); return
  }
  const c = e.target.closest("[data-close]"); if (c) { c.closest("dialog").close(); return }
  const t = e.target.closest("[data-tab]");
  if (t) { go(t.dataset.tab, t.dataset.f); return }
  const ch = e.target.closest(".chip"); if (ch) { filter = ch.dataset.f; renderTrx() }
});

$("#srch").onclick = () => { go("trx", "all"); $("#q").focus() };
$("#q").addEventListener("input", renderTrx);
$("#per").addEventListener("change", () => { loadExpenses($("#per").value); });
$("#nama").addEventListener("change", () => { const c = customers().find(x => x.name.toLowerCase() === $("#nama").value.trim().toLowerCase()); if (c && !$("#hp").value) $("#hp").value = c.hp });
["svc", "qty", "ex"].forEach(id => $("#" + id).addEventListener("input", preview));
$("#dl").addEventListener("input", () => { dlT = true });

// Transaction form submit
$("#f").addEventListener("submit", async e => {
  e.preventDefault();
  const s = curSvc(), qty = +$("#qty").value; if (!(qty > 0)) return;
  const exv = +$("#ex").value || 0;

  const data = {
    customer_name: $("#nama").value.trim(),
    customer_phone: $("#hp").value.trim() || null,
    service_name: s.name,
    service_unit: s.unit,
    qty,
    discount: exv,
    total: Math.max(0, s.price * qty - exv),
    paid: $("#paid").checked,
    notes: $("#note").value.trim(),
    deadline: $("#dl").value + 'T12:00:00'
  };

  if (editId) {
    const result = await apiCall(`/transactions/${editId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    if (result) {
      await loadTransactions();
      $("#dtrx").close();
    }
  } else {
    const result = await apiCall('/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (result) {
      await loadTransactions();
      e.target.reset();
      $("#ex").value = 0;
      preview();
      $("#dtrx").close();
    }
  }
});

// Expense form submit
$("#fe").addEventListener("submit", async e => {
  e.preventDefault();

  const data = {
    description: $("#en").value.trim(),
    amount: parseInt($("#ea").value)
  };

  if (editExp) {
    const result = await apiCall(`/expenses/${editExp}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    if (result) {
      await loadExpenses($("#per").value);
      $("#dexp").close();
    }
  } else {
    const result = await apiCall('/expenses', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (result) {
      await loadExpenses($("#per").value);
      e.target.reset();
      $("#dexp").close();
    }
  }
});

// Transaction actions
$("#list").addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const dbId = b.dataset.id;
  const x = db.orders.find(o => o._dbId == dbId); if (!x) return;
  const a = b.dataset.act;

  if (a === "edit") { openEdit(dbId); return }
  if (a === "copy") {
    const t = msg(x), done = () => { b.textContent = "Tersalin" };
    const fb = () => { try { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); done() } catch (_) { b.textContent = "Gagal menyalin" } };
    try { navigator.clipboard.writeText(t).then(done, fb) } catch (_) { fb() }
    return;
  }

  if (a === "next" && x.s < 4) {
    const result = await apiCall(`/transactions/${dbId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: x.s + 1 })
    });
    if (result) await loadTransactions();
  }
  else if (a === "pay") {
    const result = await apiCall(`/transactions/${dbId}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ paid: true })
    });
    if (result) await loadTransactions();
  }
  else if (a === "del") {
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Yakin hapus?"; return }
    const result = await apiCall(`/transactions/${dbId}`, { method: 'DELETE' });
    if (result) await loadTransactions();
  }
});

// Expense actions
$("#elist").addEventListener("click", async e => {
  const eb = e.target.closest("[data-editexp]");
  if (eb) {
    const x = db.exp.find(y => y.id == eb.dataset.editexp);
    if (x) { editExp = x.id; $("#en").value = x.note; $("#ea").value = x.amt; $("#xT").textContent = "Ubah pengeluaran"; $("#dexp").showModal() }
    return
  }

  const b = e.target.closest("[data-delexp]"); if (!b) return;
  if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Yakin hapus?"; return }
  const result = await apiCall(`/expenses/${b.dataset.delexp}`, { method: 'DELETE' });
  if (result) await loadExpenses($("#per").value);
});

// Service management
$("#svcs").addEventListener("change", async e => {
  if (!OWN) return;
  const t = e.target, i = t.dataset.i; if (i === undefined) return;
  const service = db.svc[i];
  const k = t.dataset.k;
  const value = (k === "price" || k === "duration_days") ? Math.max(0, +t.value || 0) : t.value.trim();

  const result = await apiCall(`/services/${service.id}`, {
    method: 'PUT',
    body: JSON.stringify({ [k]: value })
  });
  if (result) await loadServices();
});

$("#svcs").addEventListener("click", async e => {
  const b = e.target.closest("[data-del]"); if (!b || db.svc.length < 2) return;
  const serviceId = b.dataset.del;
  const result = await apiCall(`/services/${serviceId}`, { method: 'DELETE' });
  if (result) await loadServices();
});

$("#addsvc").onclick = async () => {
  const result = await apiCall('/services', {
    method: 'POST',
    body: JSON.stringify({ name: "Layanan baru", price: 5000, unit: "kg", duration_days: 2 })
  });
  if (result) await loadServices();
};

// Outlet name change
$("#on").addEventListener("change", async e => {
  if (!OWN) return;
  const result = await apiCall('/outlet', {
    method: 'PUT',
    body: JSON.stringify({ name: e.target.value.trim() || "Laundry Saya" })
  });
  if (result) await loadOutlet();
});

// User management
$('#ulist').addEventListener('click', async e => {
  const b = e.target.closest('[data-du]'); if (!b) return;
  if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Yakin hapus?'; return }
  const result = await apiCall(`/users/${b.dataset.du}`, { method: 'DELETE' });
  if (result) await loadUsers();
});

$('#wf').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#wn').value.trim();
  const pin = $('#wp').value;

  if (!name || !/^[0-9]{4,8}$/.test(pin)) {
    $('#wm').textContent = 'Isi nama dan PIN 4 sampai 8 angka.';
    return;
  }

  const result = await apiCall('/users', {
    method: 'POST',
    body: JSON.stringify({ name, pin })
  });

  if (result) {
    $('#wm').textContent = 'Tersimpan.';
    e.target.reset();
    await loadUsers();
  } else {
    $('#wm').textContent = 'Gagal menambahkan pekerja.';
  }
});

// PIN change
$('#pf').addEventListener('submit', async e => {
  e.preventDefault();
  const pm = $('#pm');

  if (!$('#ps1').hidden) {
    $('#ps1').hidden = true; $('#ps2').hidden = false; $('#pb').textContent = 'Simpan PIN baru'; pm.textContent = ''; $('#np').focus();
    return;
  }

  const oldPin = $('#op').value;
  const newPin = $('#np').value;
  const confirmPin = $('#np2').value;

  if (newPin !== confirmPin) { pm.textContent = 'Ulangi PIN baru dengan sama persis.'; return }
  if (newPin === oldPin) { pm.textContent = 'PIN baru harus berbeda dari PIN lama.'; return }
  if (!/^[0-9]{4,8}$/.test(newPin)) { pm.textContent = 'PIN harus 4 sampai 8 angka.'; return }

  const result = await apiCall('/auth/change-pin', {
    method: 'PUT',
    body: JSON.stringify({ oldPin, newPin })
  });

  if (result) {
    e.target.reset(); $('#ps1').hidden = false; $('#ps2').hidden = true; $('#pb').textContent = 'Lanjut'; pm.textContent = 'PIN berhasil diganti.';
  } else {
    pm.textContent = 'PIN lama salah.';
    $('#ps1').hidden = false; $('#ps2').hidden = true; $('#pb').textContent = 'Lanjut'; $('#op').value = '';
  }
});

function openEdit(dbId) {
  const x = db.orders.find(o => o._dbId == dbId); if (!x) return; editId = dbId; dlT = true; oldSvc = null; fillSvc();
  const i = db.svc.findIndex(s => s.name === x.sv && s.unit === x.u);
  if (i < 0) {
    oldSvc = { name: x.sv, unit: x.u, price: (x.total + (x.ex || 0)) / x.qty, duration_days: 0 };
    $('#svc').insertAdjacentHTML('afterbegin', `<option value="old">${esc(x.sv)} (layanan lama)</option>`);
    $('#svc').value = 'old'
  } else $('#svc').value = String(i);
  $('#nama').value = x.name; $('#hp').value = x.hp || ''; $('#qty').value = x.qty; $('#ex').value = x.ex || 0; $('#note').value = x.note || ''; $('#paid').checked = !!x.paid;
  const d = new Date(x.due), p = n => String(n).padStart(2, '0');
  $('#dl').value = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  $('#dT').textContent = 'Ubah transaksi ' + x.id; preview(); $('#dtrx').showModal()
}

// Auth functions
function authMode() {
  document.body.classList.add('locked'); $('#auth').hidden = false;

  apiCall('/auth/setup-status').then(result => {
    const users = (result && result.data && result.data.users) || [];
    const hasUsers = users.length > 0;

    $('#aT').textContent = hasUsers ? 'Masuk' : 'Buat akun pemilik';
    $('#aS').textContent = hasUsers ? 'Pilih akun lalu masukkan PIN.' : 'Akun pertama menjadi pemilik. Akun pekerja bisa ditambah nanti.';
    $('#aoR').hidden = hasUsers; $('#anR').hidden = hasUsers; $('#ap2R').hidden = hasUsers; $('#auR').hidden = !hasUsers;

    if (hasUsers) {
      $('#au').innerHTML = users.map(u => `<option value="${u.id}">${esc(u.name)} (${u.role === 'owner' ? 'pemilik' : 'pekerja'})</option>`).join('');
    }

    $('#ae').textContent = ''; $('#ap').value = ''; $('#ap2').value = '';
  });
}

function login(user, tokens) {
  me = user; OWN = user.role === 'owner';
  accessToken = tokens.accessToken;
  refreshToken = tokens.refreshToken;
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  localStorage.setItem('userId', user.id);

  document.body.classList.remove('locked'); $('#auth').hidden = true;
  document.querySelectorAll('[data-owner]').forEach(el => el.hidden = !OWN);
  ['on', 'svcs'].forEach(id => $('#' + id).closest('.panel').hidden = !OWN);
  $('#me').textContent = me.name + ' (' + (OWN ? 'pemilik' : 'pekerja') + ')';

  // Load data
  loadOutlet();
  loadServices();
  loadTransactions();
  if (OWN) loadUsers();

  tab = 'home'; render(); window.scrollTo(0, 0);
}

function logout() {
  apiCall('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refreshToken })
  });

  me = null; OWN = false;
  accessToken = null; refreshToken = null;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userId');
  authMode();
}

$('#lo').onclick = logout;

// Auth form submit
$('#af').addEventListener('submit', async e => {
  e.preventDefault();
  const pin = $('#ap').value;
  const err = m => { $('#ae').textContent = m };

  if (!/^[0-9]{4,8}$/.test(pin)) return err('PIN harus 4 sampai 8 angka.');

  // Check if setup or login
  const statusResult = await apiCall('/auth/setup-status');
  if (!statusResult) return err('Tidak bisa terhubung ke server. Pastikan server berjalan.');
  const hasUsers = !!(statusResult.data && statusResult.data.hasUsers);

  if (!hasUsers) {
    // Registration
    const name = $('#an').value.trim();
    const outletName = $('#ao').value.trim();
    if (!name) return err('Isi nama Anda.');
    if (pin !== $('#ap2').value) return err('Ulangi PIN dengan sama persis.');

    const result = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, pin, outletName })
    });

    if (result) {
      login(result.data.user, { accessToken: result.data.accessToken, refreshToken: result.data.refreshToken });
    }
  } else {
    // Login
    const userId = $('#au').value;
    const result = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId, pin })
    });

    if (result) {
      login(result.data.user, { accessToken: result.data.accessToken, refreshToken: result.data.refreshToken });
    } else {
      err('PIN salah.');
    }
  }
});

// Boot
async function boot() {
  // Check if has valid token
  const userId = localStorage.getItem('userId');
  if (accessToken && userId) {
    const result = await apiCall('/auth/me');
    if (result) {
      me = result.data;
      OWN = me.role === 'owner';
      document.body.classList.remove('locked');
      $('#auth').hidden = true;
      document.querySelectorAll('[data-owner]').forEach(el => el.hidden = !OWN);
      ['on', 'svcs'].forEach(id => $('#' + id).closest('.panel').hidden = !OWN);
      $('#me').textContent = me.name + ' (' + (OWN ? 'pemilik' : 'pekerja') + ')';

      await loadOutlet();
      await loadServices();
      await loadTransactions();
      if (OWN) await loadUsers();

      render();
      return;
    }
  }

  // No valid session, show auth
  authMode();
}

boot();
