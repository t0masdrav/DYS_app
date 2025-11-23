import { GAME_CONFIG } from './config.js';
import { DATA } from './data.js';
import { UI } from './ui.js';

export const Store = {
    // Suppression de 'wordStats' dans les données
    data: { 
        points: 0, xp: 0, inventory: [],
        deathTime: Date.now() + GAME_CONFIG.MAX_LIFE_MS, 
        isSick: false
    },
    
    init: () => { 
        try { 
            const s = localStorage.getItem('superDys_v9_final'); 
            if (s) { 
                const parsed = JSON.parse(s);
                Store.data.points = parsed.points || 0;
                Store.data.xp = parsed.xp || 0;
                Store.data.inventory = parsed.inventory || [];
                // On ne charge plus wordStats ici
                
                const maxPossible = Date.now() + GAME_CONFIG.MAX_LIFE_MS;
                if (!parsed.deathTime || parsed.deathTime > maxPossible) {
                    Store.data.deathTime = maxPossible;
                } else {
                    Store.data.deathTime = parsed.deathTime;
                }
                Store.data.isSick = parsed.isSick || false;
            }
        } catch(e) { console.error("Erreur Store:", e); } 
    },

    save: () => { 
        localStorage.setItem('superDys_v9_final', JSON.stringify(Store.data)); 
        UI.updateHeader(); 
        if(typeof UI.updateHungerBar === 'function') UI.updateHungerBar(); 
    },

    reset: () => { 
        if(confirm("⚠️ ATTENTION : RESET TOTAL !\n\nCela va TOUT effacer (Poissons, XP, Argent).\nVeux-tu vraiment recommencer à zéro ?")) { 
            // 1. Suppression du localStorage
            localStorage.removeItem('superDys_v9_final');
            
            // 2. Reset des données en mémoire immédiatement (sans wordStats)
            Store.data = { 
                points: 0, xp: 0, inventory: [],
                deathTime: Date.now() + GAME_CONFIG.MAX_LIFE_MS, 
                isSick: false
            };
            
            // 3. Mise à jour de l'UI
            UI.updateHeader();
            if(typeof UI.updateHungerBar === 'function') UI.updateHungerBar();
            
            // 4. Rechargement forcé
            window.location.reload();
        } 
    },

    // J'ai supprimé la fonction recordResult ici

    addPoints: (n) => { 
        Store.data.points += n; 
        Store.data.xp += n; 
        Store.save(); 
        UI.animPoints(); 
    },
    
    checkStatus: () => {
        const now = Date.now();
        if (now >= Store.data.deathTime) {
            if (!Store.data.isSick && Store.data.inventory.length > 0) {
                Store.triggerTragedy();
            }
        }
    },

    triggerTragedy: () => {
        let richItems = Store.data.inventory.map(id => DATA.shop.find(item => item.id === id)).filter(x=>x);
        if(richItems.length === 0) return;
        richItems.sort((a, b) => b.price - a.price); 
        
        const victim = richItems[0];
        const index = Store.data.inventory.indexOf(victim.id);
        if (index > -1) Store.data.inventory.splice(index, 1);
        
        Store.data.isSick = true;
        Store.save();
        alert(`⚠️ CATASTROPHE !\n\nL'aquarium n'a pas été nourri à temps.\nLe ${victim.name} est parti...\nLes autres sont tombés malades.`);
    },

    feed: () => {
        if (Store.data.isSick) return false; 
        if (Store.data.points >= 1) {
            Store.data.points -= 1;
            const now = Date.now();
            const maxTime = now + GAME_CONFIG.MAX_LIFE_MS; 
            let base = Math.max(Store.data.deathTime, now);
            let next = base + GAME_CONFIG.FEED_BONUS_MS; 
            
            if (next > maxTime) next = maxTime; 
            
            Store.data.deathTime = next;
            Store.save();
            return true;
        }
        return false;
    },

    buyPotion: () => {
        if (Store.data.points >= GAME_CONFIG.POTION_PRICE) {
            Store.data.points -= GAME_CONFIG.POTION_PRICE;
            Store.data.isSick = false;
            Store.data.deathTime = Date.now() + GAME_CONFIG.MAX_LIFE_MS; 
            Store.save();
            return true;
        }
        return false;
    },

    buy: (id, p) => { 
        if (id === 'potion') return Store.buyPotion();
        if (Store.data.points >= p) { 
            Store.data.points -= p; 
            Store.data.inventory.push(id); 
            Store.save(); 
            return true; 
        } 
        return false; 
    }
};