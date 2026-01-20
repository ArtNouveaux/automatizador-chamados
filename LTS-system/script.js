/**
 * 🚀 LTS AUTOMATION - USER VIEW (SUPABASE)
 */

// === SUBSTITUA AQUI ===
const SUPABASE_URL = 'https://ugnzaaojdqfbenvmyleu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ByS18fd46Q7AiWnu5RVVEQ_2KzBO9hO';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let database = [];

// === INICIALIZAÇÃO ===
async function initSystem() {
    try {
        const { data, error } = await supabase.from('templates').select('*');
        if (error) throw error;
        database = data || [];
        console.log("Sistema online via Supabase. Templates:", database.length);
    } catch (e) {
        console.error("Erro Supabase:", e);
    }
}

// === DOM ELEMENTS ===
const DOM = {
    input: document.getElementById('searchInput'),
    suggestions: document.getElementById('suggestionsList'),
    resultCard: document.getElementById('resultCard'),
    emptyState: document.getElementById('emptyState'),
    clearBtn: document.getElementById('clearSearch'),
    fields: {
        shortDesc: document.getElementById('resShortDesc'),
        classType: document.getElementById('resClass'),
        itemRes: document.getElementById('resItem'),
        closeBody: document.getElementById('resCloseBody'),
        workBody: document.getElementById('resWorkBody'),
        custBody: document.getElementById('resCustBody')
    }
};

const normalizeText = (text) => text ? text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";

// === BUSCA ===
DOM.input.addEventListener('input', function() {
    const query = normalizeText(this.value);
    
    if(this.value.length > 0) DOM.clearBtn.classList.remove('hidden');
    else DOM.clearBtn.classList.add('hidden');

    DOM.suggestions.style.display = 'none';
    
    if (!query) { showEmptyState(); return; }

    const matches = database.filter(item => normalizeText(item.short_desc).includes(query));
    
    if (matches.length > 0) {
        DOM.suggestions.innerHTML = '';
        DOM.suggestions.style.display = 'block';
        matches.forEach(item => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.innerHTML = `<div>${item.short_desc}</div>`;
            div.onclick = () => selectItem(item);
            DOM.suggestions.appendChild(div);
        });
    }
});

function selectItem(item) {
    DOM.input.value = item.short_desc;
    DOM.suggestions.style.display = 'none';
    DOM.clearBtn.classList.remove('hidden');
    DOM.emptyState.classList.add('hidden');
    DOM.resultCard.classList.remove('hidden');

    DOM.fields.shortDesc.innerText = item.short_desc;
    DOM.fields.classType.innerText = item.classification || "---";
    DOM.fields.itemRes.innerText = item.item || "---";

    const content = item.content_json || {};
    DOM.fields.closeBody.innerText = content.close || "";
    DOM.fields.workBody.innerText = content.work || "";
    DOM.fields.custBody.innerText = content.cust || "";

    resetTabs();
    setTimeout(() => DOM.resultCard.classList.add('visible'), 50);
}

function clearSearchInput() {
    DOM.input.value = ''; DOM.input.focus();
    DOM.clearBtn.classList.add('hidden');
    DOM.suggestions.style.display = 'none';
    showEmptyState();
}

function showEmptyState() {
    DOM.resultCard.classList.remove('visible');
    setTimeout(() => {
        DOM.resultCard.classList.add('hidden');
        DOM.emptyState.classList.remove('hidden');
    }, 200);
}

// === UTILITÁRIOS ===
function resetTabs() {
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-close').classList.add('active');
    document.querySelector('.tab-btn').classList.add('active');
}

function switchTab(tabId, btn) {
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');
}

function copyToClipboard(id, btn) {
    navigator.clipboard.writeText(document.getElementById(id).innerText).then(() => {
        const orig = btn.innerText; btn.innerText = "Copiado!"; btn.classList.add('copied');
        setTimeout(() => { btn.innerText = orig; btn.classList.remove('copied'); }, 2000);
    });
}

window.onload = () => { initSystem(); DOM.input.focus(); };