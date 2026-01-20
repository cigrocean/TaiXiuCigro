import React, { useState } from 'react';
import { useGameStore, GAME_ITEMS, type GameItem } from '@/store/gameStore';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { IconBau, IconCua, IconTom, IconCa, IconGa, IconNai } from './GameIcons';
import { ChipSelector } from './ChipSelector';

const ITEM_COLORS: Record<GameItem, string> = {
  bau: 'text-green-500 bg-green-950/30 border-green-500/50',
  cua: 'text-orange-500 bg-orange-950/30 border-orange-500/50',
  tom: 'text-red-500 bg-red-950/30 border-red-500/50',
  ca: 'text-blue-500 bg-blue-950/30 border-blue-500/50',
  ga: 'text-yellow-500 bg-yellow-950/30 border-yellow-500/50',
  nai: 'text-amber-500 bg-amber-950/30 border-amber-500/50'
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

export const BettingBoard: React.FC = () => {
  const { bets, placeBet, removeBet, resetBets, isRolling } = useGameStore();
  const [selectedChip, setSelectedChip] = useState<number>(10000);

  const handleBet = (item: GameItem) => {
    placeBet(item, selectedChip);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4">
      
      <ChipSelector 
        selectedChip={selectedChip} 
        onSelectChip={setSelectedChip} 
        onClearBets={resetBets}
      />

      <div className="grid grid-cols-3 gap-4 p-4">
        {GAME_ITEMS.map((item) => {
          const Icon = ICONS[item];
          return (
              <motion.div
              key={item}
              whileTap={{ scale: 0.95 }}
              className={cn(
                  "relative aspect-square rounded-2xl shadow-xl flex flex-col items-center justify-center cursor-pointer border-4 transition-all overflow-hidden backdrop-blur-sm select-none",
                  ITEM_COLORS[item],
                  bets[item] > 0 ? "border-yellow-400 ring-2 ring-yellow-400/50" : "hover:scale-[1.02]",
                  isRolling && "opacity-80 pointer-events-none grayscale-[0.5]"
              )}
              onClick={() => handleBet(item)}
              onContextMenu={(e) => {
                  e.preventDefault();
                  removeBet(item);
              }}
              >
              {/* Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />

              {/* Icon */}
              <div className="relative z-10 transform transition-transform duration-300 hover:scale-110 drop-shadow-2xl">
                  <Icon className="w-16 h-16 md:w-20 md:h-20" />
              </div>
              
              {/* Name */}
              <div className="relative z-10 mt-2 text-xl md:text-2xl font-black uppercase tracking-wider drop-shadow-md text-white">
                  {ITEM_NAMES[item]}
              </div>

              {/* Bet Amount Badge */}
              <AnimatePresence>
                {bets[item] > 0 && (
                    <motion.div 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="absolute top-2 right-2 bg-yellow-500 text-red-900 font-extrabold px-3 py-1 rounded-lg shadow-lg border-2 border-white min-w-[3rem] text-center z-20"
                    >
                    {(bets[item] / 1000).toLocaleString()}K
                    </motion.div>
                )}
              </AnimatePresence>
              </motion.div>
          );
        })}
      </div>
    </div>
  );
};
