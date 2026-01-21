import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/game/Header';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 font-sans selection:bg-yellow-500/30">
        <Header />
        <main className="container mx-auto px-4 pb-24 pt-4">
            <Outlet />
        </main>
        
        <footer className="fixed bottom-0 left-0 w-full bg-black/80 backdrop-blur text-center py-2 text-[10px] text-stone-600 z-40">
           Tài Xỉu Cigro - Được tạo bởi AI Agent
        </footer>
        {/* Toast is handling globally in App usually, or here */}
    </div>
  );
};
