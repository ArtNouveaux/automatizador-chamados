/**
 * 🔒 ADMIN SCRIPT - SUPABASE BACKEND
 */

// === PREENCHA AQUI COM SUAS CHAVES DO SUPABASE ===
const SUPABASE_URL = 'https://ugnzaaojdqfbenvmyleu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ByS18fd46Q7AiWnu5RVVEQ_2KzBO9hO';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ADMIN_HASH = "YWRtaW4xMjM="; // admin123

let classItems = [];
let allTemplates = [];
let editId = null;

function checkLogin() {
    const pass = document.getElementById('adminPass').value;
    if (btoa(pass) === ADMIN_HASH) {
        document.getElementById('loginScreen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loginScreen').classList.add('hidden');
            document.getElementById('adminPanel').classList.remove('hidden');
            initAdminPanel();
        }, 500);
    } else {
        document.getElementById('loginError').classList.remove('hidden');
    }
}
function logout() { location.reload(); }

function showToast(msg) {
    const c = document.getElementById('toastContainer');
    const t = document.createElement('div'); t.className = 'toast'; t.innerText = msg;
    c.appendChild(t); setTimeout(() => t.remove(), 3000);
}

async function initAdminPanel() {
    await loadClassifications();
    await loadTemplates();
}

async function updateStats() {
    document.getElementById('countTemplates').innerText = allTemplates.length;
    document.getElementById('countClasses').innerText = classItems.length;
}

// === CLASSIFICATIONS ===
async function loadClassifications() {
    const { data } = await supabase.from('classifications').select('*').order('category', { ascending: true });
    classItems = data || [];
    renderAdminTable();
    updateStats();
}
function renderAdminTable() {
    const b = document.getElementById('adminClassTable'); b.innerHTML = "";
    classItems.forEach(i => {
        b.innerHTML += `<tr><td><div><b>${i.category}</b></div><small>${i.item}</small></td><td align="right"><button class="btn-icon-only btn-del" onclick="delClass(${i.id})">🗑️</button></td></tr>`;
    });
}
async function addClassItem() {
    const c = document.getElementById('addClass').value.trim();
    const r = document.getElementById('addItem').value.trim();
    if(!c || !r) return showToast("Preencha tudo");
    await supabase.from('classifications').insert([{ category: c, item: r }]);
    document.getElementById('addClass').value=""; document.getElementById('addItem').value="";
    loadClassifications(); showToast("Adicionado!");
}
async function delClass(id) {
    if(confirm("Remover?")) { await supabase.from('classifications').delete().eq('id', id); loadClassifications(); }
}

// === TEMPLATES ===
async function loadTemplates() {
    const { data } = await supabase.from('templates').select('*').order('id', { ascending: false });
    allTemplates = data || [];
    renderTemplateList();
    updateStats();
}
function renderTemplateList() {
    const b = document.getElementById('templateListTable'); b.innerHTML = "";
    const filter = document.getElementById('searchTemplateAdmin').value.toLowerCase();
    allTemplates.forEach(i => {
        if(filter && !i.short_desc.toLowerCase().includes(filter)) return;
        b.innerHTML += `<tr><td><b>${i.short_desc}</b></td><td>${i.classification}<br><small>${i.item}</small></td><td align="right"><button class="btn-icon-only btn-edit" onclick="editTpl(${i.id})">✏️</button> <button class="btn-icon-only btn-del" onclick="delTpl(${i.id})">🗑️</button></td></tr>`;
    });
}
async function delTpl(id) {
    if(confirm("Excluir?")) { await supabase.from('templates').delete().eq('id', id); loadTemplates(); showToast("Excluído!"); }
}

// === MODAL ===
function openTemplateModal() { editId=null; document.getElementById('modalTitle').innerText="Novo Template"; resetModal(); document.getElementById('modalOverlay').classList.add('open'); }
function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }
function resetModal() {
    document.querySelectorAll('#modalOverlay input, textarea').forEach(i=>i.value="");
    renderModalSelection(null, null);
}
function editTpl(id) {
    editId = id; const item = allTemplates.find(t=>t.id===id);
    document.getElementById('modalTitle').innerText="Editar";
    document.getElementById('newShort').value = item.short_desc;
    document.getElementById('newClassInput').value = item.classification;
    document.getElementById('newItemInput').value = item.item;
    document.getElementById('previewClass').value = item.classification;
    document.getElementById('previewItem').value = item.item;
    
    const json = item.content_json || {};
    document.getElementById('newCloseBody').value = json.close||"";
    document.getElementById('newWorkBody').value = json.work||"";
    document.getElementById('newCustBody').value = json.cust||"";
    
    renderModalSelection(item.classification, item.item);
    document.getElementById('modalOverlay').classList.add('open');
}
function renderModalSelection(sc, si) {
    const b = document.querySelector('#modalSelectionTable tbody'); b.innerHTML="";
    classItems.forEach(i => {
        const tr = document.createElement('tr');
        tr.innerHTML=`<td>${i.category}</td><td>${i.item}</td>`;
        if(sc===i.category && si===i.item) tr.classList.add('selected');
        tr.onclick=()=>{ 
            document.querySelectorAll('.mini-table tr').forEach(r=>r.classList.remove('selected')); tr.classList.add('selected');
            document.getElementById('previewClass').value=i.category; document.getElementById('previewItem').value=i.item;
            document.getElementById('newClassInput').value=i.category; document.getElementById('newItemInput').value=i.item;
        };
        b.appendChild(tr);
    });
}
function switchModalTab(id, btn) {
    document.querySelectorAll('.t-content').forEach(e=>e.classList.remove('active'));
    document.querySelectorAll('.t-btn').forEach(e=>e.classList.remove('active'));
    document.getElementById(id).classList.add('active'); btn.classList.add('active');
}
async function saveTemplate() {
    const s = document.getElementById('newShort').value;
    const c = document.getElementById('newClassInput').value;
    const r = document.getElementById('newItemInput').value;
    const json = { close: document.getElementById('newCloseBody').value, work: document.getElementById('newWorkBody').value, cust: document.getElementById('newCustBody').value };
    
    if(!s || !c) return showToast("Preencha título e classificação");
    const payload = { short_desc: s, classification: c, item: r, content_json: json };
    
    if(editId) await supabase.from('templates').update(payload).eq('id', editId);
    else await supabase.from('templates').insert([payload]);
    
    closeModal(); loadTemplates(); showToast("Salvo!");
}
document.getElementById('adminPass').addEventListener('keypress', e => { if (e.key === 'Enter') checkLogin(); });