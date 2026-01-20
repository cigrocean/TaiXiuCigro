import { BettingBoard } from "@/components/game/BettingBoard"
import { DiceBowl } from "@/components/game/DiceBowl"
import { Header } from "@/components/game/Header"
import { Toaster } from "sonner"

function App() {
  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 font-sans selection:bg-yellow-500 selection:text-black pb-20">
      <Header />
      
      <main className="container mx-auto flex flex-col items-center gap-8 pt-8">
        <div className="text-center space-y-2">
           <h2 className="text-sm font-bold text-yellow-600 tracking-widest uppercase">Cờ bạc người không chơi là người thắng</h2>
        </div>

        <DiceBowl />
        
        <div className="w-full px-4">
             <div className="w-full h-1 bg-gradient-to-r from-transparent via-stone-700 to-transparent my-4" />
             <h3 className="text-center mb-4 text-stone-400 font-bold uppercase text-sm">Đặt cược</h3>
             <BettingBoard />
        </div>
      </main>

      <footer className="fixed bottom-0 w-full bg-black/80 backdrop-blur text-center py-2 text-[10px] text-stone-600">
         Bầu Cua Cá Ngựa - Được tạo bởi AI Agent
      </footer>
      <Toaster position="top-center" theme="dark" richColors />
    </div>
  )
}

export default App
