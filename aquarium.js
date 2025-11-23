import { Store } from './store.js';
import { DATA } from './data.js';
import { UI } from './ui.js';
import { SFX } from './audio.js';

export const AquariumEngine = {
    scene: null, camera: null, renderer: null, active: false, items: [], foods: [], reqId: null,
    
    config: {
        limits: { 
            x: 14, 
            y_top: 14, 
            y_bottom: -12, 
            z: { front: 20, back: -10 } 
        },
        // <--- MODIFIER ICI POUR LA VITESSE GÉNÉRALE (Axe X)
        // fish_base: 0.05 (Lent/Normal) -> 0.1 (Rapide)
        speed: { fish_base: 0.05, bubble: 0.02 }
    },

    start: (containerId) => {
        const c = document.getElementById(containerId); 
        if(!c) return;
        
        AquariumEngine.stop(); 
        AquariumEngine.active = true;
        
        const w = c.clientWidth, h = c.clientHeight;
        const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x4fc3f7, 0.015);
        const camera = new THREE.PerspectiveCamera(60, w/h, 1, 1000); camera.position.z = 30;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); 
        renderer.setSize(w, h); 
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        c.appendChild(renderer.domElement);
        
        const ambient = new THREE.AmbientLight(0xffffff, 0.8); scene.add(ambient);
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.5); dirLight.position.set(10, 20, 10); scene.add(dirLight);
        const sandGeo = new THREE.PlaneGeometry(120, 60); const sandMat = new THREE.MeshStandardMaterial({ color: 0xe6d8ad, roughness: 1 });
        const sand = new THREE.Mesh(sandGeo, sandMat); sand.rotation.x = -Math.PI / 2; sand.position.y = -15; scene.add(sand);
        
        AquariumEngine.scene = scene; AquariumEngine.camera = camera; AquariumEngine.renderer = renderer;
        
        Store.data.inventory.forEach(id => { const data = DATA.shop.find(i => i.id === id); if(data) AquariumEngine.spawnItem(data); });
        
        for(let i=0; i<15; i++) AquariumEngine.spawnBubble();
        
        c.addEventListener('pointerdown', (e) => {
            if (Store.feed()) {
                SFX.play('click'); 
                const rect = c.getBoundingClientRect();
                const xMouse = ((e.clientX - rect.left) / w) * 2 - 1; 
                const worldX = xMouse * 20; 
                AquariumEngine.spawnFood(worldX, 12);
                UI.updateHeader(); UI.updateHungerBar();
            } else {
                SFX.play('error');
            }
        });
        
        AquariumEngine.loop();
    },

    stop: () => { 
        AquariumEngine.active = false; 
        if (AquariumEngine.reqId) cancelAnimationFrame(AquariumEngine.reqId); 
        if (AquariumEngine.renderer) { 
            AquariumEngine.renderer.dispose(); 
            const c = document.getElementById('aquarium-viewport'); 
            if(c) c.innerHTML = ''; 
        } 
        AquariumEngine.items = []; AquariumEngine.foods = []; 
    },
    
    createSprite: (str, size) => { 
        const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128; 
        const ctx = canvas.getContext('2d'); ctx.font = `${size}px "Segoe UI Emoji", sans-serif`; 
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 64, 70); 
        return new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) })); 
    },
    
    spawnItem: (data) => {
        const sprite = AquariumEngine.createSprite(data.icon, 80); 
        const scale = (data.scale || 1) * 3;
        sprite.material = sprite.material.clone(); 
        
        const zMin = AquariumEngine.config.limits.z.back;
        const zMax = AquariumEngine.config.limits.z.front;
        const randomZ = Math.random() * (zMax - zMin) + zMin;

        sprite.position.set((Math.random()-0.5)*50, (Math.random()-0.5)*15, randomZ); 
        sprite.scale.set(scale, scale, 1);
        
        const item = { 
            mesh: sprite, 
            data: data, 
            velocity: new THREE.Vector3(0, 0, 0),
            timeOff: Math.random() * 100,
            eatingCooldown: 0 
        };
        
        if(data.type === 'deco') { 
            item.velocity.set(0,0,0); 
            sprite.position.y = -12 + (Math.random()*2); 
            sprite.position.x = (Math.random()-0.5)*55;
            sprite.position.z = Math.random() * (zMax/2 - zMin) + zMin; 
        } else { 
            const speed = (data.speed || 1) * AquariumEngine.config.speed.fish_base;
            item.velocity.x = (Math.random() > 0.5 ? 1 : -1) * speed;
            item.velocity.z = (Math.random() - 0.5) * 0.02;
        }
        
        AquariumEngine.scene.add(sprite); AquariumEngine.items.push(item);
    },
    
    spawnBubble: () => { 
        const s = AquariumEngine.createSprite('🫧', 60); 
        s.position.set((Math.random()-0.5)*60, -20, (Math.random()-0.5)*10); 
        s.scale.set(1.5, 1.5, 1); 
        AquariumEngine.scene.add(s); 
        AquariumEngine.items.push({ mesh: s, type: 'bubble', speed: AquariumEngine.config.speed.bubble + Math.random()*0.03 }); 
    },
    
    spawnFood: (x, y, z) => { 
        const s = AquariumEngine.createSprite('🍪', 40); 
        let spawnZ = z;
        if (spawnZ === undefined) {
            const limits = AquariumEngine.config.limits;
            spawnZ = Math.random() * (limits.z.front - limits.z.back) + limits.z.back;
        }
        s.position.set(x, y, spawnZ); 
        AquariumEngine.scene.add(s); 
        AquariumEngine.foods.push({ mesh: s }); 
    },
    
    loop: () => {
        if(!AquariumEngine.active || document.hidden) return; 
        AquariumEngine.reqId = requestAnimationFrame(AquariumEngine.loop); 
        const time = Date.now() * 0.001;
        const limits = AquariumEngine.config.limits;

        // 1. Gestion de la nourriture
        for(let i = AquariumEngine.foods.length - 1; i >= 0; i--) { 
            const f = AquariumEngine.foods[i];
            f.mesh.position.y -= 0.02; 
            f.mesh.rotation.z += 0.02; 
            if(f.mesh.position.y < -15) { 
                AquariumEngine.scene.remove(f.mesh); 
                AquariumEngine.foods.splice(i, 1); 
            }
        }

        // 2. Gestion des Items
        AquariumEngine.items.forEach(it => {
            // A. Bulles
            if(it.type === 'bubble') {
                it.mesh.position.y += it.speed; 
                it.mesh.position.x += Math.sin(time + it.mesh.position.y)*0.02; 
                if(it.mesh.position.y > 20) { 
                    it.mesh.position.y = -20; 
                    it.mesh.position.x = (Math.random()-0.5)*60; 
                }
            }
            // B. Poissons
            else if (it.data && it.data.type === 'fish') {
                if (Store.data.isSick) {
                    it.mesh.material.color.setHex(0x88cc88); 
                    it.mesh.position.y = -10 + Math.sin(time)*0.5; 
                    it.mesh.rotation.z = Math.PI; 
                } else {
                    it.mesh.material.color.setHex(0xffffff);
                    it.mesh.rotation.z = 0;

                    const baseSpeed = (it.data.speed || 1) * AquariumEngine.config.speed.fish_base;
                    let isChasing = false;

                    // 1. Cooldown après manger
                    if (it.eatingCooldown > 0) {
                        it.eatingCooldown--;
                        it.velocity.multiplyScalar(0.9); 
                        if (it.eatingCooldown === 1) {
                             it.velocity.x = (Math.random() > 0.5 ? 1 : -1) * baseSpeed;
                             it.velocity.y = 0; 
                        }
                    } 
                    // 2. Logique Normale
                    else {
                        // Chasse
                        if(AquariumEngine.foods.length > 0) { 
                            const target = AquariumEngine.foods[0].mesh.position;
                            const dir = new THREE.Vector3().subVectors(target, it.mesh.position).normalize(); 
                            it.velocity.lerp(dir.multiplyScalar(0.15), 0.02); 
                            isChasing = true;
                            
                            if(it.mesh.position.distanceTo(target) < 2) { 
                                AquariumEngine.scene.remove(AquariumEngine.foods[0].mesh); 
                                AquariumEngine.foods.splice(0, 1); 
                                it.mesh.scale.multiplyScalar(1.2); 
                                setTimeout(()=>it.mesh.scale.multiplyScalar(1/1.2), 200); 
                                SFX.play('bubble'); 
                                it.eatingCooldown = 60; 
                            } 
                        } 
                        
                        // Nage "Calme" (Si pas de chasse)
                        if (!isChasing) {
                            it.velocity.y *= 0.90; 
                            
                            // Gestion Vitesse X
                            if (Math.abs(it.velocity.x) > baseSpeed * 2) it.velocity.x *= 0.95;
                            if (Math.abs(it.velocity.x) < baseSpeed * 0.5) it.velocity.x = (it.velocity.x > 0 ? 1 : -1) * baseSpeed;

                            // --- MODIFIER ICI POUR LA PROFONDEUR (Axe Z) ---
                            it.velocity.z *= 0.99; // Friction naturelle
                            
                            // PROBABILITÉ DE CHANGER DE PROFONDEUR
                            // <--- Change 0.01 (1%) pour plus ou moins de fréquence
                            if(Math.random() < 0.5) {
                                // <--- Change 0.03 pour aller plus ou moins vite en profondeur
                                it.velocity.z = (Math.random()-0.5) * 0.05; 
                            }
                        }
                    }

                    // Speed Cap
                    const MAX_SPEED = 0.3; 
                    if (it.velocity.length() > MAX_SPEED) it.velocity.setLength(MAX_SPEED);

                    // --- APPLICATION MOUVEMENT ---
                    it.mesh.position.add(it.velocity); 
                    
                    // --- MODIFIER ICI POUR LE BOBBING (Axe Y) ---
                    // Le mouvement de haut en bas naturel
                    // Change 0.01 pour plus d'amplitude
                    it.mesh.position.y += Math.sin(time + it.timeOff) * 0.01; 

                    // --- COLLISIONS AVEC LES MURS ---
                    if(it.mesh.position.x > limits.x) { it.mesh.position.x = limits.x; it.velocity.x = -Math.abs(it.velocity.x) * 0.5; }
                    if(it.mesh.position.x < -limits.x) { it.mesh.position.x = -limits.x; it.velocity.x = Math.abs(it.velocity.x) * 0.5; }
                    
                    if(it.mesh.position.y > limits.y_top) { it.mesh.position.y = limits.y_top; it.velocity.y = -Math.abs(it.velocity.y) * 0.5; }
                    if(it.mesh.position.y < limits.y_bottom) { it.mesh.position.y = limits.y_bottom; it.velocity.y = Math.abs(it.velocity.y) * 0.5; }
                    
                    if(it.mesh.position.z > limits.z.front) { it.mesh.position.z = limits.z.front; it.velocity.z = -Math.abs(it.velocity.z) * 0.5; }
                    if(it.mesh.position.z < limits.z.back) { it.mesh.position.z = limits.z.back; it.velocity.z = Math.abs(it.velocity.z) * 0.5; }

                    // Visuel
                    if (Math.abs(it.velocity.x) > 0.001) {
                        if (it.velocity.x > 0) { it.mesh.material.map.repeat.x = -1; it.mesh.material.map.offset.x = 1; } 
                        else { it.mesh.material.map.repeat.x = 1; it.mesh.material.map.offset.x = 0; }
                    }
                    
                    it.mesh.material.rotation = -it.velocity.y * 1.5; 
                }
            }
        });

        AquariumEngine.renderer.render(AquariumEngine.scene, AquariumEngine.camera);
    }
};