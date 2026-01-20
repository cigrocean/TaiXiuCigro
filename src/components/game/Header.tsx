import React from 'react';
import { useGameStore } from '@/store/gameStore';

export const Header: React.FC = () => {
  const { balance, resetGame } = useGameStore();

  return (
    <div className="w-full p-4 flex justify-between items-center bg-zinc-900/90 text-white shadow-md sticky top-0 z-50 backdrop-blur-md">
       <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-yellow-500 tracking-tighter uppercase hidden md:block">Tài Xỉu Cigro</h1>
            <span className="md:hidden text-xl font-black text-yellow-500">TÀI XỈU</span>
       </div>

       <div className="flex items-center gap-4">
          <div className="flex flex-col items-end mr-2">
             <span className="text-xs text-zinc-400">Tài sản (VND)</span>
             <span className="text-xl font-mono text-green-400 font-bold">{balance.toLocaleString()}</span>
          </div>
          
          <button
            onClick={() => {
                import('sonner').then(({ toast }) => {
                    toast.info("Đang chuyển hướng đến ví Momo...", {
                        description: "Vui lòng đợi trong giây lát để thực hiện rút tiền.",
                        duration: 2000,
                    });
                });
                
                setTimeout(() => {
                    window.open("https://me.momo.vn/oceanondawave", "_blank");
                }, 1500);
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-2 rounded-lg font-bold transition shadow-lg border border-purple-500"
          >
            Rút tiền
          </button>

          <button 
            onClick={() => {
                if(confirm("Bạn có chắc muốn chơi lại từ đầu?")) resetGame();
            }}
            className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-2 rounded-lg font-bold transition"
          >
            Reset
          </button>
       </div>
    </div>
  );
};
