import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaDice, FaFish } from 'react-icons/fa';

export const Home: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
            <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">Chọn Game</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl px-4">
                <Link to="/bau-cua" className="group">
                    <motion.div 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gradient-to-br from-red-900 to-red-950 border-4 border-yellow-600 rounded-3xl p-8 shadow-2xl relative overflow-hidden h-64 flex flex-col items-center justify-center gap-4 group-hover:shadow-yellow-900/50 transition-all"
                    >
                        <FaDice className="text-6xl text-yellow-500 mb-2 drop-shadow-md" />
                        <h3 className="text-2xl font-black text-yellow-500 uppercase z-10">Bầu Cua</h3>
                        <p className="text-stone-400 text-sm z-10 text-center">Game dân gian cổ điển. <br/>Đặt cược và chờ vận may!</p>
                        
                        <div className="absolute inset-0 bg-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>
                </Link>

                <Link to="/fish-hunter" className="group">
                     <motion.div 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gradient-to-br from-blue-900 to-blue-950 border-4 border-cyan-500 rounded-3xl p-8 shadow-2xl relative overflow-hidden h-64 flex flex-col items-center justify-center gap-4 group-hover:shadow-cyan-900/50 transition-all"
                    >
                        <FaFish className="text-6xl text-cyan-400 mb-2 drop-shadow-md" />
                        <h3 className="text-2xl font-black text-cyan-400 uppercase z-10">Bắn Cá</h3>
                        <p className="text-stone-400 text-sm z-10 text-center">Săn cá đại dương. <br/>Kỹ năng và phản xạ!</p>

                         <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>
                </Link>
            </div>
        </div>
    );
};
