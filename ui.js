import { Store } from './store.js';
import { GAME_CONFIG } from './config.js';

export const UI = {
    container: null,
    
    init: () => { 
        UI.container = document.getElementById('app-container'); 
    },
    
    render: (html) => { 
        // On s'assure que le conteneur est prêt
        if(!UI.container) UI.container = document.getElementById('app-container');
        if(UI.container) UI.container.innerHTML = html; 
    },
    
    updateHeader: () => { 
        const elScore = document.getElementById('wallet-score');
        const elXp = document.getElementById('footer-xp');
        if(elScore) elScore.innerText = Store.data.points; 
        if(elXp) elXp.innerText = `XP: ${Store.data.xp}`;
    },
    
    updateHungerBar: () => {
        const el = document.getElementById('hunger-fill');
        const txt = document.getElementById('hunger-text'); 
        if(!el) return;

        if(Store.data.isSick) {
            el.style.width = '100%'; 
            el.style.backgroundColor = '#ef4444'; 
            if(txt) txt.innerText = "MALADES ! URGENT !";
        } else {
            const now = Date.now();
            const left = Math.max(0, Store.data.deathTime - now);
            const pct = (left / GAME_CONFIG.MAX_LIFE_MS) * 100;
            
            el.style.width = `${pct}%`;
            
            if(pct > 50) el.style.backgroundColor = '#4ade80'; 
            else if(pct > 20) el.style.backgroundColor = '#fbbf24'; 
            else el.style.backgroundColor = '#f87171'; 
            
            if (GAME_CONFIG.MAX_LIFE_MS < 3600000) {
                const secLeft = Math.ceil(left / 1000);
                if(txt) txt.innerText = `Énergie : ${secLeft}s`;
            } else {
                const hoursLeft = Math.ceil(left / 3600000);
                if(txt) txt.innerText = `Énergie : ${hoursLeft}h`;
            }
        }
    },
    
    animPoints: () => { 
        const el = document.getElementById('wallet-score'); 
        if(!el) return;
        el.parentElement.classList.add('scale-125', 'bg-yellow-100'); 
        setTimeout(() => { 
            el.parentElement.classList.remove('scale-125', 'bg-yellow-100'); 
            UI.updateHeader(); 
        }, 300); 
    },
    
    showSuccessFeedback: (callback) => { 
        const d = document.createElement('div'); 
        d.className = "fixed inset-0 flex items-center justify-center z-[100] bg-black/20 backdrop-blur-sm"; 
        d.innerHTML = `<div class="bg-white border-b-8 border-green-200 p-8 rounded-[3rem] shadow-2xl flex flex-col items-center animate__animated animate__elasticIn"><div class="text-7xl mb-4 animate-bounce">⭐</div><h3 class="text-4xl font-bold text-green-600 font-comic mb-2">Bravo !</h3><div class="bg-amber-100 text-amber-800 px-4 py-2 rounded-full font-bold text-xl border-2 border-amber-300 mt-2 flex items-center gap-2"><span>+5</span> <span>🐚</span></div></div>`; 
        document.body.appendChild(d); 
        
        setTimeout(() => { 
            d.classList.add('animate__zoomOut'); 
            setTimeout(()=> { 
                d.remove(); 
                if(callback) callback(); 
            }, 300); 
        }, 1500); 
    }
};