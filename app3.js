let monthlyChartInstance = null;
let yearlyChartInstance = null;
let yearlyTrendChartInstance = null;
let yearlyCompositionChartInstance = null;
let comparatorChartInstance = null;
let analisiDatiChartInstance = null;
let analisiAreaChartInstance = null;
const DB_KEY = 'sombra_spa_db';
try { /* Chart.register(ChartDataLabels); */ } catch (e) { console.warn("Chart.js non caricato:", e); }
let selectedYears = new Set();
let isMultiSelect = false;
let hiddenYears = [];

function loadRoleSpecificSettings() {
    if (!currentUsername) return;
    const userKey = currentUsername;
    
    const savedHiddenYears = localStorage.getItem(`sombra_spa_hidden_years_${userKey}`);
    if (savedHiddenYears !== null) {
        // Chiave presente: rispetta la scelta salvata dell'utente (anche se array vuoto = mostra tutti)
        hiddenYears = JSON.parse(savedHiddenYears).map(Number);
    } else {
        // Chiave assente (primo avvio o dopo hard refresh): segnala di usare il default "ultimi 5 anni"
        hiddenYears = null;
    }
    
    selectedYears = null; // Segnaposto per far scattare la logica di default
    
    isMultiSelect = false; // Disabilita la selezione multipla per default
    
    const toggleMultiSelectBtn = document.getElementById('toggle-multi-select');
    if (toggleMultiSelectBtn) {
        toggleMultiSelectBtn.classList.remove('active');
    }
}

function saveRoleSpecificSettings() {
    if (!currentUsername) return;
    const userKey = currentUsername;
    localStorage.setItem(`sombra_spa_hidden_years_${userKey}`, JSON.stringify(hiddenYears));
    localStorage.setItem(`sombra_spa_selected_years_${userKey}`, JSON.stringify(selectedYears ? Array.from(selectedYears) : []));
    localStorage.setItem(`sombra_spa_is_multi_select_${userKey}`, JSON.stringify(isMultiSelect));
}

// Mesi ordinati
const MONTHS_ORDER = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Auth Config
// UTENTI DI DEFAULT ├óÔé¼ÔÇØ questi sono visibili su TUTTI i dispositivi.
// Questo blocco viene aggiornato automaticamente dall'app tramite GitHub API
// ogni volta che aggiungi/modifichi/elimini un utente dalla sezione "Gestione Utenti".
const DEFAULT_USERS = {
    'admin': { password: 'edo2bia', role: 'ADMIN' },
    'user': { password: 'user123', role: 'USER' },
    'visitor': { password: 'visitor123', role: 'USER' },
    '01 alfonso': { password: 'alfonso', role: 'USER' },
    '02 sergio': { password: 'sergio', role: 'USER' },
    '03 jean-pierre': { password: 'jean-pierre', role: 'USER' },
    '04 stefano': { password: 'stefano', role: 'USER' },
    '05 marco': { password: 'marco', role: 'USER' },
    '06 susik': { password: 'susik', role: 'USER' },
    '07 giorgio': { password: 'giorgio', role: 'USER' },
    '08 marco': { password: 'marco', role: 'USER' },
    '09 edoardo': { password: 'edoardo', role: 'USER' },
    '10 enrico': { password: 'enrico', role: 'USER' },
    '11 glenelg': { password: 'glenelg', role: 'USER' },
    '12 marylene': { password: 'marylene', role: 'USER' },
    '13 adonella': { password: 'adonella', role: 'USER' },
    '16 salvatore': { password: 'salvatore', role: 'USER' },
    '17 mmm': { password: 'mmm', role: 'USER' }
};

const GITHUB_REPO = 'Edoardo1953/DASHBOARD_BRASIL';
const GITHUB_FILE = 'app3.js';

function initUsersSync() {
    try {
        const lastKnownDefaults = localStorage.getItem('sombra_spa_last_default_users');
        const currentDefaultsStr = JSON.stringify(DEFAULT_USERS);
        if (lastKnownDefaults !== currentDefaultsStr) {
            // I DEFAULT_USERS nel codice sono stati aggiornati (deploy / push da GitHub)
            // Aggiorniamo automaticamente il localStorage del browser
            localStorage.setItem('sombra_spa_users', currentDefaultsStr);
            localStorage.setItem('sombra_spa_last_default_users', currentDefaultsStr);
        }
    } catch (e) {
        console.error("Error syncing default users", e);
    }
}
initUsersSync();

function getUsers() {
    try {
        const stored = localStorage.getItem('sombra_spa_users');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Error parsing users from local storage", e);
    }
    return Object.assign({}, DEFAULT_USERS);
}

function saveUsers(usersObj) {
    const usersStr = JSON.stringify(usersObj);
    localStorage.setItem('sombra_spa_users', usersStr);
    localStorage.setItem('sombra_spa_last_default_users', usersStr);
    // Sincronizza automaticamente su GitHub
    syncToGitHub(usersObj);
}

// ├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼ GITHUB AUTO-SYNC ├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼├óÔÇØÔé¼

function generateDefaultUsersBlock(usersObj) {
    const lines = Object.entries(usersObj).map(([uname, data]) => {
        return `    '${uname}': { password: '${data.password}', role: '${data.role}' }`;
    });
    return `const DEFAULT_USERS = {\n${lines.join(',\n')}\n};`;
}

async function syncToGitHub(usersObj) {
    const token = localStorage.getItem('sombra_github_token');

    if (!token) {
        showGithubTokenSetup();
        return;
    }

    showSyncStatus('loading', 'Sincronizzazione in corso...');

    // Helper: legge il file da GitHub e ritorna { content, sha }
    async function readGitHubFile() {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'Cache-Control': 'no-cache'
            }
        });
        if (res.status === 401) throw new Error('TOKEN_INVALID');
        if (!res.ok) throw new Error(`Impossibile leggere ${GITHUB_FILE} da GitHub (${res.status})`);
        const fileData = await res.json();
        const content = decodeURIComponent(escape(atob(fileData.content.replace(/\n/g, ''))));
        return { content, sha: fileData.sha };
    }

    // Helper: scrive il file su GitHub
    async function writeGitHubFile(newContent, sha) {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'sync: aggiorna utenti da Gestione Utenti',
                content: btoa(unescape(encodeURIComponent(newContent))),
                sha: sha
            })
        });
        if (res.status === 401) throw new Error('TOKEN_INVALID');
        return res;
    }

    const MAX_RETRIES = 3;

    try {
        let lastError = null;

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const { content: currentContent, sha } = await readGitHubFile();

                const newBlock = generateDefaultUsersBlock(usersObj);
                const newContent = currentContent.replace(/const DEFAULT_USERS = \{[\s\S]*?\};/, newBlock);

                if (newContent === currentContent) {
                    showSyncStatus('success', '\u2705 Utenti gia sincronizzati su GitHub!');
                    return;
                }

                const putRes = await writeGitHubFile(newContent, sha);

                if (putRes.ok) {
                    showSyncStatus('success', '\u2705 Utenti sincronizzati su GitHub! Tutti potranno accedere entro 1-2 minuti.');
                    return;
                }

                if (putRes.status === 409 || putRes.status === 422) {
                    const errData = await putRes.json().catch(() => ({}));
                    lastError = new Error(errData.message || `SHA conflict (${putRes.status})`);
                    if (attempt < MAX_RETRIES) {
                        showSyncStatus('loading', `Conflitto SHA, tentativo ${attempt + 1}/${MAX_RETRIES}...`);
                        await new Promise(r => setTimeout(r, 1500 * attempt));
                        continue;
                    }
                } else {
                    const errData = await putRes.json().catch(() => ({}));
                    throw new Error(errData.message || `Errore GitHub (${putRes.status})`);
                }

            } catch (innerErr) {
                if (innerErr.message === 'TOKEN_INVALID') throw innerErr;
                lastError = innerErr;
                if (attempt < MAX_RETRIES) {
                    await new Promise(r => setTimeout(r, 1000 * attempt));
                    continue;
                }
            }
        }

        throw lastError || new Error('Impossibile sincronizzare dopo 3 tentativi.');

    } catch (err) {
        console.error('GitHub sync error:', err);
        const isAuthError = err.message === 'TOKEN_INVALID' || err.message.includes('Token non valido');
        if (isAuthError) {
            localStorage.removeItem('sombra_github_token');
            showSyncStatus('error', '\u274c Token non valido o scaduto. Riconfiguralo.');
        } else {
            showSyncStatus('error', '\u26a0\ufe0f Sync GitHub fallita (deploy in corso?). Login locale OK. Riprova tra qualche minuto.');
        }
    }
}

function showSyncStatus(type, message) {
    let bar = document.getElementById('github-sync-bar');
    if (!bar) return;
    bar.textContent = message;
    bar.style.display = 'block';
    bar.className = 'github-sync-bar';
    if (type === 'loading') {
        bar.style.background = 'linear-gradient(135deg, #3b82f6, #1d4ed8)';
        bar.style.color = 'white';
    } else if (type === 'success') {
        bar.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        bar.style.color = 'white';
        setTimeout(() => { bar.style.display = 'none'; }, 5000);
    } else {
        bar.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        bar.style.color = 'white';
    }
}

function showGithubTokenSetup() {
    const modal = document.getElementById('github-token-modal');
    if (modal) modal.style.display = 'flex';
}

window.closeGithubTokenModal = function() {
    const modal = document.getElementById('github-token-modal');
    if (modal) modal.style.display = 'none';
};

window.saveGithubToken = function() {
    const input = document.getElementById('github-token-input');
    if (!input) return;
    const token = input.value.trim();
    if (!token) return alert('Inserisci un token valido.');
    localStorage.setItem('sombra_github_token', token);
    closeGithubTokenModal();
    showSyncStatus('success', '✓ Token salvato! Ora ri-salva un utente per sincronizzare.');
    renderUsersTable();
};

window.removeGithubToken = function() {
    localStorage.removeItem('sombra_github_token');
    renderUsersTable();
    showSyncStatus('loading', 'Token rimosso. Configura un nuovo token per la sincronizzazione automatica.');
};

window.openGithubTokenSetup = showGithubTokenSetup;


let currentUserRole = null;
let currentUsername = null;

function bootApp() {
    try { initAuth(); } catch(e) { alert("Errore in initAuth: " + e.message); }
    try { setupAuthListeners(); } catch(e) { alert("Errore in setupAuthListeners: " + e.message); }
    try { initNavigation(); } catch(e) { alert("Errore in initNavigation: " + e.message); }
    try { initDB(); } catch(e) { alert("Errore in initDB: " + e.message); }
    try { setupEventListeners(); } catch(e) { alert("Errore in setupEventListeners: " + e.message); }
    try { fetchLayoutFromGitHub(); } catch(e) { console.error("Errore fetch layout:", e); }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootApp);
} else {
    bootApp();
}

// --- Auth & Roles ---
function initAuth() {
    let role = currentUserRole;
    let uname = currentUsername;
    try {
        if (!role) role = sessionStorage.getItem('sombra_user_role');
        if (!uname) uname = sessionStorage.getItem('sombra_username');
    } catch(e) {}
    
    const overlay = document.getElementById('login-overlay');
    if(role && uname) {
        currentUserRole = role;
        currentUsername = uname;
        if(overlay) overlay.style.display = 'none';
        loadRoleSpecificSettings();
        applyRoleRestrictions();
    } else {
        if(overlay) overlay.style.display = 'flex';
    }
}

function setupAuthListeners() {
    const loginForm = document.getElementById('loginForm');
    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('login-username').value.trim().toLowerCase();
            const p = document.getElementById('login-password').value.trim();
            const errorEl = document.getElementById('login-error');
            
            const usersObj = getUsers();
            if(usersObj[u] && usersObj[u].password === p) {
                currentUserRole = usersObj[u].role;
                currentUsername = u;
                try { sessionStorage.setItem('sombra_user_role', usersObj[u].role); } catch(err) {}
                try { sessionStorage.setItem('sombra_username', u); } catch(err) {}
                
                // Registra log di accesso
                recordAccessLog('DASHBOARD_BRASIL', u, currentUserRole);

                errorEl.style.display = 'none';
                const overlay = document.getElementById('login-overlay');
                if(overlay) overlay.style.display = 'none';
                
                try {
                    initAuth(); // Carica le impostazioni specifiche del ruolo
                } catch (err) {
                    console.error("Error in initAuth:", err);
                    alert("Errore in initAuth: " + err.message);
                }
                try {
                    initDB(); // Re-inizializza la UI
                } catch (err) {
                    console.error("Error in initDB:", err);
                    alert("Errore in initDB: " + err.message);
                }
                if (currentUserRole === 'USER') {
                    const welcomeBtn = document.querySelector('.nav-item[data-view="welcome-view"]');
                    if (welcomeBtn) welcomeBtn.click();
                } else {
                    const dashBtn = document.querySelector('.nav-item[data-view="dashboard-view"]');
                    if (dashBtn) dashBtn.click();
                }
            } else {
                errorEl.style.display = 'block';
            }
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('sombra_user_role');
            sessionStorage.removeItem('sombra_username');
            currentUserRole = null;
            currentUsername = null;
            location.reload();
        });
    }
}

function applyRoleRestrictions() {
    const navInput = document.getElementById('nav-input');
    const navSettings = document.getElementById('nav-settings');
    const navTable = document.getElementById('nav-table');
    const navUsers = document.getElementById('nav-users');
    const navWelcome = document.getElementById('nav-welcome');
    
    // Nascondiamo per tutti l'inserimento manuale
    if(navInput) navInput.style.display = 'none';
    
    // Il menu Importa/Esporta e Modifica Layout sono visibili solo all'Admin
    if(currentUserRole === 'ADMIN') {
        if(navSettings) navSettings.style.display = 'flex';
        const navLayout = document.getElementById('nav-layout-toggle');
        if(navLayout) navLayout.style.display = 'flex';
    } else {
        if(navSettings) navSettings.style.display = 'none';
        const navLayout = document.getElementById('nav-layout-toggle');
        if(navLayout) navLayout.style.display = 'none';
    }

    if(currentUserRole === 'USER') {
        if(navUsers) navUsers.style.display = 'none';
        if(navWelcome) navWelcome.style.display = 'flex';
        
        // Forza la visualizzazione della Home (welcome-view) per lo USER
        const welcomeBtn = document.querySelector('.nav-item[data-view="welcome-view"]');
        if(welcomeBtn) setTimeout(() => welcomeBtn.click(), 50);
    } else {
        if(navUsers) navUsers.style.display = 'flex';
        if(navWelcome) navWelcome.style.display = 'none';
        
        // Forza la visualizzazione della Dashboard per l'ADMIN
        const dashBtn = document.querySelector('.nav-item[data-view="dashboard-view"]');
        if(dashBtn) setTimeout(() => dashBtn.click(), 50);
    }

    if (typeof window.renderBilanciList === 'function') {
        window.renderBilanciList('watergarden');
        window.renderBilanciList('arcoiris');
    }
}

// Utility globale per resettare lo scorrimento in cima alla pagina
window.resetPageScroll = function() {
    const mainContentEl = document.querySelector('.main-content');
    if (mainContentEl) {
        mainContentEl.scrollTop = 0;
        try { mainContentEl.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch(e) {}
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
};

// --- Navigazione ---
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    const views = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = item.getAttribute('data-view');
            if (!targetView) return;
            const targetElement = document.getElementById(targetView);
            if (!targetElement) return;
            
            // Rimuovi active da tutti
            navItems.forEach(nav => nav.classList.remove('active'));
            views.forEach(view => view.classList.remove('active'));
            
            // Aggiungi active al selezionato
            item.classList.add('active');
            targetElement.classList.add('active');
            
            // Reset scorrimento immediato
            if (typeof window.resetPageScroll === 'function') {
                window.resetPageScroll();
            }
            
            // Se andiamo in dashboard, aggiorniamo i dati
            if(targetView === 'welcome-view') {
                if (typeof updateWelcomeView === 'function') updateWelcomeView();
            } else if(targetView === 'costi-view') {
                const mainFilters = document.getElementById('year-filters');
                const costiFilters = document.getElementById('costi-year-filters');
                const btn1 = document.getElementById('restoreYearsBtnTop');
                const btn2 = document.getElementById('toggle-multi-select');
                if (mainFilters) mainFilters.style.display = 'none';
                if (costiFilters) costiFilters.style.display = 'flex';
                if (btn1) btn1.style.display = 'none';
                if (btn2) btn2.style.display = 'inline-block';
            } else if(targetView === 'spese-dettaglio-view') {
                const mainFilters = document.getElementById('year-filters');
                const costiFilters = document.getElementById('costi-year-filters');
                const btn1 = document.getElementById('restoreYearsBtnTop');
                const btn2 = document.getElementById('toggle-multi-select');
                if (mainFilters) mainFilters.style.display = 'none';
                if (costiFilters) costiFilters.style.display = 'none';
                if (btn1) btn1.style.display = 'none';
                if (btn2) btn2.style.display = 'none';
                if (typeof window.renderSpeseDettaglioView === 'function') {
                    window.renderSpeseDettaglioView();
                }
            } else if(targetView === 'comparatore-costi-view') {
                const mainFilters = document.getElementById('year-filters');
                const costiFilters = document.getElementById('costi-year-filters');
                const btn1 = document.getElementById('restoreYearsBtnTop');
                const btn2 = document.getElementById('toggle-multi-select');
                if (mainFilters) mainFilters.style.display = 'none';
                if (costiFilters) costiFilters.style.display = 'none';
                if (btn1) btn1.style.display = 'none';
                if (btn2) btn2.style.display = 'none';
                if (typeof window.updateCostiComparator === 'function') {
                    window.updateCostiComparator();
                }
            } else if(targetView === 'comparatore-ricavi-costi-view') {
                const mainFilters = document.getElementById('year-filters');
                const costiFilters = document.getElementById('costi-year-filters');
                const btn1 = document.getElementById('restoreYearsBtnTop');
                const btn2 = document.getElementById('toggle-multi-select');
                if (mainFilters) mainFilters.style.display = 'none';
                if (costiFilters) costiFilters.style.display = 'none';
                if (btn1) btn1.style.display = 'none';
                if (btn2) btn2.style.display = 'none';
                if (typeof window.renderComparatoreRicaviCostiView === 'function') {
                    window.renderComparatoreRicaviCostiView();
                }
            } else {
                const mainFilters = document.getElementById('year-filters');
                const costiFilters = document.getElementById('costi-year-filters');
                const btn1 = document.getElementById('restoreYearsBtnTop');
                const btn2 = document.getElementById('toggle-multi-select');
                if (mainFilters) mainFilters.style.display = 'flex';
                if (costiFilters) costiFilters.style.display = 'none';
                if (btn1) btn1.style.display = 'inline-block';
                if (btn2) btn2.style.display = 'inline-block';
            }
            
            if(targetView === 'dashboard-view') {
                updateDashboard();
            } else if (targetView === 'table-view') {
                updateTable();
            } else if (targetView === 'yearly-history-view') {
                updateYearlyHistory();
            } else if (targetView === 'comparator-view') {
                updateComparator();
            } else if (targetView === 'analisi-dati-view') {
                updateAnalisiDati();
            } else if (targetView === 'analisi-area-view') {
                updateAnalisiArea();
            } else if (targetView === 'azionariato-view') {
                renderAzionariato();
            } else if (targetView === 'users-view') {
                renderUsersTable();
                renderAccessLogsTable();
                initWebhookInput();
            } else if (targetView === 'bilanci-view') {
                if (typeof window.renderBilanciList === 'function') {
                    window.renderBilanciList('watergarden');
                    window.renderBilanciList('arcoiris');
                }
            } else if (targetView === 'spese-dettaglio-view') {
                if (typeof window.renderSpeseDettaglioView === 'function') {
                    window.renderSpeseDettaglioView();
                }
            } else if (targetView === 'comparatore-costi-view') {
                if (typeof window.updateCostiComparator === 'function') {
                    window.updateCostiComparator();
                }
            } else if (targetView === 'comparatore-ricavi-costi-view') {
                if (typeof window.renderComparatoreRicaviCostiView === 'function') {
                    window.renderComparatoreRicaviCostiView();
                }
            }
            
            // Garantisce che lo scorrimento sia in cima anche dopo il rendering asincrono e dei grafici
            if (typeof window.resetPageScroll === 'function') {
                window.resetPageScroll();
                requestAnimationFrame(() => {
                    window.resetPageScroll();
                    setTimeout(window.resetPageScroll, 30);
                    setTimeout(window.resetPageScroll, 100);
                });
            }
            
            // Chiudi la sidebar su mobile dopo aver cliccato una voce
            if (window.innerWidth <= 768 && targetView) {
                const sidebar = document.querySelector('.sidebar');
                const overlay = document.getElementById('mobile-sidebar-overlay');
                if (sidebar && sidebar.classList.contains('open')) {
                    sidebar.classList.remove('open');
                    if (overlay) overlay.classList.remove('active');
                }
            }
        });
    });
}

// --- Mobile UI ---
window.toggleSidebar = function() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('mobile-sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('active');
};

// --- Database & Local Storage ---
function initDB() {
    // 1. Prova a scaricare il db.json pubblicato tramite il bottone
    fetch('sombra_spa_db.json?t=' + new Date().getTime())
        .then(response => {
            if(!response.ok) throw new Error("JSON not found");
            return response.json();
        })
        .then(json => {
            if(json && json.length > 0) {
                saveDB(json);
            }
            populateYearSelector(getDB());
            updateDashboard();
            if(document.getElementById('dataTableBody')) updateTable();
            if(document.getElementById('yearlyTableBody')) updateYearlyHistory();
            if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
            if(document.getElementById('analisi-area-tbody')) {
                if(typeof updateAnalisiArea === "function") updateAnalisiArea();
            }
        })
        .catch(err => {
            console.log("File JSON non trovato, fallback su Excel:", err);
            // 2. Fallback: Scarica automaticamente il file excel dal server GitHub Pages
            fetch('DB Arcoiris Dashboard.xlsx?t=' + new Date().getTime())
                .then(response => {
                    if(!response.ok) throw new Error("Network response was not ok");
                    return response.arrayBuffer();
                })
                .then(data => {
                    try {
                        const workbook = XLSX.read(new Uint8Array(data), {type: 'array'});
                        const firstSheetName = workbook.SheetNames[0];
                        const worksheet = workbook.Sheets[firstSheetName];
                        const excelJson = XLSX.utils.sheet_to_json(worksheet);
                        
                        if(excelJson.length > 0) {
                            saveDB(excelJson); // Aggiorna il localStorage con i nuovi dati centrali
                        }
                    } catch(e) {
                        console.error("Errore parsing excel online", e);
                    }
                })
                .catch(err2 => {
                    console.log("Nessun excel aggiornato trovato, o errore di rete:", err2);
                    // Uso i dati locali
                })
                .finally(() => {
                    populateYearSelector(getDB());
                    updateDashboard();
                    if(document.getElementById('dataTableBody')) updateTable();
                    if(document.getElementById('yearlyTableBody')) updateYearlyHistory();
                    if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
                    if(document.getElementById('analisi-area-tbody')) {
                        if(typeof updateAnalisiArea === "function") updateAnalisiArea();
                    }
                });
        });
}

function fallbackLoadDB() {
    const data = getDB();
    if(data.length > 0) {
        populateYearSelector(data);
        updateDashboard();
        if(document.getElementById('dataTableBody')) updateTable();
    } else {
        alert("Benvenuto! Non è stato possibile caricare i dati dal server. Assicurati che il file DB Arcoiris Dashboard.xlsx esista sul repository GitHub.");
    }
}

function getDB() {
    const data = localStorage.getItem(DB_KEY);
    let parsed = data ? JSON.parse(data) : [];
    
    // Normalizza i mesi e gli anni se arrivano come stringhe (es. dall'Excel)
    let needsSave = false;
    parsed = parsed.map(item => {
        if (item["ANNO"] !== undefined) {
            const y = parseInt(item["ANNO"]);
            if (!isNaN(y) && item["ANNO"] !== y) {
                item["ANNO"] = y;
                needsSave = true;
            }
        }
        let mese = item["MESE"];
        if (mese !== undefined && !isNaN(mese)) {
            const m = parseInt(mese);
            if (m >= 1 && m <= 12) {
                item["MESE"] = MONTHS_ORDER[m - 1];
                needsSave = true;
            }
        }
        return item;
    });
    
    if (needsSave) saveDB(parsed);
    return parsed;
}

let dbHistoryStack = [];
function saveDB(dataArray, isUndo = false) {
    if(!isUndo) {
        const currentData = localStorage.getItem(DB_KEY);
        if(currentData) dbHistoryStack.push(currentData);
        if(dbHistoryStack.length > 5) dbHistoryStack.shift();
    }
    localStorage.setItem(DB_KEY, JSON.stringify(dataArray));
}

window.undoLastAction = function() {
    if (dbHistoryStack.length > 0) {
        const prevState = dbHistoryStack.pop();
        localStorage.setItem(DB_KEY, prevState);
        updateDashboard();
        if(document.getElementById('dataTableBody')) updateTable();
        if(document.getElementById('yearlyTableBody')) updateYearlyHistory();
        if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
        if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
        alert('Azione annullata con successo!');
    } else {
        alert('Nessuna azione da annullare.');
    }
}

window.publishDatabaseToGitHub = async function() {
    const token = localStorage.getItem('sombra_github_token');
    if (!token) {
        alert('Devi prima configurare il Token GitHub (nella Gestione Utenti) per poter pubblicare.');
        return;
    }
    
    const dbData = localStorage.getItem(DB_KEY);
    if (!dbData || dbData === '[]') {
        alert('Il database è vuoto. Carica prima il file Excel!');
        return;
    }

    const btn = document.getElementById('publishDbBtn');
    const statusMsg = document.getElementById('import-status');
    const originalText = btn ? btn.innerHTML : 'Pubblica Database su Internet';
    
    if(btn) {
        btn.innerHTML = 'Pubblicazione in corso...';
        btn.disabled = true;
    }
    if(statusMsg) {
        statusMsg.className = 'status-msg';
        statusMsg.textContent = 'Caricamento su GitHub in corso...';
        statusMsg.style.display = 'block';
        statusMsg.style.color = '#3b82f6';
    }

    try {
        const DB_FILE = 'sombra_spa_db.json';
        
        // 1. Leggi il file attuale da GitHub per ottenere il SHA
        let fileSha = null;
        try {
            const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${DB_FILE}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github+json'
                }
            });
            if (getRes.ok) {
                const fileData = await getRes.json();
                fileSha = fileData.sha;
            }
        } catch(e) {
            console.warn('Il file db.json non esiste ancora, verrà creato.');
        }

        // 2. Scrivi il file aggiornato su GitHub
        const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${DB_FILE}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'sync: aggiorna database da app web',
                content: btoa(unescape(encodeURIComponent(dbData))),
                ...(fileSha && { sha: fileSha })
            })
        });

        if (putRes.status === 401) throw new Error('Token non valido o scaduto.');
        if (!putRes.ok) {
            const errData = await putRes.json().catch(() => ({}));
            throw new Error(errData.message || `Errore GitHub (${putRes.status})`);
        }

        if(statusMsg) {
            statusMsg.className = 'status-msg success';
            statusMsg.textContent = 'Database pubblicato con successo! Tutti gli utenti vedranno i nuovi dati ricaricando la pagina entro 1-2 minuti.';
            statusMsg.style.color = '#10b981';
        }
    } catch (err) {
        console.error('GitHub sync error:', err);
        if(statusMsg) {
            statusMsg.className = 'status-msg error';
            statusMsg.textContent = 'Errore: ' + err.message;
            statusMsg.style.color = '#ef4444';
        }
    } finally {
        if(btn) {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }
};

// --- Event Listeners ---
function setupEventListeners() {


    



    // Ripristina Anni Nascosti
    const restoreHandler = () => {
        hiddenYears = [];
        saveRoleSpecificSettings();
        alert("Tutti gli anni nascosti sono stati ripristinati!");
        populateYearSelector(getDB());
        updateDashboard();
        updateTable();
        updateYearlyHistory();
        if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
        if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
    };
    const restoreBtn1 = document.getElementById('restoreYearsBtn');
    if (restoreBtn1) restoreBtn1.addEventListener('click', restoreHandler);
    const restoreBtn2 = document.getElementById('restoreYearsBtnTop');
    if (restoreBtn2) restoreBtn2.addEventListener('click', restoreHandler);

    // Cambio Anno gestito nei pill

    // Toggle Selezione Multipla
    document.getElementById('toggle-multi-select').addEventListener('click', (e) => {
        e.target.classList.toggle('active');
        isMultiSelect = e.target.classList.contains('active');
        saveRoleSpecificSettings();
        
        // Se disabilitiamo la selezione multipla, e abbiamo più anni selezionati,
        // teniamo solo l'anno più recente
        if(!isMultiSelect && selectedYears.size > 1) {
            const maxYear = Math.max(...Array.from(selectedYears));
            selectedYears.clear();
            selectedYears.add(maxYear);
            saveRoleSpecificSettings();
            populateYearSelector(getDB());
            updateDashboard();
            updateTable();
            updateYearlyHistory();
            if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
            if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
        }
    });

    // Form Inserimento Dati
    document.getElementById('dataInputForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newEntry = {
            "ANNO": parseInt(document.getElementById('input-anno').value),
            "MESE": document.getElementById('input-mese').value,
            "Diarias": parseFloat(document.getElementById('input-diarias').value || 0),
            "A&B": parseFloat(document.getElementById('input-ab').value || 0),
            "Spa": parseFloat(document.getElementById('input-spa').value || 0),
            "Outros": parseFloat(document.getElementById('input-outros').value || 0),
            "Taxas (ISS, servicos)": parseFloat(document.getElementById('input-taxas').value || 0),
            "% occup.": parseFloat(document.getElementById('input-occup').value || 0),
            "Diaria media": parseFloat(document.getElementById('input-diaria-media').value || 0),
            "n. diarie": parseFloat(document.getElementById('input-n-diarie').value || 0)
        };
        
        // Calcolo Net Sales
        newEntry["Total (Net sales)"] = newEntry["Diarias"] + newEntry["A&B"] + newEntry["Spa"] + newEntry["Outros"];

        let db = getDB();
        
        // Controlla se esiste già questo mese/anno e aggiornalo, altrimenti aggiungi
        const existingIndex = db.findIndex(item => item["ANNO"] == newEntry["ANNO"] && item["MESE"] == newEntry["MESE"]);
        if(existingIndex >= 0) {
            db[existingIndex] = {...db[existingIndex], ...newEntry};
        } else {
            db.push(newEntry);
        }
        
        saveDB(db);
        alert("Dati salvati con successo!");
        document.getElementById('dataInputForm').reset();
        
        populateYearSelector(db);
        updateDashboard();
    });
}

// --- Funzionalità Importazione/Esportazione ---
function handleExcelUpload(e) {
    const file = e.target.files[0];
    if(!file) return;

    const statusEl = document.getElementById('import-status');
    statusEl.textContent = "Lettura file in corso...";
    statusEl.className = "status-msg";

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, {type: 'array'});
            
            // Prendiamo il primo foglio
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            
            // Convertiamo in JSON
            const json = XLSX.utils.sheet_to_json(worksheet);
            
            if(json.length > 0) {
                // Sostituiamo il DB
                saveDB(json);
                statusEl.textContent = `Importazione completata: trovati ${json.length} record!`;
                statusEl.className = "status-msg success";
                
                populateYearSelector(json);
                
                setTimeout(() => {
                    document.querySelector('.nav-item[data-view="dashboard-view"]').click();
                }, 1500);
            } else {
                statusEl.textContent = "Errore: il file sembra vuoto.";
                statusEl.className = "status-msg error";
            }
        } catch (error) {
            console.error(error);
            statusEl.textContent = "Errore durante la lettura del file Excel.";
            statusEl.className = "status-msg error";
        }
    };
    reader.readAsArrayBuffer(file);
}

function exportData() {
    const db = getDB();
    if(db.length === 0) {
        alert("Nessun dato da esportare.");
        return;
    }
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "sombra_spa_backup_" + new Date().toISOString().split('T')[0] + ".json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

function populateYearSelector(db) {
    if(!db || db.length === 0) return;
    
    let years = [...new Set(db.map(item => item["ANNO"]).filter(y => y))].sort((a,b) => b-a);
    
    // Default: mostra solo gli ultimi 5 anni, nasconde i più vecchi
    if (selectedYears === null) {
        hiddenYears = [];
        if (years.length > 5) {
            hiddenYears = years.slice(5); // nasconde tutto oltre il 5° anno più recente
        }
    }

    // Filtra gli anni nascosti
    years = years.filter(y => !hiddenYears.includes(y));

    const container = document.getElementById('year-filters');
    if(!container) return;
    
    container.innerHTML = '';
    
    // Se default, seleziona solo l'anno più recente (il primo essendo decrescenti)
    if(selectedYears === null) {
        if(years.length > 0) {
            selectedYears = new Set([years[0]]);
        } else {
            selectedYears = new Set();
        }
        saveRoleSpecificSettings();
    } else if(selectedYears.size === 0 && years.length > 0) {
        selectedYears.add(years[0]);
        saveRoleSpecificSettings();
    }
    
    // Se l'anno selezionato è stato nascosto e non c'è altro, rimpiazziamo
    if(years.length > 0) {
        let hasActive = false;
        years.forEach(y => { if(selectedYears.has(y)) hasActive = true; });
        if(!hasActive) {
            selectedYears.clear();
            selectedYears.add(years[0]);
            saveRoleSpecificSettings();
        }
    }
    
    years.forEach(year => {
        const btn = document.createElement('button');
        btn.className = 'year-pill';
        if(selectedYears.has(year)) {
            btn.classList.add('active');
        }
        
        btn.innerHTML = `${year} <span class="hide-year" title="Nascondi ${year} dal cruscotto" style="color:var(--accent-red); margin-left:6px; font-size:1.1rem; opacity:0.6; padding:0 4px;">&times;</span>`;
        
        btn.addEventListener('click', (e) => {
            // Se clicca sulla X rossa
            if(e.target.classList.contains('hide-year')) {
                e.stopPropagation();
                if(confirm(`Sei sicuro di voler nascondere l'anno ${year}? I dati non verranno cancellati dal database.`)) {
                    hiddenYears.push(year);
                    selectedYears.delete(year);
                    saveRoleSpecificSettings();
                    populateYearSelector(db);
                    updateDashboard();
                    updateTable();
                    updateYearlyHistory();
                    if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
                    if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
                }
                return;
            }

            if(isMultiSelect) {
                // Modalità Multipla
                if(selectedYears.has(year)) {
                    if(selectedYears.size > 1) {
                        selectedYears.delete(year);
                        btn.classList.remove('active');
                    }
                } else {
                    selectedYears.add(year);
                    btn.classList.add('active');
                }
            } else {
                // Modalità Singola
                if(!selectedYears.has(year)) {
                    selectedYears.clear();
                    selectedYears.add(year);
                    // Aggiorniamo visivamente tutti i bottoni
                    container.querySelectorAll('.year-pill').forEach(p => p.classList.remove('active'));
                    btn.classList.add('active');
                }
            }
            saveRoleSpecificSettings();
            updateDashboard();
            updateTable();
            updateYearlyHistory();
            if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
            if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
        });
        
        container.appendChild(btn);
    });
}

// --- Funzionalità Dashboard ---

const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
};

const formatPercent = (value) => {
    // Se il valore nel DB è es. 0.80 per l'80% o direttamente 80
    let val = parseFloat(value || 0);
    if(val < 1 && val > 0) val = val * 100;
    return val.toFixed(2) + '%';
};

function updateDashboard() {
    const db = getDB();
    if(db.length === 0) return;
    
    const currentYearData = db.filter(item => selectedYears.has(item["ANNO"]));
    
    // Calcola Totali Anno Corrente
    const totalNetSales = currentYearData.reduce((sum, item) => sum + (parseFloat(item["Total (Net sales)"]) || 0), 0);
    const totalDiarias = currentYearData.reduce((sum, item) => sum + (parseFloat(item["Diarias"]) || 0), 0);
    let totalTaxes = 0;
    let totalGross = 0;
    currentYearData.forEach(item => {
        const net = parseFloat(item["Total (Net sales)"]) || 0;
        let tax = parseFloat(item["Taxas (ISS, servicos)"]) || 0;
        let gross = parseFloat(item["Total Bruto"]) || 0;
        const altCol = parseFloat(item["Total (gross taxes)"]) || 0;
        
        if (tax === 0 && altCol > 0) {
            if (altCol >= net && net > 0) {
                gross = gross || altCol;
                tax = gross - net;
            } else {
                tax = altCol;
            }
        }
        totalTaxes += tax;
        totalGross += gross || (net + tax);
    });
    
    // Media Occupazione
    const validOccupancy = currentYearData.filter(item => {
        const occ = parseFloat(item["% occup."] || item["Ocupação %"]) || 0;
        const net = parseFloat(item["Total (Net sales)"]) || parseFloat(item["Diarias"]) || 0;
        return occ > 0 || net > 0;
    });
    const avgOccupancy = validOccupancy.length > 0 ? 
        validOccupancy.reduce((sum, item) => sum + (parseFloat(item["% occup."] || item["Ocupação %"]) || 0), 0) / validOccupancy.length : 0;
    
    // Calcola Totale Anno Precedente per il Trend (solo sugli stessi mesi disponibili nell'anno corrente)
    let prevTotalNetSales = 0;
    selectedYears.forEach(year => {
        const yNum = parseInt(year, 10);
        
        // Troviamo i mesi effettivamente presenti (con fatturato > 0) per questo anno selezionato
        const currentYearMonths = currentYearData
            .filter(item => parseInt(item["ANNO"], 10) === yNum && (parseFloat(item["Total (Net sales)"]) > 0 || parseFloat(item["Diarias"]) > 0))
            .map(item => item["MESE"]);

        const prevYearData = db.filter(item => 
            parseInt(item["ANNO"], 10) === (yNum - 1) && 
            currentYearMonths.includes(item["MESE"])
        );
        prevTotalNetSales += prevYearData.reduce((sum, item) => sum + (parseFloat(item["Total (Net sales)"]) || 0), 0);
    });
    
    // Aggiorna UI KPIs
    const kpiTotRevEl = document.getElementById('kpi-total-revenue');
    if (kpiTotRevEl) kpiTotRevEl.textContent = formatCurrency(totalNetSales);
    
    const kpiDiariasEl = document.getElementById('kpi-diarias');
    if (kpiDiariasEl) kpiDiariasEl.textContent = formatCurrency(totalDiarias);
    
    const diariasPercEl = document.getElementById('kpi-diarias-perc');
    if(diariasPercEl) {
        if(totalNetSales > 0) {
            const diariasPct = (totalDiarias / totalNetSales) * 100;
            diariasPercEl.textContent = `(${diariasPct.toFixed(1)}%)`;
        } else {
            diariasPercEl.textContent = `(0%)`;
        }
    }

    const kpiOccEl = document.getElementById('kpi-occupancy');
    if (kpiOccEl) kpiOccEl.textContent = formatPercent(avgOccupancy);
    
    const kpiGrossEl = document.getElementById('kpi-gross-sales');
    if (kpiGrossEl) kpiGrossEl.textContent = formatCurrency(totalGross);
    else if (document.getElementById('kpi-taxes')) document.getElementById('kpi-taxes').textContent = formatCurrency(totalTaxes);

    // Aggiorna Titolo Grafico Mensile
    const chartTitleEl = document.getElementById('monthlyChartTitle');
    if(chartTitleEl) {
        if(isMultiSelect && selectedYears.size > 0) {
            chartTitleEl.textContent = `${typeof t === "function" ? t("chart.monthlyRevenue") : "Andamento Mensile Fatturato"} (${Array.from(selectedYears).sort().join(", ")})`;
        } else if(selectedYears.size > 0) {
            chartTitleEl.textContent = `${typeof t === "function" ? t("chart.monthlyRevenue") : "Andamento Mensile Fatturato"} (${Array.from(selectedYears)[0]})`;
        } else {
            chartTitleEl.textContent = `${typeof t === "function" ? t("chart.monthlyRevenue") : "Andamento Mensile Fatturato"}`;
        }
    }
    
    // Trend UI
    const trendEl = document.getElementById('kpi-revenue-trend');
    if (trendEl) {
        if(prevTotalNetSales > 0) {
            const trendPct = ((totalNetSales - prevTotalNetSales) / prevTotalNetSales) * 100;
            if(trendPct >= 0) {
                trendEl.className = 'trend positive';
                trendEl.innerHTML = `<i class="ph ph-trend-up"></i> ${trendPct.toFixed(2)}% vs anno prec. (stessi mesi)`;
            } else {
                trendEl.className = 'trend negative';
                trendEl.innerHTML = `<i class="ph ph-trend-down"></i> ${Math.abs(trendPct).toFixed(2)}% vs anno prec. (stessi mesi)`;
            }
        } else {
            trendEl.innerHTML = `Nessun dato anno prec.`;
            trendEl.className = 'trend';
        }
    }

    // Disegna Grafici
    drawMonthlyChart(db);
    drawYearlyChart(db);
}

function updateTable() {
    const db = getDB();
    const tableBody = document.getElementById('dataTableBody');
    tableBody.innerHTML = '';
    
    // Filtriamo in base agli anni selezionati
    let filteredDb = db.filter(item => selectedYears.has(item["ANNO"]));
    
    // Ordina per Anno decrescente e poi per Mese decrescente
    const sortedDb = [...filteredDb].sort((a, b) => {
        if(a["ANNO"] !== b["ANNO"]) return b["ANNO"] - a["ANNO"];
        return MONTHS_ORDER.indexOf(b["MESE"]) - MONTHS_ORDER.indexOf(a["MESE"]);
    });

    let sumDiarias = 0;
    let sumAB = 0;
    let sumSpa = 0;
    let sumOutros = 0;
    let sumNetSales = 0;
    let sumTaxas = 0;
    let sumBrutSales = 0;
    let sumNDiarie = 0;

    sortedDb.forEach(item => {
        const netSales = parseFloat(item["Total (Net sales)"]) || 0;
        let taxas = parseFloat(item["Taxas (ISS, servicos)"]) || 0;
        let brutSales = parseFloat(item["Total Bruto"]) || 0;
        const altCol = parseFloat(item["Total (gross taxes)"]) || 0;
        
        if (taxas === 0 && altCol > 0) {
            if (altCol >= netSales && netSales > 0) {
                brutSales = brutSales || altCol;
                taxas = brutSales - netSales;
            } else {
                taxas = altCol;
            }
        }
        brutSales = brutSales || (netSales + taxas);
        const diariaMedia = parseFloat(item["Diaria media"]) || 0;
        const nDiarie = parseFloat(item["n. diarie"]) || 0;
        
        sumDiarias += parseFloat(item["Diarias"]) || 0;
        sumAB += parseFloat(item["A&B"]) || 0;
        sumSpa += parseFloat(item["Spa"]) || 0;
        sumOutros += parseFloat(item["Outros"]) || 0;
        sumNetSales += netSales;
        sumTaxas += taxas;
        sumBrutSales += brutSales;
        sumNDiarie += nDiarie;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${item["MESE"] || '-'} ${item["ANNO"] || ''}</strong></td>
            <td>${formatCurrency(item["Diarias"])}</td>
            <td>${formatCurrency(item["A&B"])}</td>
            <td>${formatCurrency(item["Spa"])}</td>
            <td>${formatCurrency(item["Outros"])}</td>
            <td><strong>${formatCurrency(netSales)}</strong></td>
            <td>${formatCurrency(taxas)}</td>
            <td><strong>${formatCurrency(brutSales)}</strong></td>
            <td>${formatCurrency(diariaMedia)}</td>
            <td>${nDiarie}</td>
            <td>${formatPercent(item["% occup."])}</td>
            <td>${formatCurrency(item["RevPar"])}</td>
            <td>
                ${currentUserRole === 'ADMIN' ? `
                <button class="btn-action edit-btn" onclick="openEditModal(${item["ANNO"]}, '${item["MESE"]}')"><i class="ph ph-pencil-simple"></i></button>
                <button class="btn-action delete-btn" onclick="deleteRow(${item["ANNO"]}, '${item["MESE"]}')"><i class="ph ph-trash"></i></button>
                ` : `<span style="color: #cbd5e1; font-size: 0.8rem;">Solo Lettura</span>`}
            </td>
        `;
        tableBody.appendChild(tr);
    });

    if(sortedDb.length > 0) {
        const trTotal = document.createElement('tr');
        trTotal.style.backgroundColor = 'rgba(59, 130, 246, 0.08)';
        trTotal.innerHTML = `
            <td><strong>TOTALE SELEZIONE</strong></td>
            <td><strong>${formatCurrency(sumDiarias)}</strong></td>
            <td><strong>${formatCurrency(sumAB)}</strong></td>
            <td><strong>${formatCurrency(sumSpa)}</strong></td>
            <td><strong>${formatCurrency(sumOutros)}</strong></td>
            <td><strong>${formatCurrency(sumNetSales)}</strong></td>
            <td><strong>${formatCurrency(sumTaxas)}</strong></td>
            <td><strong>${formatCurrency(sumBrutSales)}</strong></td>
            <td></td>
            <td><strong>${sumNDiarie}</strong></td>
            <td></td>
            <td></td>
        `;
        tableBody.appendChild(trTotal);
    }
}

// ==========================================
// YEARLY HISTORY LOGIC
// ==========================================

window.updateYearlyHistory = function() {
    let db = getDB();
    
    // Filtra per anni selezionati/nascosti
    if(isMultiSelect && selectedYears.size > 0) {
        db = db.filter(item => selectedYears.has(item["ANNO"]));
    } else {
        db = db.filter(item => !hiddenYears.includes(item["ANNO"]));
    }

    const yearlyData = {};

    db.forEach(item => {
        const y = parseInt(item["ANNO"], 10);
        if(!y || isNaN(y)) return;

        if(!yearlyData[y]) {
            yearlyData[y] = {
                anno: y,
                diarias: 0, ab: 0, spa: 0, outros: 0,
                netSales: 0, taxas: 0, brutSales: 0,
                diariaMediaSum: 0, nDiarie: 0, occupazioneSum: 0,
                count: 0,
                dataCount: 0
            };
        }
        
        yearlyData[y].diarias += parseFloat(item["Diarias"]) || 0;
        yearlyData[y].ab += parseFloat(item["A&B"]) || 0;
        yearlyData[y].spa += parseFloat(item["Spa"]) || 0;
        yearlyData[y].outros += parseFloat(item["Outros"]) || 0;
        
        const localNetSales = parseFloat(item["Total (Net sales)"]) || 0;
        let tax = parseFloat(item["Taxas (ISS, servicos)"]) || 0;
        let gross = parseFloat(item["Total Bruto"]) || 0;
        const altCol = parseFloat(item["Total (gross taxes)"]) || 0;
        
        if(tax === 0 && altCol > 0) {
            if(altCol >= localNetSales && localNetSales > 0) {
                gross = gross || altCol;
                tax = gross - localNetSales;
            } else {
                tax = altCol;
            }
        }
        
        yearlyData[y].netSales += localNetSales;
        yearlyData[y].taxas += tax;
        yearlyData[y].brutSales += gross || (localNetSales + tax);
        
        yearlyData[y].diariaMediaSum += parseFloat(item["Diaria media"]) || 0;
        yearlyData[y].nDiarie += parseFloat(item["n. diarie"]) || 0;
        yearlyData[y].occupazioneSum += parseFloat(item["% occup."] || item["Ocupação %"]) || 0;
        yearlyData[y].count += 1;
        
        if (parseFloat(item["Diaria media"]) > 0 || parseFloat(item["% occup."] || item["Ocupação %"]) > 0 || parseFloat(item["Diarias"]) > 0 || parseFloat(item["Total (Net sales)"]) > 0) {
            yearlyData[y].dataCount += 1;
        }
    });

    const years = Object.keys(yearlyData).sort((a,b) => a-b);
    
    // 1. Populate Table
    const tbody = document.getElementById('yearlyTableBody');
    if (tbody) {
        tbody.innerHTML = '';
        
        const tableYears = [...years].reverse();
        tableYears.forEach(y => {
            const d = yearlyData[y];
            const activeMonths = d.dataCount > 0 ? d.dataCount : d.count;
            const avgDiaria = activeMonths > 0 ? d.diariaMediaSum / activeMonths : 0;
            const avgOccup = activeMonths > 0 ? d.occupazioneSum / activeMonths : 0;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${y}</strong></td>
                <td>${formatCurrency(d.diarias)}</td>
                <td>${formatCurrency(d.ab)}</td>
                <td>${formatCurrency(d.spa)}</td>
                <td>${formatCurrency(d.outros)}</td>
                <td><strong>${formatCurrency(d.netSales)}</strong></td>
                <td>${formatCurrency(d.taxas)}</td>
                <td><strong>${formatCurrency(d.brutSales)}</strong></td>
                <td>${formatCurrency(avgDiaria)}</td>
                <td>${d.nDiarie}</td>
                <td>${formatPercent(avgOccup)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // 2. Charts
    drawYearlyTrendChart(years, yearlyData);
    drawYearlyCompositionChart(years, yearlyData);
};

function drawYearlyTrendChart(years, dataObj) {
    const canvas = document.getElementById('yearlyTrendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let activeYears = years.filter(y => selectedYears.has(parseInt(y, 10)));
    if(activeYears.length === 0 && selectedYears.size > 0) {
        activeYears = Array.from(selectedYears).map(String);
    }
    if(activeYears.length === 0) return;
    
    let chartLabels = [];
    let chartData = [];
    
    if (activeYears.length === 1) {
        const singleYear = activeYears[0];
        chartLabels = [...MONTHS_ORDER];
        const db = getDB();
        const yearData = db.filter(item => item["ANNO"] == singleYear);
        chartData = MONTHS_ORDER.map(month => {
            const item = yearData.find(x => x["MESE"] === month);
            if (!item) return null;
            let val = parseFloat(item["Total (Net sales)"]);
            if (isNaN(val) || val === 0) return null;
            return val;
        });
    } else {
        chartLabels = activeYears;
        chartData = activeYears.map(y => dataObj[y].netSales === 0 ? null : dataObj[y].netSales);
    }
    
    const titleEl = document.getElementById('yearlyTrendChartTitle');
    if (titleEl) {
        titleEl.textContent = `Andamento Fatturato Annuo (NET) - ${activeYears.join(', ')}`;
    }
    
    const selectEl = document.querySelector('select[onchange*="yearlyTrendChart"]');
    const currentType = selectEl ? selectEl.value : 'line';
    const bgColor = currentType === 'bar' ? 'rgba(59, 130, 246, 0.8)' : 'rgba(59, 130, 246, 0.1)';
    
    if(yearlyTrendChartInstance) {
        yearlyTrendChartInstance.destroy();
    }

    yearlyTrendChartInstance = new Chart(ctx, {
        type: currentType,
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Net Sales (R$)',
                data: chartData,
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: bgColor,
                borderWidth: 2,
                pointBackgroundColor: 'rgba(59, 130, 246, 1)',
                fill: true,
                tension: 0.4,
                maxBarThickness: 40,
                barPercentage: 0.8
            }]
        },
        options: {
            layout: { padding: { left: 50, right: 50, top: 30, bottom: 10 } },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                datalabels: {
                    align: 'top',
                    anchor: 'end',
                    formatter: function(value) {
                        if (!value) return '';
                        if (value >= 1000) {
                            return 'R$ ' + (value / 1000).toFixed(1) + 'k';
                        }
                        return 'R$ ' + value.toFixed(0);
                    },
                    font: { weight: 'bold', size: 10 },
                    color: '#475569'
                },
                tooltip: {
                    callbacks: { label: c => formatCurrency(c.raw) }
                }
            },
            scales: {
                y: { beginAtZero: true, grace: '15%', grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { offset: true }
            }
        }
    });
}

function drawYearlyCompositionChart(years, dataObj) {
    const canvas = document.getElementById('yearlyCompositionChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if(years.length === 0) return;
    
    const activeYears = years.filter(y => selectedYears.has(parseInt(y, 10)));
    if(activeYears.length === 0) return;
    
    let totalDiarias = 0, totalAb = 0, totalSpa = 0, totalOutros = 0;
    activeYears.forEach(y => {
        const d = dataObj[y];
        if(d) {
            totalDiarias += d.diarias || 0;
            totalAb += d.ab || 0;
            totalSpa += d.spa || 0;
            totalOutros += d.outros || 0;
        }
    });
    
    const titleEl = document.getElementById('yearlyCompositionChartTitle');
    if(titleEl) {
        titleEl.textContent = `${typeof t === "function" ? t("chart.revenueComposition") : "Composizione Ricavi"} (${activeYears.join(", ")})`;
    }
    
    if(yearlyCompositionChartInstance) {
        yearlyCompositionChartInstance.destroy();
    }

    yearlyCompositionChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Diarias', 'A&B', 'Spa', 'Outros'],
            datasets: [{
                data: [totalDiarias, totalAb, totalSpa, totalOutros],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(139, 92, 246, 0.8)'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' },
                datalabels: {
                    color: '#fff',
                    font: { weight: 'bold', size: 14 },
                    formatter: (value, ctx) => {
                        let sum = 0;
                        let dataArr = ctx.chart.data.datasets[0].data;
                        dataArr.map(data => { sum += data; });
                        if (!sum) return '';
                        if (!value) return '';
                        let percentage = (value * 100 / sum).toFixed(1) + "%";
                        return percentage;
                    }
                },
                tooltip: {
                    callbacks: { label: c => c.label + ': ' + formatCurrency(c.raw) }
                }
            }
        }
    });
}


// ==========================================
// PDF EXPORT & SNIPPING TOOL LOGIC
// ==========================================

// Toggle Dropdown
const pdfBtn = document.getElementById('pdf-export-btn');
const pdfMenu = document.getElementById('pdf-export-menu');

if (pdfBtn && pdfMenu) {
    pdfBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pdfMenu.classList.toggle('show');
    });
    document.addEventListener('click', () => {
        pdfMenu.classList.remove('show');
    });
}

// Native Print with Orientation
window.exportNativePDF = function(orientation) {
    pdfMenu.classList.remove('show');
    
    // Inject @page CSS
    let style = document.getElementById('print-orientation');
    if(!style) {
        style = document.createElement('style');
        style.id = 'print-orientation';
        document.head.appendChild(style);
    }
    style.innerHTML = `@media print { @page { size: ${orientation}; } }`;
    
    // Slight delay to allow CSS to apply before opening dialog
    setTimeout(() => {
        window.print();
    }, 100);
};

// Snipping Tool Logic
let snippingOverlay, snippingBox;
let isSnipping = false;
let startX, startY;

window.startSnippingTool = function() {
    pdfMenu.classList.remove('show');
    snippingOverlay = document.getElementById('snipping-overlay');
    snippingBox = document.getElementById('snipping-box');
    
    if(!snippingOverlay || !snippingBox) return;
    
    snippingOverlay.style.display = 'block';
    document.body.style.userSelect = 'none'; // Prevent text selection
};

// Esc to cancel
document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && snippingOverlay && snippingOverlay.style.display === 'block') {
        snippingOverlay.style.display = 'none';
        snippingBox.style.display = 'none';
        document.body.style.userSelect = 'auto';
    }
});

if(document.getElementById('snipping-overlay')) {
    const overlay = document.getElementById('snipping-overlay');
    const box = document.getElementById('snipping-box');
    
    overlay.addEventListener('mousedown', (e) => {
        isSnipping = true;
        startX = e.clientX;
        startY = e.clientY;
        
        box.style.left = startX + 'px';
        box.style.top = startY + 'px';
        box.style.width = '0px';
        box.style.height = '0px';
        box.style.display = 'block';
    });
    
    overlay.addEventListener('mousemove', (e) => {
        if(!isSnipping) return;
        
        const currentX = e.clientX;
        const currentY = e.clientY;
        
        const width = Math.abs(currentX - startX);
        const height = Math.abs(currentY - startY);
        
        box.style.width = width + 'px';
        box.style.height = height + 'px';
        box.style.left = (currentX < startX ? currentX : startX) + 'px';
        box.style.top = (currentY < startY ? currentY : startY) + 'px';
    });
    
    overlay.addEventListener('mouseup', async (e) => {
        if(!isSnipping) return;
        isSnipping = false;
        
        // Get final coordinates
        const rect = box.getBoundingClientRect();
        
        // Hide overlay immediately so it's not in the screenshot
        overlay.style.display = 'none';
        box.style.display = 'none';
        document.body.style.userSelect = 'auto';
        
        if(rect.width < 50 || rect.height < 50) {
            alert("Area troppo piccola. Riprova.");
            return;
        }
        
        // Small delay to ensure overlay is gone from DOM render
        setTimeout(async () => {
            try {
                const w = Math.round(rect.width);
                const h = Math.round(rect.height);
                const x = Math.round(rect.left + window.scrollX);
                const y = Math.round(rect.top + window.scrollY);

                // html2canvas capture
                const canvas = await html2canvas(document.body, {
                    x: x,
                    y: y,
                    width: w,
                    height: h,
                    scale: 2, // High quality
                    allowTaint: true,
                    useCORS: true,
                    backgroundColor: '#ffffff', // Prevent transparent to black/washed out issues in JPEG
                    logging: false
                });
                
                const imgData = canvas.toDataURL('image/jpeg', 1.0);
                
                // Determine orientation based on aspect ratio
                const orientation = w > h ? 'l' : 'p';
                
                // Create PDF matching the exact pixel dimensions of the snippet
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({
                    orientation: orientation,
                    unit: 'px',
                    format: [w, h]
                });
                
                pdf.addImage(imgData, 'JPEG', 0, 0, w, h);
                
                // Aggiungiamo un timestamp per evitare che Acrobat blocchi il file se è già aperto
                const timestamp = new Date().getTime();
                pdf.save(`Sombra_Spa_Ritagliato_${timestamp}.pdf`);
                
            } catch (error) {
                console.error("Errore durante il ritaglio:", error);
                alert("Errore durante la creazione del PDF. Se stai aprendo il file in locale, il browser potrebbe bloccare la lettura delle immagini. Errore: " + error.message);
            }
        }, 150);
    });
}

// --- Grafici Chart.js ---
function drawMonthlyChart(db) {
    const ctx = document.getElementById('monthlyRevenueChart').getContext('2d');
    
    if(monthlyChartInstance) {
        monthlyChartInstance.destroy();
    }

    const datasets = [];
    const colors = [
        ['rgba(59, 130, 246, 0.8)', 'rgba(99, 102, 241, 0.4)'], // Blue
        ['rgba(20, 184, 166, 0.8)', 'rgba(13, 148, 136, 0.4)'], // Teal
        ['rgba(245, 158, 11, 0.8)', 'rgba(217, 119, 6, 0.4)'], // Orange
        ['rgba(239, 68, 68, 0.8)', 'rgba(220, 38, 38, 0.4)'] // Red
    ];
    
    let colorIndex = 0;
    
    // Ordiniamo gli anni in modo crescente per il grafico (es. 2024 a sinistra di 2025)
    const sortedSelectedYears = Array.from(selectedYears).sort((a,b) => a-b);

    sortedSelectedYears.forEach(year => {
        const yearData = db.filter(item => item["ANNO"] === year);
        const monthlySales = Array(12).fill(null);
        
        yearData.forEach(item => {
            const monthIndex = MONTHS_ORDER.indexOf(item["MESE"]);
            if(monthIndex !== -1) {
                let val = parseFloat(item["Total (Net sales)"] || item["Diarias"]) || 0;
                monthlySales[monthIndex] = val === 0 ? null : val;
            }
        });
        
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        const c = colors[colorIndex % colors.length];
        gradient.addColorStop(0, c[0]);
        gradient.addColorStop(1, c[1]);
        
        datasets.push({
            label: `Fatturato ${year} (R$)`,
            data: monthlySales,
            backgroundColor: gradient,
            borderRadius: 6,
            borderWidth: 0,
        });
        
        colorIndex++;
    });

    monthlyChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: MONTHS_ORDER,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: datasets.length > 1 },
                datalabels: {
                    anchor: 'end',
                    align: 'end',
                    formatter: function(value) {
                        if (!value) return '';
                        if (value >= 1000) {
                            return 'R$ ' + (value / 1000).toFixed(1) + 'k';
                        }
                        return 'R$ ' + value.toFixed(0);
                    },
                    font: { weight: 'bold', size: 10 },
                    color: '#475569'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatCurrency(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grace: '15%',
                    grid: { color: 'rgba(0,0,0,0.05)', drawBorder: false }
                },
                x: {
                    grid: { display: false, drawBorder: false }
                }
            }
        }
    });
}

function drawYearlyChart(db) {
    const ctx = document.getElementById('yearlyRevenueChart').getContext('2d');
    
    // Raggruppa per anno
    const yearlyTotals = {};
    const currentYear = new Date().getFullYear(); // Es. 2026
    
    db.forEach(item => {
        const y = parseInt(item["ANNO"], 10);
        // Escludi l'anno in corso (parziale)
        if(y && !isNaN(y) && y < currentYear) {
            if(!yearlyTotals[y]) yearlyTotals[y] = 0;
            yearlyTotals[y] += parseFloat(item["Total (Net sales)"] || item["Diarias"]) || 0;
        }
    });

    // Prendi solo gli ultimi 5 anni disponibili
    const labels = Object.keys(yearlyTotals).sort((a,b) => a-b).slice(-5);
    const data = labels.map(y => yearlyTotals[y] === 0 ? null : yearlyTotals[y]);

    if(yearlyChartInstance) {
        yearlyChartInstance.destroy();
    }

    yearlyChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Fatturato Totale (R$)',
                data: data,
                backgroundColor: 'rgba(99, 102, 241, 0.8)', // Più solido e visibile
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            layout: { padding: { left: 50, right: 50, top: 30, bottom: 10 } },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                datalabels: {
                    anchor: 'end',
                    align: 'end',
                    formatter: function(value) {
                        if (!value) return '';
                        if (value >= 1000) {
                            return 'R$ ' + (value / 1000).toFixed(1) + 'k';
                        }
                        return 'R$ ' + value.toFixed(0);
                    },
                    font: { weight: 'bold', size: 10 },
                    color: '#475569'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return formatCurrency(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grace: '15%',
                    grid: { color: 'rgba(0,0,0,0.05)', drawBorder: false }
                },
                x: {
                    grid: { display: false, drawBorder: false }
                }
            }
        }
    });
}

// ==========================================
// EDIT MODAL LOGIC
// ==========================================

window.calcEditSales = function() {
    const getVal = id => parseFloat(document.getElementById(id).value) || 0;
    const diarias = getVal('edit-diarias-val');
    const ab = getVal('edit-ab');
    const spa = getVal('edit-spa');
    const outros = getVal('edit-outros');
    const taxas = getVal('edit-taxas');
    
    const netSales = diarias + ab + spa + outros;
    const brutSales = netSales + taxas;
    
    // Mostriamo fino a 2 decimali nei campi auto-calcolati
    document.getElementById('edit-netsales').value = netSales.toFixed(2);
    document.getElementById('edit-bruto').value = brutSales.toFixed(2);
};

window.openEditModal = function(anno, mese) {
    try {
        const db = getDB();
        const record = db.find(r => r["ANNO"] == anno && r["MESE"] == mese);
        if(!record) {
            alert("Errore: Impossibile trovare i dati per " + mese + " " + anno);
            return;
        }
        
        document.getElementById('edit-anno').value = record["ANNO"];
        document.getElementById('edit-mese').value = record["MESE"];
        
        const parseValue = (val) => {
            if (val === undefined || val === null || val === '') return 0;
            if (typeof val === 'number') return val;
            return parseFloat(String(val).replace(/[^0-9.-]+/g, '')) || 0;
        };

        // Ricavi e tasse
        document.getElementById('edit-diarias-val').value = parseValue(record["Diarias"]);
        document.getElementById('edit-ab').value = parseValue(record["A&B"]);
        document.getElementById('edit-spa').value = parseValue(record["Spa"]);
        document.getElementById('edit-outros').value = parseValue(record["Outros"]);
        document.getElementById('edit-taxas').value = parseValue(record["Taxas (ISS, servicos)"] || record["Total (gross taxes)"]);
        
        // Calcola automaticamente i totali in base ai ricavi
        calcEditSales();
        
        // Performance
        document.getElementById('edit-ndiarie').value = parseValue(record["n. diarie"]);
        document.getElementById('edit-diariamedia').value = parseValue(record["Diaria media"]);
        document.getElementById('edit-revpar').value = parseValue(record["RevPar"]);
        document.getElementById('edit-occupazione').value = parseValue(record["% occup."] || record["Ocupação %"]);
        
        document.getElementById('edit-modal').style.display = 'flex';
    } catch (error) {
        alert("Si è verificato un errore durante l'apertura del modulo: " + error.message);
        console.error(error);
    }
};

window.closeEditModal = function() {
    document.getElementById('edit-modal').style.display = 'none';
};

window.saveEditData = function() {
    const anno = document.getElementById('edit-anno').value;
    const mese = document.getElementById('edit-mese').value;
    
    const db = getDB();
    const index = db.findIndex(r => r["ANNO"] == anno && r["MESE"] == mese);
    
    if(index !== -1) {
        // Ricavi e Tasse
        db[index]["Diarias"] = parseFloat(document.getElementById('edit-diarias-val').value) || 0;
        db[index]["A&B"] = parseFloat(document.getElementById('edit-ab').value) || 0;
        db[index]["Spa"] = parseFloat(document.getElementById('edit-spa').value) || 0;
        db[index]["Outros"] = parseFloat(document.getElementById('edit-outros').value) || 0;
        db[index]["Taxas (ISS, servicos)"] = parseFloat(document.getElementById('edit-taxas').value) || 0;
        
        // Totali (letti dai campi auto-calcolati)
        db[index]["Total (Net sales)"] = parseFloat(document.getElementById('edit-netsales').value) || 0;
        db[index]["Total Bruto"] = parseFloat(document.getElementById('edit-bruto').value) || 0;
        
        // Performance
        db[index]["n. diarie"] = parseInt(document.getElementById('edit-ndiarie').value) || 0;
        db[index]["Diaria media"] = parseFloat(document.getElementById('edit-diariamedia').value) || 0;
        db[index]["RevPar"] = parseFloat(document.getElementById('edit-revpar').value) || 0;
        db[index]["% occup."] = parseFloat(document.getElementById('edit-occupazione').value) || 0;
        
        saveDB(db);
        
        closeEditModal();
        updateDashboard();
        updateTable(); // Aggiorna anche la tabella stessa
        updateYearlyHistory();
        if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
        if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
    }
};

window.deleteRow = function(anno, mese) {
    if(confirm(`Sei sicuro di voler azzerare i dati per ${mese} ${anno}?`)) {
        const db = getDB();
        const index = db.findIndex(r => r["ANNO"] == anno && r["MESE"] == mese);
        if(index !== -1) {
            db[index]["Diarias"] = 0;
            db[index]["A&B"] = 0;
            db[index]["Spa"] = 0;
            db[index]["Outros"] = 0;
            db[index]["Taxas (ISS, servicos)"] = 0;
            db[index]["Total (Net sales)"] = 0;
            db[index]["Total Bruto"] = 0;
            db[index]["n. diarie"] = 0;
            db[index]["Diaria media"] = 0;
            db[index]["RevPar"] = 0;
            db[index]["% occup."] = 0;
            saveDB(db);
            updateDashboard();
            updateTable();
            updateYearlyHistory();
            if(document.getElementById('analisi-dati-tbody')) updateAnalisiDati();
            if(document.getElementById('analisi-area-tbody')) updateAnalisiArea();
        }
    }
};

// ==========================================
// USER MANAGEMENT LOGIC
// ==========================================

window.renderUsersTable = function() {
    const usersObj = getUsers();
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    Object.keys(usersObj).forEach(uname => {
        const user = usersObj[uname];
        const tr = document.createElement('tr');
        
        // Setup Drag & Drop
        tr.draggable = true;
        tr.dataset.uname = uname;
        
        tr.innerHTML = `
            <td style="width: 40px; text-align: center; cursor: grab;" class="row-drag-handle" title="Trascina per riordinare">
                <i class="ph ph-list" style="font-size: 1.2rem; color: #94a3b8;"></i>
            </td>
            <td style="text-align: left;"><strong>${uname}</strong></td>
            <td>${user.password || ''}</td>
            <td>${user.role}</td>
            <td>
                <button class="btn-action edit-btn" onclick="openEditUserModal('${uname}', '${user.role}')"><i class="ph ph-pencil-simple"></i></button>
                ${uname !== currentUsername ? `<button class="btn-action delete-btn" onclick="deleteUser('${uname}')"><i class="ph ph-trash"></i></button>` : ''}
            </td>
        `;
        
        // Eventi Drag & Drop
        tr.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', uname);
            e.dataTransfer.effectAllowed = 'move';
            tr.classList.add('dragging');
        });
        
        tr.addEventListener('dragend', () => {
            tr.classList.remove('dragging');
            document.querySelectorAll('#usersTableBody tr').forEach(row => {
                row.classList.remove('drag-over-top', 'drag-over-bottom');
            });
        });
        
        tr.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            const rect = tr.getBoundingClientRect();
            const relY = e.clientY - rect.top;
            if(relY < rect.height / 2) {
                tr.classList.add('drag-over-top');
                tr.classList.remove('drag-over-bottom');
            } else {
                tr.classList.add('drag-over-bottom');
                tr.classList.remove('drag-over-top');
            }
        });
        
        tr.addEventListener('dragleave', () => {
            tr.classList.remove('drag-over-top', 'drag-over-bottom');
        });
        
        tr.addEventListener('drop', (e) => {
            e.preventDefault();
            tr.classList.remove('drag-over-top', 'drag-over-bottom');
            const draggedUname = e.dataTransfer.getData('text/plain');
            if (draggedUname && draggedUname !== uname) {
                const rect = tr.getBoundingClientRect();
                const position = (e.clientY - rect.top < rect.height / 2) ? 'before' : 'after';
                reorderUser(draggedUname, uname, position);
            }
        });
        
        tbody.appendChild(tr);
    });

    // Aggiorna il badge di stato del token GitHub
    const statusBadge = document.getElementById('github-token-status');
    if (statusBadge) {
        const hasToken = !!localStorage.getItem('sombra_github_token');
        statusBadge.innerHTML = hasToken ? '<i class="ph ph-check-circle" style="vertical-align: middle; margin-right: 4px;"></i> Attivo' : 'Non configurato';
        statusBadge.style.background = hasToken ? '#10b981' : '#ef4444';
    }
};

window.reorderUser = function(draggedUname, targetUname, position) {
    const usersObj = getUsers();
    const keys = Object.keys(usersObj);
    
    const draggedIndex = keys.indexOf(draggedUname);
    if(draggedIndex === -1) return;
    keys.splice(draggedIndex, 1);
    
    let targetIndex = keys.indexOf(targetUname);
    if(position === 'after') targetIndex++;
    
    keys.splice(targetIndex, 0, draggedUname);
    
    const newUsersObj = {};
    keys.forEach(k => {
        newUsersObj[k] = usersObj[k];
    });
    
    saveUsers(newUsersObj);
    renderUsersTable();
};

window.openAddUserModal = function() {
    document.getElementById('user-modal-title').textContent = 'Nuovo Utente';
    document.getElementById('user-input-username').value = '';
    document.getElementById('user-input-username').disabled = false;
    document.getElementById('user-input-password').value = '';
    document.getElementById('user-input-role').value = 'USER';
    document.getElementById('user-modal').style.display = 'flex';
};

window.openEditUserModal = function(username, role) {
    document.getElementById('user-modal-title').textContent = 'Modifica Utente';
    document.getElementById('user-input-username').value = username;
    document.getElementById('user-input-username').disabled = true;
    document.getElementById('user-input-password').value = ''; // Leave blank to keep current
    document.getElementById('user-input-role').value = role;
    document.getElementById('user-modal').style.display = 'flex';
};

window.closeUserModal = function() {
    document.getElementById('user-modal').style.display = 'none';
};

window.openChangePasswordModal = function() {
    document.getElementById('change-pwd-old').value = '';
    document.getElementById('change-pwd-new').value = '';
    document.getElementById('change-pwd-modal').style.display = 'flex';
};

window.closeChangePasswordModal = function() {
    document.getElementById('change-pwd-modal').style.display = 'none';
};

window.submitChangePassword = function() {
    const oldPwd = document.getElementById('change-pwd-old').value.trim();
    const newPwd = document.getElementById('change-pwd-new').value.trim();

    if(!newPwd) {
        alert("Inserisci una nuova password.");
        return;
    }

    const usersObj = getUsers();
    if (usersObj[currentUsername]) {
        if (usersObj[currentUsername].password !== oldPwd) {
            alert("La vecchia password è errata!");
            return;
        }

        usersObj[currentUsername].password = newPwd;
        saveUsers(usersObj);
        syncToGitHub(usersObj);
        closeChangePasswordModal();
        alert("Password modificata con successo!");
    } else {
        alert("Utente non trovato.");
    }
};

window.saveUserData = function() {
    const uname = document.getElementById('user-input-username').value.trim().toLowerCase();
    const p = document.getElementById('user-input-password').value.trim();
    const r = document.getElementById('user-input-role').value;
    
    if(!uname) return alert('Username obbligatorio');
    
    const usersObj = getUsers();
    
    // Se è un utente esistente ma non ha inserito password, manteniamo la vecchia
    if (usersObj[uname] && !p) {
        usersObj[uname].role = r;
    } else {
        if(!p) return alert('Password obbligatoria per nuovo utente');
        usersObj[uname] = { password: p, role: r };
    }
    
    saveUsers(usersObj);
    closeUserModal();
    renderUsersTable();
    alert('Utente salvato con successo!');
};

window.deleteUser = function(uname) {
    if (uname === currentUsername) {
        return alert('Non puoi eliminare il tuo stesso account.');
    }
    
    if(confirm(`Sei sicuro di voler eliminare l'utente ${uname}?`)) {
        const usersObj = getUsers();
        delete usersObj[uname];
        saveUsers(usersObj);
        renderUsersTable();
    }
};

// ========================================================
// ACCESS LOGGING & GOOGLE SHEETS WEBHOOK (DASHBOARD_BRASIL)
// ========================================================
function getDeviceAndBrowserInfo() {
    const ua = navigator.userAgent || '';
    let device = 'PC / Desktop';
    if (/android/i.test(ua)) device = 'Android Mobile';
    else if (/iphone/i.test(ua)) device = 'iPhone';
    else if (/ipad/i.test(ua)) device = 'iPad';
    else if (/macintosh|mac os x/i.test(ua)) device = 'Mac Desktop';
    else if (/windows/i.test(ua)) device = 'Windows PC';
    else if (/linux/i.test(ua)) device = 'Linux PC';

    let browser = 'Browser';
    if (/edg/i.test(ua)) browser = 'Edge';
    else if (/chrome|crios/i.test(ua) && !/edg/i.test(ua)) browser = 'Chrome';
    else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = 'Safari';
    else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';

    return `${device} (${browser})`;
}

function recordAccessLog(appId, username, role) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('it-IT');
    const timeStr = now.toLocaleTimeString('it-IT');
    const timestamp = `${dateStr} ${timeStr}`;
    const device = getDeviceAndBrowserInfo();
    const screen = `${window.screen ? window.screen.width : 0}x${window.screen ? window.screen.height : 0}`;

    const entry = {
        app: appId,
        username: username,
        role: role,
        timestamp: timestamp,
        device: device,
        screen: screen
    };

    try {
        const logs = JSON.parse(localStorage.getItem('sombra_access_logs') || '[]');
        logs.unshift(entry);
        if (logs.length > 100) logs.length = 100;
        localStorage.setItem('sombra_access_logs', JSON.stringify(logs));
    } catch (e) {
        console.error('Errore salvataggio log accessi:', e);
    }

    sendToGoogleSheetsWebhook(entry);
}

function sendToGoogleSheetsWebhook(entry) {
    try {
        const webhookUrl = localStorage.getItem('sombra_google_sheets_webhook') || '';
        if (webhookUrl && webhookUrl.startsWith('http')) {
            fetch(webhookUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(entry)
            }).catch(err => console.log('Ping Google Sheets webhook:', err));
        }
    } catch (e) {}
}

window.renderAccessLogsTable = function(filterQuery = '') {
    if (currentUserRole !== 'ADMIN') return;
    const tbody = document.getElementById('accessLogsTableBody');
    const countEl = document.getElementById('logsRowCount');
    if (!tbody) return;

    let logs = [];
    try {
        logs = JSON.parse(localStorage.getItem('sombra_access_logs') || '[]');
    } catch (e) {}

    const query = String(filterQuery || '').toLowerCase().trim();
    if (query) {
        logs = logs.filter(l => 
            (l.username && l.username.toLowerCase().includes(query)) ||
            (l.timestamp && l.timestamp.toLowerCase().includes(query)) ||
            (l.device && l.device.toLowerCase().includes(query)) ||
            (l.app && l.app.toLowerCase().includes(query))
        );
    }

    if (countEl) countEl.textContent = logs.length;

    if (logs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:#94a3b8;">Nessun accesso registrato finora</td></tr>`;
        return;
    }

    tbody.innerHTML = logs.map((log, idx) => {
        const roleBadge = log.role === 'ADMIN'
            ? `<span class="badge" style="background:#083361; color:#fff; font-weight:700;">ADMIN</span>`
            : `<span class="badge" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-weight:700;">USER</span>`;
        
        return `
            <tr>
                <td style="text-align:center; color:#94a3b8; font-weight:600;">${idx + 1}</td>
                <td style="font-weight:600; white-space:nowrap;"><i class="ph ph-clock" style="margin-right:4px; color:#64748b;"></i>${log.timestamp}</td>
                <td>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <i class="ph ph-user" style="color:var(--accent-blue);"></i>
                        <strong>${log.username}</strong>
                    </div>
                </td>
                <td style="text-align:center;">${roleBadge}</td>
                <td><i class="ph ph-devices" style="margin-right:4px; color:#64748b;"></i>${log.device || '-'}</td>
                <td style="color:#64748b; font-size:0.82rem;">${log.screen || '-'}</td>
            </tr>
        `;
    }).join('');
};

window.exportAccessLogsToExcel = function() {
    try {
        const logs = JSON.parse(localStorage.getItem('sombra_access_logs') || '[]');
        if (logs.length === 0) {
            alert('Nessun log di accesso da esportare.');
            return;
        }
        const exportData = logs.map((l, i) => ({
            '#': i + 1,
            'Data e Ora': l.timestamp,
            'Applicazione': l.app,
            'Username': l.username,
            'Ruolo': l.role,
            'Dispositivo e Browser': l.device,
            'Risoluzione Schermo': l.screen
        }));
        if (typeof XLSX !== 'undefined') {
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Registro Accessi');
            XLSX.writeFile(wb, `Registro_Accessi_Sombra_${Date.now()}.xlsx`);
            alert('Registro accessi esportato in Excel!');
        } else {
            alert('Libreria Excel non disponibile.');
        }
    } catch (err) {
        alert('Errore esportazione Excel: ' + err.message);
    }
};

window.clearAccessLogs = function() {
    if (confirm('Vuoi davvero cancellare la cronologia degli accessi registrati sul browser?')) {
        localStorage.removeItem('sombra_access_logs');
        renderAccessLogsTable();
        alert('Cronologia accessi cancellata.');
    }
};

window.initWebhookInput = function() {
    const input = document.getElementById('webhookUrlInput');
    if (input) {
        input.value = localStorage.getItem('sombra_google_sheets_webhook') || '';
    }
};

window.saveWebhookUrl = function() {
    const input = document.getElementById('webhookUrlInput');
    if (!input) return;
    const url = (input.value || '').trim();
    localStorage.setItem('sombra_google_sheets_webhook', url);
    alert(url ? 'URL Google Sheets Webhook salvato!' : 'Webhook rimosso.');
};

window.testWebhookLog = function() {
    const input = document.getElementById('webhookUrlInput');
    const url = input ? (input.value || '').trim() : '';
    if (!url) {
        alert('Inserisci prima l\'URL del tuo Google Apps Script Webhook.');
        return;
    }
    localStorage.setItem('sombra_google_sheets_webhook', url);
    recordAccessLog('TEST_PING', currentUsername || 'admin', currentUserRole || 'ADMIN');
    renderAccessLogsTable();
    alert('Invio di test eseguito! Controlla il tuo Google Foglio per verificare la nuova riga inserita.');
};

window.openGoogleScriptModal = function() {
    const modal = document.getElementById('googleScriptModal');
    if (modal) modal.style.display = 'flex';
};

window.closeGoogleScriptModal = function() {
    const modal = document.getElementById('googleScriptModal');
    if (modal) modal.style.display = 'none';
};

window.changeChartType = function(chartId, newType) {
    let instance = null;
    if (chartId === 'monthlyRevenueChart') instance = monthlyChartInstance;
    else if (chartId === 'yearlyRevenueChart') instance = yearlyChartInstance;
    else if (chartId === 'yearlyTrendChart') instance = yearlyTrendChartInstance;
    else if (chartId === 'yearlyCompositionChart') instance = yearlyCompositionChartInstance;

    if (instance) {
        instance.config.type = newType;
        
        // Applicare stili specifici se cambiamo a linea
        if (newType === 'line' && (chartId === 'monthlyRevenueChart' || chartId === 'yearlyRevenueChart')) {
            const fallbackColors = ['rgba(59, 130, 246, 1)', 'rgba(20, 184, 166, 1)', 'rgba(245, 158, 11, 1)', 'rgba(239, 68, 68, 1)'];
            instance.data.datasets.forEach((ds, i) => {
                ds.fill = false;
                ds.tension = 0.4;
                ds.borderWidth = 2;
                ds.borderColor = typeof ds.backgroundColor === 'string' ? ds.backgroundColor : fallbackColors[i % fallbackColors.length];
            });
        } else if (newType === 'bar' && (chartId === 'monthlyRevenueChart' || chartId === 'yearlyRevenueChart')) {
            // Revert per grafici mensili/annuali standard
            instance.data.datasets.forEach(ds => {
                ds.fill = true;
                ds.borderWidth = 0;
            });
        } else if (newType === 'bar' && chartId === 'yearlyTrendChart') {
            instance.data.datasets.forEach(ds => {
                ds.backgroundColor = 'rgba(59, 130, 246, 0.8)';
            });
        } else if (newType === 'line' && chartId === 'yearlyTrendChart') {
            instance.data.datasets.forEach(ds => {
                ds.backgroundColor = 'rgba(59, 130, 246, 0.1)';
                ds.fill = true;
                ds.tension = 0.4;
            });
        }
        const ctx = instance.canvas.getContext('2d');
        const config = instance.config;
        instance.destroy();
        const newInstance = new Chart(ctx, config);
        
        if (chartId === 'monthlyRevenueChart') monthlyChartInstance = newInstance;
        else if (chartId === 'yearlyRevenueChart') yearlyChartInstance = newInstance;
        else if (chartId === 'yearlyTrendChart') yearlyTrendChartInstance = newInstance;
        else if (chartId === 'yearlyCompositionChart') yearlyCompositionChartInstance = newInstance;
    }
};

// ==========================================
// COMPARATOR LOGIC
// ==========================================

let comparatorSelectedArea = 'total';

function getComparatorAreaConfig(area) {
    const tr = (key, fallback) => {
        if (typeof t === 'function') {
            const val = t(key);
            if (val && val !== key) return val;
        }
        return fallback;
    };
    switch (area) {
        case 'diarias':
            return { key: 'diarias', label: tr('comparator.areaDiarias', 'Diarie'), color: '#3b82f6' };
        case 'ab':
            return { key: 'ab', label: tr('comparator.areaAB', 'A&B'), color: '#f59e0b' };
        case 'spa':
            return { key: 'spa', label: tr('comparator.areaSpa', 'SPA'), color: '#10b981' };
        case 'total':
        default:
            return { key: 'total', label: tr('comparator.areaTotal', 'Totale'), color: '#1e293b' };
    }
}

function getComparatorRecordValue(item, area) {
    if (!item) return 0;
    switch (area) {
        case 'diarias':
            return parseFloat(item["Diarias"]) || 0;
        case 'ab':
            return parseFloat(item["A&B"]) || 0;
        case 'spa':
            return (parseFloat(item["Spa"]) || 0) + (parseFloat(item["Outros"]) || 0);
        case 'total':
        default:
            return parseFloat(item["Total (Net sales)"]) || parseFloat(item["Diarias"]) || 0;
    }
}

window.setComparatorArea = function(area) {
    const validAreas = ['total', 'diarias', 'ab', 'spa'];
    comparatorSelectedArea = validAreas.includes(area) ? area : 'total';
    const pills = document.querySelectorAll('#comp-area-filters .comp-area-pill');
    pills.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.area === comparatorSelectedArea);
    });
    window.updateComparator();
};

function renderComparatorAreaSummary(y1Data, y2Data, year1, year2, lastValidMonthIndex) {
    const tbody = document.getElementById('comp-area-summary-body');
    if (!tbody) return;

    const thY1 = document.getElementById('comp-area-th-y1');
    const thY2 = document.getElementById('comp-area-th-y2');
    if (thY1) thY1.textContent = year1;
    if (thY2) thY2.textContent = year2;

    const periodBadge = document.getElementById('comp-area-summary-period');
    if (periodBadge) {
        const getMonthShort = (idx) => {
            const m = MONTHS_ORDER[idx];
            if (typeof t === 'function') {
                const key = 'month.' + m.toLowerCase();
                const val = t(key);
                if (val && val !== key) return val;
            }
            return m.substring(0, 3);
        };
        if (lastValidMonthIndex < 11) {
            periodBadge.textContent = `YTD (${getMonthShort(0)} - ${getMonthShort(lastValidMonthIndex)})`;
        } else {
            const fullYearLabel = (typeof t === 'function' && t('comparator.fullYear') !== 'comparator.fullYear')
                ? t('comparator.fullYear')
                : 'Anno Completo';
            periodBadge.textContent = fullYearLabel;
        }
    }

    const areaKeys = ['diarias', 'ab', 'spa', 'total'];
    tbody.innerHTML = '';

    areaKeys.forEach(areaKey => {
        const cfg = getComparatorAreaConfig(areaKey);
        let sumY1 = 0;
        let sumY2 = 0;
        for (let i = 0; i <= lastValidMonthIndex; i++) {
            const monthName = MONTHS_ORDER[i];
            const itemY1 = y1Data.find(x => x["MESE"] === monthName);
            const itemY2 = y2Data.find(x => x["MESE"] === monthName);
            sumY1 += getComparatorRecordValue(itemY1, areaKey);
            sumY2 += getComparatorRecordValue(itemY2, areaKey);
        }

        const diff = sumY2 - sumY1;
        const diffSign = diff > 0 ? '+' : (diff < 0 ? '-' : '');
        const diffColor = diff > 0 ? '#16a34a' : (diff < 0 ? '#dc2626' : '#64748b');
        const diffText = `${diffSign}${formatCurrency(Math.abs(diff))}`;

        let percColor = '#64748b';
        let percText = '-';
        if (sumY1 > 0 && sumY2 > 0) {
            const diffPerc = ((sumY2 - sumY1) / sumY1) * 100;
            percColor = diffPerc >= 0 ? '#16a34a' : '#dc2626';
            percText = (diffPerc >= 0 ? '+' : '') + diffPerc.toFixed(2) + '%';
        } else if (sumY1 === 0 && sumY2 === 0) {
            percText = '0.00%';
        }

        const tr = document.createElement('tr');
        const classes = ['comp-summary-row'];
        if (areaKey === 'total') classes.push('comp-summary-row-total');
        if (areaKey === comparatorSelectedArea) classes.push('active-area');
        tr.className = classes.join(' ');
        tr.setAttribute('onclick', `setComparatorArea('${areaKey}')`);
        tr.innerHTML = `
            <td><span class="comp-area-dot" style="background-color: ${cfg.color};"></span><strong>${cfg.label}</strong></td>
            <td>${formatCurrency(sumY1)}</td>
            <td>${formatCurrency(sumY2)}</td>
            <td style="color:${diffColor}; font-weight:bold;">${diffText}</td>
            <td style="color:${percColor}; font-weight:bold;">${percText}</td>
        `;
        tbody.appendChild(tr);
    });
}

window.updateComparator = function() {
    const db = getDB();
    if(db.length === 0) return;

    const availableYears = [...new Set(db.map(item => item["ANNO"]))].sort((a, b) => b - a);
    
    const selectY1 = document.getElementById('comp-year1');
    const selectY2 = document.getElementById('comp-year2');
    
    if (selectY1.options.length === 0) {
        availableYears.forEach(year => {
            selectY1.add(new Option(year, year));
            selectY2.add(new Option(year, year));
        });
        if(availableYears.length > 1) {
            selectY1.value = availableYears[1];
            selectY2.value = availableYears[0];
        } else if (availableYears.length > 0) {
            selectY1.value = availableYears[0];
            selectY2.value = availableYears[0];
        }
        
        selectY1.addEventListener('change', updateComparator);
        selectY2.addEventListener('change', updateComparator);
    }

    // Sincronizza stato visivo delle pillole area
    document.querySelectorAll('#comp-area-filters .comp-area-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.area === comparatorSelectedArea);
    });

    const areaCfg = getComparatorAreaConfig(comparatorSelectedArea);
    
    const year1 = parseInt(selectY1.value);
    const year2 = parseInt(selectY2.value);

    const areaBanner = document.getElementById('comp-table-area-banner');
    if (areaBanner) {
        areaBanner.textContent = `${areaCfg.label.toUpperCase()} (${year1} VS ${year2})`;
        areaBanner.style.backgroundColor = areaCfg.color;
    }

    const chartAreaSuffix = document.getElementById('comp-chart-area-suffix');
    if (chartAreaSuffix) {
        chartAreaSuffix.textContent = ` — ${areaCfg.label}`;
    }
    
    const ytdTitle = document.getElementById('comp-ytd-title');
    if(ytdTitle) {
        ytdTitle.textContent = `YTD — ${areaCfg.label} (${year1} VS ${year2})`;
    }
    
    document.getElementById('comp-th-y1').textContent = year1;
    document.getElementById('comp-th-y2').textContent = year2;
    document.getElementById('comp-ytd-th-y1').textContent = year1;
    document.getElementById('comp-ytd-th-y2').textContent = year2;
    
    const y1Data = db.filter(item => item["ANNO"] === year1);
    const y2Data = db.filter(item => item["ANNO"] === year2);
    
    const tbody = document.getElementById('comp-table-body');
    tbody.innerHTML = '';
    
    let y1Total = 0;
    let y2Total = 0;
    let y1YtdTotal = 0;
    let y2YtdTotal = 0;
    
    let mostRecentYearData = year1 > year2 ? y1Data : y2Data;
    if (year1 === year2) mostRecentYearData = y1Data; // stesso anno
    
    let lastValidMonthIndex = -1;
    for(let i=0; i<12; i++) {
        const item = mostRecentYearData.find(x => x["MESE"] === MONTHS_ORDER[i]);
        if (item && (
            parseFloat(item["Total (Net sales)"]) > 0 ||
            parseFloat(item["Diarias"]) > 0 ||
            parseFloat(item["A&B"]) > 0 ||
            (parseFloat(item["Spa"]) || 0) > 0
        )) {
            lastValidMonthIndex = i;
        }
    }
    if(lastValidMonthIndex === -1) lastValidMonthIndex = 11;
    
    const chartDataY1 = Array(12).fill(null);
    const chartDataY2 = Array(12).fill(null);
    
    for(let i=0; i<12; i++) {
        const monthName = MONTHS_ORDER[i];
        const itemY1 = y1Data.find(x => x["MESE"] === monthName);
        const itemY2 = y2Data.find(x => x["MESE"] === monthName);
        
        let val1 = getComparatorRecordValue(itemY1, comparatorSelectedArea);
        let val2 = getComparatorRecordValue(itemY2, comparatorSelectedArea);
        
        chartDataY1[i] = val1 === 0 ? null : val1;
        chartDataY2[i] = val2 === 0 ? null : val2;
        
        y1Total += val1;
        y2Total += val2;
        
        if (i <= lastValidMonthIndex) {
            y1YtdTotal += val1;
            y2YtdTotal += val2;
        }
        
        let diffPerc = 0;
        let percColor = '';
        let percText = '';
        if (val1 > 0 && val2 > 0) {
            diffPerc = ((val2 - val1) / val1) * 100;
            percColor = diffPerc >= 0 ? '#16a34a' : '#dc2626';
            percText = diffPerc >= 0 ? '+' + diffPerc.toFixed(2) + '%' : diffPerc.toFixed(2) + '%';
        } else if (val1 === 0 && val2 === 0) {
            percColor = '#64748b';
            percText = '0.00%';
        } else {
            percColor = '#64748b';
            percText = '-';
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="text-align:center;"><strong>${i+1}</strong></td>
            <td>${formatCurrency(val1)}</td>
            <td>${formatCurrency(val2)}</td>
            <td style="color:${percColor}; font-weight:bold;">${percText}</td>
        `;
        tbody.appendChild(tr);
    }
    
    // Total Foot
    let diffTotal = 0;
    let colorTotal = '';
    let textTotal = '';
    if(y1Total > 0 && y2Total > 0) {
        diffTotal = ((y2Total - y1Total) / y1Total) * 100;
        colorTotal = diffTotal >= 0 ? '#16a34a' : '#dc2626';
        textTotal = diffTotal >= 0 ? '+' + diffTotal.toFixed(2) + '%' : diffTotal.toFixed(2) + '%';
    } else if (y1Total === 0 && y2Total === 0) {
        colorTotal = '#64748b';
        textTotal = '0.00%';
    } else {
        colorTotal = '#64748b';
        textTotal = '-';
    }
    
    document.getElementById('comp-table-foot').innerHTML = `
        <tr>
            <td style="text-align:center;">TOTAL</td>
            <td>${formatCurrency(y1Total)}</td>
            <td>${formatCurrency(y2Total)}</td>
            <td style="color:${colorTotal}; font-weight:bold;">${textTotal}</td>
        </tr>
    `;
    
    // YTD Foot
    let diffYtd = 0;
    let colorYtd = '';
    let textYtd = '';
    if(y1YtdTotal > 0 && y2YtdTotal > 0) {
        diffYtd = ((y2YtdTotal - y1YtdTotal) / y1YtdTotal) * 100;
        colorYtd = diffYtd >= 0 ? '#16a34a' : '#dc2626';
        textYtd = diffYtd >= 0 ? '+' + diffYtd.toFixed(2) + '%' : diffYtd.toFixed(2) + '%';
    } else if (y1YtdTotal === 0 && y2YtdTotal === 0) {
        colorYtd = '#64748b';
        textYtd = '0.00%';
    } else {
        colorYtd = '#64748b';
        textYtd = '-';
    }
    
    document.getElementById('comp-ytd-body').innerHTML = `
        <tr style="background-color: #f1f5f9;">
            <td style="text-align: right;"><strong>${formatCurrency(y1YtdTotal)}</strong></td>
            <td><strong>${formatCurrency(y2YtdTotal)}</strong></td>
            <td style="color:${colorYtd}; font-weight:bold;">${textYtd}</td>
        </tr>
    `;

    renderComparatorAreaSummary(y1Data, y2Data, year1, year2, lastValidMonthIndex);
    
    drawComparatorChart(chartDataY1, chartDataY2, year1, year2, areaCfg);
};

function drawComparatorChart(dataY1, dataY2, year1, year2, areaCfg) {
    const canvas = document.getElementById('comparatorChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const chartTypeSelect = document.getElementById('comp-chart-type');
    const chartType = chartTypeSelect ? chartTypeSelect.value : 'bar';
    
    if(comparatorChartInstance) {
        comparatorChartInstance.destroy();
    }

    const cfg = areaCfg || getComparatorAreaConfig(comparatorSelectedArea);
    const localizedMonths = MONTHS_ORDER.map(m => {
        if (typeof t === 'function') {
            const key = 'month.' + m.toLowerCase();
            const val = t(key);
            if (val && val !== key) return val;
        }
        return m.substring(0, 3);
    });

    comparatorChartInstance = new Chart(ctx, {
        type: chartType,
        data: {
            labels: localizedMonths,
            datasets: [
                {
                    label: `${cfg.label} ${year1}`,
                    data: dataY1,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: `${cfg.label} ${year2}`,
                    data: dataY2,
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                }
            ]
        },
        options: {
            layout: { padding: { left: 10, right: 10, top: 20 } },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', align: 'end' },
                datalabels: {
                    display: false
                },
                tooltip: {
                    callbacks: { label: c => formatCurrency(c.raw) }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// ==========================================
// ANALISI DATI LOGIC
// ==========================================



window.updateAnalisiDati = function() {
    const db = getDB();
    if(db.length === 0) return;

    // Determina quale toggle è selezionato
    const toggleRadios = document.getElementsByName('analisi-toggle');
    let mode = 'diarie'; // 'diarie' o 'diaria_media'
    for (const radio of toggleRadios) {
        if (radio.checked) {
            mode = radio.value;
            break;
        }
    }

    // Aggiorna titoli
    const tableTitleEl = document.getElementById('analisi-table-title');
    if (tableTitleEl) {
        if (mode === 'diarie') {
            tableTitleEl.textContent = (typeof t === 'function' ? t('analysis.numDiarie') : 'NR DIARIE').toUpperCase();
        } else if (mode === 'occupazione') {
            tableTitleEl.textContent = (typeof t === 'function' ? t('analysis.occupancy') : 'OCCUPAZIONE MEDIA').toUpperCase();
        } else {
            tableTitleEl.textContent = (typeof t === 'function' ? t('analysis.avgDiaria') : 'DIARIA MEDIA').toUpperCase();
        }
    }

    const summaryCol2El = document.getElementById('analisi-summary-col2');
    if (summaryCol2El) {
        if (mode === 'diarie') {
            summaryCol2El.textContent = typeof t === 'function' ? t('analysis.numDiarie') : 'Totale Diarie';
        } else if (mode === 'occupazione') {
            summaryCol2El.textContent = typeof t === 'function' ? t('analysis.occupancy') : 'Occupazione %';
        } else {
            summaryCol2El.textContent = typeof t === 'function' ? t('analysis.avgDiaria') : 'Diaria Media';
        }
    }

    const chartTitleEl = document.getElementById('analisi-chart-title');
    if (chartTitleEl) {
        const baseTitle = typeof t === 'function' ? t('analysis.yearlyTrend') : 'Andamento Annuo';
        let metricLabel = '';
        if (mode === 'diarie') {
            metricLabel = typeof t === 'function' ? t('analysis.numDiarie') : 'Nr. Diarie';
        } else if (mode === 'occupazione') {
            metricLabel = typeof t === 'function' ? t('analysis.occupancy') : 'Occupazione %';
        } else {
            metricLabel = typeof t === 'function' ? t('analysis.avgDiaria') : 'Diaria Media';
        }
        chartTitleEl.textContent = `${baseTitle} ${metricLabel}`;
    }

    let filteredDb = db;
    if(isMultiSelect && selectedYears.size > 0) {
        filteredDb = db.filter(item => selectedYears.has(item["ANNO"]));
    } else {
        filteredDb = db.filter(item => !hiddenYears.includes(item["ANNO"]));
    }

    const availableYears = [...new Set(filteredDb.map(item => item["ANNO"]))].sort((a, b) => a - b);
    
    // Header tabella
    const thead = document.getElementById('analisi-dati-thead');
    let thHtml = `<th style="text-align: center;" data-i18n="comparator.months">Mesi</th>`;
    availableYears.forEach(year => {
        thHtml += `<th>${year}</th>`;
    });
    thead.innerHTML = thHtml;

    // Body tabella principale
    const tbody = document.getElementById('analisi-dati-tbody');
    tbody.innerHTML = '';
    
    // Array per i totali/medie annuali e grafici
    const yearlySums = {};
    const yearlyCounts = {};
    availableYears.forEach(y => {
        yearlySums[y] = 0;
        yearlyCounts[y] = 0;
    });

    for(let i=0; i<12; i++) {
        const monthName = MONTHS_ORDER[i];
        const tr = document.createElement('tr');
        let trHtml = `<td style="text-align:center;"><strong>${i+1}</strong></td>`;
        
        availableYears.forEach(year => {
            const item = filteredDb.find(x => x["ANNO"] === year && x["MESE"] === monthName);
            let val = 0;
            if (item) {
                if (mode === 'diarie') {
                    val = parseInt(item["n. diarie"]) || 0;
                } else if (mode === 'occupazione') {
                    val = parseFloat(item["% occup."] || item["Ocupação %"]) || 0;
                } else {
                    val = parseFloat(item["Diaria media"]) || 0;
                }
            }
            
            if (val > 0) {
                yearlySums[year] += val;
                yearlyCounts[year] += 1;
                trHtml += `<td>${mode === 'diarie' ? val : (mode === 'occupazione' ? formatPercent(val) : formatCurrency(val))}</td>`;
            } else {
                trHtml += `<td>-</td>`;
            }
        });
        
        tr.innerHTML = trHtml;
        tbody.appendChild(tr);
    }

    // Tfoot tabella principale
    const tfoot = document.getElementById('analisi-dati-tfoot');
    const trFoot = document.createElement('tr');
    let tfootHtml = `<td style="text-align:center;"><strong>Totale / Media</strong></td>`;
    
    const chartData = [];
    
    availableYears.forEach(year => {
        let finalVal = 0;
        if (mode === 'diarie') {
            finalVal = yearlySums[year];
            tfootHtml += `<td>${finalVal}</td>`;
        } else {
            finalVal = yearlyCounts[year] > 0 ? (yearlySums[year] / yearlyCounts[year]) : 0;
            tfootHtml += `<td>${mode === 'occupazione' ? formatPercent(finalVal) : formatCurrency(finalVal)}</td>`;
        }
        chartData.push(finalVal);
    });
    trFoot.innerHTML = tfootHtml;
    tfoot.innerHTML = '';
    tfoot.appendChild(trFoot);

    // Tabella Riepilogativa con calcolo YTD intelligente per anni parziali
    const summaryBody = document.getElementById('analisi-summary-tbody');
    summaryBody.innerHTML = '';
    
    for (let i = 0; i < availableYears.length; i++) {
        const year = availableYears[i];
        let val = chartData[i];
        let prevVal = i > 0 ? chartData[i-1] : 0;
        
        let diffPerc = 0;
        let percColor = '';
        let percText = '';
        
        // Verifica se l'anno corrente ha dati parziali (es. 2026 ha solo 8 mesi)
        const yearItems = filteredDb.filter(x => x["ANNO"] === year);
        const yearValidMonths = [];
        for (let m = 0; m < 12; m++) {
            const monthName = MONTHS_ORDER[m];
            const item = yearItems.find(x => x["MESE"] === monthName);
            let v = 0;
            if (item) {
                if (mode === 'diarie') v = parseInt(item["n. diarie"]) || 0;
                else if (mode === 'occupazione') v = parseFloat(item["% occup."] || item["Ocupação %"]) || 0;
                else v = parseFloat(item["Diaria media"]) || 0;
            }
            if (v > 0) {
                yearValidMonths.push(monthName);
            }
        }
        
        const isPartialYear = (yearValidMonths.length > 0 && yearValidMonths.length < 12);
        let comparisonPrevVal = prevVal;
        
        // Se anno parziale, calcola l'omologo YTD dell'anno precedente sui medesimi mesi
        if (isPartialYear && i > 0) {
            const prevYear = availableYears[i-1];
            const prevYearItems = filteredDb.filter(x => x["ANNO"] === prevYear);
            let prevSum = 0;
            let prevCount = 0;
            yearValidMonths.forEach(mName => {
                const pItem = prevYearItems.find(x => x["MESE"] === mName);
                let pVal = 0;
                if (pItem) {
                    if (mode === 'diarie') pVal = parseInt(pItem["n. diarie"]) || 0;
                    else if (mode === 'occupazione') pVal = parseFloat(pItem["% occup."] || pItem["Ocupação %"]) || 0;
                    else pVal = parseFloat(pItem["Diaria media"]) || 0;
                }
                if (pVal > 0) {
                    prevSum += pVal;
                    prevCount += 1;
                }
            });
            if (mode === 'diarie') {
                comparisonPrevVal = prevSum;
            } else {
                comparisonPrevVal = prevCount > 0 ? (prevSum / prevCount) : 0;
            }
        }
        
        if (comparisonPrevVal > 0) {
            diffPerc = ((val - comparisonPrevVal) / comparisonPrevVal) * 100;
            percColor = diffPerc >= 0 ? '#16a34a' : '#dc2626';
            const sign = diffPerc >= 0 ? '+' : '';
            percText = `${sign}${diffPerc.toFixed(2)}%${isPartialYear ? ' (YTD)' : ''}`;
        } else if (val > 0 && i > 0) {
            diffPerc = 100;
            percColor = '#16a34a';
            percText = '+100.00%';
        } else {
            percColor = '#64748b';
            percText = '-';
        }

        const trSum = document.createElement('tr');
        trSum.innerHTML = `
            <td><strong>${year}${isPartialYear ? ' (YTD)' : ''}</strong></td>
            <td>${mode === 'diarie' ? val : (mode === 'occupazione' ? formatPercent(val) : formatCurrency(val))}</td>
            <td style="color:${percColor}; font-weight:bold;">${percText}</td>
        `;
        summaryBody.appendChild(trSum);
    }

    // Grafico
    drawAnalisiDatiChart(availableYears, chartData, mode);
};

function drawAnalisiDatiChart(labels, data, mode) {
    const canvas = document.getElementById('analisiDatiChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    if(analisiDatiChartInstance) {
        analisiDatiChartInstance.destroy();
    }

    let labelTesto = '';
    if (mode === 'diarie') {
        labelTesto = typeof t === 'function' ? t('analysis.numDiarie') : 'Nr. Diarie';
    } else if (mode === 'occupazione') {
        labelTesto = typeof t === 'function' ? t('analysis.occupancy') : 'Occupazione %';
    } else {
        labelTesto = (typeof t === 'function' ? t('analysis.avgDiaria') : 'Diaria Media') + ' (R$)';
    }
    
    analisiDatiChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: labelTesto,
                    data: data,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                    order: 2
                },
                {
                    label: 'Trend',
                    data: data,
                    type: 'line',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointBackgroundColor: 'rgba(239, 68, 68, 1)',
                    tension: 0,
                    order: 1,
                    datalabels: {
                        display: false
                    }
                }
            ]
        },
        options: {
            layout: { padding: { left: 10, right: 10, top: 30 } },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', align: 'end' },
                datalabels: {
                    anchor: 'end',
                    align: 'top',
                    formatter: function(value) {
                        if (!value) return '';
                        return mode === 'diarie' ? value : (mode === 'occupazione' ? formatPercent(value) : formatCurrency(value));
                    },
                    font: { weight: 'bold', size: 10 },
                    color: '#475569'
                },
                tooltip: {
                    callbacks: { label: c => mode === 'diarie' ? c.raw : (mode === 'occupazione' ? formatPercent(c.raw) : formatCurrency(c.raw)) }
                }
            },
            scales: {
                y: { 
                    beginAtZero: true, 
                    grace: '15%', 
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        callback: function(value) {
                            if (mode === 'occupazione') {
                                return (value * 100).toFixed(0) + '%';
                            }
                            return value;
                        }
                    }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

window.updateAnalisiArea = function() {
    const db = getDB();
    if(db.length === 0) return;

    const useDiarias = document.getElementById('area-chk-diarias')?.checked ?? true;
    const useAB = document.getElementById('area-chk-ab')?.checked ?? true;
    const useSpa = document.getElementById('area-chk-spa')?.checked ?? true;
    
    const chartType = document.getElementById('analisi-area-chart-type')?.value || 'stacked'; // 'stacked' o 'grouped'

    // Dati filtrati per anni selezionati
    let yearsToProcess;
    if (isMultiSelect && selectedYears && selectedYears.size > 0) {
        yearsToProcess = Array.from(selectedYears).sort((a,b) => a-b);
    } else {
        yearsToProcess = [...new Set(db.map(item => item["ANNO"]).filter(y => y))].filter(y => !hiddenYears.includes(y)).sort((a,b) => a-b);
    }

    const tbody = document.getElementById('analisi-area-tbody');
    const tfoot = document.getElementById('analisi-area-tfoot');
    if(!tbody || !tfoot) return;

    tbody.innerHTML = '';
    
    let totalAllDiarias = 0;
    let totalAllAB = 0;
    let totalAllSpa = 0;
    let grandTotal = 0;

    const chartLabels = yearsToProcess.map(y => y.toString());
    const chartDataDiarias = [];
    const chartDataAB = [];
    const chartDataSpa = [];

    yearsToProcess.forEach(year => {
        const yearData = db.filter(item => item["ANNO"] === year);
        
        let sumDiarias = 0;
        let sumAB = 0;
        let sumSpa = 0; // Spa + Outros

        yearData.forEach(m => {
            if(useDiarias) sumDiarias += (m["Diarias"] || 0);
            if(useAB) sumAB += (m["A&B"] || 0);
            if(useSpa) sumSpa += ((m["Spa"] || 0) + (m["Outros"] || 0));
        });

        const rowTotal = sumDiarias + sumAB + sumSpa;

        totalAllDiarias += sumDiarias;
        totalAllAB += sumAB;
        totalAllSpa += sumSpa;
        grandTotal += rowTotal;

        chartDataDiarias.push(sumDiarias);
        chartDataAB.push(sumAB);
        chartDataSpa.push(sumSpa);

        const pctDiarias = rowTotal > 0 ? ((sumDiarias / rowTotal) * 100).toFixed(1) + '%' : '0%';
        const pctAB = rowTotal > 0 ? ((sumAB / rowTotal) * 100).toFixed(1) + '%' : '0%';
        const pctSpa = rowTotal > 0 ? ((sumSpa / rowTotal) * 100).toFixed(1) + '%' : '0%';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 600;">${year}</td>
            <td style="${!useDiarias ? 'color:#cbd5e1;' : ''}">${formatCurrency(sumDiarias)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctDiarias})</span></td>
            <td style="${!useAB ? 'color:#cbd5e1;' : ''}">${formatCurrency(sumAB)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctAB})</span></td>
            <td style="${!useSpa ? 'color:#cbd5e1;' : ''}">${formatCurrency(sumSpa)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctSpa})</span></td>
            <td style="font-weight: bold; color: var(--accent-blue); background-color: #f8fafc;">${formatCurrency(rowTotal)}</td>
        `;
        tbody.appendChild(tr);
    });

    const pctTotDiarias = grandTotal > 0 ? ((totalAllDiarias / grandTotal) * 100).toFixed(1) + '%' : '0%';
    const pctTotAB = grandTotal > 0 ? ((totalAllAB / grandTotal) * 100).toFixed(1) + '%' : '0%';
    const pctTotSpa = grandTotal > 0 ? ((totalAllSpa / grandTotal) * 100).toFixed(1) + '%' : '0%';

    tfoot.innerHTML = `
        <tr>
            <td style="color: var(--accent-blue);">TOTALE</td>
            <td style="${!useDiarias ? 'color:#cbd5e1;' : 'color: var(--accent-blue);'}">${formatCurrency(totalAllDiarias)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctTotDiarias})</span></td>
            <td style="${!useAB ? 'color:#cbd5e1;' : 'color: var(--accent-blue);'}">${formatCurrency(totalAllAB)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctTotAB})</span></td>
            <td style="${!useSpa ? 'color:#cbd5e1;' : 'color: var(--accent-blue);'}">${formatCurrency(totalAllSpa)} <span style="font-size: 0.85em; color: #64748b; margin-left: 8px;">(${pctTotSpa})</span></td>
            <td style="color: var(--primary-color); font-size: 1.1rem;">${formatCurrency(grandTotal)}</td>
        </tr>
    `;

    // Aggiorna Chart
    const ctx = document.getElementById('analisiAreaChart');
    if(!ctx) return;
    
    if(analisiAreaChartInstance) {
        analisiAreaChartInstance.destroy();
    }
    
    const datasets = [];
    if(useDiarias) {
        datasets.push({
            label: 'Diarias',
            data: chartDataDiarias,
            backgroundColor: '#3b82f6',
            borderRadius: chartType === 'grouped' ? 6 : 0
        });
    }
    if(useAB) {
        datasets.push({
            label: 'A & B',
            data: chartDataAB,
            backgroundColor: '#f59e0b',
            borderRadius: chartType === 'grouped' ? 6 : 0
        });
    }
    if(useSpa) {
        datasets.push({
            label: 'Spa (+ Outros)',
            data: chartDataSpa,
            backgroundColor: '#10b981',
            borderRadius: chartType === 'grouped' ? 6 : 0
        });
    }

    analisiAreaChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                datalabels: {
                    display: chartType === 'grouped',
                    align: 'end',
                    anchor: 'end',
                    color: '#475569',
                    font: { weight: 'bold', size: 10 },
                    formatter: function(value) {
                        if (!value) return '';
                        if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
                        if (value >= 1000) return (value / 1000).toFixed(0) + 'k';
                        return value.toFixed(0);
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                },
                legend: { position: 'top' }
            },
            scales: {
                x: {
                    stacked: chartType === 'stacked',
                    grid: { display: false }
                },
                y: {
                    stacked: chartType === 'stacked',
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            if (value >= 1000000) return 'R$ ' + (value / 1000000).toFixed(1) + 'M';
                            if (value >= 1000) return 'R$ ' + (value / 1000).toFixed(0) + 'k';
                            return 'R$ ' + value;
                        }
                    }
                }
            }
        }
    });
};


document.addEventListener('languageChanged', (e) => {
    console.log('Language changed to', e.detail.language);
    if (document.getElementById('monthlyChart')) { if(typeof updateMonthlyDashboard === 'function') updateMonthlyDashboard(); }
    if (document.getElementById('yearlyTableBody')) { if(typeof updateYearlyHistory === 'function') updateYearlyHistory(); }
    if (document.getElementById('comp-table-body')) { if(typeof updateComparator === 'function') updateComparator(); }
    if (document.getElementById('analisi-dati-tbody')) { if(typeof updateAnalisiDati === 'function') updateAnalisiDati(); }
    if (document.getElementById('analisi-area-tbody')) { if(typeof updateAnalisiArea === 'function') updateAnalisiArea(); }
    if (document.getElementById('spese-dettaglio-view') && !document.getElementById('spese-dettaglio-view').classList.contains('hidden')) {
        if(typeof window.renderSpeseDettaglioView === 'function') window.renderSpeseDettaglioView();
    }
    if (document.getElementById('comp-costi-table-body') && typeof window.updateCostiComparator === 'function') {
        window.updateCostiComparator();
    }
    if (document.getElementById('comparatore-ricavi-costi-view') && !document.getElementById('comparatore-ricavi-costi-view').classList.contains('hidden')) {
        if(typeof window.renderComparatoreRicaviCostiView === 'function') window.renderComparatoreRicaviCostiView();
    }
});



// --- LAYOUT EDIT MODE ---
let isLayoutEditMode = false;
const LAYOUT_FILE = 'sombra_layout.json';

function initCustomResizers(widget) {
    if(widget.dataset.resizersInitialized) return;
    
    // Add Drag Handle
    const dragHandle = document.createElement('div');
    dragHandle.className = 'drag-handle';
    dragHandle.innerHTML = '<i class="ph ph-arrows-out-cardinal"></i>'; // Use arrows icon to indicate free movement
    widget.appendChild(dragHandle);

    // Freeform Dragging Logic
    dragHandle.addEventListener('mousedown', function(e) {
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const startY = e.clientY;
        
        let currentX = 0;
        let currentY = 0;
        const transform = widget.style.transform;
        if (transform && transform.includes('translate')) {
            const match = transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
            if (match) {
                currentX = parseFloat(match[1]);
                currentY = parseFloat(match[2]);
            }
        }
        
        widget.style.zIndex = '9999';

        function onMouseMove(e) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            widget.style.transform = `translate(${currentX + dx}px, ${currentY + dy}px)`;
        }

        function onMouseUp() {
            widget.style.zIndex = '';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    // Add Resizers
    const sides = ['left', 'right', 'bottom'];
    sides.forEach(side => {
        const resizer = document.createElement('div');
        resizer.className = `custom-resizer resizer-${side}`;
        widget.appendChild(resizer);
        
        resizer.addEventListener('mousedown', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = parseFloat(window.getComputedStyle(widget).width);
            const startHeight = parseFloat(window.getComputedStyle(widget).height);
            
            resizer.classList.add('resizing');
            
            function onMouseMove(e) {
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                
                if (side === 'right') {
                    widget.style.marginLeft = '0';
                    widget.style.marginRight = 'auto';
                    widget.style.width = `${startWidth + dx}px`;
                } else if (side === 'left') {
                    widget.style.marginRight = '0';
                    widget.style.marginLeft = 'auto';
                    widget.style.width = `${startWidth - dx}px`;
                } else if (side === 'bottom') {
                    widget.style.height = `${startHeight + dy}px`;
                }
            }
            
            function onMouseUp() {
                resizer.classList.remove('resizing');
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
                
                // Resize charts
                if(typeof window.monthlyChart !== 'undefined' && window.monthlyChart) window.monthlyChart.resize();
                if(typeof window.yearlyChart !== 'undefined' && window.yearlyChart) window.yearlyChart.resize();
                if(typeof window.yearlyTrendChart !== 'undefined' && window.yearlyTrendChart) window.yearlyTrendChart.resize();
                if(typeof window.yearlyCompositionChart !== 'undefined' && window.yearlyCompositionChart) window.yearlyCompositionChart.resize();
                if(typeof window.comparatorChart !== 'undefined' && window.comparatorChart) window.comparatorChart.resize();
                if(typeof window.analisiChart !== 'undefined' && window.analisiChart) window.analisiChart.resize();
                if(typeof window.areaChart !== 'undefined' && window.areaChart) window.areaChart.resize();
            }
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    });
    
    widget.dataset.resizersInitialized = 'true';
}

window.toggleLayoutEditMode = function(skipFetch = false) {
    const body = document.body;
    isLayoutEditMode = !isLayoutEditMode;
    const toggleBtn = document.getElementById('nav-layout-toggle');
    const saveContainer = document.getElementById('saveLayoutContainer');
    
    if (isLayoutEditMode) {
        body.classList.add('layout-edit-mode');
        if(toggleBtn) {
            toggleBtn.innerHTML = '<i class="ph ph-x"></i> <span class="hide-mobile">Esci da Modifica</span>';
            toggleBtn.classList.add('active');
            toggleBtn.style.color = 'var(--accent-red)';
        }
        if(saveContainer) saveContainer.style.display = 'flex';
        
        document.querySelectorAll('.layout-widget').forEach(el => {
            el.classList.add('resizable-widget');
            initCustomResizers(el);
        });
    } else {
        body.classList.remove('layout-edit-mode');
        if(toggleBtn) {
            toggleBtn.innerHTML = '<i class="ph ph-layout"></i> <span class="hide-mobile" data-i18n="nav.editLayout">Modifica Layout</span>';
            toggleBtn.classList.remove('active');
            toggleBtn.style.color = '';
        }
        if(saveContainer) saveContainer.style.display = 'none';
        
        document.querySelectorAll('.layout-widget').forEach(el => {
            el.classList.remove('resizable-widget');
        });
        
        if (!skipFetch) {
            fetchLayoutFromGitHub();
        }
    }
};

window.publishLayoutToGitHub = async function(silent = false) {
    const saveBtn = document.getElementById('saveLayoutBtn');
    const originalText = saveBtn ? saveBtn.innerHTML : 'Salva Layout';
    if(saveBtn) {
        saveBtn.innerHTML = 'Salvataggio...';
        saveBtn.disabled = true;
    }
    
    try {
        const layoutConfig = { visibility: window.pageVisibility || {} };
        document.querySelectorAll('.layout-widget').forEach(el => {
            if(el.id) {
                const width = el.style.width || window.getComputedStyle(el).width;
                const height = el.style.height || window.getComputedStyle(el).height;
                
                let tx = 0, ty = 0;
                const transform = el.style.transform;
                if (transform && transform.includes('translate')) {
                    const match = transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
                    if (match) {
                        tx = parseFloat(match[1]);
                        ty = parseFloat(match[2]);
                    }
                }
                
                layoutConfig[el.id] = { width, height, tx, ty };
            }
        });
        
        const jsonContent = JSON.stringify(layoutConfig, null, 2);
        localStorage.setItem('local_layout_config', jsonContent);
        
        const token = localStorage.getItem('sombra_github_token');
        if (!token) {
            if (!silent) {
                alert('Layout salvato localmente nel tuo browser.\n\nPer renderlo visibile a tutti gli utenti, devi configurare il Token GitHub nella Gestione Utenti.');
                toggleLayoutEditMode(true);
            }
            return;
        }
        
        let sha = null;
        try {
            const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${LAYOUT_FILE}?t=${new Date().getTime()}`, { cache: 'no-store',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if(getRes.ok) {
                const data = await getRes.json();
                sha = data.sha;
            }
        } catch(e) {}
        
        const bodyData = {
            message: 'Update layout config (Freeform Drag)',
            content: btoa(unescape(encodeURIComponent(jsonContent)))
        };
        if(sha) bodyData.sha = sha;
        
        const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${LAYOUT_FILE}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bodyData)
        });
        
        if(!putRes.ok) {
            const errorData = await putRes.json();
            throw new Error(`Errore GitHub (${putRes.status}): ${errorData.message}`);
        }
        
        if (!silent) {
            alert('Layout salvato!');
            toggleLayoutEditMode(true);
        }
        
    } catch(err) {
        if (!silent) {
            alert('Errore: ' + err.message);
        } else {
            console.error('Errore publishLayoutToGitHub:', err.message);
        }
    } finally {
        if(saveBtn && !silent) {
            saveBtn.innerHTML = originalText;
            saveBtn.disabled = false;
        }
    }
};

window.applyLayoutConfig = function(config) {
    if(!config) return;
    
    if (config.visibility) {
        window.pageVisibility = config.visibility;
        if (typeof window.updateSidebarVisibilityUI === 'function') {
            window.updateSidebarVisibilityUI();
        }
    }
    
    let applied = false;
    
    for(const id in config) {
        if (id === 'visibility') continue;
        const el = document.getElementById(id);
        if(el) {
            if(config[id].width) el.style.width = config[id].width;
            if(config[id].height) el.style.height = config[id].height;
            if(config[id].tx !== undefined && config[id].ty !== undefined) {
                el.style.transform = `translate(${config[id].tx}px, ${config[id].ty}px)`;
            }
            applied = true;
        }
    }
    
    if(applied) {
        if(typeof window.monthlyChart !== 'undefined' && window.monthlyChart) window.monthlyChart.resize();
        if(typeof window.yearlyChart !== 'undefined' && window.yearlyChart) window.yearlyChart.resize();
        if(typeof window.yearlyTrendChart !== 'undefined' && window.yearlyTrendChart) window.yearlyTrendChart.resize();
        if(typeof window.yearlyCompositionChart !== 'undefined' && window.yearlyCompositionChart) window.yearlyCompositionChart.resize();
        if(typeof window.comparatorChart !== 'undefined' && window.comparatorChart) window.comparatorChart.resize();
        if(typeof window.analisiChart !== 'undefined' && window.analisiChart) window.analisiChart.resize();
        if(typeof window.areaChart !== 'undefined' && window.areaChart) window.areaChart.resize();
    }
};

window.fetchLayoutFromGitHub = function() {
    const localConfig = localStorage.getItem('local_layout_config');
    
    fetch(LAYOUT_FILE + '?t=' + new Date().getTime())
        .then(response => {
            if(!response.ok) throw new Error("Layout JSON not found");
            return response.json();
        })
        .then(config => {
            if (localConfig) {
                try {
                    const parsedLocal = JSON.parse(localConfig);
                    applyLayoutConfig(Object.assign({}, config, parsedLocal));
                } catch(e) {
                    applyLayoutConfig(config);
                }
            } else {
                applyLayoutConfig(config);
            }
        })
        .catch(err => {
            console.log("Layout non personalizzato su server.");
            if (localConfig) {
                try {
                    applyLayoutConfig(JSON.parse(localConfig));
                } catch(e) {}
            }
        });
};


// --- AZIONARIATO LOGIC ---

const azionariatoData = [
    { partner: 'BELARDI Alfonso', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'VANDI Sergio', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'MURGIA Jean-Pierre', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'BOSI Giannino Stefano', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'CANTON Marco', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'HEMAWITI Susik', type: 'A', shares: 147915, det: 0.06812215610780539, cap: 295830 },
    { partner: 'VIGNOLLE Giorgio', type: 'A', shares: 75733, det: 0.03487878341285485, cap: 151466 },
    { partner: 'STERZI Marco', type: 'A', shares: 75733, det: 0.03487878341285485, cap: 151466 },
    { partner: 'TUBIA Edoardo', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'TUBIA Enrico', type: 'A', shares: 151461, det: 0.06975526407899342, cap: 302922 },
    { partner: 'GLENELG SA', type: 'A', shares: 302933, det: 0.13951559420076268, cap: 605866 },
    { partner: 'ALIX Marylène', type: 'B', shares: 67701, det: 0.031179651087817548, cap: 135402 },
    { partner: 'STERZI Adonella', type: 'B', shares: 40402, det: 0.018607114566254628, cap: 80804 },
    { partner: 'STERZI Marco', type: 'B', shares: 40401, det: 0.018606654016911372, cap: 80802 },
    { partner: 'TUBIA Enrico', type: 'B', shares: 73805, det: 0.033990844279056055, cap: 147610 },
    { partner: 'DESIDERIO Salvatore', type: 'B', shares: 180220, det: 0.08300020264171103, cap: 360440 },
    { partner: 'M.M.M FINANCE SARL.', type: 'B', shares: 106250, det: 0.04893336772101763, cap: 212500 }
];

let azionariatoChartInstance = null;

function renderAzionariato() {
    const tbody = document.getElementById('partners-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    let subTotDetA = 0;
    let subTotSottA = 0;
    let subTotVersA = 0;
    
    let subTotDetB = 0;
    let subTotSottB = 0;
    let subTotVersB = 0;
    
    const colors = [
        '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', 
        '#06b6d4', '#14b8a6', '#f43f5e', '#84cc16', '#6366f1', 
        '#d946ef', '#0ea5e9', '#f97316', '#22c55e', '#a855f7',
        '#eab308', '#ef4444'
    ];
    
    const labels = [];
    const values = [];
    const bgColors = [];
    
    let currentClass = "A";
    
    const formatCurrency = (val) => {
        return "&euro; " + val.toLocaleString("it-IT", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    };
    
    azionariatoData.forEach((item, index) => {
        if (item.type !== currentClass && index > 0) {
            const subTr = document.createElement("tr");
            subTr.style.backgroundColor = "rgba(59,130,246,0.05)";
            subTr.innerHTML = `
                <td></td>
                <td style="font-weight: bold; color: #3b82f6; text-align: right;" data-i18n="azionariato.subtotalA">Subtotale Classe A</td>
                <td></td>
                <td style="font-weight: bold; color: #3b82f6;">${(subTotDetA * 100).toFixed(2)}%</td>
                <td style="font-weight: bold; color: #3b82f6;">${formatCurrency(subTotSottA)}</td>
                <td style="font-weight: bold; color: #3b82f6;">${formatCurrency(subTotVersA)}</td>
            `;
            tbody.appendChild(subTr);
            currentClass = item.type;
        }
        
        const idStr = String(index + 1).padStart(2, "0");
        let displayName = currentUserRole === "ADMIN" ? item.partner : (typeof t === "function" ? t("azionariato.shareholder") : "Azionista") + " " + idStr;
        let displayNameWithId = currentUserRole === "ADMIN" ? idStr + " - " + item.partner : displayName;
        
        labels.push(displayNameWithId);
        values.push(item.det * 100);
        bgColors.push(colors[index % colors.length]);
        
        if (item.type === "A") {
            subTotDetA += item.det;
            subTotSottA += item.cap;
            subTotVersA += item.cap;
        } else {
            subTotDetB += item.det;
            subTotSottB += item.cap;
            subTotVersB += item.cap;
        }
        
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><div style="width: 12px; height: 12px; border-radius: 3px; background-color: ${bgColors[index]};"></div></td>
            <td style="font-weight: 600; color: var(--text-primary);">${displayNameWithId}</td>
            <td><span style="padding: 2px 8px; border-radius: 10px; font-size: 0.8rem; background: ${item.type === "A" ? "rgba(59,130,246,0.2)" : "rgba(16,185,129,0.2)"}; color: ${item.type === "A" ? "#3b82f6" : "#10b981"};"><span data-i18n="azionariato.class${item.type}">Class ${item.type}</span></span></td>
            <td style="font-weight: bold;">${(item.det * 100).toFixed(2)}%</td>
            <td>${formatCurrency(item.cap)}</td>
            <td style="color: #10b981;">${formatCurrency(item.cap)}</td>
        `;
        tbody.appendChild(tr);
    });
    
    const subTrB = document.createElement("tr");
    subTrB.style.backgroundColor = "rgba(16,185,129,0.05)";
    subTrB.innerHTML = `
        <td></td>
        <td style="font-weight: bold; color: #10b981; text-align: right;" data-i18n="azionariato.subtotalB">Subtotale Classe B</td>
        <td></td>
        <td style="font-weight: bold; color: #10b981;">${(subTotDetB * 100).toFixed(2)}%</td>
        <td style="font-weight: bold; color: #10b981;">${formatCurrency(subTotSottB)}</td>
        <td style="font-weight: bold; color: #10b981;">${formatCurrency(subTotVersB)}</td>
    `;
    tbody.appendChild(subTrB);
    
    const totDet = subTotDetA + subTotDetB;
    const totSott = subTotSottA + subTotSottB;
    const totVers = subTotVersA + subTotVersB;
    
    const tfoot = document.getElementById("partners-table-foot");
    if (tfoot) {
        tfoot.innerHTML = `
            <tr>
                <td></td>
                <td style="font-size: 1.1rem; text-align: right;" data-i18n="azionariato.grandTotal">TOTALE GENERALE</td>
                <td></td>
                <td style="color: #f59e0b; font-size: 1.1rem;">${(totDet * 100).toFixed(0)}%</td>
                <td style="font-size: 1.1rem;">${formatCurrency(totSott)}</td>
                <td style="color: #10b981; font-size: 1.1rem;">${formatCurrency(totVers)}</td>
            </tr>
        `;
    }
    
    updateAzionariatoChartData(labels, values, bgColors);
    if (typeof translatePage === 'function') translatePage();
}

function updateAzionariatoChartData(labels, values, bgColors) {
    const ctx = document.getElementById("azionariatoChart");
    if (!ctx) return;
    
    const type = document.getElementById("chartType").value;
    
    if (azionariatoChartInstance) {
        azionariatoChartInstance.destroy();
    }
    
    const chartConfig = {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: bgColors,
                borderWidth: type === "pie" ? 0 : 1,
                borderColor: type === "bar" ? bgColors : undefined
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: type === "pie",
                    position: "right",
                    labels: { color: getComputedStyle(document.body).getPropertyValue("--text-primary") || "#fff" }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " + context.raw.toFixed(2) + "%";
                        }
                    }
                },
                datalabels: {
                    color: "#fff",
                    font: { weight: "bold", size: 12 },
                    formatter: function(value, context) {
                        return value > 3 ? context.chart.data.labels[context.dataIndex] : "";
                    },
                    display: type === "pie"
                }
            }
        }
    };
    
    if (type === "bar") {
        chartConfig.options.scales = {
            y: {
                beginAtZero: true,
                ticks: { color: getComputedStyle(document.body).getPropertyValue("--text-secondary") || "#ccc" },
                grid: { color: "rgba(255,255,255,0.1)" }
            },
            x: {
                ticks: { color: getComputedStyle(document.body).getPropertyValue("--text-secondary") || "#ccc", maxRotation: 45, minRotation: 45 },
                grid: { display: false }
            }
        };
        chartConfig.options.plugins.legend.display = false;
    }
    
    if (typeof ChartDataLabels !== "undefined") {
        chartConfig.plugins = [ChartDataLabels];
    }
    
    azionariatoChartInstance = new Chart(ctx, chartConfig);
}

function updateAzionariatoChart() {
    renderAzionariato();
}

function openSchemaModal() {
    document.getElementById("schema-modal").style.display = "flex";
}

function closeSchemaModal() {
    document.getElementById("schema-modal").style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("schema-modal");
    if(modal) {
        modal.addEventListener("click", (e) => {
            if(e.target === modal) {
                closeSchemaModal();
            }
        });
    }
});

// --- WELCOME VIEW LOGIC ---
function saveAdminVideoSelection() {
    const sel = document.getElementById("admin-video-select");
    if (sel) {
        localStorage.setItem("sombra_welcome_video", sel.value);
    }
}

function updateWelcomeView() {
    const titleEl = document.getElementById("welcome-title");
    const sharesEl = document.getElementById("welcome-shares");
    const classEl = document.getElementById("welcome-class");
    const percEl = document.getElementById("welcome-percentage");
    const videoEl = document.getElementById("welcome-video");

    if(videoEl) {
        const adminVideo = localStorage.getItem("sombra_welcome_video") || "Sombra Floresta.mp4";
        const source = videoEl.querySelector("source");
        if(source && source.src.indexOf(adminVideo) === -1) {
            source.src = adminVideo;
            videoEl.load();
            videoEl.play().catch(e => console.log("Autoplay prevented", e));
        }
    }

    if(currentUsername && titleEl) {
        const parts = currentUsername.split(" ");
        let name = currentUsername;
        let idNum = null;
        if(parts.length > 1 && !isNaN(parts[0])) {
            idNum = parseInt(parts[0], 10);
            name = parts.slice(1).join(" ");
        } else {
            // Se l'username è "user" o "visitor", manteniamo il nome senza cercare azioni
            name = currentUsername;
        }
        
        // Capitalize nome (prima lettera maiuscola)
        name = name.charAt(0).toUpperCase() + name.slice(1);
        titleEl.textContent = "Benvenuto " + name;

        const subtitleEl = document.getElementById("welcome-subtitle");

        // Se abbiamo un ID valido, cerchiamo in azionariatoData (che usa indici 0, 1, 2... per ID 01, 02, 03...)
        if (idNum !== null && idNum > 0 && idNum <= azionariatoData.length) {
            const targetPartner = azionariatoData[idNum - 1].partner;
            
            // Trova tutte le quote di questo partner
            const partnerShares = azionariatoData.filter(d => d.partner === targetPartner);
            
            // Imposta il sottotitolo con gli ID dell'azionista
            if (subtitleEl) {
                const partnerIds = partnerShares.map(d => {
                    const idx = azionariatoData.indexOf(d);
                    return String(idx + 1).padStart(2, '0');
                });
                subtitleEl.textContent = partnerIds.map(id => "Azionista " + id).join(" - ");
                subtitleEl.style.display = "block";
            }
            
            if (partnerShares.length === 1) {
                const data = partnerShares[0];
                if(sharesEl) sharesEl.innerHTML = data.shares.toLocaleString('it-IT');
                if(classEl) classEl.innerHTML = "Classe " + data.type;
                if(percEl) percEl.innerHTML = (data.det * 100).toFixed(2) + "%";
            } else {
                // Multipli valori (es. Classe A e Classe B)
                let sharesHtml = "";
                let classHtml = "";
                let percHtml = "";
                
                partnerShares.forEach((data, idx) => {
                    sharesHtml += `<span style="font-size: 1.1rem">${data.shares.toLocaleString('it-IT')} (Cl. ${data.type})</span>${idx < partnerShares.length - 1 ? '<br>' : ''}`;
                    classHtml += `<span style="font-size: 1.1rem">Classe ${data.type}</span>${idx < partnerShares.length - 1 ? '<br>' : ''}`;
                    percHtml += `<span style="font-size: 1.1rem">${(data.det * 100).toFixed(2)}% (Cl. ${data.type})</span>${idx < partnerShares.length - 1 ? '<br>' : ''}`;
                });
                
                if(sharesEl) sharesEl.innerHTML = sharesHtml;
                if(classEl) classEl.innerHTML = classHtml;
                if(percEl) percEl.innerHTML = percHtml;
            }
        } else {
            // Per "user", "visitor", o se non c'è corrispondenza
            if(subtitleEl) subtitleEl.style.display = "none";
            if(sharesEl) sharesEl.innerHTML = "N/D";
            if(classEl) classEl.innerHTML = "N/D";
            if(percEl) percEl.innerHTML = "N/D";
        }
    }
}

function goToAzionariato() {
    const azBtn = document.querySelector('.nav-item[data-view="azionariato-view"]');
    if(azBtn) azBtn.click();
}

function goToWelcomeView() {
    const welcomeBtn = document.querySelector('.nav-item[data-view="welcome-view"]');
    if(welcomeBtn) welcomeBtn.click();
}

function saveAdminSchemaZoom() {
    const slider = document.getElementById("admin-schema-zoom");
    if(slider) {
        localStorage.setItem("sombra_schema_zoom", slider.value);
        applySchemaZoom();
    }
}
function applySchemaZoom() {
    const zoom = localStorage.getItem("sombra_schema_zoom") || "100";
    const img = document.getElementById("schema-img");
    if(img) {
        const actualZoom = parseFloat(zoom) * 0.6;
        img.style.setProperty("--schema-zoom", actualZoom + "%");
    }
    const slider = document.getElementById("admin-schema-zoom");
    if(slider) {
        slider.value = zoom;
        const display = document.getElementById("zoom-val-display");
        if(display) display.innerText = zoom + "%";
    }
}

// Applica al caricamento della pagina
document.addEventListener("DOMContentLoaded", () => {
    applySchemaZoom();
});



// ==========================================
// BILANCI E DOCUMENTAZIONE
// ==========================================

let bilanciDB = {
    watergarden: [],
    arcoiris: []
};

const BILANCI_FILE = 'bilanci_db.json';

window.fetchBilanciFromGitHub = async function() {
    try {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${BILANCI_FILE}?t=${new Date().getTime()}`, {
            headers: { 'Accept': 'application/vnd.github+json' },
            cache: 'no-store'
        });
        if (res.ok) {
            const data = await res.json();
            const content = decodeURIComponent(escape(atob(data.content)));
            bilanciDB = JSON.parse(content);
        } else if (res.status === 404) {
            console.log("bilanci_db.json not found, using empty db.");
        }
    } catch (e) {
        console.error("Error fetching Bilanci DB:", e);
    }
    window.renderBilanciList('watergarden');
    window.renderBilanciList('arcoiris');
};

window.saveBilanciToGitHub = async function() {
    const token = localStorage.getItem('sombra_github_token');
    if (!token) {
        alert("Attenzione: Token GitHub mancante. Le modifiche non sono state salvate su GitHub e andranno perse al prossimo avvio.");
        return false;
    }

    try {
        let sha = null;
        try {
            const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${BILANCI_FILE}?t=${new Date().getTime()}`, {
                headers: { 'Accept': 'application/vnd.github+json', 'Authorization': `Bearer ${token}` },
                cache: 'no-store'
            });
            if (getRes.ok) {
                const data = await getRes.json();
                sha = data.sha;
            }
        } catch(e) {}

        const contentStr = JSON.stringify(bilanciDB, null, 2);
        const base64Content = btoa(unescape(encodeURIComponent(contentStr)));

        const body = {
            message: "Update bilanci_db.json",
            content: base64Content
        };
        if (sha) body.sha = sha;

        const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${BILANCI_FILE}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (!putRes.ok) {
            const errData = await putRes.json().catch(() => ({ message: putRes.statusText }));
            alert("Errore salvataggio GitHub: " + (errData.message || "Permesso negato o token non valido."));
            console.error("Failed to save Bilanci DB", errData);
            return false;
        }
        return true;
    } catch (e) {
        console.error("Error saving Bilanci DB:", e);
        alert("Errore di rete durante il salvataggio su GitHub.");
        return false;
    }
};

window.triggerBilanciUpload = function(company) {
    document.getElementById(`bilanci-upload-${company}`).click();
};

window.handleBilanciUpload = async function(event, company) {
    const file = event.target.files[0];
    if (!file) return;

    const token = localStorage.getItem('sombra_github_token');
    if (!token) {
        alert("Errore: Token GitHub mancante. Non puoi caricare file.");
        return;
    }

    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
        alert(`Il file è troppo grande (${(file.size/1024/1024).toFixed(1)}MB). Il limite massimo è 25MB.`);
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = async function(e) {
        const fileContent = e.target.result; 
        const base64Data = fileContent.split(',')[1];
        
        const safeFileName = file.name.replace(/\s+/g, '_');
        const githubPath = `Bilanci_Docs/${new Date().getTime()}_${safeFileName}`;

        const uploadBtn = event.target.previousElementSibling;
        const origHtml = uploadBtn.innerHTML;
        uploadBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> <span>Caricamento in corso...</span>';
        uploadBtn.disabled = true;

        try {
            const body = {
                message: `Upload ${safeFileName}`,
                content: base64Data
            };

            const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${githubPath}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (putRes.ok) {
                const data = await putRes.json();
                const fileUrl = data.content.download_url;
                
                const docObj = {
                    id: Date.now().toString(),
                    name: file.name,
                    url: fileUrl,
                    type: file.type.startsWith('video') ? 'video' : (file.type.startsWith('image') ? 'image' : 'pdf'),
                    date: new Date().toLocaleDateString()
                };

                if(!bilanciDB[company]) bilanciDB[company] = [];
                bilanciDB[company].push(docObj);
                
                await window.saveBilanciToGitHub();
                window.renderBilanciList(company);
            } else {
                const errData = await putRes.json();
                alert("Errore durante il caricamento del file: " + errData.message);
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Errore di rete durante il caricamento.");
        } finally {
            uploadBtn.innerHTML = origHtml;
            uploadBtn.disabled = false;
            event.target.value = '';
        }
    };
    reader.readAsDataURL(file);
};

window.deleteBilanciDoc = async function(company, id) {
    if (!confirm("Sei sicuro di voler eliminare questo documento?")) return;
    const backup = [...(bilanciDB[company] || [])];
    bilanciDB[company] = bilanciDB[company].filter(doc => doc.id !== id);
    window.renderBilanciList(company);
    const ok = await window.saveBilanciToGitHub();
    if (ok === false) {
        bilanciDB[company] = backup;
        window.renderBilanciList(company);
    }
};

window.switchBilanciTab = function(company) {
    document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('active');
        b.style.color = 'var(--text-secondary)';
    });
    document.querySelectorAll('.bilanci-tab-content').forEach(c => {
        c.classList.remove('active');
        c.style.display = 'none';
    });
    
    event.currentTarget.classList.add('active');
    event.currentTarget.style.color = 'var(--text-primary)';
    const container = document.getElementById(`bilanci-${company}-container`);
    if (container) {
        container.classList.add('active');
        container.style.display = 'block';
    }
};

window.renderBilanciList = function(company) {
    const container = document.getElementById(`bilanci-list-${company}`);
    if (!container) return;
    
    const docs = bilanciDB[company] || [];
    const isAdmin = currentUserRole === 'ADMIN';
    
    const adminUploadDiv = document.querySelector(`#bilanci-${company}-container .admin-only`);
    if(adminUploadDiv) {
        adminUploadDiv.style.display = isAdmin ? 'block' : 'none';
    }

    if (docs.length === 0) {
        const emptyText = (window.translations && window.translations[window.currentLang] && window.translations[window.currentLang]['bilanci.empty']) ? window.translations[window.currentLang]['bilanci.empty'] : 'Nessun documento presente in questa sezione.';
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: var(--text-secondary);"><i class="ph ph-folder-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i><p data-i18n="bilanci.empty">${emptyText}</p></div>`;
        return;
    }

    let html = '';
    docs.forEach(doc => {
        let icon = 'ph-file';
        if(doc.type === 'pdf') icon = 'ph-file-pdf';
        if(doc.type === 'video') icon = 'ph-video-camera';
        if(doc.type === 'image') icon = 'ph-image';

        html += `
        <div class="bilanci-item" data-id="${doc.id}">
            <div class="bilanci-item-icon"><i class="ph ${icon}"></i></div>
            <div class="bilanci-item-info">
                <h4 class="bilanci-item-title">${doc.name}</h4>
                <div class="bilanci-item-meta">${doc.date} &bull; ${doc.type.toUpperCase()}</div>
            </div>
            <div class="bilanci-item-actions">
                <button class="bilanci-action-btn" onclick="openMediaModal('${doc.url}', '${doc.type}')" title="Visualizza">
                    <i class="ph ph-eye"></i>
                </button>
                <a class="bilanci-action-btn" href="${doc.url}" download="${doc.name}" target="_blank" title="Download">
                    <i class="ph ph-download-simple"></i>
                </a>
                ${isAdmin ? `
                <button class="bilanci-action-btn" onclick="renameBilanciDoc('${company}', '${doc.id}')" title="Rinomina">
                    <i class="ph ph-pencil-simple"></i>
                </button>
                <button class="bilanci-action-btn delete" onclick="deleteBilanciDoc('${company}', '${doc.id}')" title="Elimina">
                    <i class="ph ph-trash"></i>
                </button>
                <div class="bilanci-action-btn drag-handle" title="Trascina per riordinare" style="cursor: grab;">
                    <i class="ph ph-arrows-out-line-vertical"></i>
                </div>
                ` : ''}
            </div>
        </div>`;
    });
    
    container.innerHTML = html;

    if (isAdmin && typeof Sortable !== 'undefined') {
        Sortable.create(container, {
            handle: '.drag-handle',
            animation: 150,
            onEnd: async function (evt) {
                const newIndex = evt.newIndex;
                const oldIndex = evt.oldIndex;
                
                const movedItem = docs.splice(oldIndex, 1)[0];
                docs.splice(newIndex, 0, movedItem);
                bilanciDB[company] = docs;
                await window.saveBilanciToGitHub();
            }
        });
    }
};

window.openMediaModal = function(url, type) {
    const modal = document.getElementById('media-modal');
    const body = document.getElementById('media-modal-body');
    
    body.innerHTML = '';
    
    if (type === 'pdf') {
        body.innerHTML = `<iframe src="https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true" style="width:100%; min-width: 600px; height:80vh; border:none; border-radius: 8px;"></iframe>`;
    } else if (type === 'video') {
        body.innerHTML = `<video src="${url}" controls autoplay style="max-width:100%; max-height:80vh; border-radius: 8px;"></video>`;
    } else if (type === 'image') {
        body.innerHTML = `<img src="${url}" style="max-width:100%; max-height:80vh; border-radius: 8px; object-fit: contain;">`;
    } else {
        body.innerHTML = `<div style="padding: 2rem; text-align:center;">Anteprima non disponibile per questo tipo di file.</div>`;
    }
    
    modal.style.display = 'flex';
};

window.closeMediaModal = function() {
    const modal = document.getElementById('media-modal');
    const body = document.getElementById('media-modal-body');
    if (modal) modal.style.display = 'none';
    if (body) body.innerHTML = ''; 
};

setTimeout(window.fetchBilanciFromGitHub, 1500);

const oldUpdateRoleUI_Bilanci = window.updateRoleUI;
window.updateRoleUI = function() {
    if(typeof oldUpdateRoleUI_Bilanci === 'function') oldUpdateRoleUI_Bilanci();
    window.renderBilanciList('watergarden');
    window.renderBilanciList('arcoiris');
};
window.renameBilanciDoc = async function(company, id) {
    const doc = bilanciDB[company].find(d => d.id === id);
    if (!doc) return;
    const oldName = doc.name;
    const newName = prompt('Inserisci il nuovo nome per il documento:', doc.name);
    if (newName && newName.trim() !== '' && newName !== doc.name) {
        doc.name = newName.trim();
        window.renderBilanciList(company);
        const ok = await window.saveBilanciToGitHub();
        if (ok === false) {
            doc.name = oldName;
            window.renderBilanciList(company);
        }
    }
};

// --- LOGICA COSTI E IMMOBILIZZAZIONI ---
window.costiData = [];
window.currentCostiYear = 2025;

window.fetchCostiData = async function() {
    try {
        const timestamp = new Date().getTime();
        const fileUrl = "Uploads/spese.xlsx?t=" + timestamp;
        
        let workbook;
        try {
            const response = await fetch(fileUrl);
            if (!response.ok) {
                throw new Error("HTTP error " + response.status);
            }
            const arrayBuffer = await response.arrayBuffer();
            workbook = XLSX.read(arrayBuffer, { type: 'array' });
        } catch (fetchErr) {
            console.warn("Fetch failed, trying localStorage...", fetchErr);
            // Fallback to localStorage if fetch fails (e.g. testing locally via file:///)
            const cached = localStorage.getItem('sombra_costi_data');
            if (cached) {
                window.costiData = JSON.parse(cached);
                window.renderCostiTables();
                if (typeof window.updateCostiComparator === 'function') window.updateCostiComparator();
                return;
            } else {
                throw fetchErr; // No cache, throw to show error and upload button
            }
        }
        
        window.costiData = [];
        
        if (workbook.SheetNames.includes("Spese Ordinarie (25-26)")) {
            const sheet = workbook.Sheets["Spese Ordinarie (25-26)"];
            const json = XLSX.utils.sheet_to_json(sheet);
            json.forEach(row => {
                row.MacroType = "Spesa Ordinaria";
                window.costiData.push(row);
            });
        }
        
        if (workbook.SheetNames.includes("Immobilizzato (25-26)")) {
            const sheet = workbook.Sheets["Immobilizzato (25-26)"];
            const json = XLSX.utils.sheet_to_json(sheet);
            json.forEach(row => {
                row.MacroType = "Immobilizzato";
                window.costiData.push(row);
            });
        }
        
        if (window.costiData.length === 0) {
            document.getElementById("costiTableBody").innerHTML = `<tr><td colspan="15" style="text-align: center; color: orange;">File caricato, ma non sono stati trovati dati validi nei fogli.</td></tr>`;
            return;
        }
        
        // Cache to localStorage for future local testing
        try {
            localStorage.setItem('sombra_costi_data', JSON.stringify(window.costiData));
        } catch(e) { console.warn("Could not save costiData to localStorage"); }
        
        window.renderCostiTables();
        if (typeof window.updateCostiComparator === 'function') window.updateCostiComparator();
        
    } catch (e) {
        console.error("Errore nel caricamento o parsing dei costi:", e);
        const html = `<tr class="error-row">
                <td colspan="15" style="text-align: center; padding: 2rem;">
                    <div style="color: #ef4444; font-weight: bold; margin-bottom: 1rem;">Errore di caricamento: ${e.message}</div>
                    <p style="color: #64748b; margin-bottom: 1rem;">Se stai testando in locale (file:///), il browser blocca la lettura automatica del file per sicurezza. <br>Caricalo manualmente per questa sessione:</p>
                    <label class="btn btn-primary" style="cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; justify-content: center; width: auto; margin: 0 auto;">
                        <i class="ph ph-upload-simple"></i> Carica file spese.xlsx
                        <input type="file" style="display:none" accept=".xlsx" onchange="window.handleManualCostiUpload(event)">
                    </label>
                </td>
            </tr>`;
        
        const tbody1 = document.getElementById("immobTableBody");
        if (tbody1) tbody1.innerHTML = html;
        
        const tbody2 = document.getElementById("costiOrdTableBody");
        if (tbody2) tbody2.innerHTML = html;
        
        const tbodyOld = document.getElementById("costiTableBody");
        if (tbodyOld) tbodyOld.innerHTML = html;
        }
};

window.handleManualCostiUpload = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, {type: 'array'});
            
            window.costiData = [];
            
            if (workbook.SheetNames.includes("Spese Ordinarie (25-26)")) {
                const sheet = workbook.Sheets["Spese Ordinarie (25-26)"];
                const json = XLSX.utils.sheet_to_json(sheet);
                json.forEach(row => { row.MacroType = "Spesa Ordinaria"; window.costiData.push(row); });
            }
            if (workbook.SheetNames.includes("Immobilizzato (25-26)")) {
                const sheet = workbook.Sheets["Immobilizzato (25-26)"];
                const json = XLSX.utils.sheet_to_json(sheet);
                json.forEach(row => { row.MacroType = "Immobilizzato"; window.costiData.push(row); });
            }
            
            if (window.costiData.length > 0) {
                try { localStorage.setItem('sombra_costi_data', JSON.stringify(window.costiData)); } catch(err) {}
                window.renderCostiTables();
                if (typeof window.updateCostiComparator === 'function') window.updateCostiComparator();
            } else {
                alert("Nessun dato trovato nei fogli corretti.");
            }
        } catch (err) {
            alert("Errore nel parsing del file: " + err.message);
        }
    };
    reader.readAsArrayBuffer(file);
};

function formatCostiCurrency(val, decimals = 2) {
    if (val == null || val === 0 || val === "0") return "-";
    const num = typeof val === 'number' ? val : parseFloat(val);
    if (!isNaN(num)) {
        return "R$ " + num.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }
    return val;
}

window.costiSelectedYears = [2026];

window.toggleCostiYear = function(year) {
    const idx = window.costiSelectedYears.indexOf(year);
    if (idx > -1) {
        window.costiSelectedYears.splice(idx, 1);
        document.getElementById('btn-costi-'+year).classList.remove('active');
    } else {
        window.costiSelectedYears.push(year);
        window.costiSelectedYears.sort();
        document.getElementById('btn-costi-'+year).classList.add('active');
    }
    window.renderCostiTables();
};

window.renderCostiTables = function() {
    if (!window.costiData || window.costiData.length === 0) return;
    
    const immobHead = document.getElementById('immobTableHead');
    const immobBody = document.getElementById('immobTableBody');
    const costiOrdHead = document.getElementById('costiOrdTableHead');
    const costiOrdBody = document.getElementById('costiOrdTableBody');
    
    if (!immobHead || !costiOrdHead) return;

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];

    const isTwoYears = window.costiSelectedYears.length === 2;
    let olderYear = null;
    let newerYear = null;
    let isYtd = false;
    let validMonths = COSTI_MONTHS_NAMES;

    if (isTwoYears) {
        olderYear = Math.min(...window.costiSelectedYears);
        newerYear = Math.max(...window.costiSelectedYears);

        // Trova l'ultimo mese con dati per il newerYear
        let maxMonthIdx = -1;
        window.costiData.filter(r => parseInt(r.Anno) === newerYear).forEach(r => {
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                if (parseFloat(r[m]) > 0 && idx > maxMonthIdx) {
                    maxMonthIdx = idx;
                }
            });
        });

        if (maxMonthIdx >= 0 && maxMonthIdx < 11) {
            isYtd = true;
            validMonths = COSTI_MONTHS_NAMES.slice(0, maxMonthIdx + 1);
        }
    }
    
    let thHtml = '<th style="text-align: left; width: 38%;">' + (typeof t === "function" ? t("costi.category") : "Categoria / Tipologia") + '</th>';
    window.costiSelectedYears.forEach(y => {
        const yLabel = (isYtd && isTwoYears) ? `${y} <span style="font-size: 0.8em; font-weight: normal; opacity: 0.85;">(YTD)</span>` : y;
        thHtml += '<th style="text-align: right;">' + yLabel + '</th>';
    });
    if (isTwoYears) {
        const varLabel = isYtd 
            ? (typeof t === 'function' ? t('costi.variationYtd') : 'Variazione % (YTD)')
            : (typeof t === 'function' ? t('costi.variation') : 'Variazione %');
        thHtml += '<th style="text-align: right; width: 18%; background-color: #f1f5f9; color: #1e293b;">' + varLabel + '</th>';
    }
    
    immobHead.innerHTML = thHtml;
    costiOrdHead.innerHTML = thHtml;

    function formatVariation(val1, val2) {
        if (val1 > 0 && val2 > 0) {
            const diff = ((val2 - val1) / val1) * 100;
            // Per i COSTI: incremento spesa (+) = ROSSO, riduzione spesa (-) = VERDE (risparmio)
            let color = '#64748b';
            if (diff > 0) color = '#dc2626';      // Aumento costi: Rosso
            else if (diff < 0) color = '#16a34a'; // Risparmio costi: Verde
            const sign = diff >= 0 ? '+' : '';
            return { text: sign + diff.toFixed(2) + '%', color: color };
        } else if (val1 === 0 && val2 === 0) {
            return { text: '0.00%', color: '#64748b' };
        } else if (val1 === 0 && val2 > 0) {
            return { text: '+100.00%', color: '#dc2626' }; // Nuova spesa: Rosso
        } else if (val1 > 0 && val2 === 0) {
            return { text: '-100.00%', color: '#16a34a' }; // Spesa azzerata: Verde
        } else {
            return { text: '-', color: '#64748b' };
        }
    }
    
    function renderSpecificTable(tbody, macroTypeFilter, tableCardId) {
        const grouped = {};
        
        window.costiData.filter(r => r.MacroType === macroTypeFilter && window.costiSelectedYears.includes(parseInt(r.Anno))).forEach(row => {
            const cat = row.Categoria || 'Altro';
            const tip = row.Tipologia || 'Altro';
            const anno = parseInt(row.Anno);
            const valFull = parseFloat(row["Totale Anno"]) || 0;
            
            // Calcolo YTD sommando solo i mesi validi
            let valYtd = 0;
            validMonths.forEach(m => {
                valYtd += parseFloat(row[m]) || 0;
            });

            if (!grouped[cat]) {
                grouped[cat] = {
                    totalByYear: {},
                    ytdTotalByYear: {},
                    tipologie: {},
                    tipologieYtd: {}
                };
            }
            if (!grouped[cat].totalByYear[anno]) grouped[cat].totalByYear[anno] = 0;
            grouped[cat].totalByYear[anno] += valFull;

            if (!grouped[cat].ytdTotalByYear[anno]) grouped[cat].ytdTotalByYear[anno] = 0;
            grouped[cat].ytdTotalByYear[anno] += valYtd;
            
            if (!grouped[cat].tipologie[tip]) grouped[cat].tipologie[tip] = {};
            if (!grouped[cat].tipologie[tip][anno]) grouped[cat].tipologie[tip][anno] = 0;
            grouped[cat].tipologie[tip][anno] += valFull;

            if (!grouped[cat].tipologieYtd[tip]) grouped[cat].tipologieYtd[tip] = {};
            if (!grouped[cat].tipologieYtd[tip][anno]) grouped[cat].tipologieYtd[tip][anno] = 0;
            grouped[cat].tipologieYtd[tip][anno] += valYtd;
        });
        
        const totalCols = window.costiSelectedYears.length + 1 + (isTwoYears ? 1 : 0);

        if (Object.keys(grouped).length === 0) {
            tbody.innerHTML = '<tr><td colspan="' + totalCols + '" style="text-align: center;">' + (typeof t === "function" ? t("costi.noData") : "Nessun dato per gli anni selezionati") + '</td></tr>';
            return;
        }
        
        let html = '';
        const normalCats = Object.keys(grouped).filter(cat => !cat.toLowerCase().includes('total')).sort();
        const totalCats = Object.keys(grouped).filter(cat => cat.toLowerCase().includes('total')).sort();
        
        // Calcolo i totali generali per anno per le percentuali
        const grandTotalsByYear = {};
        const grandYtdTotalsByYear = {};
        window.costiSelectedYears.forEach(y => {
            grandTotalsByYear[y] = 0;
            grandYtdTotalsByYear[y] = 0;
        });

        const targetCats = totalCats.length > 0 ? totalCats : normalCats;
        targetCats.forEach(cat => {
            window.costiSelectedYears.forEach(y => {
                grandTotalsByYear[y] += grouped[cat].totalByYear[y] || 0;
                grandYtdTotalsByYear[y] += grouped[cat].ytdTotalByYear[y] || 0;
            });
        });

        // In modalita YTD (confronto 2 anni), usiamo i valori YTD sia per la tabella che per il calcolo
        const useYtdValues = (isTwoYears && isYtd);
        const displayTotals = useYtdValues ? grandYtdTotalsByYear : grandTotalsByYear;
        
        normalCats.forEach((cat, index) => {
            const catId = macroTypeFilter.replace(/\s+/g, '') + '_cat_' + index;
            
            html += '<tr class="table-row-parent" onclick="window.toggleCostiAccordion(\'' + catId + '\')" style="cursor: pointer; background: var(--bg-secondary);">';
            html += '<td style="font-weight: bold; color: var(--text-primary); text-align: left;"><i id="icon_' + catId + '" class="ph ph-caret-right" style="margin-right: 8px; transition: transform 0.2s;"></i>' + cat + '</td>';
            window.costiSelectedYears.forEach(y => {
                const val = useYtdValues ? (grouped[cat].ytdTotalByYear[y] || 0) : (grouped[cat].totalByYear[y] || 0);
                const perc = displayTotals[y] > 0 ? ((val / displayTotals[y]) * 100).toFixed(1) + '%' : '0.0%';
                html += '<td style="text-align: right; font-weight: bold; white-space: nowrap;">' + formatCostiCurrency(val) + ' <span style="color: var(--text-secondary); font-size: 0.85em; margin-left: 6px;">(' + perc + ')</span></td>';
            });

            if (isTwoYears) {
                const v1 = useYtdValues ? (grouped[cat].ytdTotalByYear[olderYear] || 0) : (grouped[cat].totalByYear[olderYear] || 0);
                const v2 = useYtdValues ? (grouped[cat].ytdTotalByYear[newerYear] || 0) : (grouped[cat].totalByYear[newerYear] || 0);
                const varRes = formatVariation(v1, v2);
                html += '<td style="text-align: right; font-weight: bold; color: ' + varRes.color + '; white-space: nowrap;">' + varRes.text + '</td>';
            }

            html += '</tr>';
            
            Object.keys(grouped[cat].tipologie).sort().forEach(tip => {
                html += '<tr class="table-row-child child-of-' + catId + '" style="display: none; background: #fff;">';
                html += '<td style="padding-left: 2.5rem; color: var(--text-secondary); text-align: left;">' + tip + '</td>';
                window.costiSelectedYears.forEach(y => {
                    const val = useYtdValues ? (grouped[cat].tipologieYtd[tip]?.[y] || 0) : (grouped[cat].tipologie[tip]?.[y] || 0);
                    const perc = displayTotals[y] > 0 ? ((val / displayTotals[y]) * 100).toFixed(1) + '%' : '0.0%';
                    html += '<td style="text-align: right; color: var(--text-secondary); white-space: nowrap;">' + formatCostiCurrency(val) + ' <span style="opacity: 0.7; font-size: 0.85em; margin-left: 6px;">(' + perc + ')</span></td>';
                });

                if (isTwoYears) {
                    const v1 = useYtdValues ? (grouped[cat].tipologieYtd[tip]?.[olderYear] || 0) : (grouped[cat].tipologie[tip]?.[olderYear] || 0);
                    const v2 = useYtdValues ? (grouped[cat].tipologieYtd[tip]?.[newerYear] || 0) : (grouped[cat].tipologie[tip]?.[newerYear] || 0);
                    const varRes = formatVariation(v1, v2);
                    html += '<td style="text-align: right; font-weight: 500; color: ' + varRes.color + '; white-space: nowrap;">' + varRes.text + '</td>';
                }

                html += '</tr>';
            });
        });
        
        totalCats.forEach(cat => {
            // Riga vuota per staccare il totale
            html += '<tr style="height: 15px; background: transparent;"><td colspan="' + totalCols + '" style="border: none;"></td></tr>';
            
            // Riga del totale con bordi e font piu grande
            html += '<tr style="background: var(--bg-secondary); border-top: 2px solid var(--text-primary); border-bottom: 2px solid var(--text-primary);">';
            html += '<td style="font-weight: bold; color: var(--text-primary); text-align: left; padding-left: 1.5rem; text-transform: uppercase;">' + cat + '</td>';
            window.costiSelectedYears.forEach(y => {
                const val = useYtdValues ? (grouped[cat].ytdTotalByYear[y] || 0) : (grouped[cat].totalByYear[y] || 0);
                const perc = displayTotals[y] > 0 ? '100.0%' : '0.0%';
                html += '<td style="text-align: right; font-weight: bold; font-size: 1.1em; white-space: nowrap;">' + formatCostiCurrency(val) + ' <span style="color: var(--text-secondary); font-size: 0.85em; margin-left: 6px;">(' + perc + ')</span></td>';
            });

            if (isTwoYears) {
                const v1 = useYtdValues ? (grandYtdTotalsByYear[olderYear] || 0) : (grandTotalsByYear[olderYear] || 0);
                const v2 = useYtdValues ? (grandYtdTotalsByYear[newerYear] || 0) : (grandTotalsByYear[newerYear] || 0);
                const varRes = formatVariation(v1, v2);
                html += '<td style="text-align: right; font-weight: bold; font-size: 1.1em; color: ' + varRes.color + '; white-space: nowrap;">' + varRes.text + '</td>';
            }

            html += '</tr>';
        });
        
        tbody.innerHTML = html;

        // Note informativa YTD sotto la tabella se applicabile
        const noteContainerId = macroTypeFilter === "Immobilizzato" ? "immob-ytd-note" : "costi-ytd-note";
        let noteEl = document.getElementById(noteContainerId);
        if (useYtdValues) {
            const firstM = validMonths[0];
            const lastM = validMonths[validMonths.length - 1];
            if (!noteEl && tbody.closest('.table-card')) {
                noteEl = document.createElement('div');
                noteEl.id = noteContainerId;
                noteEl.style.cssText = "font-size: 0.85rem; color: #64748b; margin-top: 0.75rem; display: flex; align-items: center; gap: 0.4rem;";
                tbody.closest('.table-responsive').after(noteEl);
            }
            if (noteEl) {
                noteEl.innerHTML = `<i class="ph ph-info" style="color: #3b82f6;"></i> Comparazione Year-to-Date (YTD) calcolata a parita di periodo sui mesi disponibili: <strong>${firstM} - ${lastM}</strong>.`;
                noteEl.style.display = "flex";
            }
        } else if (noteEl) {
            noteEl.style.display = "none";
        }
    }
    
    renderSpecificTable(immobBody, "Immobilizzato");
    renderSpecificTable(costiOrdBody, "Spesa Ordinaria");
};

// --- GRAFICI COSTI E IMMOBILIZZAZIONI ---
let immobChartInstance = null;
let costiOrdChartInstance = null;

const COSTI_YEAR_COLORS = [
    { bg: 'rgba(59,130,246,0.85)',  border: 'rgba(59,130,246,1)'  },  // blue
    { bg: 'rgba(239,68,68,0.85)',   border: 'rgba(239,68,68,1)'   },  // red
    { bg: 'rgba(16,185,129,0.85)',  border: 'rgba(16,185,129,1)'  },  // green
    { bg: 'rgba(245,158,11,0.85)',  border: 'rgba(245,158,11,1)'  },  // amber
];

// Helper per determinare i mesi validi YTD per i grafici
function getCostiValidMonths() {
    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];
    if (window.costiSelectedYears.length !== 2) return { isYtd: false, months: COSTI_MONTHS_NAMES };
    const newerYear = Math.max(...window.costiSelectedYears);
    let maxMonthIdx = -1;
    window.costiData.filter(r => parseInt(r.Anno) === newerYear).forEach(r => {
        COSTI_MONTHS_NAMES.forEach((m, idx) => {
            if (parseFloat(r[m]) > 0 && idx > maxMonthIdx) maxMonthIdx = idx;
        });
    });
    if (maxMonthIdx >= 0 && maxMonthIdx < 11) {
        return { isYtd: true, months: COSTI_MONTHS_NAMES.slice(0, maxMonthIdx + 1) };
    }
    return { isYtd: false, months: COSTI_MONTHS_NAMES };
}

// Grafico Immobilizzazioni: categorie + tipologie, multi-anno affiancato (con supporto YTD)
window.drawImmobChart = function() {
    const canvas = document.getElementById('immobChart');
    if (!canvas || !window.costiData || window.costiData.length === 0) return;

    if (immobChartInstance) { immobChartInstance.destroy(); immobChartInstance = null; }

    const years = window.costiSelectedYears;
    const ytdInfo = getCostiValidMonths();
    const rows  = window.costiData.filter(r =>
        r.MacroType === 'Immobilizzato' && years.includes(parseInt(r.Anno))
    );

    // Raggruppa: categoria -> tipologia -> anno -> valore
    const grouped = {};
    rows.forEach(row => {
        const cat  = row.Categoria  || 'Altro';
        const tip  = row.Tipologia  || 'Altro';
        const anno = parseInt(row.Anno);
        
        let val = 0;
        if (ytdInfo.isYtd) {
            ytdInfo.months.forEach(m => { val += parseFloat(row[m]) || 0; });
        } else {
            val = parseFloat(row['Totale Anno']) || 0;
        }

        if (!grouped[cat])       grouped[cat]       = {};
        if (!grouped[cat][tip])  grouped[cat][tip]  = {};
        grouped[cat][tip][anno]  = (grouped[cat][tip][anno] || 0) + val;
    });

    // Etichette: "Categoria: Tipologia"
    const labels = [];
    Object.keys(grouped).sort().forEach(cat => {
        Object.keys(grouped[cat]).sort().forEach(tip => {
            const shortCat = cat.length > 22 ? cat.substring(0,20) + '…' : cat;
            const shortTip = tip.length > 22 ? tip.substring(0,20) + '…' : tip;
            labels.push(shortCat + '\n' + shortTip);
        });
    });

    const datasets = years.map((year, idx) => {
        const data = [];
        Object.keys(grouped).sort().forEach(cat => {
            Object.keys(grouped[cat]).sort().forEach(tip => {
                data.push(grouped[cat][tip][year] || 0);
            });
        });
        const c = COSTI_YEAR_COLORS[idx % COSTI_YEAR_COLORS.length];
        const labelText = ytdInfo.isYtd ? `${year} (YTD)` : String(year);
        return { label: labelText, data, backgroundColor: c.bg, borderColor: c.border, borderWidth: 1, borderRadius: 4 };
    });

    immobChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                datalabels: { display: false },
                tooltip: { callbacks: { label: c => c.dataset.label + ': ' + formatCostiCurrency(c.raw) } }
            },
            scales: {
                x: { ticks: { maxRotation: 45, font: { size: 10 } } },
                y: { ticks: { callback: v => 'R$ ' + (v / 1000).toFixed(0) + 'K' } }
            }
        }
    });
};

// Grafico Costi Ordinarie: solo categorie, multi-anno affiancato (con supporto YTD)
window.drawCostiOrdChart = function() {
    const canvas = document.getElementById('costiOrdChart');
    if (!canvas || !window.costiData || window.costiData.length === 0) return;

    if (costiOrdChartInstance) { costiOrdChartInstance.destroy(); costiOrdChartInstance = null; }

    const years = window.costiSelectedYears;
    const ytdInfo = getCostiValidMonths();
    const rows  = window.costiData.filter(r =>
        r.MacroType === 'Spesa Ordinaria' && years.includes(parseInt(r.Anno))
    );

    // Raggruppa: categoria -> anno -> valore (esclude righe TOTAL)
    const grouped = {};
    rows.forEach(row => {
        const cat  = row.Categoria || 'Altro';
        if (cat.toLowerCase().includes('total')) return;
        const anno = parseInt(row.Anno);
        
        let val = 0;
        if (ytdInfo.isYtd) {
            ytdInfo.months.forEach(m => { val += parseFloat(row[m]) || 0; });
        } else {
            val = parseFloat(row['Totale Anno']) || 0;
        }

        if (!grouped[cat]) grouped[cat] = {};
        grouped[cat][anno] = (grouped[cat][anno] || 0) + val;
    });

    const cats   = Object.keys(grouped).sort();
    const labels = cats.map(c => c.length > 28 ? c.substring(0,26) + '…' : c);

    const datasets = years.map((year, idx) => {
        const c = COSTI_YEAR_COLORS[idx % COSTI_YEAR_COLORS.length];
        const labelText = ytdInfo.isYtd ? `${year} (YTD)` : String(year);
        return {
            label: labelText,
            data: cats.map(cat => grouped[cat][year] || 0),
            backgroundColor: c.bg, borderColor: c.border, borderWidth: 1, borderRadius: 4
        };
    });

    costiOrdChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                datalabels: { display: false },
                tooltip: { callbacks: { label: c => c.dataset.label + ': ' + formatCostiCurrency(c.raw) } }
            },
            scales: {
                x: { ticks: { maxRotation: 45, font: { size: 11 } } },
                y: { ticks: { callback: v => 'R$ ' + (v / 1000).toFixed(0) + 'K' } }
            }
        }
    });
};

window.toggleCostiChart = function(type) {
    const containerId = type === 'immob' ? 'immob-chart-container' : 'costi-chart-container';
    const btnId       = type === 'immob' ? 'btn-immob-chart'       : 'btn-costi-chart';
    const container   = document.getElementById(containerId);
    const btn         = document.getElementById(btnId);
    if (!container) return;

    const isOpen = container.style.display !== 'none';

    if (isOpen) {
        // Chiudi
        container.style.display = 'none';
        if (btn) btn.querySelector('span').textContent = typeof t === 'function' ? t('costi.showChart') : 'Vedi Grafico';
    } else {
        // Apri e disegna
        container.style.display = 'block';
        if (btn) btn.querySelector('span').textContent = typeof t === 'function' ? t('costi.hideChart') : 'Nascondi Grafico';
        // Disegna solo la chart rilevante (lazy draw)
        setTimeout(function() {
            if (type === 'immob') window.drawImmobChart();
            else                  window.drawCostiOrdChart();
        }, 50);
        // Scroll morbido verso il grafico
        setTimeout(function() {
            container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 80);
    }
};

window.toggleCostiAccordion = function(catId) {
    const icon = document.getElementById('icon_' + catId);
    const children = document.querySelectorAll('.child-of-' + catId);
    
    let isExpanded = false;
    if (icon && icon.style.transform === 'rotate(90deg)') {
        isExpanded = true;
        icon.style.transform = 'rotate(0deg)';
    } else if (icon) {
        icon.style.transform = 'rotate(90deg)';
    }
    
    children.forEach(child => {
        child.style.display = isExpanded ? 'none' : 'table-row';
    });
};

// Fetch all'avvio
setTimeout(() => {
    window.fetchCostiData();
}, 2000);

// ==========================================
// LOGICA DETTAGLIO VOCI DI SPESA
// ==========================================

let speseDettaglioChartInstance = null;
let speseComparisonChartInstance = null;
window.speseSelectedYears = [2026];
window.selectedSpeseMacroType = 'ALL'; // 'ALL', 'Spesa Ordinaria', 'Immobilizzato'
window.selectedSpeseCategory = null;
window.selectedSpeseTipologia = null; // '__ALL__' o nome tipologia

window.toggleSpeseDettaglioYear = function(year) {
    const idx = window.speseSelectedYears.indexOf(year);
    if (idx > -1) {
        if (window.speseSelectedYears.length > 1) {
            window.speseSelectedYears.splice(idx, 1);
            document.getElementById('btn-spese-' + year)?.classList.remove('active');
        }
    } else {
        window.speseSelectedYears.push(year);
        window.speseSelectedYears.sort();
        document.getElementById('btn-spese-' + year)?.classList.add('active');
    }
    window.renderSpeseMonthlyTable();
};

window.setSpeseMacroFilter = function(macro, btn) {
    window.selectedSpeseMacroType = macro;
    document.querySelectorAll('.spese-macro-tab').forEach(b => {
        b.style.background = 'transparent';
        b.style.color = 'var(--text-secondary)';
        b.style.boxShadow = 'none';
        b.classList.remove('active');
    });
    if (btn) {
        btn.style.background = 'white';
        btn.style.color = 'var(--accent-blue)';
        btn.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        btn.classList.add('active');
    }
    
    if (macro === 'ALL') {
        window.selectedSpeseCategory = '__TOTAL_ALL__';
        window.selectedSpeseTipologia = '__TOTAL_ALL__';
    } else if (macro === 'Spesa Ordinaria') {
        window.selectedSpeseCategory = '__TOTAL_ORD__';
        window.selectedSpeseTipologia = '__TOTAL_ORD__';
    } else if (macro === 'Immobilizzato') {
        window.selectedSpeseCategory = '__TOTAL_IMM__';
        window.selectedSpeseTipologia = '__TOTAL_IMM__';
    }

    window.renderSpeseAccordion();
    window.renderSpeseMonthlyTable();
};

window.filterSpeseAccordion = function(query) {
    const q = (query || '').toLowerCase().trim();
    const container = document.getElementById('spese-accordion-container');
    if (!container) return;

    const topBtn = container.querySelector('.spese-top-total-btn');
    if (topBtn) {
        topBtn.style.display = q ? 'none' : 'flex';
    }

    const catGroups = container.querySelectorAll('.spese-cat-group');
    let hasVisibleImmob = false;

    catGroups.forEach(group => {
        const catName = (group.getAttribute('data-cat') || '').toLowerCase();
        const macro = group.getAttribute('data-macro') || '';
        const tipItems = group.querySelectorAll('.spese-tip-item');
        let hasMatchingTip = false;

        tipItems.forEach(item => {
            const tipName = (item.getAttribute('data-tip') || '').toLowerCase();
            if (!q || tipName.includes(q) || catName.includes(q)) {
                item.style.display = 'flex';
                if (q && tipName.includes(q)) hasMatchingTip = true;
            } else {
                item.style.display = 'none';
            }
        });

        if (!q || catName.includes(q) || hasMatchingTip) {
            group.style.display = 'block';
            if (macro === 'Immobilizzato') hasVisibleImmob = true;
            if (q && (catName.includes(q) || hasMatchingTip)) {
                group.classList.add('open');
            }
        } else {
            group.style.display = 'none';
        }
    });

    const divider = container.querySelector('.spese-section-divider');
    if (divider) {
        divider.style.display = (!q || hasVisibleImmob) ? 'flex' : 'none';
    }
};

window.renderSpeseDettaglioView = function() {
    if (!window.costiData || window.costiData.length === 0) {
        const cached = localStorage.getItem('sombra_costi_data');
        if (cached) {
            try { window.costiData = JSON.parse(cached); } catch(e) {}
        }
    }
    if (!window.costiData || window.costiData.length === 0) {
        window.fetchCostiData().then(() => {
            window.renderSpeseAccordion();
            window.renderSpeseMonthlyTable();
        });
        return;
    }
    window.renderSpeseAccordion();
    window.renderSpeseMonthlyTable();
};

window.renderSpeseAccordion = function() {
    const container = document.getElementById('spese-accordion-container');
    if (!container || !window.costiData || window.costiData.length === 0) return;

    const filterMacro = window.selectedSpeseMacroType || 'ALL';
    const rows = window.costiData.filter(r => filterMacro === 'ALL' || r.MacroType === filterMacro);

    // Costruisci la mappa Categoria -> Set(Tipologie) e MacroType
    const tree = {};
    rows.forEach(r => {
        const cat = r.Categoria || 'Altro';
        if (cat === '[TOTALE GENERALE]') return; // Escludi totali fittizi dall'albero
        if (!tree[cat]) {
            tree[cat] = {
                macro: r.MacroType || 'Spesa Ordinaria',
                tipologie: new Set()
            };
        }
        if (r.Tipologia && r.Tipologia !== 'Tutte le voci') {
            tree[cat].tipologie.add(r.Tipologia);
        }
    });

    // Isola e ordina separatamente Spese Ordinarie e Immobilizzato (Immobilizzato sempre in fondo)
    const ordCats = Object.keys(tree).filter(c => tree[c].macro !== 'Immobilizzato').sort();
    const immobCats = Object.keys(tree).filter(c => tree[c].macro === 'Immobilizzato').sort();
    const sortedCats = [...ordCats, ...immobCats];
    
    // Seleziona il default se non è selezionato
    if (!window.selectedSpeseCategory) {
        if (filterMacro === 'ALL') {
            window.selectedSpeseCategory = '__TOTAL_ALL__';
            window.selectedSpeseTipologia = '__TOTAL_ALL__';
        } else if (filterMacro === 'Spesa Ordinaria') {
            window.selectedSpeseCategory = '__TOTAL_ORD__';
            window.selectedSpeseTipologia = '__TOTAL_ORD__';
        } else if (filterMacro === 'Immobilizzato') {
            window.selectedSpeseCategory = '__TOTAL_IMM__';
            window.selectedSpeseTipologia = '__TOTAL_IMM__';
        }
    }

    function renderCategoryGroup(cat, idx) {
        const catObj = tree[cat];
        const tips = Array.from(catObj.tipologie).sort();
        const isOpen = false;
        const isCatActive = (cat === window.selectedSpeseCategory && window.selectedSpeseTipologia === '__ALL__');
        const macroIcon = catObj.macro === 'Immobilizzato' ? 'ph-buildings' : 'ph-receipt';

        let grpHtml = `<div class="spese-cat-group ${isOpen ? 'open' : ''}" data-cat="${cat}" data-macro="${catObj.macro}">`;
        grpHtml += `  <button class="spese-cat-header ${isCatActive ? 'active' : ''}" onclick="window.toggleSpeseAccordionGroup(this, '${cat.replace(/'/g, "\\'")}')">`;
        grpHtml += `    <div style="display:flex; align-items:center; gap:0.5rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">`;
        grpHtml += `      <i class="ph ${macroIcon}" style="color: ${catObj.macro === 'Immobilizzato' ? 'var(--accent-blue)' : 'var(--accent-red)'}; font-size:1rem; flex-shrink:0;"></i>`;
        grpHtml += `      <span style="overflow:hidden; text-overflow:ellipsis;" title="${cat}">${cat}</span>`;
        grpHtml += `    </div>`;
        grpHtml += `    <div style="display:flex; align-items:center; gap:0.4rem; flex-shrink:0;">`;
        grpHtml += `      <span class="badge" style="background:#e2e8f0; color:#475569; font-size:0.7rem; font-weight:700; padding:1px 6px; border-radius:10px;">${tips.length}</span>`;
        grpHtml += `      <i class="ph ph-caret-down arrow"></i>`;
        grpHtml += `    </div>`;
        grpHtml += `  </button>`;
        grpHtml += `  <div class="spese-tip-list">`;
        
        // Voce speciale: Tutte le tipologie (Totale Categoria)
        const isAllActive = (cat === window.selectedSpeseCategory && window.selectedSpeseTipologia === '__ALL__');
        const allTipLabel = typeof t === 'function' ? t('speseDettaglio.allTipologie') : 'Tutte le tipologie (Totale Categoria)';
        grpHtml += `    <button class="spese-tip-item ${isAllActive ? 'active' : ''}" data-tip="__ALL__" onclick="event.stopPropagation(); window.selectSpeseItem('${catObj.macro}', '${cat.replace(/'/g, "\\'")}', '__ALL__')">`;
        grpHtml += `      <span style="font-weight:600; color:var(--accent-blue);"><i class="ph ph-squares-four" style="margin-right:4px;"></i> ${allTipLabel}</span>`;
        grpHtml += `    </button>`;

        // Singole tipologie
        tips.forEach(tip => {
            const isTipActive = (cat === window.selectedSpeseCategory && window.selectedSpeseTipologia === tip);
            grpHtml += `    <button class="spese-tip-item ${isTipActive ? 'active' : ''}" data-tip="${tip.replace(/"/g, '&quot;')}" onclick="event.stopPropagation(); window.selectSpeseItem('${catObj.macro}', '${cat.replace(/'/g, "\\'")}', '${tip.replace(/'/g, "\\'")}')">`;
            grpHtml += `      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${tip}">${tip}</span>`;
            grpHtml += `    </button>`;
        });

        grpHtml += `  </div>`;
        grpHtml += `</div>`;
        return grpHtml;
    }

    let html = '';

    // Card pulsante Totale Macro in cima alla lista
    if (filterMacro === 'ALL') {
        const isTotActive = (window.selectedSpeseCategory === '__TOTAL_ALL__');
        const lbl = typeof t === 'function' ? t('speseDettaglio.totalAll') : 'Tutte le Spese (Totale Generale)';
        html += `
        <button class="spese-top-total-btn ${isTotActive ? 'active' : ''}" onclick="window.selectSpeseItem('ALL', '__TOTAL_ALL__', '__TOTAL_ALL__')">
            <div style="display:flex; align-items:center; gap:0.5rem; overflow:hidden; text-overflow:ellipsis;">
                <i class="ph ph-chart-pie-slice" style="color:var(--accent-blue); font-size:1.1rem; flex-shrink:0;"></i>
                <span style="font-weight:700;">${lbl}</span>
            </div>
            <i class="ph ph-caret-right" style="color:#94a3b8; font-size:0.85rem;"></i>
        </button>`;
    } else if (filterMacro === 'Spesa Ordinaria') {
        const isTotActive = (window.selectedSpeseCategory === '__TOTAL_ORD__');
        const lbl = typeof t === 'function' ? t('speseDettaglio.totalOrd') : 'Totale Spese Ordinarie';
        html += `
        <button class="spese-top-total-btn ${isTotActive ? 'active' : ''}" onclick="window.selectSpeseItem('Spesa Ordinaria', '__TOTAL_ORD__', '__TOTAL_ORD__')">
            <div style="display:flex; align-items:center; gap:0.5rem; overflow:hidden; text-overflow:ellipsis;">
                <i class="ph ph-receipt" style="color:var(--accent-red); font-size:1.1rem; flex-shrink:0;"></i>
                <span style="font-weight:700;">${lbl}</span>
            </div>
            <i class="ph ph-caret-right" style="color:#94a3b8; font-size:0.85rem;"></i>
        </button>`;
    } else if (filterMacro === 'Immobilizzato') {
        const isTotActive = (window.selectedSpeseCategory === '__TOTAL_IMM__');
        const lbl = typeof t === 'function' ? t('speseDettaglio.totalImm') : 'Totale Immobilizzato';
        html += `
        <button class="spese-top-total-btn ${isTotActive ? 'active' : ''}" onclick="window.selectSpeseItem('Immobilizzato', '__TOTAL_IMM__', '__TOTAL_IMM__')">
            <div style="display:flex; align-items:center; gap:0.5rem; overflow:hidden; text-overflow:ellipsis;">
                <i class="ph ph-buildings" style="color:var(--accent-blue); font-size:1.1rem; flex-shrink:0;"></i>
                <span style="font-weight:700;">${lbl}</span>
            </div>
            <i class="ph ph-caret-right" style="color:#94a3b8; font-size:0.85rem;"></i>
        </button>`;
    }
    
    // 1. Spese Ordinarie
    ordCats.forEach((cat, idx) => {
        html += renderCategoryGroup(cat, idx);
    });

    // 2. Sezione Isolata Immobilizzato (se visibile e presente)
    if (immobCats.length > 0) {
        if (filterMacro === 'ALL' && ordCats.length > 0) {
            const immobLabel = typeof t === 'function' ? (t('costi.immobTitle') || t('speseDettaglio.immobMacro')) : 'IMMOBILIZZATO';
            html += `
            <div class="spese-section-divider" style="display: flex; align-items: center; justify-content: space-between;">
                <span style="font-size: 0.75rem; font-weight: 800; color: #64748b; letter-spacing: 0.06em; text-transform: uppercase; display: flex; align-items: center; gap: 0.4rem;">
                    <i class="ph ph-buildings" style="color: var(--accent-blue); font-size: 0.95rem;"></i>
                    <span>${immobLabel}</span>
                </span>
                <span class="badge" style="background: rgba(59,130,246,0.1); color: var(--accent-blue); font-size: 0.7rem; font-weight: 700; padding: 1px 6px; border-radius: 10px;">${immobCats.length}</span>
            </div>`;
        }

        immobCats.forEach((cat, idx) => {
            html += renderCategoryGroup(cat, ordCats.length + idx);
        });
    }

    container.innerHTML = html;
};

window.toggleSpeseAccordionGroup = function(btn, cat) {
    const group = btn.closest('.spese-cat-group');
    if (!group) return;
    
    const wasOpen = group.classList.contains('open');
    const isAlreadySelected = (window.selectedSpeseCategory === cat && window.selectedSpeseTipologia === '__ALL__');

    if (wasOpen && isAlreadySelected) {
        group.classList.remove('open');
    } else {
        group.classList.add('open');
        const macro = group.getAttribute('data-macro') || 'Spesa Ordinaria';
        window.selectSpeseItem(macro, cat, '__ALL__');
    }
};

window.selectSpeseItem = function(macroType, category, tipologia) {
    window.selectedSpeseCategory = category;
    window.selectedSpeseTipologia = tipologia;
    
    // Aggiorna classi active negli accordion
    const container = document.getElementById('spese-accordion-container');
    if (container) {
        container.querySelectorAll('.spese-tip-item').forEach(el => el.classList.remove('active'));
        container.querySelectorAll('.spese-cat-header').forEach(el => el.classList.remove('active'));
        container.querySelectorAll('.spese-top-total-btn').forEach(el => el.classList.remove('active'));
        
        if (category === '__TOTAL_ALL__' || category === '__TOTAL_ORD__' || category === '__TOTAL_IMM__') {
            container.querySelector('.spese-top-total-btn')?.classList.add('active');
        } else {
            const currentGroup = container.querySelector(`.spese-cat-group[data-cat="${category}"]`);
            if (currentGroup) {
                currentGroup.classList.add('open');
                if (tipologia === '__ALL__') {
                    currentGroup.querySelector('.spese-cat-header')?.classList.add('active');
                    currentGroup.querySelector('.spese-tip-item[data-tip="__ALL__"]')?.classList.add('active');
                } else {
                    const targetBtn = Array.from(currentGroup.querySelectorAll('.spese-tip-item')).find(b => b.getAttribute('data-tip') === tipologia);
                    if (targetBtn) targetBtn.classList.add('active');
                }
            }
        }
    }

    window.renderSpeseMonthlyTable();
};

function getSpeseRecords(category, tipologia) {
    if (!window.costiData || window.costiData.length === 0) return { records: [], macroType: 'Spesa Ordinaria' };

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];

    let records = [];
    let macroType = 'Spesa Ordinaria';

    if (category === '__TOTAL_ALL__') {
        macroType = 'ALL';
        const validRows = window.costiData.filter(r => r.Categoria !== '[TOTALE GENERALE]');
        const yearsFound = [...new Set(validRows.map(r => parseInt(r.Anno)))].sort();
        yearsFound.forEach(y => {
            const rowYear = { Categoria: '__TOTAL_ALL__', Tipologia: '__TOTAL_ALL__', Anno: y, MacroType: 'ALL', "Totale Anno": 0 };
            COSTI_MONTHS_NAMES.forEach(m => {
                rowYear[m] = validRows.filter(r => parseInt(r.Anno) === y).reduce((sum, r) => sum + (parseFloat(r[m]) || 0), 0);
                rowYear["Totale Anno"] += rowYear[m];
            });
            records.push(rowYear);
        });
    } else if (category === '__TOTAL_ORD__') {
        macroType = 'Spesa Ordinaria';
        const validRows = window.costiData.filter(r => r.Categoria !== '[TOTALE GENERALE]' && r.MacroType !== 'Immobilizzato');
        const yearsFound = [...new Set(validRows.map(r => parseInt(r.Anno)))].sort();
        yearsFound.forEach(y => {
            const rowYear = { Categoria: '__TOTAL_ORD__', Tipologia: '__TOTAL_ORD__', Anno: y, MacroType: 'Spesa Ordinaria', "Totale Anno": 0 };
            COSTI_MONTHS_NAMES.forEach(m => {
                rowYear[m] = validRows.filter(r => parseInt(r.Anno) === y).reduce((sum, r) => sum + (parseFloat(r[m]) || 0), 0);
                rowYear["Totale Anno"] += rowYear[m];
            });
            records.push(rowYear);
        });
    } else if (category === '__TOTAL_IMM__') {
        macroType = 'Immobilizzato';
        const validRows = window.costiData.filter(r => r.Categoria !== '[TOTALE GENERALE]' && r.MacroType === 'Immobilizzato');
        const yearsFound = [...new Set(validRows.map(r => parseInt(r.Anno)))].sort();
        yearsFound.forEach(y => {
            const rowYear = { Categoria: '__TOTAL_IMM__', Tipologia: '__TOTAL_IMM__', Anno: y, MacroType: 'Immobilizzato', "Totale Anno": 0 };
            COSTI_MONTHS_NAMES.forEach(m => {
                rowYear[m] = validRows.filter(r => parseInt(r.Anno) === y).reduce((sum, r) => sum + (parseFloat(r[m]) || 0), 0);
                rowYear["Totale Anno"] += rowYear[m];
            });
            records.push(rowYear);
        });
    } else if (tipologia === '__ALL__') {
        const catRows = window.costiData.filter(r => r.Categoria === category && r.Tipologia !== 'Tutte le voci');
        const rowsToSum = catRows.length > 0 ? catRows : window.costiData.filter(r => r.Categoria === category);
        if (rowsToSum.length > 0) macroType = rowsToSum[0].MacroType || 'Spesa Ordinaria';

        const yearsFound = [...new Set(rowsToSum.map(r => parseInt(r.Anno)))].sort();
        yearsFound.forEach(y => {
            const rowYear = { Categoria: category, Tipologia: '__ALL__', Anno: y, MacroType: macroType, "Totale Anno": 0 };
            COSTI_MONTHS_NAMES.forEach(m => {
                rowYear[m] = rowsToSum.filter(r => parseInt(r.Anno) === y).reduce((sum, r) => sum + (parseFloat(r[m]) || 0), 0);
                rowYear["Totale Anno"] += rowYear[m];
            });
            records.push(rowYear);
        });
    } else {
        records = window.costiData.filter(r => r.Categoria === category && r.Tipologia === tipologia);
        if (records.length > 0) macroType = records[0].MacroType || 'Spesa Ordinaria';
    }

    return { records, macroType };
}

window.renderSpeseMonthlyTable = function() {
    if (!window.costiData || window.costiData.length === 0) return;

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];

    const category = window.selectedSpeseCategory;
    const tipologia = window.selectedSpeseTipologia;
    if (!category) return;

    const { records, macroType } = getSpeseRecords(category, tipologia);

    // Aggiorna Badges e Titolo
    const badgeMacro = document.getElementById('spese-badge-macro');
    if (badgeMacro) {
        let macroLabel = '';
        let macroBg = 'rgba(59,130,246,0.1)';
        let macroColor = 'var(--accent-blue)';
        
        if (category === '__TOTAL_ALL__') {
            macroLabel = typeof t === 'function' ? t('speseDettaglio.allMacro') : 'Tutte';
        } else if (category === '__TOTAL_ORD__' || macroType === 'Spesa Ordinaria') {
            macroLabel = typeof t === 'function' ? t('speseDettaglio.macroSpesaOrd') : 'Spesa Ordinaria';
            macroBg = 'rgba(239,68,68,0.1)';
            macroColor = 'var(--accent-red)';
        } else {
            macroLabel = typeof t === 'function' ? t('speseDettaglio.immobMacro') : 'Immobilizzato';
        }
        badgeMacro.textContent = macroLabel;
        badgeMacro.style.background = macroBg;
        badgeMacro.style.color = macroColor;
    }

    const badgeCat = document.getElementById('spese-badge-cat');
    if (badgeCat) {
        if (category === '__TOTAL_ALL__') {
            badgeCat.textContent = typeof t === 'function' ? t('speseDettaglio.totalAll') : 'Tutte le Spese (Totale Generale)';
        } else if (category === '__TOTAL_ORD__') {
            badgeCat.textContent = typeof t === 'function' ? t('speseDettaglio.totalOrd') : 'Totale Spese Ordinarie';
        } else if (category === '__TOTAL_IMM__') {
            badgeCat.textContent = typeof t === 'function' ? t('speseDettaglio.totalImm') : 'Totale Immobilizzato';
        } else {
            badgeCat.textContent = category;
        }
    }

    const selectedTitle = document.getElementById('spese-selected-title');
    if (selectedTitle) {
        if (category === '__TOTAL_ALL__') {
            selectedTitle.textContent = typeof t === 'function' ? t('speseDettaglio.totalAll') : 'Tutte le Spese (Totale Generale)';
        } else if (category === '__TOTAL_ORD__') {
            selectedTitle.textContent = typeof t === 'function' ? t('speseDettaglio.totalOrd') : 'Totale Spese Ordinarie';
        } else if (category === '__TOTAL_IMM__') {
            selectedTitle.textContent = typeof t === 'function' ? t('speseDettaglio.totalImm') : 'Totale Immobilizzato';
        } else if (tipologia === '__ALL__') {
            const catTotLabel = typeof t === 'function' ? t('speseDettaglio.categoryTotal') : 'Totale Categoria';
            selectedTitle.textContent = `${catTotLabel}: ${category}`;
        } else {
            selectedTitle.textContent = tipologia;
        }
    }

    // Calcolo YTD per confronto 2 anni
    const isTwoYears = window.speseSelectedYears.length === 2;
    let olderYear = null;
    let newerYear = null;
    let isYtd = false;
    let maxMonthIdx = 11;

    if (isTwoYears) {
        olderYear = Math.min(...window.speseSelectedYears);
        newerYear = Math.max(...window.speseSelectedYears);

        // Trova l'ultimo mese con dati nell'anno più recente per TUTTO window.costiData
        let globalMaxMonth = -1;
        window.costiData.filter(r => parseInt(r.Anno) === newerYear).forEach(r => {
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                if (parseFloat(r[m]) > 0 && idx > globalMaxMonth) {
                    globalMaxMonth = idx;
                }
            });
        });

        if (globalMaxMonth >= 0 && globalMaxMonth < 11) {
            isYtd = true;
            maxMonthIdx = globalMaxMonth;
        }
    }

    const ytdBadge = document.getElementById('spese-ytd-info-badge');
    if (ytdBadge) {
        ytdBadge.style.display = (isTwoYears && isYtd) ? 'inline-flex' : 'none';
        if (isTwoYears && isYtd) {
            const lastMName = COSTI_MONTHS_NAMES[maxMonthIdx];
            ytdBadge.innerHTML = `<i class="ph ph-info" style="margin-right:4px;"></i> <span>YTD: Gennaio - ${lastMName} (${newerYear})</span>`;
        }
    }

    // Costruisci THEAD Tabella
    const thead = document.getElementById('speseMonthlyTableHead');
    const SPESE_MONTH_KEYS = ['month.jan', 'month.feb', 'month.mar', 'month.apr', 'month.may', 'month.jun', 'month.jul', 'month.aug', 'month.sep', 'month.oct', 'month.nov', 'month.dec'];
    const SPESE_MONTHS_3L = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

    if (thead) {
        const yearColLabel = typeof t === 'function' ? t('table.year') : 'Anno';
        let thHtml = `<th style="text-align: left; min-width: 60px;">${yearColLabel}</th>`;
        COSTI_MONTHS_NAMES.forEach((m, idx) => {
            const shortM = (typeof t === 'function' ? t(SPESE_MONTH_KEYS[idx]) : SPESE_MONTHS_3L[idx]);
            thHtml += `<th style="text-align: right; min-width: 65px;">${shortM}</th>`;
        });
        const totHeader = (isTwoYears && isYtd) 
            ? ((typeof t === 'function' ? t('speseDettaglio.kpiTotal') : 'Totale') + ' YTD')
            : ((typeof t === 'function' ? t('speseDettaglio.kpiTotal') : 'Totale') + ' ' + (typeof t === 'function' ? t('table.year') : 'Anno'));
        thHtml += `<th style="text-align: right; min-width: 100px; font-weight: bold;">${totHeader}</th>`;
        thead.innerHTML = thHtml;
    }

    // Funzione helper per calcolo variazione con colori (riduzione costi = verde, aumento = rosso)
    function calcVariation(valOld, valNew) {
        if (valOld > 0 && valNew > 0) {
            const diff = ((valNew - valOld) / valOld) * 100;
            const color = diff > 0 ? '#dc2626' : (diff < 0 ? '#16a34a' : '#64748b');
            const sign = diff >= 0 ? '+' : '';
            return { text: sign + diff.toFixed(2) + '%', color };
        } else if (valOld === 0 && valNew === 0) {
            return { text: '0.00%', color: '#64748b' };
        } else if (valOld === 0 && valNew > 0) {
            return { text: '+100.00%', color: '#dc2626' };
        } else if (valOld > 0 && valNew === 0) {
            return { text: '-100.00%', color: '#16a34a' };
        } else {
            return { text: '-', color: '#64748b' };
        }
    }

    // Costruisci TBODY Tabella
    const tbody = document.getElementById('speseMonthlyTableBody');
    if (tbody) {
        let bodyHtml = '';

        if (!isTwoYears) {
            // Singolo anno
            const selectedY = window.speseSelectedYears[0] || 2026;
            const rec = records.find(r => parseInt(r.Anno) === selectedY);
            
            bodyHtml += `<tr>`;
            bodyHtml += `<td style="font-weight: 700; color: var(--accent-blue); text-align: left;">${selectedY}</td>`;
            
            let totRow = 0;
            COSTI_MONTHS_NAMES.forEach(m => {
                const val = rec ? (parseFloat(rec[m]) || 0) : 0;
                totRow += val;
                bodyHtml += `<td style="text-align: right; color: ${val > 0 ? 'var(--text-primary)' : '#94a3b8'};">${formatCostiCurrency(val, 0)}</td>`;
            });
            bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 1.05rem; background-color: #eef6ff; color: var(--accent-blue);">${formatCostiCurrency(totRow, 0)}</td>`;
            bodyHtml += `</tr>`;

        } else {
            // 2 Anni selezionati (es. 2025 vs 2026)
            const recOld = records.find(r => parseInt(r.Anno) === olderYear);
            const recNew = records.find(r => parseInt(r.Anno) === newerYear);

            // Riga Anno 1 (Older)
            bodyHtml += `<tr style="background: #ffffff;">`;
            bodyHtml += `<td style="font-weight: 700; color: var(--accent-blue); text-align: left;">${olderYear}</td>`;
            let sumYtdOld = 0;
            let sumFullOld = 0;
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                const val = recOld ? (parseFloat(recOld[m]) || 0) : 0;
                sumFullOld += val;
                if (idx <= maxMonthIdx) sumYtdOld += val;
                const isExcludedYtd = isYtd && idx > maxMonthIdx;
                const cellStyle = isExcludedYtd 
                    ? 'color: #94a3b8; opacity: 0.35; font-style: italic;' 
                    : (val > 0 ? 'color: var(--text-primary);' : 'color: #94a3b8;');
                const cellTooltip = isExcludedYtd 
                    ? ` title="${typeof t === 'function' ? t('speseDettaglio.ytdExcludedMonth') : 'Mese escluso dal confronto YTD'}"` 
                    : '';
                bodyHtml += `<td style="text-align: right; ${cellStyle}"${cellTooltip}>${formatCostiCurrency(val, 0)}</td>`;
            });
            const displayTotOld = isYtd ? sumYtdOld : sumFullOld;
            bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 1rem; background-color: #eef6ff; color: var(--accent-blue);">${formatCostiCurrency(displayTotOld, 0)}</td>`;
            bodyHtml += `</tr>`;

            // Riga Anno 2 (Newer)
            bodyHtml += `<tr style="background: #ffffff;">`;
            bodyHtml += `<td style="font-weight: 700; color: #f59e0b; text-align: left;">${newerYear}</td>`;
            let sumYtdNew = 0;
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                const val = recNew ? (parseFloat(recNew[m]) || 0) : 0;
                if (idx <= maxMonthIdx) sumYtdNew += val;
                bodyHtml += `<td style="text-align: right; color: ${val > 0 ? 'var(--text-primary)' : '#94a3b8'};">${formatCostiCurrency(val, 0)}</td>`;
            });
            bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 1rem; background-color: #fffbeb; color: #f59e0b;">${formatCostiCurrency(sumYtdNew, 0)}</td>`;
            bodyHtml += `</tr>`;

            // Riga Variazione %
            const varRowLabel = typeof t === 'function' ? t('costi.variation') : 'Variazione %';
            bodyHtml += `<tr style="background: #f8fafc; border-top: 2px solid #e2e8f0; font-weight: 600;">`;
            bodyHtml += `<td style="text-align: left; color: var(--text-secondary); font-size: 0.85rem;">${varRowLabel}</td>`;
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                if (idx <= maxMonthIdx) {
                    const vOld = recOld ? (parseFloat(recOld[m]) || 0) : 0;
                    const vNew = recNew ? (parseFloat(recNew[m]) || 0) : 0;
                    const vRes = calcVariation(vOld, vNew);
                    bodyHtml += `<td style="text-align: right; color: ${vRes.color}; font-size: 0.85rem;">${vRes.text}</td>`;
                } else {
                    bodyHtml += `<td style="text-align: right; color: #94a3b8; font-size: 0.85rem;">-</td>`;
                }
            });
            const totVarRes = calcVariation(displayTotOld, sumYtdNew);
            bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 1rem; color: ${totVarRes.color}; background-color: #f1f5f9;">${totVarRes.text}</td>`;
            bodyHtml += `</tr>`;
        }

        tbody.innerHTML = bodyHtml;
    }

    // Aggiorna KPI nella card superiore
    const kpiContainer = document.getElementById('spese-kpi-container');
    if (kpiContainer) {
        const primaryYear = isTwoYears ? newerYear : (window.speseSelectedYears[0] || 2026);
        const primaryRec = records.find(r => parseInt(r.Anno) === primaryYear);

        let totPrimary = 0;
        let activeMonthsCount = 0;
        let peakVal = 0;
        let peakMonth = '-';

        COSTI_MONTHS_NAMES.forEach((m, idx) => {
            const val = primaryRec ? (parseFloat(primaryRec[m]) || 0) : 0;
            if (isTwoYears && isYtd && idx > maxMonthIdx) return;
            if (val > 0) {
                totPrimary += val;
                activeMonthsCount++;
                if (val > peakVal) {
                    peakVal = val;
                    const spKey = SPESE_MONTH_KEYS[idx];
                    peakMonth = typeof t === 'function' ? t(spKey) : SPESE_MONTHS_3L[idx];
                }
            }
        });

        const avgMonthly = activeMonthsCount > 0 ? (totPrimary / activeMonthsCount) : 0;
        const totBaseLabel = typeof t === 'function' ? t('speseDettaglio.kpiTotal') : 'Totale';
        const avgMonthlyLabel = typeof t === 'function' ? t('speseDettaglio.kpiAvgMonthly') : 'Media Mensile';
        const peakMonthLabel = typeof t === 'function' ? t('speseDettaglio.kpiPeakMonth') : 'Mese di Picco';
        const totLabel = (isTwoYears && isYtd) ? `${totBaseLabel} YTD (${primaryYear})` : `${totBaseLabel} (${primaryYear})`;

        kpiContainer.innerHTML = `
            <div class="spese-kpi-badge">
                <span class="kpi-lbl">${totLabel}</span>
                <span class="kpi-val" style="color: var(--accent-blue);">${formatCostiCurrency(totPrimary, 0)}</span>
            </div>
            <div class="spese-kpi-badge">
                <span class="kpi-lbl">${avgMonthlyLabel}</span>
                <span class="kpi-val">${formatCostiCurrency(avgMonthly, 0)}</span>
            </div>
            <div class="spese-kpi-badge">
                <span class="kpi-lbl">${peakMonthLabel}</span>
                <span class="kpi-val" style="font-size: 0.95rem;">${peakMonth} (${formatCostiCurrency(peakVal, 0)})</span>
            </div>
        `;
    }

    // Disegna Grafico Voci di Spesa
    window.drawSpeseDettaglioChart();
};

// ==========================================
// LOGICA COMPARATORE COSTI (ANNO VS ANNO)
// ==========================================

let compCostiChartInstance = null;
let compCostiScope = 'all'; // 'all' | 'ord' | 'imm'
let compCostiCategory = '__ALL__';
let compCostiExpandedCats = new Set();
let compCostiAllCatKeys = [];

const COSTI_COMP_MONTHS = [
    "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
];
const COSTI_COMP_MONTH_KEYS = [
    'month.jan', 'month.feb', 'month.mar', 'month.apr', 'month.may', 'month.jun',
    'month.jul', 'month.aug', 'month.sep', 'month.oct', 'month.nov', 'month.dec'
];
const COSTI_COMP_MONTHS_3L = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

function compCostiTr(key, fallback) {
    if (typeof t === 'function') {
        const val = t(key);
        if (val && val !== key) return val;
    }
    return fallback;
}

function getCompCostiShortMonth(idx) {
    return compCostiTr(COSTI_COMP_MONTH_KEYS[idx], COSTI_COMP_MONTHS_3L[idx] || '');
}

function ensureCostiDataLoaded() {
    if ((!window.costiData || window.costiData.length === 0)) {
        try {
            const cached = localStorage.getItem('sombra_costi_data');
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    window.costiData = parsed;
                }
            }
        } catch (e) {
            console.warn('Errore caricamento sombra_costi_data da localStorage:', e);
        }
    }
}

function getCostiValidRows() {
    return (window.costiData || []).filter(r => r && r.Categoria && r.Categoria !== '[TOTALE GENERALE]');
}

function getCostiScopeConfig(scope) {
    switch (scope) {
        case 'ord':
            return { key: 'ord', label: compCostiTr('compCosti.scopeOrd', 'Spese Ordinarie'), color: '#dc2626' };
        case 'imm':
            return { key: 'imm', label: compCostiTr('compCosti.scopeImm', 'Immobilizzazioni'), color: '#3b82f6' };
        case 'all':
        default:
            return { key: 'all', label: compCostiTr('compCosti.scopeAll', 'Totale Costi'), color: '#1e293b' };
    }
}

function calcCostVariation(val1, val2) {
    if (val1 > 0 && val2 > 0) {
        const diff = ((val2 - val1) / val1) * 100;
        const color = diff > 0 ? '#dc2626' : (diff < 0 ? '#16a34a' : '#64748b');
        const sign = diff >= 0 ? '+' : '';
        return { text: sign + diff.toFixed(2) + '%', color };
    } else if (val1 === 0 && val2 === 0) {
        return { text: '0.00%', color: '#64748b' };
    } else if (val1 === 0 && val2 > 0) {
        return { text: '+100.00%', color: '#dc2626' };
    } else if (val1 > 0 && val2 === 0) {
        return { text: '-100.00%', color: '#16a34a' };
    }
    return { text: '-', color: '#64748b' };
}

function formatCostDiffCurrency(val1, val2) {
    const diff = val2 - val1;
    const sign = diff > 0 ? '+' : (diff < 0 ? '-' : '');
    const color = diff > 0 ? '#dc2626' : (diff < 0 ? '#16a34a' : '#64748b');
    return { text: sign + formatCurrency(Math.abs(diff)), color };
}

function makeCostiSafeId(str) {
    return String(str).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function updateCostiExpandButtonUI() {
    const btn = document.getElementById('comp-costi-expand-btn');
    if (!btn) return;
    const allExpanded = compCostiAllCatKeys.length > 0 && compCostiAllCatKeys.every(k => compCostiExpandedCats.has(k));
    const icon = allExpanded ? 'ph-caret-double-up' : 'ph-caret-double-down';
    const label = allExpanded
        ? compCostiTr('compCosti.collapseAll', 'Comprimi tutto')
        : compCostiTr('compCosti.expandAll', 'Espandi tutto');
    btn.innerHTML = `<i class="ph ${icon}"></i> <span>${label}</span>`;
}

window.setCostiComparatorScope = function(scope) {
    const validScopes = ['all', 'ord', 'imm'];
    compCostiScope = validScopes.includes(scope) ? scope : 'all';
    compCostiCategory = '__ALL__';
    document.querySelectorAll('#comp-costi-scope-filters .comp-costi-scope-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.scope === compCostiScope);
    });
    window.updateCostiComparator();
};

window.setCostiComparatorCategory = function(cat) {
    compCostiCategory = cat || '__ALL__';
    window.updateCostiComparator();
};

window.toggleCostiComparatorCat = function(catKey) {
    if (compCostiExpandedCats.has(catKey)) {
        compCostiExpandedCats.delete(catKey);
    } else {
        compCostiExpandedCats.add(catKey);
    }
    const safeId = makeCostiSafeId(catKey);
    const isExpanded = compCostiExpandedCats.has(catKey);
    document.querySelectorAll(`.comp-costi-child-of-${safeId}`).forEach(tr => {
        tr.style.display = isExpanded ? '' : 'none';
    });
    const caret = document.getElementById(`comp-costi-caret-${safeId}`);
    if (caret) {
        caret.classList.toggle('expanded', isExpanded);
    }
    updateCostiExpandButtonUI();
};

window.toggleAllCostiComparatorCategories = function() {
    const allExpanded = compCostiAllCatKeys.length > 0 && compCostiAllCatKeys.every(k => compCostiExpandedCats.has(k));
    if (allExpanded) {
        compCostiExpandedCats.clear();
    } else {
        compCostiAllCatKeys.forEach(k => compCostiExpandedCats.add(k));
    }
    compCostiAllCatKeys.forEach(k => {
        const safeId = makeCostiSafeId(k);
        const expanded = compCostiExpandedCats.has(k);
        document.querySelectorAll(`.comp-costi-child-of-${safeId}`).forEach(tr => {
            tr.style.display = expanded ? '' : 'none';
        });
        const caret = document.getElementById(`comp-costi-caret-${safeId}`);
        if (caret) caret.classList.toggle('expanded', expanded);
    });
    updateCostiExpandButtonUI();
};

window.updateCostiComparator = function() {
    ensureCostiDataLoaded();
    const validRows = getCostiValidRows();
    if (validRows.length === 0) return;

    const selectY1 = document.getElementById('comp-costi-year1');
    const selectY2 = document.getElementById('comp-costi-year2');
    const tableBody = document.getElementById('comp-costi-table-body');
    if (!selectY1 || !selectY2 || !tableBody) return;

    const availableYears = [...new Set(validRows.map(r => parseInt(r.Anno, 10)).filter(y => !isNaN(y)))].sort((a, b) => b - a);
    if (availableYears.length === 0) return;

    const existingYearsKey = Array.from(selectY1.options).map(o => o.value).join(',');
    const newYearsKey = availableYears.join(',');
    if (existingYearsKey !== newYearsKey) {
        const prevY1 = selectY1.value;
        const prevY2 = selectY2.value;
        selectY1.innerHTML = '';
        selectY2.innerHTML = '';
        availableYears.forEach(year => {
            selectY1.add(new Option(year, year));
            selectY2.add(new Option(year, year));
        });
        if (prevY1 && availableYears.includes(parseInt(prevY1, 10))) {
            selectY1.value = prevY1;
        } else if (availableYears.length > 1) {
            selectY1.value = availableYears[1];
        } else {
            selectY1.value = availableYears[0];
        }
        if (prevY2 && availableYears.includes(parseInt(prevY2, 10))) {
            selectY2.value = prevY2;
        } else {
            selectY2.value = availableYears[0];
        }
        if (!selectY1.dataset.bound) {
            selectY1.addEventListener('change', window.updateCostiComparator);
            selectY1.dataset.bound = '1';
        }
        if (!selectY2.dataset.bound) {
            selectY2.addEventListener('change', window.updateCostiComparator);
            selectY2.dataset.bound = '1';
        }
    }

    // Sincronizza pillole ambito
    document.querySelectorAll('#comp-costi-scope-filters .comp-costi-scope-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.scope === compCostiScope);
    });

    // Filtra righe per ambito (prima del filtro categoria)
    const scopeRows = validRows.filter(r => {
        if (compCostiScope === 'ord') return r.MacroType !== 'Immobilizzato';
        if (compCostiScope === 'imm') return r.MacroType === 'Immobilizzato';
        return true;
    });

    // Popola dropdown categorie in base all'ambito
    const catSelect = document.getElementById('comp-costi-category');
    const availableCats = [...new Set(scopeRows.map(r => r.Categoria))].sort();
    if (compCostiCategory !== '__ALL__' && !availableCats.includes(compCostiCategory)) {
        compCostiCategory = '__ALL__';
    }
    if (catSelect) {
        catSelect.innerHTML = '';
        catSelect.add(new Option(compCostiTr('compCosti.allCategories', 'Tutte le Categorie'), '__ALL__'));
        availableCats.forEach(cat => {
            catSelect.add(new Option(cat, cat));
        });
        catSelect.value = compCostiCategory;
    }

    const year1 = parseInt(selectY1.value, 10);
    const year2 = parseInt(selectY2.value, 10);
    const newerYear = Math.max(year1, year2);

    // Determina ultimo mese valido sull'intero dataset di costi per newerYear (confronto YTD omogeneo)
    let lastValidMonthIndex = -1;
    validRows.filter(r => parseInt(r.Anno, 10) === newerYear).forEach(r => {
        COSTI_COMP_MONTHS.forEach((m, idx) => {
            if ((parseFloat(r[m]) || 0) > 0 && idx > lastValidMonthIndex) {
                lastValidMonthIndex = idx;
            }
        });
    });
    if (lastValidMonthIndex === -1) lastValidMonthIndex = 11;
    const isYtd = lastValidMonthIndex < 11;

    const scopeCfg = getCostiScopeConfig(compCostiScope);
    const activeLabel = compCostiCategory !== '__ALL__' ? compCostiCategory : scopeCfg.label;
    const activeRows = compCostiCategory !== '__ALL__'
        ? scopeRows.filter(r => r.Categoria === compCostiCategory)
        : scopeRows;

    const banner = document.getElementById('comp-costi-table-banner');
    if (banner) {
        banner.textContent = `${activeLabel.toUpperCase()} (${year1} VS ${year2})`;
        banner.style.backgroundColor = scopeCfg.color;
    }

    const chartSuffix = document.getElementById('comp-costi-chart-suffix');
    if (chartSuffix) {
        chartSuffix.textContent = ` — ${activeLabel}`;
    }

    const ytdTitle = document.getElementById('comp-costi-ytd-title');
    if (ytdTitle) {
        const periodTag = isYtd
            ? `YTD (${getCompCostiShortMonth(0)} - ${getCompCostiShortMonth(lastValidMonthIndex)})`
            : compCostiTr('comparator.fullYear', 'Anno Completo');
        ytdTitle.textContent = `${periodTag} — ${activeLabel} (${year1} VS ${year2})`;
    }

    const thY1 = document.getElementById('comp-costi-th-y1');
    const thY2 = document.getElementById('comp-costi-th-y2');
    const ytdThY1 = document.getElementById('comp-costi-ytd-th-y1');
    const ytdThY2 = document.getElementById('comp-costi-ytd-th-y2');
    if (thY1) thY1.textContent = year1;
    if (thY2) thY2.textContent = year2;
    if (ytdThY1) ytdThY1.textContent = year1;
    if (ytdThY2) ytdThY2.textContent = year2;

    const y1Rows = activeRows.filter(r => parseInt(r.Anno, 10) === year1);
    const y2Rows = activeRows.filter(r => parseInt(r.Anno, 10) === year2);

    tableBody.innerHTML = '';
    let y1Total = 0;
    let y2Total = 0;
    let y1YtdTotal = 0;
    let y2YtdTotal = 0;

    const chartDataY1 = Array(12).fill(null);
    const chartDataY2 = Array(12).fill(null);
    const excludedTooltip = compCostiTr('speseDettaglio.ytdExcludedMonth', 'Mese escluso dal confronto YTD');

    for (let i = 0; i < 12; i++) {
        const mName = COSTI_COMP_MONTHS[i];
        const shortM = getCompCostiShortMonth(i);
        const val1 = y1Rows.reduce((sum, r) => sum + (parseFloat(r[mName]) || 0), 0);
        const val2 = y2Rows.reduce((sum, r) => sum + (parseFloat(r[mName]) || 0), 0);

        const isExcluded = isYtd && i > lastValidMonthIndex;

        chartDataY1[i] = val1 === 0 ? null : val1;
        chartDataY2[i] = (isExcluded && val2 === 0) ? null : (val2 === 0 ? null : val2);

        y1Total += val1;
        y2Total += val2;

        if (i <= lastValidMonthIndex) {
            y1YtdTotal += val1;
            y2YtdTotal += val2;
        }

        const tr = document.createElement('tr');
        if (isExcluded) {
            const v1Style = year1 !== newerYear ? 'color:#94a3b8; opacity:0.45; font-style:italic;' : '';
            const v2Style = year2 !== newerYear ? 'color:#94a3b8; opacity:0.45; font-style:italic;' : '';
            tr.innerHTML = `
                <td style="text-align:center;"><strong>${i + 1} - ${shortM}</strong></td>
                <td style="${v1Style}" title="${excludedTooltip}">${formatCurrency(val1)}</td>
                <td style="${v2Style}" title="${excludedTooltip}">${formatCurrency(val2)}</td>
                <td style="color:#94a3b8; font-weight:bold;" title="${excludedTooltip}">-</td>
            `;
        } else {
            const varRes = calcCostVariation(val1, val2);
            tr.innerHTML = `
                <td style="text-align:center;"><strong>${i + 1} - ${shortM}</strong></td>
                <td>${formatCurrency(val1)}</td>
                <td>${formatCurrency(val2)}</td>
                <td style="color:${varRes.color}; font-weight:bold;">${varRes.text}</td>
            `;
        }
        tableBody.appendChild(tr);
    }

    const totFoot = document.getElementById('comp-costi-table-foot');
    if (totFoot) {
        const totVar = calcCostVariation(y1Total, y2Total);
        const totLabel = isYtd ? 'TOTAL (12M)' : 'TOTAL';
        totFoot.innerHTML = `
            <tr>
                <td style="text-align:center;">${totLabel}</td>
                <td>${formatCurrency(y1Total)}</td>
                <td>${formatCurrency(y2Total)}</td>
                <td style="color:${isYtd ? '#64748b' : totVar.color}; font-weight:bold;">${isYtd ? '-' : totVar.text}</td>
            </tr>
        `;
    }

    const ytdBody = document.getElementById('comp-costi-ytd-body');
    if (ytdBody) {
        const ytdDiff = formatCostDiffCurrency(y1YtdTotal, y2YtdTotal);
        const ytdVar = calcCostVariation(y1YtdTotal, y2YtdTotal);
        ytdBody.innerHTML = `
            <tr style="background-color: #f1f5f9;">
                <td style="text-align: right;"><strong>${formatCurrency(y1YtdTotal)}</strong></td>
                <td><strong>${formatCurrency(y2YtdTotal)}</strong></td>
                <td style="color:${ytdDiff.color}; font-weight:bold;">${ytdDiff.text}</td>
                <td style="color:${ytdVar.color}; font-weight:bold;">${ytdVar.text}</td>
            </tr>
        `;
    }

    drawCostiComparatorChart(chartDataY1, chartDataY2, year1, year2, activeLabel);
    renderCostiComparatorAnalyticalTable(validRows, year1, year2, lastValidMonthIndex, isYtd);
};

function drawCostiComparatorChart(dataY1, dataY2, year1, year2, activeLabel) {
    const canvas = document.getElementById('compCostiChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const chartTypeSelect = document.getElementById('comp-costi-chart-type');
    const chartType = chartTypeSelect ? chartTypeSelect.value : 'bar';

    if (compCostiChartInstance) {
        compCostiChartInstance.destroy();
    }

    const labels = COSTI_COMP_MONTHS.map((_, idx) => getCompCostiShortMonth(idx));

    compCostiChartInstance = new Chart(ctx, {
        type: chartType,
        data: {
            labels: labels,
            datasets: [
                {
                    label: `${activeLabel} ${year1}`,
                    data: dataY1,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: chartType === 'line' ? 2 : 1,
                    borderRadius: 4,
                    tension: 0.25
                },
                {
                    label: `${activeLabel} ${year2}`,
                    data: dataY2,
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    borderWidth: chartType === 'line' ? 2 : 1,
                    borderRadius: 4,
                    tension: 0.25
                }
            ]
        },
        options: {
            layout: { padding: { left: 10, right: 10, top: 20 } },
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', align: 'end' },
                datalabels: { display: false },
                tooltip: {
                    callbacks: { label: c => c.raw !== null ? `${c.dataset.label}: ${formatCurrency(c.raw)}` : '' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        callback: function(value) {
                            if (value >= 1000000) return 'R$ ' + (value / 1000000).toFixed(1) + 'M';
                            if (value >= 1000) return 'R$ ' + (value / 1000).toFixed(0) + 'k';
                            return 'R$ ' + value;
                        }
                    }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderCostiComparatorAnalyticalTable(validRows, year1, year2, lastValidMonthIndex, isYtd) {
    const tbody = document.getElementById('comp-costi-analytical-body');
    if (!tbody) return;

    const thY1 = document.getElementById('comp-costi-ana-th-y1');
    const thY2 = document.getElementById('comp-costi-ana-th-y2');
    const ytdTag = isYtd ? ' (YTD)' : '';
    if (thY1) thY1.textContent = `${year1}${ytdTag}`;
    if (thY2) thY2.textContent = `${year2}${ytdTag}`;

    const periodBadge = document.getElementById('comp-costi-analytical-period');
    if (periodBadge) {
        if (isYtd) {
            periodBadge.textContent = `YTD (${getCompCostiShortMonth(0)} - ${getCompCostiShortMonth(lastValidMonthIndex)})`;
        } else {
            periodBadge.textContent = compCostiTr('comparator.fullYear', 'Anno Completo');
        }
    }

    // Raggruppa per MacroType -> Categoria -> Tipologia
    const groups = {
        ord: { cats: {}, y1: 0, y2: 0 },
        imm: { cats: {}, y1: 0, y2: 0 }
    };

    validRows.forEach(r => {
        const y = parseInt(r.Anno, 10);
        if (y !== year1 && y !== year2) return;
        const mKey = r.MacroType === 'Immobilizzato' ? 'imm' : 'ord';
        const cat = r.Categoria || 'Altro';
        const tip = r.Tipologia || 'Altro';

        let sumYtd = 0;
        for (let i = 0; i <= lastValidMonthIndex; i++) {
            sumYtd += parseFloat(r[COSTI_COMP_MONTHS[i]]) || 0;
        }

        if (!groups[mKey].cats[cat]) {
            groups[mKey].cats[cat] = { y1: 0, y2: 0, items: {} };
        }
        if (!groups[mKey].cats[cat].items[tip]) {
            groups[mKey].cats[cat].items[tip] = { y1: 0, y2: 0 };
        }

        if (y === year1) {
            groups[mKey].y1 += sumYtd;
            groups[mKey].cats[cat].y1 += sumYtd;
            groups[mKey].cats[cat].items[tip].y1 += sumYtd;
        }
        if (y === year2) {
            groups[mKey].y2 += sumYtd;
            groups[mKey].cats[cat].y2 += sumYtd;
            groups[mKey].cats[cat].items[tip].y2 += sumYtd;
        }
    });

    tbody.innerHTML = '';
    compCostiAllCatKeys = [];

    const filterTooltip = compCostiTr('compCosti.filterByCat', 'Filtra mese per mese questa categoria');

    function appendSection(mKey, subtotalLabel, subtotalScope, accentColor) {
        const section = groups[mKey];
        const catNames = Object.keys(section.cats).sort();

        catNames.forEach(cat => {
            const catKey = `${mKey}::${cat}`;
            compCostiAllCatKeys.push(catKey);
            const safeId = makeCostiSafeId(catKey);
            const isExpanded = compCostiExpandedCats.has(catKey);
            const catData = section.cats[cat];
            const diffObj = formatCostDiffCurrency(catData.y1, catData.y2);
            const varObj = calcCostVariation(catData.y1, catData.y2);

            const tr = document.createElement('tr');
            tr.className = 'comp-costi-cat-row' + (compCostiCategory === cat ? ' active-cat' : '');
            tr.addEventListener('click', () => window.toggleCostiComparatorCat(catKey));

            const tdName = document.createElement('td');
            tdName.style.textAlign = 'left';

            const caret = document.createElement('i');
            caret.id = `comp-costi-caret-${safeId}`;
            caret.className = 'ph ph-caret-right comp-costi-caret' + (isExpanded ? ' expanded' : '');
            tdName.appendChild(caret);

            const dot = document.createElement('span');
            dot.className = 'comp-area-dot';
            dot.style.backgroundColor = accentColor;
            tdName.appendChild(dot);

            const nameSpan = document.createElement('span');
            nameSpan.textContent = cat;
            tdName.appendChild(nameSpan);

            const filterBtn = document.createElement('button');
            filterBtn.type = 'button';
            filterBtn.className = 'comp-costi-filter-chip';
            filterBtn.title = filterTooltip;
            filterBtn.innerHTML = '<i class="ph ph-funnel"></i>';
            filterBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (compCostiScope !== subtotalScope && compCostiScope !== 'all') {
                    compCostiScope = subtotalScope;
                }
                compCostiCategory = cat;
                window.updateCostiComparator();
            });
            tdName.appendChild(filterBtn);

            tr.appendChild(tdName);
            tr.insertAdjacentHTML('beforeend', `
                <td style="text-align: right; white-space: nowrap;">${formatCurrency(catData.y1)}</td>
                <td style="text-align: right; white-space: nowrap;">${formatCurrency(catData.y2)}</td>
                <td style="text-align: right; white-space: nowrap; color:${diffObj.color};">${diffObj.text}</td>
                <td style="text-align: right; white-space: nowrap; color:${varObj.color};">${varObj.text}</td>
            `);
            tbody.appendChild(tr);

            // Voci (Tipologie) figlie
            Object.keys(catData.items).sort().forEach(tip => {
                const itemData = catData.items[tip];
                const iDiff = formatCostDiffCurrency(itemData.y1, itemData.y2);
                const iVar = calcCostVariation(itemData.y1, itemData.y2);

                const itemTr = document.createElement('tr');
                itemTr.className = `comp-costi-item-row comp-costi-child-of-${safeId}`;
                itemTr.style.display = isExpanded ? '' : 'none';

                const tdTip = document.createElement('td');
                tdTip.style.textAlign = 'left';
                tdTip.textContent = tip;
                itemTr.appendChild(tdTip);

                itemTr.insertAdjacentHTML('beforeend', `
                    <td style="text-align: right; white-space: nowrap;">${formatCurrency(itemData.y1)}</td>
                    <td style="text-align: right; white-space: nowrap;">${formatCurrency(itemData.y2)}</td>
                    <td style="text-align: right; white-space: nowrap; color:${iDiff.color}; font-weight:600;">${iDiff.text}</td>
                    <td style="text-align: right; white-space: nowrap; color:${iVar.color}; font-weight:600;">${iVar.text}</td>
                `);
                tbody.appendChild(itemTr);
            });
        });

        const subDiff = formatCostDiffCurrency(section.y1, section.y2);
        const subVar = calcCostVariation(section.y1, section.y2);
        const subTr = document.createElement('tr');
        subTr.className = 'comp-costi-subtotal-row';
        subTr.addEventListener('click', () => window.setCostiComparatorScope(subtotalScope));
        subTr.innerHTML = `
            <td style="text-align: left;"><span class="comp-area-dot" style="background-color: ${accentColor};"></span>${subtotalLabel}</td>
            <td style="text-align: right; white-space: nowrap;">${formatCurrency(section.y1)}</td>
            <td style="text-align: right; white-space: nowrap;">${formatCurrency(section.y2)}</td>
            <td style="text-align: right; white-space: nowrap; color:${subDiff.color};">${subDiff.text}</td>
            <td style="text-align: right; white-space: nowrap; color:${subVar.color};">${subVar.text}</td>
        `;
        tbody.appendChild(subTr);
    }

    if (compCostiScope === 'all' || compCostiScope === 'ord') {
        appendSection('ord', compCostiTr('compCosti.subtotalOrd', 'Totale Spese Ordinarie'), 'ord', '#dc2626');
    }
    if (compCostiScope === 'all' || compCostiScope === 'imm') {
        appendSection('imm', compCostiTr('compCosti.subtotalImm', 'Totale Immobilizzazioni'), 'imm', '#3b82f6');
    }

    if (compCostiScope === 'all') {
        const gY1 = groups.ord.y1 + groups.imm.y1;
        const gY2 = groups.ord.y2 + groups.imm.y2;
        const gDiff = formatCostDiffCurrency(gY1, gY2);
        const gVar = calcCostVariation(gY1, gY2);
        const grandTr = document.createElement('tr');
        grandTr.className = 'comp-costi-grand-row';
        grandTr.addEventListener('click', () => window.setCostiComparatorScope('all'));
        grandTr.innerHTML = `
            <td style="text-align: left;"><span class="comp-area-dot" style="background-color: #1e293b;"></span>${compCostiTr('compCosti.grandTotal', 'TOTALE GENERALE COSTI')}</td>
            <td style="text-align: right; white-space: nowrap;">${formatCurrency(gY1)}</td>
            <td style="text-align: right; white-space: nowrap;">${formatCurrency(gY2)}</td>
            <td style="text-align: right; white-space: nowrap; color:${gDiff.color};">${gDiff.text}</td>
            <td style="text-align: right; white-space: nowrap; color:${gVar.color};">${gVar.text}</td>
        `;
        tbody.appendChild(grandTr);
    }

    updateCostiExpandButtonUI();
}

// ==========================================
// LOGICA COMPARATORE RICAVI / COSTI
// ==========================================

window.comparatoreRicaviCostiSelectedYears = [2026];

window.toggleComparatoreRicaviCostiYear = function(year) {
    const idx = window.comparatoreRicaviCostiSelectedYears.indexOf(year);
    if (idx > -1) {
        if (window.comparatoreRicaviCostiSelectedYears.length > 1) {
            window.comparatoreRicaviCostiSelectedYears.splice(idx, 1);
            document.getElementById('btn-comp-rc-' + year)?.classList.remove('active');
        }
    } else {
        window.comparatoreRicaviCostiSelectedYears.push(year);
        window.comparatoreRicaviCostiSelectedYears.sort();
        document.getElementById('btn-comp-rc-' + year)?.classList.add('active');
    }
    window.renderComparatoreRicaviCostiView();
};

window.renderComparatoreRicaviCostiView = function() {
    window.renderSpeseSummaryTable();
    window.drawSpeseComparisonChart();
};

window.renderSpeseSummaryTable = function() {
    const thead = document.getElementById('speseSummaryTableHead');
    const tbody = document.getElementById('speseSummaryTableBody');
    if (!thead || !tbody || !window.costiData || window.costiData.length === 0) return;

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];
    const SPESE_MONTH_KEYS = ['month.jan', 'month.feb', 'month.mar', 'month.apr', 'month.may', 'month.jun', 'month.jul', 'month.aug', 'month.sep', 'month.oct', 'month.nov', 'month.dec'];
    const SPESE_MONTHS_3L = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

    const selectedYearsList = window.comparatoreRicaviCostiSelectedYears || [2026];
    const isTwoYears = selectedYearsList.length === 2;
    let olderYear = null;
    let newerYear = null;
    let isYtd = false;
    let maxMonthIdx = 11;

    if (isTwoYears) {
        olderYear = Math.min(...selectedYearsList);
        newerYear = Math.max(...selectedYearsList);

        let globalMaxMonth = -1;
        window.costiData.filter(r => parseInt(r.Anno) === newerYear).forEach(r => {
            COSTI_MONTHS_NAMES.forEach((m, idx) => {
                if (parseFloat(r[m]) > 0 && idx > globalMaxMonth) {
                    globalMaxMonth = idx;
                }
            });
        });

        if (globalMaxMonth >= 0 && globalMaxMonth < 11) {
            isYtd = true;
            maxMonthIdx = globalMaxMonth;
        }
    }

    const ytdSummaryBadge = document.getElementById('spese-summary-ytd-badge');
    if (ytdSummaryBadge) {
        ytdSummaryBadge.style.display = (isTwoYears && isYtd) ? 'inline-flex' : 'none';
        if (isTwoYears && isYtd) {
            const lastMName = COSTI_MONTHS_NAMES[maxMonthIdx];
            ytdSummaryBadge.innerHTML = `<i class="ph ph-info" style="margin-right:4px;"></i> <span>YTD: Gennaio - ${lastMName} (${newerYear})</span>`;
        }
    }

    // Helper per formattazione pulita con divisa non a capo
    function formatCellCurrency(val, isNet = false) {
        if (val === null || val === undefined || isNaN(val)) return '-';
        if (val === 0 && isNet) return 'R$ 0';
        const isNeg = val < 0;
        const absVal = Math.abs(val);
        const baseFormatted = formatCostiCurrency(absVal, 0); // es. "R$ 1.506.431"
        if (isNet) {
            if (isNeg) return '- ' + baseFormatted;
            if (val > 0) return '+ ' + baseFormatted;
        }
        return baseFormatted;
    }

    // Costruisci THEAD
    const metricColLabel = typeof t === 'function' ? (t('speseDettaglio.metricCol') || 'Metrica') : 'Metrica';
    let thHtml = `<th style="text-align: left; min-width: 140px; white-space: nowrap;">${metricColLabel}</th>`;
    COSTI_MONTHS_NAMES.forEach((m, idx) => {
        const shortM = (typeof t === 'function' ? t(SPESE_MONTH_KEYS[idx]) : SPESE_MONTHS_3L[idx]);
        thHtml += `<th style="text-align: right; min-width: 75px; white-space: nowrap;">${shortM}</th>`;
    });
    const totHeader = (isTwoYears && isYtd)
        ? ((typeof t === 'function' ? t('speseDettaglio.kpiTotal') : 'Totale') + ' YTD')
        : ((typeof t === 'function' ? t('speseDettaglio.kpiTotal') : 'Totale') + ' ' + (typeof t === 'function' ? t('table.year') : 'Anno'));
    thHtml += `<th style="text-align: right; min-width: 110px; font-weight: bold; white-space: nowrap;">${totHeader}</th>`;
    thead.innerHTML = thHtml;

    // Recupera Dati
    const db = typeof getDB === 'function' ? getDB() : [];
    const { records: ordRecords } = getSpeseRecords('__TOTAL_ORD__', '__TOTAL_ORD__');
    const { records: immRecords } = getSpeseRecords('__TOTAL_IMM__', '__TOTAL_IMM__');

    const years = [...selectedYearsList].sort();

    let bodyHtml = '';

    years.forEach((y, yIdx) => {
        // Calcola Ricavi (BRUT SALES) per l'anno y
        const revData = MONTHS_ORDER.map((monthName) => {
            const item = db.find(r => parseInt(r["ANNO"]) === y && r["MESE"] === monthName);
            if (!item) return 0;
            const netSales = parseFloat(item["Total (Net sales)"]) || 0;
            let taxas = parseFloat(item["Taxas (ISS, servicos)"]) || 0;
            let brutSales = parseFloat(item["Total Bruto"]) || 0;
            const altCol = parseFloat(item["Total (gross taxes)"]) || 0;

            if (taxas === 0 && altCol > 0) {
                if (altCol >= netSales && netSales > 0) {
                    brutSales = brutSales || altCol;
                    taxas = brutSales - netSales;
                } else {
                    taxas = altCol;
                }
            }
            return brutSales || (netSales + taxas);
        });

        // Calcola Costi Generali (Spese Ordinarie) per l'anno y
        const costOrdRec = ordRecords.find(r => parseInt(r.Anno) === y);
        const costOrdData = COSTI_MONTHS_NAMES.map(m => {
            return costOrdRec ? (parseFloat(costOrdRec[m]) || 0) : 0;
        });

        // Calcola Immobilizzazioni per l'anno y
        const costImmRec = immRecords.find(r => parseInt(r.Anno) === y);
        const costImmData = COSTI_MONTHS_NAMES.map(m => {
            return costImmRec ? (parseFloat(costImmRec[m]) || 0) : 0;
        });

        const isOlderInTwoYears = isTwoYears && y === olderYear;

        // 1. Riga RICAVI
        let sumRev = 0;
        const revLabel = (typeof t === 'function' ? t('speseDettaglio.revenues') : 'Ricavi (BRUT SALES)') + (isTwoYears ? ` (${y})` : '');
        bodyHtml += `<tr style="background: #ffffff;">`;
        bodyHtml += `<td style="font-weight: 700; color: #0284c7; text-align: left; white-space: nowrap;">
            <i class="ph ph-trend-up" style="margin-right:6px; color:#0284c7;"></i>${revLabel}
        </td>`;
        revData.forEach((val, mIdx) => {
            if (isOlderInTwoYears && isYtd && mIdx <= maxMonthIdx) sumRev += val;
            else if (!isOlderInTwoYears || !isYtd) sumRev += val;
            const isExcluded = isOlderInTwoYears && isYtd && mIdx > maxMonthIdx;
            const displayVal = val > 0 ? formatCellCurrency(val) : '-';
            const cellStyle = isExcluded 
                ? 'color: #94a3b8; opacity: 0.35; font-style: italic;' 
                : (val > 0 ? 'color: var(--text-primary);' : 'color: #94a3b8;');
            const cellTooltip = isExcluded 
                ? ` title="${typeof t === 'function' ? t('speseDettaglio.ytdExcludedMonth') : 'Mese escluso dal confronto YTD'}"` 
                : '';
            bodyHtml += `<td style="text-align: right; white-space: nowrap; ${cellStyle}"${cellTooltip}>${displayVal}</td>`;
        });
        bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 0.95rem; white-space: nowrap; background-color: #e0f2fe; color: #0284c7;">${formatCellCurrency(sumRev)}</td>`;
        bodyHtml += `</tr>`;

        // 2. Riga COSTI GENERALI
        let sumCostOrd = 0;
        const costOrdLabel = (typeof t === 'function' ? (t('comparatoreRicaviCosti.costsOrd') || 'Costi Generali') : 'Costi Generali') + (isTwoYears ? ` (${y})` : '');
        bodyHtml += `<tr style="background: #ffffff;">`;
        bodyHtml += `<td style="font-weight: 700; color: #dc2626; text-align: left; white-space: nowrap;">
            <i class="ph ph-receipt" style="margin-right:6px; color:#dc2626;"></i>${costOrdLabel}
        </td>`;
        costOrdData.forEach((val, mIdx) => {
            if (isOlderInTwoYears && isYtd && mIdx <= maxMonthIdx) sumCostOrd += val;
            else if (!isOlderInTwoYears || !isYtd) sumCostOrd += val;
            const isExcluded = isOlderInTwoYears && isYtd && mIdx > maxMonthIdx;
            const displayVal = val > 0 ? formatCellCurrency(val) : '-';
            const cellStyle = isExcluded 
                ? 'color: #94a3b8; opacity: 0.35; font-style: italic;' 
                : (val > 0 ? 'color: var(--text-primary);' : 'color: #94a3b8;');
            const cellTooltip = isExcluded 
                ? ` title="${typeof t === 'function' ? t('speseDettaglio.ytdExcludedMonth') : 'Mese escluso dal confronto YTD'}"` 
                : '';
            bodyHtml += `<td style="text-align: right; white-space: nowrap; ${cellStyle}"${cellTooltip}>${displayVal}</td>`;
        });
        bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 0.95rem; white-space: nowrap; background-color: #fee2e2; color: #dc2626;">${formatCellCurrency(sumCostOrd)}</td>`;
        bodyHtml += `</tr>`;

        // 3. Riga IMMOBILIZZAZIONI
        let sumCostImm = 0;
        const immLabel = (typeof t === 'function' ? (t('comparatoreRicaviCosti.immob') || 'Immobilizzazioni') : 'Immobilizzazioni') + (isTwoYears ? ` (${y})` : '');
        bodyHtml += `<tr style="background: #ffffff;">`;
        bodyHtml += `<td style="font-weight: 700; color: #d97706; text-align: left; white-space: nowrap;">
            <i class="ph ph-buildings" style="margin-right:6px; color:#d97706;"></i>${immLabel}
        </td>`;
        costImmData.forEach((val, mIdx) => {
            if (isOlderInTwoYears && isYtd && mIdx <= maxMonthIdx) sumCostImm += val;
            else if (!isOlderInTwoYears || !isYtd) sumCostImm += val;
            const isExcluded = isOlderInTwoYears && isYtd && mIdx > maxMonthIdx;
            const displayVal = val > 0 ? formatCellCurrency(val) : '-';
            const cellStyle = isExcluded 
                ? 'color: #94a3b8; opacity: 0.35; font-style: italic;' 
                : (val > 0 ? 'color: var(--text-primary);' : 'color: #94a3b8;');
            const cellTooltip = isExcluded 
                ? ` title="${typeof t === 'function' ? t('speseDettaglio.ytdExcludedMonth') : 'Mese escluso dal confronto YTD'}"` 
                : '';
            bodyHtml += `<td style="text-align: right; white-space: nowrap; ${cellStyle}"${cellTooltip}>${displayVal}</td>`;
        });
        bodyHtml += `<td style="text-align: right; font-weight: bold; font-size: 0.95rem; white-space: nowrap; background-color: #fef3c7; color: #d97706;">${formatCellCurrency(sumCostImm)}</td>`;
        bodyHtml += `</tr>`;

        // 4. Riga NETTO
        let sumNet = sumRev - (sumCostOrd + sumCostImm);
        const netLabel = (typeof t === 'function' ? (t('comparatoreRicaviCosti.net') || t('speseDettaglio.net') || 'Netto (Ricavi - Costi)') : 'Netto (Ricavi - Costi)') + (isTwoYears ? ` (${y})` : '');
        bodyHtml += `<tr style="background: #f8fafc; border-top: 1px solid #e2e8f0; font-weight: 700;">`;
        bodyHtml += `<td style="font-weight: 800; color: #334155; text-align: left; white-space: nowrap;">
            <i class="ph ph-scales" style="margin-right:6px; color: var(--accent-blue);"></i>${netLabel}
        </td>`;
        revData.forEach((revVal, mIdx) => {
            const isExcluded = isOlderInTwoYears && isYtd && mIdx > maxMonthIdx;
            const costOrdVal = costOrdData[mIdx] || 0;
            const costImmVal = costImmData[mIdx] || 0;
            const totCostVal = costOrdVal + costImmVal;
            if (revVal === 0 && totCostVal === 0) {
                bodyHtml += `<td style="text-align: right; white-space: nowrap; color: #94a3b8;">-</td>`;
            } else {
                const netVal = revVal - totCostVal;
                const color = isExcluded ? '#94a3b8' : (netVal > 0 ? '#16a34a' : (netVal < 0 ? '#dc2626' : '#64748b'));
                const cellStyle = isExcluded ? 'opacity: 0.35; font-style: italic;' : 'font-weight: 700;';
                const cellTooltip = isExcluded 
                    ? ` title="${typeof t === 'function' ? t('speseDettaglio.ytdExcludedMonth') : 'Mese escluso dal confronto YTD'}"` 
                    : '';
                bodyHtml += `<td style="text-align: right; white-space: nowrap; color: ${color}; ${cellStyle}"${cellTooltip}>${formatCellCurrency(netVal, true)}</td>`;
            }
        });
        const totNetColor = sumNet > 0 ? '#16a34a' : (sumNet < 0 ? '#dc2626' : '#64748b');
        const totNetBg = sumNet >= 0 ? '#ecfdf5' : '#fef2f2';
        bodyHtml += `<td style="text-align: right; font-weight: 800; font-size: 0.95rem; white-space: nowrap; background-color: ${totNetBg}; color: ${totNetColor};">${formatCellCurrency(sumNet, true)}</td>`;
        bodyHtml += `</tr>`;

        // Se ci sono 2 anni e questo è il primo anno, aggiungiamo una riga spaziatrice
        if (isTwoYears && yIdx === 0) {
            bodyHtml += `<tr style="height: 12px; background: transparent;"><td colspan="14" style="border:none; padding:0;"></td></tr>`;
        }
    });

    tbody.innerHTML = bodyHtml;
};

window.drawSpeseDettaglioChart = function() {
    const canvas = document.getElementById('speseDettaglioChart');
    if (!canvas) return;

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];

    if (speseDettaglioChartInstance) {
        speseDettaglioChartInstance.destroy();
        speseDettaglioChartInstance = null;
    }

    const category = window.selectedSpeseCategory;
    const tipologia = window.selectedSpeseTipologia;
    if (!category || !window.costiData || window.costiData.length === 0) return;

    const { records } = getSpeseRecords(category, tipologia);

    const chartTypeSelector = document.getElementById('speseChartTypeSelector');
    const chartType = (chartTypeSelector && chartTypeSelector.value) || 'bar';
    const SPESE_MONTH_KEYS = ['month.jan', 'month.feb', 'month.mar', 'month.apr', 'month.may', 'month.jun', 'month.jul', 'month.aug', 'month.sep', 'month.oct', 'month.nov', 'month.dec'];
    const SPESE_MONTHS_3L = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
    const labels = COSTI_MONTHS_NAMES.map((m, idx) => (typeof t === 'function' ? t(SPESE_MONTH_KEYS[idx]) : SPESE_MONTHS_3L[idx]));

    const years = [...window.speseSelectedYears].sort();
    const colors = [
        { bg: 'rgba(59, 130, 246, 0.85)', border: '#3b82f6', lineBg: 'rgba(59, 130, 246, 0.1)' },
        { bg: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b', lineBg: 'rgba(245, 158, 11, 0.1)' },
        { bg: 'rgba(16, 185, 129, 0.85)', border: '#10b981', lineBg: 'rgba(16, 185, 129, 0.1)' }
    ];

    const datasets = years.map((y, idx) => {
        const rec = records.find(r => parseInt(r.Anno) === y);
        const data = COSTI_MONTHS_NAMES.map(m => {
            const val = rec ? (parseFloat(rec[m]) || 0) : 0;
            return val;
        });

        const col = colors[idx % colors.length];
        return {
            label: `Spese ${y} (R$)`,
            data: data,
            backgroundColor: chartType === 'line' ? col.lineBg : col.bg,
            borderColor: col.border,
            borderWidth: chartType === 'line' ? 2.5 : 1,
            borderRadius: chartType === 'bar' ? 4 : 0,
            fill: chartType === 'line',
            tension: 0.35,
            pointBackgroundColor: col.border,
            pointRadius: chartType === 'line' ? 4 : 0
        };
    });

    speseDettaglioChartInstance = new Chart(canvas.getContext('2d'), {
        type: chartType,
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 25, bottom: 5, left: 10, right: 10 } },
            plugins: {
                legend: { display: true, position: 'top', align: 'end' },
                datalabels: {
                    display: true,
                    anchor: 'end',
                    align: 'top',
                    color: '#475569',
                    font: { weight: 'bold', size: 9 },
                    formatter: function(value) {
                        if (!value || value === 0) return '';
                        if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
                        if (value >= 1000) return (value / 1000).toFixed(0) + 'k';
                        return value.toFixed(0);
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            return ctx.dataset.label + ': ' + formatCostiCurrency(ctx.raw, 0);
                        }
                    }
                }
            },
            scales: {
                x: { grid: { display: false } },
                y: {
                    beginAtZero: true,
                    grace: '15%',
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        callback: function(v) {
                            if (v >= 1000000) return 'R$ ' + (v / 1000000).toFixed(1) + 'M';
                            if (v >= 1000) return 'R$ ' + (v / 1000).toFixed(0) + 'k';
                            return 'R$ ' + v;
                        }
                    }
                }
            }
        }
    });
};

window.changeSpeseChartType = function(type) {
    if (speseDettaglioChartInstance) {
        window.drawSpeseDettaglioChart();
    }
};

window.drawSpeseComparisonChart = function() {
    const canvas = document.getElementById('speseComparisonChart');
    if (!canvas) return;

    const COSTI_MONTHS_NAMES = [
        "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
        "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
    ];

    if (speseComparisonChartInstance) {
        speseComparisonChartInstance.destroy();
        speseComparisonChartInstance = null;
    }

    if (!window.costiData || window.costiData.length === 0) return;

    const db = typeof getDB === 'function' ? getDB() : [];
    const { records: ordRecords } = getSpeseRecords('__TOTAL_ORD__', '__TOTAL_ORD__');
    const { records: immRecords } = getSpeseRecords('__TOTAL_IMM__', '__TOTAL_IMM__');

    const chartTypeSelector = document.getElementById('speseComparisonChartTypeSelector');
    const chartType = (chartTypeSelector && chartTypeSelector.value) || 'bar';
    const SPESE_MONTH_KEYS = ['month.jan', 'month.feb', 'month.mar', 'month.apr', 'month.may', 'month.jun', 'month.jul', 'month.aug', 'month.sep', 'month.oct', 'month.nov', 'month.dec'];
    const SPESE_MONTHS_3L = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
    const labels = COSTI_MONTHS_NAMES.map((m, idx) => (typeof t === 'function' ? t(SPESE_MONTH_KEYS[idx]) : SPESE_MONTHS_3L[idx]));

    const selectedYearsList = window.comparatoreRicaviCostiSelectedYears || [2026];
    const years = [...selectedYearsList].sort();
    const isSingleYear = years.length === 1;

    const datasets = [];

    years.forEach((y, idx) => {
        // 1. Calcola Ricavi Mensili (BRUT SALES) per l'anno y
        const revData = MONTHS_ORDER.map((monthName) => {
            const item = db.find(r => parseInt(r["ANNO"]) === y && r["MESE"] === monthName);
            if (!item) return 0;
            const netSales = parseFloat(item["Total (Net sales)"]) || 0;
            let taxas = parseFloat(item["Taxas (ISS, servicos)"]) || 0;
            let brutSales = parseFloat(item["Total Bruto"]) || 0;
            const altCol = parseFloat(item["Total (gross taxes)"]) || 0;

            if (taxas === 0 && altCol > 0) {
                if (altCol >= netSales && netSales > 0) {
                    brutSales = brutSales || altCol;
                    taxas = brutSales - netSales;
                } else {
                    taxas = altCol;
                }
            }
            return brutSales || (netSales + taxas);
        });

        // 2. Calcola Costi Generali (Spese Ordinarie) per l'anno y
        const costOrdRec = ordRecords.find(r => parseInt(r.Anno) === y);
        const costOrdData = COSTI_MONTHS_NAMES.map(m => {
            return costOrdRec ? (parseFloat(costOrdRec[m]) || 0) : 0;
        });

        // 3. Calcola Immobilizzazioni per l'anno y
        const costImmRec = immRecords.find(r => parseInt(r.Anno) === y);
        const costImmData = COSTI_MONTHS_NAMES.map(m => {
            return costImmRec ? (parseFloat(costImmRec[m]) || 0) : 0;
        });

        const revLabelText = typeof t === 'function' ? t('speseDettaglio.revenues') : 'Ricavi (BRUT SALES)';
        const costOrdLabelText = typeof t === 'function' ? (t('comparatoreRicaviCosti.costsOrd') || 'Costi Generali') : 'Costi Generali';
        const immobLabelText = typeof t === 'function' ? (t('comparatoreRicaviCosti.immob') || 'Immobilizzazioni') : 'Immobilizzazioni';

        if (isSingleYear) {
            if (chartType === 'bar') {
                // Barra Ricavi
                datasets.push({
                    type: 'bar',
                    label: `${revLabelText} ${y} (R$)`,
                    data: revData,
                    stack: `ricavi_${y}`,
                    backgroundColor: 'rgba(16, 185, 129, 0.85)',
                    borderColor: '#10b981',
                    borderWidth: 1,
                    borderRadius: 4
                });

                // Barra Costi Generali (Base Rossa della barra costi)
                datasets.push({
                    type: 'bar',
                    label: `${costOrdLabelText} ${y} (R$)`,
                    data: costOrdData,
                    stack: `costi_${y}`,
                    backgroundColor: 'rgba(239, 68, 68, 0.85)',
                    borderColor: '#ef4444',
                    borderWidth: 1,
                    borderRadius: 0
                });

                // Barra Immobilizzazioni (Parte Visibile della barra costi con colore differenziato)
                datasets.push({
                    type: 'bar',
                    label: `${immobLabelText} ${y} (R$)`,
                    data: costImmData,
                    stack: `costi_${y}`,
                    backgroundColor: 'rgba(245, 158, 11, 0.85)',
                    borderColor: '#d97706',
                    borderWidth: 1,
                    borderRadius: 4
                });

                // Linea del NETTO (Ricavi - (Costi Generali + Immobilizzazioni))
                const netLabelText = typeof t === 'function' ? (t('comparatoreRicaviCosti.net') || t('speseDettaglio.net') || 'Netto (Ricavi - Costi)') : 'Netto (Ricavi - Costi)';
                const netData = revData.map((rev, mIdx) => {
                    const cOrd = costOrdData[mIdx] || 0;
                    const cImm = costImmData[mIdx] || 0;
                    if (rev === 0 && cOrd === 0 && cImm === 0) return null;
                    return rev - (cOrd + cImm);
                });

                datasets.push({
                    type: 'line',
                    label: `${netLabelText} ${y} (R$)`,
                    data: netData,
                    borderColor: '#6366f1',
                    backgroundColor: '#6366f1',
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#6366f1',
                    pointBorderWidth: 2,
                    fill: false,
                    tension: 0.35,
                    spanGaps: false,
                    order: -1,
                    stacked: false
                });
            } else {
                // Grafico a Linea Singolo Anno
                datasets.push({
                    type: 'line',
                    label: `${revLabelText} ${y} (R$)`,
                    data: revData,
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    borderColor: '#10b981',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#10b981',
                    pointRadius: 4
                });

                datasets.push({
                    type: 'line',
                    label: `${costOrdLabelText} ${y} (R$)`,
                    data: costOrdData,
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    borderColor: '#ef4444',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#ef4444',
                    pointRadius: 4
                });

                datasets.push({
                    type: 'line',
                    label: `${immobLabelText} ${y} (R$)`,
                    data: costImmData,
                    backgroundColor: 'rgba(245, 158, 11, 0.15)',
                    borderColor: '#f59e0b',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#f59e0b',
                    pointRadius: 4
                });
            }
        } else {
            // Confronto Multi-Anno
            const colorSets = [
                {
                    revBg: 'rgba(14, 165, 233, 0.85)',
                    revBorder: '#0ea5e9',
                    costOrdBg: 'rgba(249, 115, 22, 0.85)',
                    costOrdBorder: '#f97316',
                    costImmBg: 'rgba(251, 191, 36, 0.85)',
                    costImmBorder: '#f59e0b',
                    netColor: '#8b5cf6'
                },
                {
                    revBg: 'rgba(16, 185, 129, 0.85)',
                    revBorder: '#10b981',
                    costOrdBg: 'rgba(239, 68, 68, 0.85)',
                    costOrdBorder: '#ef4444',
                    costImmBg: 'rgba(245, 158, 11, 0.85)',
                    costImmBorder: '#d97706',
                    netColor: '#0284c7'
                }
            ];
            const cSet = colorSets[idx % colorSets.length];

            if (chartType === 'bar') {
                datasets.push({
                    type: 'bar',
                    label: `${revLabelText} ${y} (R$)`,
                    data: revData,
                    stack: `ricavi_${y}`,
                    backgroundColor: cSet.revBg,
                    borderColor: cSet.revBorder,
                    borderWidth: 1,
                    borderRadius: 4
                });

                datasets.push({
                    type: 'bar',
                    label: `${costOrdLabelText} ${y} (R$)`,
                    data: costOrdData,
                    stack: `costi_${y}`,
                    backgroundColor: cSet.costOrdBg,
                    borderColor: cSet.costOrdBorder,
                    borderWidth: 1,
                    borderRadius: 0
                });

                datasets.push({
                    type: 'bar',
                    label: `${immobLabelText} ${y} (R$)`,
                    data: costImmData,
                    stack: `costi_${y}`,
                    backgroundColor: cSet.costImmBg,
                    borderColor: cSet.costImmBorder,
                    borderWidth: 1,
                    borderRadius: 4
                });

                const netLabelText = typeof t === 'function' ? (t('comparatoreRicaviCosti.net') || t('speseDettaglio.net') || 'Netto (Ricavi - Costi)') : 'Netto (Ricavi - Costi)';
                const netData = revData.map((rev, mIdx) => {
                    const cOrd = costOrdData[mIdx] || 0;
                    const cImm = costImmData[mIdx] || 0;
                    if (rev === 0 && cOrd === 0 && cImm === 0) return null;
                    return rev - (cOrd + cImm);
                });

                datasets.push({
                    type: 'line',
                    label: `${netLabelText} ${y} (R$)`,
                    data: netData,
                    borderColor: cSet.netColor,
                    backgroundColor: cSet.netColor,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: cSet.netColor,
                    pointBorderWidth: 2,
                    fill: false,
                    tension: 0.35,
                    spanGaps: false,
                    order: -1,
                    stacked: false
                });
            } else {
                datasets.push({
                    type: 'line',
                    label: `${revLabelText} ${y} (R$)`,
                    data: revData,
                    backgroundColor: cSet.revBg.replace('0.85', '0.15'),
                    borderColor: cSet.revBorder,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: cSet.revBorder,
                    pointRadius: 4
                });

                datasets.push({
                    type: 'line',
                    label: `${costOrdLabelText} ${y} (R$)`,
                    data: costOrdData,
                    backgroundColor: cSet.costOrdBg.replace('0.85', '0.15'),
                    borderColor: cSet.costOrdBorder,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: cSet.costOrdBorder,
                    pointRadius: 4
                });

                datasets.push({
                    type: 'line',
                    label: `${immobLabelText} ${y} (R$)`,
                    data: costImmData,
                    backgroundColor: cSet.costImmBg.replace('0.85', '0.15'),
                    borderColor: cSet.costImmBorder,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: cSet.costImmBorder,
                    pointRadius: 4
                });
            }
        }
    });

    speseComparisonChartInstance = new Chart(canvas.getContext('2d'), {
        type: chartType,
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 25, bottom: 5, left: 10, right: 10 } },
            plugins: {
                legend: { display: true, position: 'top', align: 'end' },
                datalabels: {
                    display: function(ctx) {
                        const val = ctx.dataset.data[ctx.dataIndex];
                        return val !== null && val !== undefined && val !== 0;
                    },
                    anchor: 'end',
                    align: 'top',
                    color: '#475569',
                    font: { weight: 'bold', size: 9 },
                    formatter: function(value) {
                        if (!value || value === 0) return '';
                        const sign = value < 0 ? '-' : '';
                        const abs = Math.abs(value);
                        if (abs >= 1000000) return sign + (abs / 1000000).toFixed(1) + 'M';
                        if (abs >= 1000) return sign + (abs / 1000).toFixed(0) + 'k';
                        return sign + abs.toFixed(0);
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            if (ctx.raw === null || ctx.raw === undefined) return null;
                            return ctx.dataset.label + ': ' + formatCostiCurrency(ctx.raw, 0);
                        }
                    }
                }
            },
            scales: {
                x: {
                    stacked: chartType === 'bar',
                    grid: { display: false }
                },
                y: {
                    stacked: chartType === 'bar',
                    beginAtZero: true,
                    grace: '15%',
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        callback: function(v) {
                            const sign = v < 0 ? '-' : '';
                            const abs = Math.abs(v);
                            if (abs >= 1000000) return sign + 'R$ ' + (abs / 1000000).toFixed(1) + 'M';
                            if (abs >= 1000) return sign + 'R$ ' + (abs / 1000).toFixed(0) + 'k';
                            return sign + 'R$ ' + abs;
                        }
                    }
                }
            }
        }
    });
};

window.changeSpeseComparisonChartType = function(type) {
    if (speseComparisonChartInstance) {
        window.drawSpeseComparisonChart();
    }
};

// --- LOGICA VISIBILITA' MENU (User View / Admin View) ---
window.pageVisibility = {};
window.isAdminInUserView = false;

window.updateSidebarVisibilityUI = function() {
    const isUser = currentUserRole === 'USER' || window.isAdminInUserView;
    const isRealAdmin = currentUserRole === 'ADMIN';
    
    document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach(item => {
        const pageKey = item.getAttribute('data-view');
        
        // Ignoriamo le viste di sistema o esclusive admin per evitare occhietti vagabondi
        if (['welcome-view', 'input-view', 'settings-view', 'users-view'].includes(pageKey)) return;
        
        // Wrap se non già wrappato
        if (!item.parentElement.classList.contains('nav-item-wrapper')) {
            const wrapper = document.createElement('div');
            wrapper.className = 'nav-item-wrapper';
            wrapper.style.display = 'flex';
            wrapper.style.justifyContent = 'space-between';
            wrapper.style.alignItems = 'center';
            item.parentNode.insertBefore(wrapper, item);
            wrapper.appendChild(item);
        }
        
        const wrapper = item.parentElement;
        
        // Rimuoviamo vecchi bottoni occhio
        let oldBtn = wrapper.querySelector('.nav-eye-btn');
        if (oldBtn) oldBtn.remove();
        
        if (isUser) {
            // Modalità Utente: mostra solo le voci visibili
            const isVisible = (window.pageVisibility[pageKey] !== false);
            wrapper.style.display = isVisible ? 'flex' : 'none';
        } else {
            // Modalità Admin: mostra tutto, con occhio a fianco
            wrapper.style.display = 'flex';
            
            const btn = document.createElement('button');
            btn.className = 'nav-eye-btn';
            btn.setAttribute('data-page', pageKey);
            btn.style.cssText = 'background:none; border:none; padding:4px 8px; cursor:pointer; font-size:1.1rem; border-radius:4px; margin-left: 5px;';
            
            const isVisible = (window.pageVisibility[pageKey] !== false);
            if (isVisible) {
                btn.style.color = '#10b981';
                btn.innerHTML = '<i class="ph ph-eye"></i>';
                btn.title = 'Visibile (Clicca per nascondere)';
            } else {
                btn.style.color = '#ef4444';
                btn.innerHTML = '<i class="ph ph-eye-slash"></i>';
                btn.title = 'Nascosto (Clicca per mostrare)';
            }
            
            btn.onclick = (e) => window.togglePageVisibility(pageKey, e);
            wrapper.appendChild(btn);
        }
    });
    
    // Gestione del bottone "Passa a VISTA UTENTE / Torna a VISTA ADMIN"
    const sidebarNav = document.querySelector('.sidebar-nav');
    if (sidebarNav) {
        let toggleBtn = sidebarNav.querySelector('#btn-toggle-view');
        if (isRealAdmin) {
            if (!toggleBtn) {
                toggleBtn = document.createElement('a');
                toggleBtn.href = '#';
                toggleBtn.id = 'btn-toggle-view';
                toggleBtn.className = 'nav-item';
                toggleBtn.style.cssText = 'margin-top: 1rem; border: 1px dashed #f59e0b; color: #f59e0b; justify-content: center;';
                toggleBtn.onclick = (e) => window.toggleAdminUserView(e);
                
                // Inseriamo prima dell'ultimo elemento (Logout)
                const navItemsArray = Array.from(sidebarNav.querySelectorAll('.nav-item'));
                const logoutBtn = navItemsArray.find(el => el.id === 'nav-logout');
                if (logoutBtn) {
                    sidebarNav.insertBefore(toggleBtn, logoutBtn.parentElement || logoutBtn);
                } else {
                    sidebarNav.appendChild(toggleBtn);
                }
            }
            
            toggleBtn.style.display = 'flex';
            if (window.isAdminInUserView) {
                toggleBtn.innerHTML = `<i class="ph ph-arrows-left-right"></i> <span>${t('nav.adminView') || 'Torna a VISTA ADMIN'}</span>`;
            } else {
                toggleBtn.innerHTML = `<i class="ph ph-arrows-left-right"></i> <span>${t('nav.userView') || 'Passa a VISTA UTENTE'}</span>`;
            }
        } else if (toggleBtn) {
            toggleBtn.style.display = 'none';
        }
    }
};

window.togglePageVisibility = async function(pageKey, e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    const isVisible = (window.pageVisibility[pageKey] !== false);
    window.pageVisibility[pageKey] = !isVisible; // Toggle
    
    window.updateSidebarVisibilityUI();
    
    // Salva tramite la funzione di salvataggio layout
    window.publishLayoutToGitHub(true);
};

window.toggleAdminUserView = function(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    window.isAdminInUserView = !window.isAdminInUserView;
    window.updateSidebarVisibilityUI();
    
    // Mostra/Nascondi tool admin durante la simulazione
    const navSettings = document.getElementById('nav-settings');
    const navUsers = document.getElementById('nav-users');
    const navLayout = document.getElementById('nav-layout-toggle');
    
    if (window.isAdminInUserView) {
        if (navSettings) navSettings.style.display = 'none';
        if (navUsers) navUsers.style.display = 'none';
        if (navLayout) navLayout.style.display = 'none';
        
        // Forza click su welcome-view se simuliamo l'utente (che va alla welcome-view all'accesso)
        const welcomeBtn = document.querySelector('.nav-item[data-view="welcome-view"]');
        if (welcomeBtn) welcomeBtn.click();
    } else {
        if (navSettings) navSettings.style.display = 'flex';
        if (navUsers) navUsers.style.display = 'flex';
        if (navLayout) navLayout.style.display = 'flex';
        
        // Ritorno alla dashboard
        const dashBtn = document.querySelector('.nav-item[data-view="dashboard-view"]');
        if (dashBtn) dashBtn.click();
    }
};

// Applica visibilita' all'avvio (se gia' loggati)
setTimeout(window.updateSidebarVisibilityUI, 1000);

// Applica visibilita' dopo il login
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', () => {
                setTimeout(window.updateSidebarVisibilityUI, 500);
            });
        }
    }, 500);
});

/**
 * Hard Refresh - resetta i filtri anni al default "ultimi 5 anni"
 * e ricarica la pagina. Non tocca dati, lingua, e layout admin.
 */
window.hardRefreshApp = function() {
    // Keys da preservare SEMPRE
    const PRESERVE_KEYS = [
        'sombra_spa_users',      // credenziali utenti
        'sombra_github_token',   // token GitHub API
        'sombra_spa_db',         // dati finanziari principali
        'sombra_costi_data',     // dati costi
        'app_lang',              // lingua utente (persiste tra sessioni)
        'local_layout_config',   // layout admin (ricaricato da GitHub all'avvio)
    ];

    // Rimuove SOLO i filtri anni nascosti per utente
    // Al riavvio tornerà il default "ultimi 5 anni"
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (key.startsWith('sombra_spa_hidden_years_')) {
            keysToRemove.push(key);
            continue;
        }
        if (key.startsWith('sombra_') && !PRESERVE_KEYS.includes(key)) {
            keysToRemove.push(key);
        }
    }

    keysToRemove.forEach(k => localStorage.removeItem(k));

    // Ricarica: bootApp ricaricherà layout da GitHub, dati dal preload
    window.location.reload(true);
};

window.goToDettaglioRicavi = function() {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
        section.style.display = '';
    });
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    const targetSection = document.getElementById('table-view');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    const mainFilters = document.getElementById('year-filters');
    const costiFilters = document.getElementById('costi-year-filters');
    const btn1 = document.getElementById('restoreYearsBtnTop');
    const btn2 = document.getElementById('toggle-multi-select');
    if (mainFilters) mainFilters.style.display = 'flex';
    if (costiFilters) costiFilters.style.display = 'none';
    if (btn1) btn1.style.display = 'inline-block';
    if (btn2) btn2.style.display = 'inline-block';
    
    if (typeof updateTable === 'function') updateTable();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.goToDashboard = function() {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
        section.style.display = '';
    });
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    const dashNav = document.getElementById('nav-dashboard') || document.querySelector('.nav-item[data-view="dashboard-view"]');
    if (dashNav) {
        dashNav.classList.add('active');
    }
    
    const dashSection = document.getElementById('dashboard-view');
    if (dashSection) {
        dashSection.classList.add('active');
    }
    
    const mainFilters = document.getElementById('year-filters');
    const costiFilters = document.getElementById('costi-year-filters');
    const btn1 = document.getElementById('restoreYearsBtnTop');
    const btn2 = document.getElementById('toggle-multi-select');
    if (mainFilters) mainFilters.style.display = 'flex';
    if (costiFilters) costiFilters.style.display = 'none';
    if (btn1) btn1.style.display = 'inline-block';
    if (btn2) btn2.style.display = 'inline-block';
    
    if (typeof updateDashboard === 'function') updateDashboard();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

