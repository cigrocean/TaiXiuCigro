import { BettingBoard } from "@/components/game/BettingBoard";
import { DiceBowl } from "@/components/game/DiceBowl";

export const BauCuaPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center space-y-2">
         <h2 className="text-sm font-bold text-yellow-600 tracking-widest uppercase">Cờ bạc người không chơi là người thắng</h2>
      </div>

      <DiceBowl />
      
      <div className="w-full px-4">
           <div className="w-full h-1 bg-gradient-to-r from-transparent via-stone-700 to-transparent my-4" />
           <h3 className="text-center mb-4 text-stone-400 font-bold uppercase text-sm">Đặt cược</h3>
           <BettingBoard />
      </div>
    </div>
  );
};
