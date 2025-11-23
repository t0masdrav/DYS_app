export const SFX = {
    ctx: null,
    init: () => { 
        if (!SFX.ctx) SFX.ctx = new (window.AudioContext || window.webkitAudioContext)(); 
    },
    play: (type) => {
        if (!SFX.ctx) SFX.init(); 
        if (SFX.ctx.state === 'suspended') SFX.ctx.resume();
        
        const osc = SFX.ctx.createOscillator(); 
        const gain = SFX.ctx.createGain(); 
        osc.connect(gain); 
        gain.connect(SFX.ctx.destination); 
        
        const now = SFX.ctx.currentTime;
        
        if (type === 'success') { 
            osc.type = 'sine'; osc.frequency.setValueAtTime(523.25, now); osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.1); 
            gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4); 
            osc.start(now); osc.stop(now + 0.4); 
        }
        else if (type === 'error') { 
            osc.type = 'triangle'; osc.frequency.setValueAtTime(150, now); 
            gain.gain.setValueAtTime(0.3, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.3); 
            osc.start(now); osc.stop(now + 0.3); 
        }
        else if (type === 'click') { 
            osc.type = 'sine'; osc.frequency.setValueAtTime(800, now); 
            gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1); 
            osc.start(now); osc.stop(now + 0.1); 
        }
        else if (type === 'bubble') { 
            osc.type = 'sine'; osc.frequency.setValueAtTime(400+Math.random()*200, now); 
            gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15); 
            osc.start(now); osc.stop(now + 0.15); 
        }
    }
};

export const TTS = {
    enabled: true, 
    voice: null,
    init: () => { 
        const s = () => { 
            const v = window.speechSynthesis.getVoices(); 
            TTS.voice = v.find(x => x.name.includes("Google") && x.lang.includes("fr")) || v.find(x => x.lang === "fr-FR"); 
        }; 
        if(window.speechSynthesis.onvoiceschanged !== undefined) window.speechSynthesis.onvoiceschanged = s; 
        s(); 
    },
    speak: (txt) => { 
        if (!TTS.enabled || !txt) return; 
        window.speechSynthesis.cancel(); 
        const u = new SpeechSynthesisUtterance(txt); 
        u.lang = 'fr-FR'; u.rate = 0.9; 
        if(TTS.voice) u.voice = TTS.voice; 
        window.speechSynthesis.speak(u); 
    },
    toggle: () => { 
        TTS.enabled = !TTS.enabled; 
        SFX.play('click'); 
        const btn = document.getElementById('btn-voice');
        if (btn) {
            btn.innerHTML = TTS.enabled ? "<span>🔊</span> <span class='hidden sm:inline'>Lecture : ON</span>" : "<span>🔇</span> <span class='hidden sm:inline'>Lecture : OFF</span>"; 
        }
    }
};