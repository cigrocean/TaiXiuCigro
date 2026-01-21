import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { FaShoppingCart, FaHeart, FaShieldAlt, FaRocket, FaBomb, FaMeteor, FaBiohazard } from 'react-icons/fa';

// Game Constants
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;
const BASE_Y = CANVAS_HEIGHT - 80;
const BASE_WIDTH = 200;

interface GunStats {
    name: string;
    damage: number;
    speed: number;
    cost: number;
    color: string;
    radius: number;
    icon: React.ElementType;
}

// Using Fa icons which are standard and safe
const GUN_LEVELS: Record<number, GunStats> = {
    // BALANCED MODE 2.0: High Tier guns are now MORE efficient
    1: { name: "Súng Lục", damage: 20, speed: 15, cost: 10, color: '#ffff00', radius: 4, icon: FaShieldAlt },      // Efficiency: 2.0
    2: { name: "Tiểu Liên", damage: 250, speed: 20, cost: 100, color: '#00ff00', radius: 5, icon: FaRocket },     // Efficiency: 2.5 (Better)
    3: { name: "Laser", damage: 1500, speed: 25, cost: 500, color: '#00ffff', radius: 6, icon: FaBiohazard },     // Efficiency: 3.0 (Good)
    4: { name: "Bazooka", damage: 7000, speed: 12, cost: 2000, color: '#ff0000', radius: 12, icon: FaBomb },      // Efficiency: 3.5 (Great)
    5: { name: "Thần Công", damage: 50000, speed: 30, cost: 10000, color: '#a855f7', radius: 20, icon: FaMeteor } // Efficiency: 5.0 (Godly)
};

interface Entity {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
    type: 'fish' | 'boss' | 'bullet' | 'particle';
    life?: number;
    maxLife?: number;
    value?: number;
    name?: string;
    damage?: number; // Damage to base
    emoji?: string; // Icon for visual
}

export const FishHunterPage: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const navigate = useNavigate();
    const { balance, transaction, gunLevel: savedGunLevel, upgradeGun } = useGameStore();
    
    // Safety check: ensure savedGunLevel is a number and within range. 
    // If store has issue, default to 1.
    const gunLevel = typeof savedGunLevel === 'number' ? Math.max(1, Math.min(5, savedGunLevel)) : 1;

    const [showShop, setShowShop] = useState(false);
    const [baseHp, setBaseHp] = useState(100);
    const [gameOver, setGameOver] = useState(false);

    // Game State Refs
    const entities = useRef<Entity[]>([]);
    const lastShotTime = useRef(0);
    const mousePos = useRef({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 });
    const animationFrameId = useRef<number>(0);
    const gameOverRef = useRef(false); // Ref for loop access

    // Helpers
    const spawnFish = () => {
        if (gameOverRef.current) return;

        // DIFFICULTY: PURELY GUN-BASED (User Request)
        // Wealth ONLY affects Boss spawn rate slightly.
        const wealthLevel = Math.max(0, Math.floor((balance - 1000000) / 2000000)); 
        const bossChanceBonus = Math.min(0.05, wealthLevel * 0.005); 

        // Gun Power Index: 0 (Lv1) to 4 (Lv5)
        const powerIndex = gunLevel - 1; 

        // BOSS CHANCE: Increases with Gun Level too (Stronger guns attract rivals)
        const isBoss = Math.random() < (0.005 + (powerIndex * 0.01) + bossChanceBonus); 
        
        const fromLeft = Math.random() > 0.5;
        const startY = Math.random() * (CANVAS_HEIGHT - 400) + 50; 
        
        const targetX = CANVAS_WIDTH / 2;
        const targetY = BASE_Y;
        
        const startX = fromLeft ? -100 : CANVAS_WIDTH + 100;
        const dx = targetX - startX;
        const dy = targetY - startY;
        const angle = Math.atan2(dy, dx);
        
        if (isBoss) {
            // MEGALODON
            // Hp: 5,000 (Lv1) -> 45,000 (Lv5)
            const bossLife = 5000 + (powerIndex * 10000);
            
            entities.current.push({
                id: Math.random(),
                x: startX,
                y: startY,
                vx: Math.cos(angle) * (0.3 + powerIndex * 0.1),
                vy: Math.sin(angle) * (0.3 + powerIndex * 0.1),
                radius: 80,
                color: '#ef4444', 
                type: 'boss',
                name: "MEGALODON",
                emoji: "🦈", 
                life: bossLife, 
                maxLife: bossLife,
                value: bossLife * 100, // Big payout
                damage: 10 + (powerIndex * 10) // 10 (Lv1) -> 50 (Lv5)
            });
            toast.error(`CẢNH BÁO: MEGALODON ĐANG TẤN CÔNG!`, { 
                position: 'top-center',
                className: 'bg-red-900 text-white font-black border-4 border-red-500'
            }); 
        } else {
            // NORMAL FISH
            const size = Math.random(); 
            
            // SPEED: Extremely Slow at Lv1
            // Lv1: 0.3 - 0.8
            // Lv5: 2.3 - 2.8
            const speed = (Math.random() * 0.5 + 0.3) + (powerIndex * 0.5); 
            
            const radius = size * 25 + 15;
            
            // HP: TUNED FOR BABY MODE AT LV1
            // Lv1 Gun Damage = 20.
            // Target Hits to Kill: 1 (Small) to 5 (Big)
            // HP Range: 20 - 100
            
            // Lv5 Gun Damage = 50000
            // Target Hits: 1 - 5
            // HP Range: 50k - 250k
            
            const baseDmg = GUN_LEVELS[gunLevel].damage;
            const targetHits = 1 + (size * 4); // 1 to 5 hits
            const hp = Math.floor(targetHits * baseDmg); 

            // Value Logic: Guarantee Profit if you don't miss
            const bulletCost = GUN_LEVELS[gunLevel].cost;
            const minProfit = bulletCost * 2.0; // 2x Profit Margin (Very Generous)
            const val = Math.floor(hp * (bulletCost / baseDmg) * 3) + minProfit;

            // DAMAGE TO PLAYER:
            // Lv1: 1 dmg (Practically harmless)
            // Lv5: 5 dmg + size
            const damage = 1 + Math.floor(powerIndex * 2) + Math.floor(size * 5);

            const fishEmojis = ["🐟", "🐠", "🐡", "🦑", "🐙", "🦀", "🦈"];
            const emoji = fishEmojis[Math.floor(Math.random() * fishEmojis.length)];

            entities.current.push({
                id: Math.random(),
                x: startX,
                y: startY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: radius,
                color: `hsl(${Math.random() * 360}, 80%, 60%)`,
                type: 'fish',
                emoji: emoji,
                life: hp,
                maxLife: hp,
                value: val,
                damage: damage
            });
        }
    };

    const spawnParticles = (x: number, y: number, color: string, count = 8) => {
        for(let i=0; i<count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            entities.current.push({
                id: Math.random(),
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 1,
                color: color,
                type: 'particle',
                life: 30
            });
        }
    };

    const shoot = () => {
        if (showShop || gameOverRef.current) return; 
        const now = Date.now();
        if (now - lastShotTime.current < 150) return; 

        const gun = GUN_LEVELS[gunLevel] || GUN_LEVELS[1];

        if (!transaction(-gun.cost)) {
            toast.error("Hết tiền! Nạp thêm đi!");
            return;
        }

        lastShotTime.current = now;

        const tx = CANVAS_WIDTH / 2;
        const ty = BASE_Y - 20;
        const dx = mousePos.current.x - tx;
        const dy = mousePos.current.y - ty;
        const angle = Math.atan2(dy, dx);

        entities.current.push({
            id: Math.random(),
            x: tx + Math.cos(angle) * 40,
            y: ty + Math.sin(angle) * 40,
            vx: Math.cos(angle) * gun.speed,
            vy: Math.sin(angle) * gun.speed,
            radius: gun.radius,
            color: gun.color,
            type: 'bullet',
            name: gun.name // Pass gun name to determining drawing logic
        });
    };

    const takeDamage = (amount: number) => {
        setBaseHp(prev => {
            const newHp = Math.max(0, prev - amount);
            if (newHp <= 0 && !gameOverRef.current) {
                gameOverRef.current = true;
                setGameOver(true);
            }
            return newHp;
        });
    };

    // Game Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let lastTime = 0;
        let fishTimer = 0;
        gameOverRef.current = false; // Reset on mount

        const loop = (timestamp: number) => {
            if (gameOverRef.current) {
                 // Draw Game Over overlay once and stop
                 ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                 ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
                 return; 
            }

            const dt = timestamp - lastTime;
            lastTime = timestamp;

            // Clear
            ctx.fillStyle = '#0f172a'; 
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            // Draw Base
            ctx.fillStyle = '#ea580c'; // Orange base
            const baseX = CANVAS_WIDTH/2 - BASE_WIDTH/2;
            ctx.fillRect(baseX, BASE_Y, BASE_WIDTH, 40);
            ctx.fillStyle = '#7c2d12';
            ctx.fillRect(baseX + 10, BASE_Y + 10, BASE_WIDTH - 20, 20); // Detail

            // Spawn
            fishTimer += dt;
            if (fishTimer > 700) { // Tuned: Fast but manageable (was 200/500/1000)
                // Spawn cluster based on wealth
                const spawnCount = 1 + Math.floor(Math.random() * 2); // 1-2 fish per tick
                for(let k=0; k<spawnCount; k++) {
                     if (Math.random() < 0.8) spawnFish();
                }
                fishTimer = 0;
            }

            // Entity Logic
            const gun = GUN_LEVELS[gunLevel] || GUN_LEVELS[1];

            for (let i = entities.current.length - 1; i >= 0; i--) {
                const ent = entities.current[i];
                ent.x += ent.vx;
                ent.y += ent.vy;

                // Cleanup OOB
                if ((ent.type === 'bullet' && (ent.x < 0 || ent.x > CANVAS_WIDTH || ent.y < 0 || ent.y > CANVAS_HEIGHT))) {
                    entities.current.splice(i, 1);
                    continue;
                }
                if (ent.type === 'particle') {
                    ent.life = (ent.life || 0) - 1;
                    ent.radius *= 0.9;
                    if(ent.life <= 0) entities.current.splice(i, 1);
                    continue;
                }

                // FISH LOGIC
                if (ent.type === 'fish' || ent.type === 'boss') {
                    // Check Base Collision
                    if (ent.y + ent.radius >= BASE_Y && ent.x > baseX && ent.x < baseX + BASE_WIDTH) {
                        takeDamage(ent.damage || 10);
                        spawnParticles(ent.x, ent.y, '#ea580c', 15); // Base debris
                        entities.current.splice(i, 1);
                        continue;
                    }
                    
                    // Simple wall bounce (x-axis only) to keep them engaged if they miss
                    // FIX: Only bounce if they are actually moving OUT of the screen, not when entering
                    if ((ent.x < 0 && ent.vx < 0) || (ent.x > CANVAS_WIDTH && ent.vx > 0)) {
                        ent.vx *= -1;
                    }
                }

                // BULLET COLLISIONS
                if (ent.type === 'bullet') {
                    for (let j = entities.current.length - 1; j >= 0; j--) {
                        const target = entities.current[j];
                        if (target.type === 'fish' || target.type === 'boss') {
                            const dx = ent.x - target.x;
                            const dy = ent.y - target.y;
                            const dist = Math.sqrt(dx*dx + dy*dy);
                            
                            if (dist < target.radius + ent.radius) {
                                spawnParticles(ent.x, ent.y, '#fff', 5);
                                entities.current.splice(i, 1); 
                                
                                target.life = (target.life || 0) - gun.damage;
                                
                                if (target.life <= 0) {
                                    spawnParticles(target.x, target.y, target.color, 20);
                                    entities.current.splice(j, 1);
                                    
                                    const reward = target.value || 1000;
                                    transaction(reward);
                                    
                                    if (target.type === 'boss') {
                                        toast.success("BOSS DOWN! +5M", {
                                            className: 'bg-yellow-500 text-black font-black text-xl'
                                        });
                                        import('canvas-confetti').then(c => c.default());
                                    } else if (reward > 20000) {
                                         toast.success(`+${(reward/1000).toFixed(0)}K`);
                                    }
                                }
                                break; 
                            }
                        }
                    }
                }
            }

            // Drawing entities
            entities.current.forEach(ent => {
                 // Save context for safe transformations
                 ctx.save();
                 
                 if (ent.type === 'bullet') {
                     // Custom visuals per gun level
                     // Level 3 (Laser): Glow Line
                     if (gunLevel === 3) {
                         ctx.shadowBlur = 15;
                         ctx.shadowColor = ent.color;
                         ctx.strokeStyle = ent.color;
                         ctx.lineWidth = 4;
                         ctx.beginPath();
                         ctx.moveTo(ent.x, ent.y);
                         ctx.lineTo(ent.x - ent.vx * 3, ent.y - ent.vy * 3); // Long trail
                         ctx.stroke();
                     } 
                     // Level 4 (Bazooka): Bomb
                     else if (gunLevel === 4) {
                         ctx.font = '30px Arial';
                         ctx.textAlign = 'center';
                         ctx.textBaseline = 'middle';
                         ctx.translate(ent.x, ent.y);
                         ctx.rotate(Math.atan2(ent.vy, ent.vx) + Math.PI/2);
                         ctx.fillText("🚀", 0, 0);
                     }
                     // Level 5 (God): Meteor
                     else if (gunLevel === 5) {
                         ctx.font = '50px Arial';
                         ctx.textAlign = 'center';
                         ctx.textBaseline = 'middle';
                         ctx.translate(ent.x, ent.y);
                         ctx.rotate(Math.atan2(ent.vy, ent.vx) + Math.PI/2);
                         ctx.fillText("☄️", 0, 0);
                     }
                     // Default & SMG: Glowing Dot
                     else {
                         ctx.beginPath();
                         ctx.arc(ent.x, ent.y, ent.radius, 0, Math.PI * 2);
                         ctx.fillStyle = ent.color;
                         ctx.shadowBlur = 10;
                         ctx.shadowColor = ent.color;
                         ctx.fill();
                     }
                 } 
                 else if (ent.type === 'fish' || ent.type === 'boss') {
                     // Draw Emojis
                     ctx.font = `${ent.radius * 2}px Arial`;
                     ctx.textAlign = 'center';
                     ctx.textBaseline = 'middle';
                     
                     // Flip if swimming left
                     ctx.translate(ent.x, ent.y);
                     if (ent.vx < 0) {
                         ctx.scale(-1, 1);
                     }
                     ctx.fillText(ent.emoji || "🐟", 0, 0);
                     
                     // Reset transform for HP drawing (HP bar shouldn't be flipped)
                     ctx.setTransform(1, 0, 0, 1, 0, 0);

                      // HP Bar
                     if (ent.maxLife && ent.life && ent.life < ent.maxLife) {
                         const hpPct = ent.life / ent.maxLife;
                         const barW = ent.radius * 2;
                         const barX = ent.x - ent.radius;
                         const barY = ent.y - ent.radius - 20;
                         
                         ctx.fillStyle = '#000'; 
                         ctx.fillRect(barX, barY, barW, 6);
                         
                         ctx.fillStyle = hpPct > 0.5 ? '#22c55e' : '#ef4444'; 
                         ctx.fillRect(barX, barY, barW * hpPct, 6);
                     }
                     // Boss Name
                     if (ent.type === 'boss' && ent.name) {
                         ctx.fillStyle = '#fff';
                         ctx.font = 'bold 20px Arial';
                         ctx.textAlign = 'center';
                         ctx.shadowColor = 'black';
                         ctx.shadowBlur = 4;
                         ctx.fillText(ent.name, ent.x, ent.y - ent.radius - 30);
                     }
                 } 
                 else {
                     // Particles
                     ctx.beginPath();
                     ctx.arc(ent.x, ent.y, ent.radius, 0, Math.PI * 2);
                     ctx.fillStyle = ent.color;
                     ctx.fill();
                 }
                 
                 ctx.restore();
            });

            // Draw Turret
            const tx = CANVAS_WIDTH / 2;
            const ty = BASE_Y - 20;
            const dx = mousePos.current.x - tx;
            const dy = mousePos.current.y - ty;
            const angle = Math.atan2(dy, dx);
            
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(angle + Math.PI / 2); // Correct rotation offset for "Game Up" orientation
            ctx.fillStyle = gun.color; 
            
            // Basic visuals depending on gun level
            const barrelWidth = 10 + (gunLevel * 5);
            ctx.fillRect(-barrelWidth/2, -60, barrelWidth, 60);
            ctx.fillStyle = '#555';
            ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI*2); ctx.fill(); 
            ctx.restore();

            animationFrameId.current = requestAnimationFrame(loop);
        };
        
        animationFrameId.current = requestAnimationFrame(loop);
        return () => { cancelAnimationFrame(animationFrameId.current); window.removeEventListener('resize', resize); };
    }, [gunLevel, gameOver]);

    const resize = () => {}; // Placeholder

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if(rect) {
             const scaleX = CANVAS_WIDTH / rect.width;
             const scaleY = CANVAS_HEIGHT / rect.height;
             mousePos.current = { x: (e.clientX - rect.left)*scaleX, y: (e.clientY-rect.top)*scaleY };
        }
    };

    const GunIcon = GUN_LEVELS[gunLevel].icon;

    return (
        <div className="flex flex-col items-center gap-2 md:gap-4 relative w-full overflow-hidden min-h-screen bg-slate-900 pb-20">
             {/* Header UI */}
             <div className="flex flex-wrap justify-between w-full max-w-6xl items-center bg-slate-900/80 backdrop-blur-md p-2 md:p-4 rounded-xl border border-slate-700 shadow-xl z-20 sticky top-2 mx-2 md:top-4 md:mx-4">
                 <button onClick={() => navigate('/')} className="text-slate-400 hover:text-white font-bold text-sm md:text-base whitespace-nowrap">
                    <span className="hidden md:inline">← Rời đi</span>
                    <span className="md:hidden">←</span>
                 </button>
                 
                 <div className="flex items-center gap-2 md:gap-8 flex-1 justify-center">
                     <div className="text-center hidden sm:block">
                        <div className="flex items-center justify-center gap-2 text-cyan-400 font-black text-sm md:text-xl uppercase">
                            <GunIcon className="text-lg md:text-2xl" />
                            <span className="hidden md:inline">{GUN_LEVELS[gunLevel].name}</span>
                        </div>
                        <p className="text-sm md:text-base text-slate-300 font-bold font-mono mt-1">
                           DMG: {GUN_LEVELS[gunLevel].damage} | GIÁ: {GUN_LEVELS[gunLevel].cost.toLocaleString()}
                        </p>
                     </div>

                     {/* BALANCE DISPLAY - Responsive Size */}
                     <div className="flex flex-col items-center bg-black/40 px-3 py-1 md:px-6 md:py-2 rounded-lg border border-yellow-500/30">
                        <span className="text-[10px] md:text-xs text-yellow-500 font-bold uppercase tracking-widest">Tài sản</span>
                        <span className="text-base md:text-2xl text-yellow-400 font-mono font-black drop-shadow-lg">
                            {balance.toLocaleString()}
                        </span>
                     </div>
                     
                     <div className="flex flex-col items-center">
                        <div className="flex items-center gap-2 text-red-500 font-black text-sm md:text-xl">
                             <FaHeart className="animate-pulse" />
                             <span>{baseHp}%</span>
                        </div>
                        <div className="w-16 md:w-32 h-1.5 md:h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${baseHp}%`}} />
                        </div>
                     </div>
                 </div>

                 <button 
                    onClick={() => setShowShop(true)}
                    className="bg-yellow-600 hover:bg-yellow-500 text-white px-3 py-1.5 md:px-6 md:py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-yellow-900/20 active:scale-95 transition-all text-sm md:text-base whitespace-nowrap"
                 >
                    <FaShoppingCart /> <span className="hidden sm:inline">VŨ KHÍ</span>
                 </button>
             </div>

             {/* Game Canvas */}
             <div className="mt-4 relative rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-700 bg-[#0f172a] cursor-crosshair w-full max-w-6xl aspect-[3/2] mx-auto">
                <canvas 
                    ref={canvasRef}
                    width={CANVAS_WIDTH} 
                    height={CANVAS_HEIGHT}
                    className="w-full h-full object-contain"
                    onMouseMove={handleMouseMove}
                    onClick={shoot}
                />
                
                {/* Game Over Overlay */}
                {gameOver && (
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-500">
                        <h2 className="text-6xl font-black text-red-600 mb-4 tracking-tighter drop-shadow-lg">CĂN CỨ ĐÃ MẤT</h2>
                        <p className="text-xl text-slate-400 mb-8">Bạn đã để lũ cá chiếm đóng!</p>
                        <button 
                            onClick={() => {
                                try {
                                    useGameStore.getState().resetGun();
                                } catch (e) {
                                    console.error("Reset gun failed:", e);
                                    // Fallback: manually reset localstorage if needed, or just proceed
                                    localStorage.removeItem('bau-cua-storage'); // Hard reset if store fails
                                }
                                window.location.reload();
                            }} 
                            className="bg-red-600 hover:bg-red-500 text-white text-xl font-bold px-8 py-4 rounded-2xl shadow-xl active:scale-95 transition-all z-50 pointer-events-auto cursor-pointer"
                        >
                            CHƠI LẠI (MẤT SÚNG)
                        </button>
                    </div>
                )}
             </div>

            {/* Shop Modal */}
            {showShop && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
                    <div className="bg-slate-900 border-2 border-yellow-600/50 rounded-2xl p-8 max-w-4xl w-full shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-3xl font-black text-yellow-500 uppercase flex items-center gap-3">
                                <FaShieldAlt /> KHO VŨ KHÍ
                            </h3>
                            <button onClick={() => setShowShop(false)} className="text-slate-400 hover:text-white text-3xl">✕</button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-y-auto p-4">
                            {[1, 2, 3, 4, 5].map(lvl => {
                                const gun = GUN_LEVELS[lvl];
                                const Icon = gun.icon;
                                const isOwned = gunLevel >= lvl;
                                const isNext = gunLevel === lvl - 1;
                                
                                // Costs logic aligned with store
                                const getCost = (l: number) => {
                                    if(l===2) return 50000;
                                    if(l===3) return 200000;
                                    if(l===4) return 1000000;
                                    if(l===5) return 5000000;
                                    return 0;
                                }
                                const upgradeCost = getCost(lvl);

                                return (
                                    <div key={lvl} className={cn("p-4 rounded-xl border flex flex-col items-center gap-4 relative transition-all group", 
                                        isOwned ? "border-green-600/50 bg-green-950/20" : isNext ? "border-yellow-500 bg-yellow-950/10 scale-105 shadow-xl shadow-yellow-900/20" : "border-slate-800 bg-slate-900/50 opacity-60 grayscale")}>
                                        
                                        <div className="p-4 rounded-full bg-slate-800 group-hover:bg-slate-700 transition-colors">
                                            <Icon className="text-4xl" style={{ color: gun.color }} />
                                        </div>
                                        
                                        <div className="text-center">
                                            <h4 className="font-bold text-white uppercase text-sm">{gun.name}</h4>
                                            <div className="text-[10px] text-slate-400 mt-2 space-y-1 font-mono">
                                                <p className="text-red-400">DMG: {gun.damage}</p>
                                                <p className="text-blue-400">ĐẠN: {(gun.cost/1000)}K</p>
                                            </div>
                                        </div>

                                        <div className="mt-auto w-full">
                                            {isOwned ? (
                                                <div className="w-full py-1 text-center text-xs font-bold text-green-500 border border-green-500/30 rounded bg-green-900/20">ĐÃ SỞ HỮU</div>
                                            ) : isNext ? (
                                                 <button 
                                                    onClick={() => {
                                                        if (upgradeGun()) {
                                                            toast.success(`Đã trang bị: ${gun.name}`);
                                                        } else {
                                                            toast.error("Không đủ tiền nâng cấp!");
                                                        }
                                                    }}
                                                    className="w-full py-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-lg text-xs"
                                                 >
                                                     MUA {upgradeCost >= 1000000 ? (upgradeCost/1000000) + 'M' : (upgradeCost/1000) + 'K'}
                                                 </button>
                                            ) : (
                                                <div className="w-full py-2 text-center text-xs font-bold text-slate-600">NV {lvl}</div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
