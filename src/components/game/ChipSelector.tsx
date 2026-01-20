import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export const CHIP_VALUES = [
  { value: 10000, label: '10K', color: 'bg-blue-600 border-blue-400' },
  { value: 50000, label: '50K', color: 'bg-green-600 border-green-400' },
  { value: 100000, label: '100K', color: 'bg-red-600 border-red-400' },
  { value: 500000, label: '500K', color: 'bg-purple-600 border-purple-400' },
  { value: 1000000, label: '1M', color: 'bg-yellow-600 border-yellow-400' },
] as const;

interface ChipSelectorProps {
  selectedChip: number;
  onSelectChip: (value: number) => void;
  onClearBets: () => void;
}

export const ChipSelector: React.FC<ChipSelectorProps> = ({ 
  selectedChip, 
  onSelectChip, 
  onClearBets 
}) => {
  return (
    <div className="flex flex-col items-center gap-4 my-6 p-4 bg-black/40 rounded-xl border border-white/10 backdrop-blur-md w-full max-w-4xl mx-auto">
      <div className="flex flex-wrap justify-center gap-3">
        {CHIP_VALUES.map((chip) => (
          <motion.button
            key={chip.value}
            whileHover={{ scale: 1.1, translateY: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelectChip(chip.value)}
            className={cn(
              "relative w-16 h-16 rounded-full flex items-center justify-center font-bold text-white shadow-lg border-4 transition-all",
              chip.color,
              selectedChip === chip.value 
                ? "ring-4 ring-white scale-110 z-10 shadow-2xl" 
                : "opacity-80 hover:opacity-100"
            )}
          >
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-white/30 opacity-50" />
            <span className="drop-shadow-md text-sm md:text-base">{chip.label}</span>
          </motion.button>
        ))}
      </div>
      
      <div className="flex items-center gap-4 w-full justify-between px-4 border-t border-white/10 pt-4 mt-2">
         <div className="text-stone-400 text-xs md:text-sm italic">
            <span className="font-bold text-yellow-500">Cách chơi:</span> Chọn chip ở trên, sau đó bấm vào hình để đặt cược. <br className="hidden md:block"/> Chuột phải để xóa cược.
         </div>

         <button
            onClick={onClearBets}
            className="px-4 py-2 bg-red-900/80 hover:bg-red-800 text-red-100 rounded-lg text-xs font-bold border border-red-500/30 transition shadow-lg hover:shadow-red-900/50"
         >
            XÓA HẾT CƯỢC
         </button>
      </div>
    </div>
  );
};
