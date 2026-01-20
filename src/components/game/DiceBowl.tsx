import React, { useEffect } from 'react';
import { useGameStore, type GameItem } from '@/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { IconBau, IconCua, IconTom, IconCa, IconGa, IconNai } from './GameIcons';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const ITEM_COLORS: Record<GameItem, string> = {
  bau: 'text-green-500 bg-green-950',
  cua: 'text-orange-500 bg-orange-950',
  tom: 'text-red-500 bg-red-950',
  ca: 'text-blue-500 bg-blue-950',
  ga: 'text-yellow-500 bg-yellow-950',
  nai: 'text-amber-500 bg-amber-950'
};

const ITEM_NAMES: Record<GameItem, string> = {
    bau: 'Bầu',
    cua: 'Cua',
    tom: 'Tôm',
    ca: 'Cá',
    ga: 'Gà',
    nai: 'Nai'
  };

const ICONS: Record<GameItem, React.FC<{ className?: string }>> = {
    bau: IconBau,
    cua: IconCua,
    tom: IconTom,
    ca: IconCa,
    ga: IconGa,
    nai: IconNai
};

export const DiceBowl: React.FC = () => {
  const { displayDice, isRolling, rollDice, bets, lastResult, dismissResult } = useGameStore();

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);

  const handleContainerClick = () => {
      if (totalBet === 0 && !isRolling) {
          toast.warning("Bạn chưa đặt cược!", {
              description: "Vui lòng chọn chip và đặt cược vào các ô bên dưới.",
              duration: 3000,
          });
      }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 relative">
      {/* Result Display Overlay (Modified to be absolute centered if preferred, or fixed) */}
      <AnimatePresence>
        {lastResult && !isRolling && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={dismissResult}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.5, rotateX: -90 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotateX: 90 }}
                className={cn(
                    "relative w-full max-w-sm p-6 rounded-2xl shadow-2xl border-4 text-center transform transition-all",
                    lastResult.netGain >= 0 
                    ? "bg-gradient-to-b from-green-900 to-green-950 border-green-400 text-green-50 shadow-green-900/50" 
                    : "bg-gradient-to-b from-red-900 to-red-950 border-red-500 text-red-50 shadow-red-900/50"
                )}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button 
                    onClick={dismissResult}
                    className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-black font-bold flex items-center justify-center shadow-lg hover:bg-gray-200 transition-colors z-10"
                >
                    ✕
                </button>

                <h3 className="text-3xl font-black uppercase mb-2 drop-shadow-md">
                    {lastResult.netGain > 0 ? "🎉 THẮNG LỚN! 🎉" : lastResult.netGain === 0 ? "HÒA VỐN" : "😢 THUA RỒI"}
                </h3>
                
                <div className="text-5xl font-mono font-bold tracking-tighter mb-6 drop-shadow-lg">
                     {lastResult.netGain > 0 ? "+" : ""}{(lastResult.netGain / 1000).toLocaleString()}K
                </div>
                
                <div className="space-y-2 text-sm text-left bg-black/40 p-4 rounded-xl border border-white/10 max-h-60 overflow-y-auto">
                    {lastResult.details.map((detail, idx) => (
                        <div key={idx} className="flex justify-between items-center border-b border-white/10 last:border-0 pb-2 mb-2 last:pb-0 last:mb-0">
                            <span className="font-bold flex items-center gap-2">
                                <span className="inline-block w-6 h-6">
                                    {React.createElement(ICONS[detail.item], { className: "w-full h-full" })}
                                </span>
                                {ITEM_NAMES[detail.item]} 
                                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold tracking-wider", detail.won > 0 ? "bg-green-500 text-green-950" : "bg-red-500 text-red-950")}>
                                    {detail.won > 0 ? "Thắng" : "Thua"}
                                </span>
                            </span>
                            <span className={cn("font-mono font-bold", detail.won > 0 ? "text-green-300" : "text-red-300")}>
                                {detail.won > 0 
                                    ? `+${((detail.won - detail.amount)/1000).toLocaleString()}K` 
                                    : `-${(detail.amount/1000).toLocaleString()}K`
                                }
                            </span>
                        </div>
                    ))}
                    {lastResult.details.length === 0 && <div className="text-center italic opacity-50 py-4">Bạn không đặt cược ván này</div>}
                </div>
                
                <div className="mt-6">
                    <button 
                        onClick={dismissResult}
                        className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-lg font-bold uppercase tracking-widest transition-colors border border-white/10"
                    >
                        Đóng
                    </button>
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      <div className="relative w-80 h-80 bg-red-800 rounded-full shadow-2xl flex items-center justify-center border-8 border-yellow-600">
        
        {/* The Bowl/Plate */}
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-700 to-red-900" />
        
        {/* Dice Container */}
        <motion.div 
            className="relative z-10 grid grid-cols-2 gap-4"
            animate={isRolling ? {
                x: [0, -15, 12, -18, 14, -5, 10, 0],
                y: [0, 10, -15, 8, -12, 10, -5, 0],
                rotate: [0, -10, 8, -5, 12, -8, 5, 0],
                scale: [1, 0.95, 1.05, 0.98, 1.02, 1]
            } : {}}
            transition={isRolling ? {
                duration: 0.2, // Faster shake
                repeat: Infinity,
                ease: "linear"
            } : {}}
        >
            <AnimatePresence mode='wait'>
                 {displayDice.map((item, idx) => {
                    const Icon = ICONS[item];
                    return (
                        <motion.div
                            key={`${item}-${idx}`}
                            initial={{ scale: 0, rotate: 180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            className={`w-24 h-24 rounded-xl shadow-inner flex flex-col items-center justify-center ${ITEM_COLORS[item]} border-2 border-white/30`}
                        >
                            <Icon className="w-12 h-12 mb-1 drop-shadow-md" />
                            <span className="text-xs uppercase font-bold text-white">{ITEM_NAMES[item]}</span>
                        </motion.div>
                    );
                 })}
            </AnimatePresence>
        </motion.div>
        
        {/* Cover Bowl */}
        {isRolling && (
            <motion.div 
                initial={{ opacity: 0, scale: 1.5, y: -50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.2, y: -20 }}
                className="absolute inset-0 bg-stone-800 rounded-full shadow-2xl z-20 flex items-center justify-center border-8 border-stone-600"
            >
                <div className="text-center transform rotate-12">
                    <span className="text-stone-500 text-6xl font-black opacity-30 block blur-[2px]">⚪</span>
                    <span className="text-yellow-500/50 text-3xl font-black mt-2 block animate-pulse">XÓC...</span>
                </div>
            </motion.div>
        )}

      </div>
        
      <div className="flex flex-col items-center mt-8 gap-3" onClick={handleContainerClick}>
          {totalBet === 0 && !isRolling && (
              <motion.span 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-yellow-500/80 text-sm font-bold animate-pulse"
              >
                  👇 Vui lòng đặt cược để bắt đầu!
              </motion.span>
          )}

          <button 
            onClick={() => rollDice()}
            disabled={isRolling || totalBet === 0}
            className={cn(
                "px-12 py-4 font-black text-2xl rounded-full shadow-lg transform transition border-b-8 relative overflow-hidden",
                isRolling || totalBet === 0
                    ? "bg-stone-700 text-stone-500 border-stone-800 cursor-not-allowed opacity-80"
                    : "bg-yellow-500 hover:bg-yellow-400 text-red-900 border-yellow-700 active:scale-95 active:border-b-0 active:mt-1 cursor-pointer"
            )}
          >
            {isRolling ? "ĐANG XÓC..." : "XÓC NGAY!"}
          </button>
      </div>
    </div>
  );
};
