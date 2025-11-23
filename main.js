import { Store } from './store.js';
import { UI } from './ui.js';
import { TTS, SFX } from './audio.js';
import { DysEngine } from './config.js';
import { Games } from './games.js';
import { AquariumEngine } from './aquarium.js';
import { DATA } from './data.js';

// EXPOSITION GLOBALE (ESSENTIEL pour les onclick dans le HTML)
window.Store = Store;
window.TTS = TTS;
window.Games = Games;
window.App = null; // On réserve la place

const App = {
    session: { active: false, queue: [], total: 0 }, 
    activeGameKey: null, 
    timer: null,

    init: () => {
        console.log("Démarrage de Super DYS World 10.0...");
        Store.init();
        TTS.init();
        UI.init();
        UI.updateHeader();
        
        App.goHome();
        
        App.timer = setInterval(() => {
            Store.checkStatus();
            if(document.getElementById('hunger-fill')) {
                UI.updateHungerBar();
            }
            const elBar = document.getElementById('hunger-fill');
            if(Store.data.isSick && elBar && !elBar.innerText.includes("MALADE")) {
                App.goToAquarium(); 
            }
        }, 1000);
    },

    btn: (i,t,a,c) => `<button onclick="window.App.playGame('${a}')" class="glass-panel btn-action p-4 rounded-2xl text-center hover:bg-${c}-50 border-b-4 border-${c}-200 group flex flex-col items-center gap-2"><div class="text-4xl group-hover:scale-110 transition filter drop-shadow-sm">${i}</div><div class="font-bold text-slate-600 text-sm group-hover:text-${c}-600">${t}</div></button>`,

    goHome: () => {
        App.session.active = false; 
        App.activeGameKey = null;
        if(AquariumEngine.active) AquariumEngine.stop();
        document.getElementById('session-progress-container').classList.add('hidden');
        
        // --- CORRECTION DYNAMIQUE ---
        // On compte le nombre de jeux disponibles dans l'objet Games
        const totalGames = Object.keys(Games).length;
        // On multiplie par 2 car le parcours fait 2 tours
        const totalExercises = totalGames * 2;
        
        UI.render(`
            <div class="flex flex-col gap-6 animate__animated animate__fadeIn pb-10">
                <div class="bg-white p-1 rounded-[2.5rem] shadow-xl border-4 border-indigo-100 transform hover:scale-[1.01] transition duration-300">
                    <button onclick="window.App.startCycle()" class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-[2.3rem] relative overflow-hidden group text-left">
                        <div class="absolute top-0 right-0 opacity-10 text-9xl transform translate-x-10 -translate-y-4 group-hover:rotate-12 transition">🚀</div>
                        <div class="relative z-10">
                            <div class="flex items-center gap-3 mb-2">
                                <span class="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Recommandé</span>
                            </div>
                            <h2 class="text-3xl font-bold font-comic mb-1">Démarrer le Parcours</h2>
                            <!-- Affichage dynamique du nombre d'exercices -->
                            <p class="text-indigo-100 font-medium opacity-90">Série de ${totalExercises} exercices (2 de chaque).</p>
                        </div>
                    </button>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    ${App.btn('⌨️','Copie','typing','blue')} ${App.btn('📝','Dictée','audioDictation','cyan')}
                    ${App.btn('🧐','Grammaire','grammar','indigo')} ${App.btn('🗣️','Verbes','conjugation','emerald')}
                    ${App.btn('🧩','Puzzle','puzzle','purple')} ${App.btn('👂','Sons','confusion','pink')}
                    ${App.btn('🧮','Calcul','math','green')} ${App.btn('⚡','Flash','flash','orange')}
                    ${App.btn('🏗️','Syntaxe','syntax','teal')} ${App.btn('📏','Mesures','conversion','red')}
                </div>
                <div class="mt-2" onclick="window.App.goToAquarium()">
                    <div class="bg-gradient-to-r from-cyan-600 to-blue-700 p-5 rounded-3xl text-white shadow-lg cursor-pointer flex items-center justify-between hover:shadow-2xl transition transform hover:-translate-y-1 border-4 border-cyan-200/30">
                        <div class="flex items-center gap-5"><div class="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm">🐠</div><div><h3 class="font-bold text-xl font-comic">Mon Aquarium 3D</h3><p class="text-blue-100 text-sm">Détente & Boutique</p></div></div>
                        <div class="flex flex-col items-center gap-1"><div class="text-3xl animate-bounce">🎁</div><span class="text-[10px] font-bold uppercase bg-white/20 px-2 py-0.5 rounded">Ouvrir</span></div>
                    </div>
                </div>
            </div>
        `);
        TTS.speak("Bonjour ! Prêt à jouer ?");
    },

    playGame: (key) => { 
        if(App.activeGameKey && Games[App.activeGameKey]) Games[App.activeGameKey].stop(); 
        App.activeGameKey = key; 
        Games[key].start(); 
    },

    startCycle: () => { 
        SFX.play('click'); 
        App.session.active = true; 
        
        if(App.activeGameKey) Games[App.activeGameKey].stop(); 
        App.activeGameKey = null; 
        
        // On récupère DYNAMIQUEMENT toutes les clés disponibles dans Games
        const allGames = Object.keys(Games);
        
        // On mélange et on crée la file d'attente (2 tours pour chaque jeu)
        // C'est ici que sont générés les "20" éléments (10 jeux * 2)
        App.session.queue = DysEngine.shuffle([...allGames, ...allGames]); 
        App.session.total = App.session.queue.length; 
        
        document.getElementById('session-progress-container').classList.remove('hidden'); 
        App.nextStep(); 
    },

    nextStep: () => { 
        if(App.activeGameKey) Games[App.activeGameKey].stop(); 
        
        if(App.session.queue.length === 0) { 
            App.finishCycle(); 
            return; 
        } 
        
        const k = App.session.queue.shift(); 
        App.activeGameKey = k; 
        
        const cur = App.session.total - App.session.queue.length; 
        document.getElementById('session-bar').style.width = `${(cur / App.session.total) * 100}%`; 
        document.getElementById('session-step-text').innerText = `${cur} / ${App.session.total}`; 
        
        Games[k].start(); 
    },

    finishCycle: () => { 
        App.session.active = false; 
        document.getElementById('session-progress-container').classList.add('hidden'); 
        SFX.play('success'); 
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } }); 
        
        UI.render(`<div class="flex flex-col items-center justify-center h-full animate__animated animate__zoomIn"><div class="text-9xl mb-6 animate-bounce">🏆</div><h2 class="text-4xl font-bold text-indigo-800 mb-2 font-comic">Parcours Terminé !</h2><p class="text-slate-500 mb-8 text-lg">Tu as super bien travaillé.</p><button onclick="window.Store.addPoints(50); window.App.goHome()" class="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold text-xl shadow-xl hover:bg-indigo-700 hover:scale-105 transition flex items-center gap-3"><span>Récupérer 50</span> <span class="text-2xl">🐚</span></button></div>`); 
        TTS.speak("Bravo ! 50 coquillages pour toi."); 
    },

    goToAquarium: () => { 
        if(App.activeGameKey) Games[App.activeGameKey].stop(); 
        SFX.play('bubble'); 
        const inv = Store.data.inventory; 
        
        const PotionItem = { id: 'potion', name: "Potion Magique", icon: "🧪", price: 120, type: 'special' };
        
        const displayShop = [PotionItem, ...DATA.shop].sort((a, b) => {
            if (a.id === 'potion') return -1;
            if (b.id === 'potion') return 1;
            if (a.type !== b.type) {
                return a.type === 'fish' ? -1 : 1;
            }
            return a.price - b.price;
        });

        let h = displayShop.map(i => { 
            const count = inv.filter(x => x === i.id).length; 
            const canBuy = Store.data.points >= i.price; 
            const cl = canBuy ? 'bg-white border-amber-300 cursor-pointer hover:scale-105 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-50 grayscale'; 
            const action = canBuy ? `onclick="window.App.buyItem('${i.id}', ${i.price})"` : '';
            
            let specialBadge = ''; 
            if (i.id === 'potion' && Store.data.isSick) specialBadge = `<div class="absolute top-0 right-0 bg-red-500 text-white text-[8px] px-2 py-1 font-bold rounded-bl animate-pulse">URGENT</div>`;
            
            return `<div ${action} class="border-2 rounded-xl p-2 flex flex-col items-center justify-between transition ${cl} h-[100px] relative overflow-hidden">${specialBadge}${count > 0 && i.type!=='special' ? `<div class="absolute top-0 right-0 bg-emerald-200 text-emerald-800 text-[8px] px-1 font-bold rounded-bl">x${count}</div>` : ''}<div class="text-3xl mt-1">${i.icon}</div><div class="text-center w-full"><div class="font-bold text-[10px] truncate text-slate-600">${i.name}</div><div class="text-xs font-bold text-amber-600">🐚 ${i.price}</div></div></div>`; 
        }).join(''); 

        UI.render(`
        <div class="flex flex-col gap-4 animate__animated animate__fadeIn h-full">
            <div class="flex justify-between items-center shrink-0"><h2 class="text-2xl font-bold text-slate-700 font-comic">🌊 Mon Océan</h2><button onclick="window.App.goHome()" class="bg-slate-200 px-4 py-2 rounded-full font-bold hover:bg-slate-300 text-sm text-slate-600">⬅ Retour</button></div>
            <div class="w-full bg-slate-200 rounded-full h-4 border border-slate-300 relative overflow-hidden shadow-inner"><div id="hunger-fill" class="h-full transition-all duration-1000 ease-linear w-full bg-green-400"></div><div id="hunger-text" class="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-600 uppercase tracking-wider">Chargement...</div></div>
            <div id="aquarium-viewport" class="group relative rounded-2xl border-4 border-slate-100 shadow-lg overflow-hidden bg-blue-300"><div class="absolute top-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-blue-600 z-10 pointer-events-none">👆 Touche l'eau !</div></div>
            <div class="glass-panel p-4 rounded-2xl shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] flex-1 min-h-0 flex flex-col"><h3 class="font-bold text-lg text-slate-600 mb-2 flex items-center gap-2">🛍️ Boutique <span class="text-xs font-normal text-slate-400">(Dépense tes coquillages)</span></h3><div class="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 overflow-y-auto pr-1 pb-2 scrollbar-thin">${h}</div></div>
        </div>`); 
        
        setTimeout(() => { 
            AquariumEngine.start('aquarium-viewport'); 
            UI.updateHungerBar(); 
        }, 50); 
    },

    buyItem: (id, price) => { 
        if(Store.buy(id, price)) { 
            SFX.play('success'); 
            if (id === 'potion') { 
                TTS.speak("Poissons guéris !"); 
                alert("✨ La potion a fonctionné !"); 
            } else { 
                TTS.speak("Acheté !"); 
            }
            App.goToAquarium(); 
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } }); 
        } 
    }
};

window.App = App;
document.addEventListener('DOMContentLoaded', App.init);