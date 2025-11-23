import { Store } from './store.js';
import { UI } from './ui.js';
import { SFX, TTS } from './audio.js';
import { DysEngine } from './config.js';
import { DATA } from './data.js';

// Helper simplifié : Hasard Pur
const EngineHelper = {
    getWeightedWord: () => { 
        const l = DATA.vocabulary; 
        return l[Math.floor(Math.random() * l.length)]; 
    }
};

export class GameBase {
    constructor(id, name, color) { this.id = id; this.name = name; this.color = color; this.activeData = null; }
    
    wrapUI(content) { 
        const nav = window.App.session.active ? '' : `<button onclick="window.App.goHome()" class="text-slate-400 hover:text-slate-600 font-bold text-sm flex items-center gap-1"><span>⬅</span> Retour</button>`; 
        const nextBtn = window.App.session.active 
            ? `<button onclick="window.App.nextStep()" class="mt-auto mb-4 text-slate-300 text-xs font-bold hover:text-slate-500 uppercase tracking-widest">Passer >></button>` 
            : `<div class="mt-auto mb-4 h-4"></div>`; 

        return `<div class="flex flex-col items-center gap-4 animate__animated animate__fadeIn h-full relative w-full">
            <div class="w-full flex justify-between items-center h-8">
                ${nav}
                <div class="flex items-center gap-2 ml-auto">
                    <span class="bg-${this.color}-100 text-${this.color}-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">${this.name}</span>
                </div>
            </div>
            ${content}
            ${nextBtn}
        </div>`; 
    }

    start() { console.log(`Starting ${this.name}`); }
    stop() {}
    
    // Gestion centralisée du SUCCÈS
    check(success) { 
        if(success) { 
            SFX.play('success'); 
            Store.addPoints(5); 
            confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 }, colors: ['#4ade80', '#facc15'] }); 
            UI.showSuccessFeedback(() => { 
                if(window.App.session.active) window.App.nextStep(); 
                else this.start(); 
            }); 
        } 
        // Note : Si échec, on ne fait rien ici car on utilise désormais fail() explicitement
    }

    // NOUVEAU : Gestion centralisée de l'ÉCHEC (Code propre)
    // On passe les éléments HTML qui doivent "clignoter" ou "trembler"
    fail(elements = []) {
        SFX.play('error');
        
        // S'assure que c'est un tableau
        if (!Array.isArray(elements)) elements = [elements];

        elements.forEach(el => {
            if(!el) return;
            
            // On ajoute une animation de secousse (shake) et la couleur rouge
            // 'animate__headShake' vient de la librairie Animate.css déjà incluse
            el.classList.add('animate__animated', 'animate__headShake', 'bg-red-100', 'border-red-400', 'text-red-600');
            
            // On retire les classes après l'animation (500ms) pour qu'on puisse rejouer l'erreur
            setTimeout(() => {
                el.classList.remove('animate__animated', 'animate__headShake', 'bg-red-100', 'border-red-400', 'text-red-600');
            }, 500);
        });
    }
}

class SequenceGame extends GameBase {
    constructor(id, name, color, type) { super(id, name, color); this.type = type; this.pool = []; this.answer = []; this.targetStr = ""; }
    initGame(targetItems, poolItems) { this.targetStr = targetItems.join(this.type === 'word' ? ' ' : ''); this.targetLen = targetItems.length; this.answer = []; this.pool = poolItems.map(val => ({ val, used: false })); this.drawLayout(); this.updateUI(); }
    
    drawLayout() { 
        const label = this.name === 'Syntaxe' ? 'Construis la phrase' : 'Recompose le mot'; 
        // UPDATE : Suppression du bouton "Recommencer"
        const html = `
        <div class="bg-white p-4 md:p-8 rounded-[2rem] shadow-xl border-4 border-${this.color}-100 w-full text-center flex flex-col h-full">
            <div class="flex items-center justify-center gap-3 mb-6">
                <p class="text-slate-400 text-xs font-bold uppercase tracking-widest">${label}</p>
                <button onclick="window.TTS.speak(window.Games.${this.id}.targetStr)" class="bg-indigo-100 text-indigo-600 rounded-full p-2 hover:scale-110 transition shadow-sm">🔊</button>
            </div>
            <div id="game-answer-zone" class="min-h-[80px] bg-slate-100 rounded-xl p-4 mb-6 flex flex-wrap gap-2 justify-center items-center border-2 border-dashed border-slate-300 transition-colors"></div>
            <div id="game-pool-zone" class="flex flex-wrap gap-3 justify-center content-start flex-1"></div>
        </div>`; 
        UI.render(this.wrapUI(html)); 
    }

    updateUI() { const az = document.getElementById('game-answer-zone'); const pz = document.getElementById('game-pool-zone'); if(!az || !pz) return; const btnBase = `min-w-[3rem] px-4 py-2 text-xl font-bold rounded-xl border-b-4 transition-all flex items-center justify-center`; if(this.answer.length === 0) az.innerHTML = `<span class="text-slate-400 italic text-sm pointer-events-none">Clique sur les éléments...</span>`; else az.innerHTML = this.answer.map((it, i) => `<button onclick="window.Games.${this.id}.moveToPool(${i})" class="${btnBase} bg-${this.color}-100 border-${this.color}-200 text-${this.color}-800 shadow-sm hover:bg-red-100 hover:text-red-600 hover:border-red-200 animate__animated animate__fadeInDown fast-anim">${it.val}</button>`).join(''); pz.innerHTML = this.pool.map((it, i) => { if (it.used) return `<button class="${btnBase} invisible pointer-events-none">${it.val}</button>`; return `<button onclick="window.Games.${this.id}.moveToAnswer(${i})" class="${btnBase} bg-white border-slate-200 text-slate-700 shadow-sm hover:bg-${this.color}-50 hover:border-${this.color}-300 hover:text-${this.color}-600 active:border-b-0 active:translate-y-1">${it.val}</button>`; }).join(''); }
    moveToAnswer(i) { this.pool[i].used = true; this.answer.push({ val: this.pool[i].val, poolIdx: i }); this.updateUI(); this.checkWin(); }
    moveToPool(i) { const origin = this.answer[i].poolIdx; this.pool[origin].used = false; this.answer.splice(i, 1); this.updateUI(); }
    
    checkWin() { 
        const cur = this.answer.map(a => a.val).join(this.type === 'word' ? ' ' : ''); 
        if (cur === this.targetStr) { 
            TTS.speak(this.targetStr); 
            this.check(true); 
        } else if (this.answer.length === this.targetLen) { 
            // UPDATED : Utilisation de la méthode centralisée
            const zone = document.getElementById('game-answer-zone');
            this.fail(zone);
        } 
    }
}

class InputGame extends GameBase {
    constructor(id, name, color, inputType='text') { super(id, name, color); this.inputType = inputType; }
    renderInputUI(mainContent, placeholder, extraContent='') { const html = `<div class="bg-white p-8 rounded-[2rem] shadow-xl border-4 border-${this.color}-100 w-full text-center"><div class="mb-8">${mainContent}</div><input type="${this.inputType}" id="inp-${this.id}" class="w-full text-center text-4xl p-4 border-b-4 border-slate-300 bg-slate-50 rounded-xl font-mono uppercase focus:border-${this.color}-500 focus:outline-none transition placeholder-slate-300" placeholder="${placeholder}" autocomplete="off" oninput="window.Games.${this.id}.checkInput(this)">${extraContent}</div>`; UI.render(this.wrapUI(html)); setTimeout(() => document.getElementById(`inp-${this.id}`)?.focus(), 300); }
    checkInput(el) { if(el.value.toUpperCase() === this.activeData.toString().toUpperCase()) { this.check(true); } } 
}

class ChoiceGame extends GameBase {
    constructor(id, name, color) { super(id, name, color); }
    // Note : J'ai ajouté `this` dans le onclick pour pouvoir cibler le bouton qui a été cliqué
    renderChoiceUI(mainContent, options, gridCols=1) { const html = `<div class="bg-white p-6 rounded-[2rem] shadow-xl border-4 border-${this.color}-100 w-full text-center"><div class="mb-8 text-2xl font-dys leading-relaxed">${mainContent}</div><div class="grid grid-cols-${gridCols} gap-3">${options.map(o => `<button onclick="window.Games.${this.id}.verify('${o}', this)" class="btn-action bg-slate-50 border-b-4 border-slate-200 py-3 rounded-xl font-bold text-lg text-slate-600 hover:bg-${this.color}-50 hover:text-${this.color}-600 hover:border-${this.color}-300 transition">${o}</button>`).join('')}</div></div>`; UI.render(this.wrapUI(html)); }
}

class ConjugationGame extends GameBase {
    constructor() { super('conjugation', 'Verbes', 'emerald'); this.selection = { pronom: null, verb: null }; }
    
    start() {
        this.activeData = DATA.generateVerbQuestion();
        this.selection = { pronom: null, verb: null };
        const optsPronom = DysEngine.shuffle(this.activeData.options.pronoms);
        const optsVerb = DysEngine.shuffle(this.activeData.options.verbs);

        const html = `
            <div class="bg-white p-2 rounded-[2rem] shadow-xl border-4 border-emerald-100 w-full flex flex-col h-full overflow-hidden">
                <div class="bg-emerald-50 p-4 rounded-t-3xl border-b-2 border-emerald-100 text-center">
                    <p class="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Mission</p>
                    <p class="text-sm text-slate-700 leading-snug">
                        Conjugue à la <span class="font-bold text-emerald-700">${this.activeData.instruction.person}</span><br>
                        le verbe <span class="font-bold text-emerald-700 uppercase">${this.activeData.instruction.verb}</span> au <span class="font-bold text-emerald-700 uppercase">${this.activeData.instruction.tense}</span>.
                    </p>
                </div>
                <div class="flex-1 flex flex-col items-center justify-center p-4 bg-slate-50/50">
                    <div class="flex flex-wrap items-center justify-center gap-2 text-xl md:text-2xl w-full">
                        <div id="slot-pronom" class="bg-white border-2 border-dashed border-slate-300 rounded-lg px-4 py-2 text-slate-400 min-w-[60px] text-center transition-all">...</div>
                        <div id="slot-verb" class="bg-white border-2 border-dashed border-slate-300 rounded-lg px-4 py-2 text-slate-400 min-w-[100px] text-center transition-all">.......</div>
                        <div class="text-slate-600 font-medium text-center">${this.activeData.sentenceParts.end}</div>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-2 p-2 bg-slate-100 rounded-b-3xl border-t-2 border-slate-200">
                    <div class="flex flex-col gap-2">
                        <p class="text-[10px] text-center font-bold text-slate-400 uppercase">Pronom</p>
                        ${optsPronom.map(p => `<button onclick="window.Games.conjugation.select('pronom', '${p}', this)" class="btn-pronom w-full bg-white border-b-4 border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition text-lg shadow-sm">${p}</button>`).join('')}
                    </div>
                    <div class="flex flex-col gap-2">
                        <p class="text-[10px] text-center font-bold text-slate-400 uppercase">Verbe</p>
                        ${optsVerb.map(v => `<button onclick="window.Games.conjugation.select('verb', '${v}', this)" class="btn-verb w-full bg-white border-b-4 border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition text-lg shadow-sm">${v}</button>`).join('')}
                    </div>
                </div>
                <button onclick="window.Games.conjugation.validate()" class="mx-4 mb-2 mt-2 bg-emerald-500 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-600 active:scale-95 transition tracking-widest uppercase">Valider</button>
            </div>
        `;
        UI.render(this.wrapUI(html));
    }

    select(type, val, btnElem) {
        this.selection[type] = val;
        const typeClass = type === 'pronom' ? '.btn-pronom' : '.btn-verb';
        document.querySelectorAll(typeClass).forEach(b => {
            b.classList.remove('bg-emerald-500', 'text-white', 'border-emerald-700');
            b.classList.add('bg-white', 'text-slate-600');
        });
        btnElem.classList.remove('bg-white', 'text-slate-600');
        btnElem.classList.add('bg-emerald-500', 'text-white', 'border-emerald-700');
        const slot = document.getElementById(`slot-${type}`);
        if(slot) {
            slot.innerText = val;
            slot.classList.remove('text-slate-400', 'border-dashed');
            slot.classList.add('text-emerald-700', 'border-emerald-500', 'font-bold', 'bg-emerald-50');
            SFX.play('click');
        }
    }

    validate() {
        if(!this.selection.pronom || !this.selection.verb) { SFX.play('error'); return; }
        const isPronomCorrect = this.selection.pronom === this.activeData.answer.pronom;
        const isVerbCorrect = this.selection.verb === this.activeData.answer.verb;
        
        if (isPronomCorrect && isVerbCorrect) {
            TTS.speak(`${this.selection.pronom} ${this.selection.verb} ${this.activeData.sentenceParts.end}`);
            this.check(true);
        } else {
            // UPDATED: Utilisation de fail() pour cibler uniquement les éléments incorrects
            const elementsToFail = [];
            const slotP = document.getElementById('slot-pronom');
            const slotV = document.getElementById('slot-verb');
            
            if(!isPronomCorrect) elementsToFail.push(slotP);
            if(!isVerbCorrect) elementsToFail.push(slotV);
            
            this.fail(elementsToFail);
        }
    }
}

/* --- JEU CONVERSION 2.0 --- */
class ConversionGame extends GameBase { 
    constructor() { super('conversion', 'Conversion', 'red'); }
    
    generateQuestion() {
        const units = [ { u: 'km', f: 1000 }, { u: 'm', f: 1 }, { u: 'cm', f: 0.01 }, { u: 'mm', f: 0.001 } ];
        let srcIdx, tgtIdx;
        do { srcIdx = Math.floor(Math.random() * units.length); tgtIdx = Math.floor(Math.random() * units.length); } while (srcIdx === tgtIdx);
        const src = units[srcIdx]; const tgt = units[tgtIdx];
        const factor = src.f / tgt.f;

        let val;
        if (factor >= 1) val = Math.floor(Math.random() * 9) + 1; 
        else val = (Math.floor(Math.random() * 9) + 1) * (1 / factor);

        let rawAns = val * factor;
        const displayAnswer = parseFloat(rawAns.toFixed(6)); 
        const displayVal = parseFloat(val.toFixed(6));

        return { 
            q: `${displayVal}`, 
            t: tgt.u, 
            a: displayAnswer.toString(), 
            srcUnit: src.u, 
            tgtUnit: tgt.u, 
            srcVal: displayVal 
        };
    }

    start() { 
        this.activeData = this.generateQuestion();
        this.drawLayout();
    }

    drawLayout() {
        const cols = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
        const isSource = (u) => u === this.activeData.srcUnit;
        const isTarget = (u) => u === this.activeData.tgtUnit;

        const tableHeader = cols.map(unit => {
            let bgClass = "bg-slate-100";
            let borderClass = "border-slate-200";
            let textClass = "text-slate-400";
            
            if (isSource(unit)) {
                bgClass = "bg-red-100";
                borderClass = "border-red-300";
                textClass = "text-red-600 font-bold";
            } else if (isTarget(unit)) {
                bgClass = "bg-indigo-100";
                borderClass = "border-indigo-300";
                textClass = "text-indigo-600 font-bold";
            }

            return `<div class="${bgClass} ${borderClass} ${textClass} border-r last:border-r-0 py-2 text-xs md:text-sm uppercase tracking-wider text-center transition-colors duration-500">${unit}</div>`;
        }).join('');

        const tableBody = cols.map(unit => {
             let bgClass = "bg-white";
             if (isSource(unit)) bgClass = "bg-red-50/50";
             else if (isTarget(unit)) bgClass = "bg-indigo-50/50";
             return `<div class="${bgClass} border-r border-slate-100 last:border-r-0 h-12"></div>`;
        }).join('');

        const html = `
        <div class="flex flex-col items-center gap-4 w-full max-w-lg mx-auto">
            <div class="flex items-center justify-between w-full bg-white p-4 rounded-2xl shadow-sm border-2 border-slate-100 mb-2">
                <div class="flex flex-col items-center">
                    <span class="text-4xl font-bold text-red-600 font-mono">${this.activeData.q}</span>
                    <span class="text-[10px] font-bold text-red-400 uppercase tracking-widest">${this.activeData.srcUnit}</span>
                </div>
                <div class="text-2xl text-slate-300">➔</div>
                <div class="flex flex-col items-center">
                    <span class="text-4xl font-bold text-indigo-600 font-mono">?</span>
                    <span class="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">${this.activeData.tgtUnit}</span>
                </div>
            </div>
            <div class="w-full bg-white rounded-xl shadow-lg border-2 border-slate-200 overflow-hidden">
                <div class="grid grid-cols-7 border-b border-slate-200">
                    ${tableHeader}
                </div>
                <div class="grid grid-cols-7 bg-slate-50/30">
                    ${tableBody}
                </div>
            </div>
            <div class="w-full bg-indigo-50 p-6 rounded-[2rem] border-4 border-indigo-100 flex flex-col items-center shadow-inner mt-2">
                <p class="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-4">Ta réponse</p>
                <div class="flex items-baseline gap-3">
                    <input type="tel" id="inp-${this.id}" 
                        class="w-48 text-center text-5xl p-3 border-b-4 border-indigo-200 bg-white rounded-2xl font-mono text-slate-700 focus:border-indigo-500 focus:outline-none transition shadow-sm placeholder-indigo-100" 
                        placeholder="..." 
                        autocomplete="off" 
                        onkeydown="if(event.key==='Enter') window.Games.${this.id}.validateManual()">
                    <span class="text-xl font-bold text-indigo-400 font-mono">${this.activeData.tgtUnit}</span>
                </div>
                <button onclick="window.Games.${this.id}.validateManual()" class="mt-6 bg-indigo-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-600 hover:scale-105 active:scale-95 transition w-full md:w-auto uppercase tracking-wider">
                    Valider
                </button>
            </div>
            <p class="text-[10px] text-slate-400 text-center max-w-xs leading-relaxed">
                Utilise le tableau au-dessus pour t'aider à déplacer la virgule !
            </p>
        </div>`;
        
        UI.render(this.wrapUI(html)); 
        setTimeout(() => document.getElementById(`inp-${this.id}`)?.focus(), 300); 
    }

    validateManual() {
        const el = document.getElementById(`inp-${this.id}`); 
        if(!el) return;
        const val = el.value.trim().replace(',', '.'); 
        
        if(parseFloat(val) === parseFloat(this.activeData.a)) { 
            this.check(true); 
        } else { 
            // UPDATED: Utilisation de fail()
            this.fail(el);
            TTS.speak("Essaie encore !");
        }
    }
}

class PuzzleGame extends SequenceGame { constructor() { super('puzzle', 'Puzzle', 'purple', 'letter'); } start() { this.activeData = EngineHelper.getWeightedWord().toUpperCase(); TTS.speak(this.activeData); const p = DysEngine.shuffle([...this.activeData.split(''), ...[1,2,3].map(()=>DysEngine.getRandomChar().toUpperCase())]); this.initGame(this.activeData.split(''), p); } check(s) { super.check(s); } }
class SyntaxGame extends SequenceGame { constructor() { super('syntax', 'Syntaxe', 'teal', 'word'); } start() { const d = DATA.generateSentence(); TTS.speak("Remets la phrase dans l'ordre."); this.initGame(d.words, DysEngine.shuffle([...d.words])); } }
class TypingGame extends InputGame { constructor() { super('typing', 'Copie', 'blue'); } start() { this.activeData = EngineHelper.getWeightedWord().toUpperCase(); this.renderInputUI(`<p class="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Recopie le mot</p><div class="text-6xl font-bold font-dys mb-2 tracking-widest leading-tight break-words">${DysEngine.colorizeHTML(this.activeData)}</div>`, "..."); TTS.speak(this.activeData); } }
class DictationGame extends InputGame { constructor() { super('audioDictation', 'Dictée', 'cyan'); this.to = null; } start() { this.activeData = EngineHelper.getWeightedWord().toUpperCase(); this.renderInputUI(`<button onclick="window.Games.audioDictation.say()" class="bg-cyan-100 w-24 h-24 rounded-full text-5xl animate__animated animate__pulse animate__infinite shadow-sm hover:bg-cyan-200 transition text-cyan-600">🔊</button><div id="peek-word" class="text-5xl font-bold font-dys text-slate-300 h-14 transition-all opacity-0 blur-md select-none mt-4">${this.activeData}</div>`, "...", `<button onclick="window.Games.audioDictation.peek()" class="mt-6 text-xs text-cyan-600 font-bold uppercase tracking-wider flex items-center justify-center gap-2 mx-auto opacity-70 hover:opacity-100"><span>👁️</span> Voir le mot</button>`); this.loop(); } loop() { this.say(); this.to = setTimeout(() => this.say(), 2500); } say() { TTS.speak(this.activeData); } stop() { clearTimeout(this.to); } peek() { const el = document.getElementById('peek-word'); el.classList.remove('opacity-0','blur-md'); el.classList.add('opacity-100','blur-0','text-cyan-600'); setTimeout(()=>{el.classList.add('opacity-0','blur-md'); el.classList.remove('opacity-100','blur-0','text-cyan-600');}, 1500); } verify(el) { if(el.value.toUpperCase() === this.activeData) { this.check(true); } } }

/* --- JEU DE CALCUL --- */
class MathGame extends GameBase {
    constructor() { super('math', 'Calcul', 'green'); }

    start() {
        const randType = Math.random(); 
        let a, b, opSymbol, result;

        if (randType < 0.33) { 
            a = Math.floor(Math.random() * 99999) + 1; 
            b = Math.floor(Math.random() * 99999) + 1; 
            result = a + b; 
            opSymbol = '+'; 
        }
        else if (randType < 0.66) { 
            a = Math.floor(Math.random() * 99999) + 1; 
            b = Math.floor(Math.random() * a); 
            result = a - b; 
            opSymbol = '-'; 
        }
        else { 
            a = Math.floor(Math.random() * 5) + 2; 
            b = Math.floor(Math.random() * 10) + 1; 
            if (Math.random() > 0.5) [a, b] = [b, a];
            result = a * b; 
            opSymbol = 'x'; 
        }

        this.activeData = result; 
        this.drawMathLayout(a, b, opSymbol);
    }

    drawMathLayout(a, b, opSymbol) {
        const strResult = this.activeData.toString();
        const len = Math.max(a.toString().length, b.toString().length, strResult.length);
        const cols = len + 1; 

        const padNum = (n) => n.toString().padStart(len, ' ').split('');
        const sA = padNum(a);
        const sB = padNum(b);

        const cellClass = "w-12 h-16 flex items-center justify-center text-3xl font-mono rounded shadow-sm border mx-1";
        
        const renderRow = (chars, isOpRow = false, op = '') => {
            let html = `<div class="flex items-center justify-end">`; 
            
            if(isOpRow) {
                html += `<div class="w-12 h-16 flex items-center justify-center text-3xl font-bold text-slate-400 mr-2">${op}</div>`;
            } else {
                html += `<div class="w-12 h-16 mr-2"></div>`; 
            }

            chars.forEach(c => {
                if(c === ' ') {
                    html += `<div class="w-12 h-16 mx-1"></div>`; 
                } else {
                    html += `<div class="${cellClass} bg-slate-50 text-slate-600 border-slate-200">${c}</div>`;
                }
            });
            html += `</div>`;
            return html;
        };

        const html = `
            <div class="bg-white p-6 rounded-[2rem] shadow-xl border-4 border-green-100 w-full flex flex-col items-center">
                <div class="inline-block p-6 bg-slate-50 rounded-xl border border-slate-100">
                    ${renderRow(sA)}
                    ${renderRow(sB, true, opSymbol)}
                    <div class="w-full h-1 bg-slate-300 rounded-full my-2"></div>
                    <div class="flex items-center justify-end">
                        <div class="w-12 h-16 mr-2"></div> 
                        ${Array(len).fill(0).map((_, i) => {
                            const offset = len - strResult.length;
                            if (i < offset) return `<div class="w-12 h-16 mx-1"></div>`;
                            const resIdx = i - offset; 
                            const tabIndex = strResult.length - resIdx;
                            return `
                                <input type="tel" maxlength="1" id="math-input-${resIdx}" 
                                    class="${cellClass} bg-white border-b-4 border-slate-300 focus:border-green-500 focus:outline-none transition font-bold text-slate-700 p-0 text-center"
                                    placeholder="." 
                                    tabindex="${tabIndex}"
                                    oninput="window.Games.math.handleInput(this, ${strResult.length})" 
                                    onkeydown="window.Games.math.handleKeyDown(event, this, ${resIdx}, ${strResult.length})" 
                                    onclick="this.select()"
                                >
                            `;
                        }).join('')}
                    </div>
                </div>
                <p class="text-[10px] text-slate-400 mt-4 uppercase tracking-widest animate-pulse">
                    Commence par les unités (droite) ⮕
                </p>
            </div>`;

        UI.render(this.wrapUI(html)); 
        setTimeout(() => {
            const el = document.getElementById(`math-input-${strResult.length - 1}`);
            if(el) el.focus();
        }, 100);
    }

    handleKeyDown(e, el, idx, total) { 
        if (e.key === 'ArrowLeft') { 
            e.preventDefault(); 
            if (idx > 0) document.getElementById(`math-input-${idx - 1}`).focus(); 
        } 
        if (e.key === 'ArrowRight') { 
            e.preventDefault(); 
            if (idx < total - 1) document.getElementById(`math-input-${idx + 1}`).focus(); 
        } 
        if (e.key === 'Backspace' && el.value === '') { 
             if (idx < total - 1) document.getElementById(`math-input-${idx + 1}`).focus(); 
        } 
    }

    handleInput(el, total) { 
        el.value = el.value.replace(/[^0-9]/g, ''); 
        const currentId = parseInt(el.id.split('-')[2]);
        if (el.value.length === 1 && currentId > 0) { 
            document.getElementById(`math-input-${currentId - 1}`).focus(); 
        } 
        this.checkResult(total); 
    }

    checkResult(total) { 
        let fullVal = "";
        let isComplete = true;
        for(let i=0; i<total; i++) {
            const el = document.getElementById(`math-input-${i}`);
            if(!el || el.value === "") isComplete = false;
            fullVal += (el ? el.value : "");
        }

        if (isComplete) { 
            if (parseInt(fullVal) === this.activeData) { 
                document.querySelectorAll('input[id^="math-input-"]').forEach(i => i.disabled = true);
                this.check(true); 
            } 
        } 
    }
}

class FlashGame extends InputGame { constructor() { super('flash', 'Flash', 'orange'); } start() { this.activeData = EngineHelper.getWeightedWord().toUpperCase(); this.renderInputUI(`<p class="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Mémorise le mot !</p><div id="flash-display" class="h-32 flex items-center justify-center"><span class="text-5xl font-bold font-dys animate__animated animate__zoomIn text-slate-800">${this.activeData}</span></div><div class="w-full bg-slate-100 rounded-full h-2 mb-8 overflow-hidden"><div id="flash-timer" class="bg-orange-400 h-full w-full transition-all duration-[2000ms] ease-linear"></div></div>`, "..."); const inp = document.getElementById(`inp-${this.id}`); inp.classList.add('hidden'); setTimeout(() => { document.getElementById('flash-timer').style.width = '0%'; }, 100); setTimeout(() => { document.getElementById('flash-display').innerHTML = '<span class="text-6xl opacity-20">?</span>'; inp.classList.remove('hidden'); inp.focus(); }, 2100); } verify(el) { if(el.value.toUpperCase() === this.activeData) { this.check(true); } } }
class GrammarGame extends ChoiceGame { constructor() { super('grammar', 'Grammaire', 'indigo'); } start() { this.activeData = DATA.grammar[Math.floor(Math.random()*DATA.grammar.length)]; const p = this.activeData.text.split(/\[(.*?)\]/); this.renderChoiceUI(`<p class="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Nature du mot</p><span class="text-slate-500">${p[0]}</span><span class="font-bold text-indigo-600 bg-indigo-100 px-2 py-1 rounded-lg border-b-2 border-indigo-200 inline-block transform scale-110 mx-1">${p[1]}</span><span class="text-slate-500">${p[2]}</span>`, DysEngine.shuffle([this.activeData.type, ...this.activeData.distractors])); TTS.speak(this.activeData.text.replace(/[\[\]]/g,'')); } verify(a, el) { if(a === this.activeData.type) this.check(true); else { this.fail(el); TTS.speak("Non, essaie encore."); } } }
class ConfusionGame extends ChoiceGame { constructor() { super('confusion', 'Sons', 'pink'); } start() { const pair = DATA.confusionPairs[Math.floor(Math.random() * DATA.confusionPairs.length)]; const t = pair.letters[Math.floor(Math.random() * pair.letters.length)]; const w = pair.words[t][Math.floor(Math.random() * pair.words[t].length)]; this.activeData = { w, t }; const o = DysEngine.shuffle([t, pair.letters.find(l=>l!==t), DysEngine.getRandomChar(pair.letters)]); this.renderChoiceUI(`<h2 class="text-sm text-slate-400 uppercase font-bold mb-6">Le mot commence par...</h2><button onclick="window.TTS.speak('${w}')" class="bg-pink-100 text-pink-600 w-24 h-24 rounded-full text-5xl mb-8 shadow-sm hover:scale-110 transition animate-bounce inline-flex items-center justify-center">🔊</button>`, o, 3); setTimeout(()=>TTS.speak(w),300); } verify(x, el) { if(this.activeData.w.startsWith(x)) this.check(true); else { this.fail(el); } } }

// Création de l'objet global Games
export const Games = { 
    typing: new TypingGame(), 
    audioDictation: new DictationGame(), 
    grammar: new GrammarGame(), 
    conjugation: new ConjugationGame(), 
    puzzle: new PuzzleGame(), 
    flash: new FlashGame(), 
    math: new MathGame(), 
    confusion: new ConfusionGame(), 
    syntax: new SyntaxGame(),
    conversion: new ConversionGame()
};