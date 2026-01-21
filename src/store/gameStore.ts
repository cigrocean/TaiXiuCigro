import { create } from 'zustand';


export type GameItem = 'bau' | 'cua' | 'tom' | 'ca' | 'ga' | 'nai';
export const GAME_ITEMS: GameItem[] = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'];

interface RoundResult {
  won: boolean;
  totalKo: number; 
  netGain: number;
  details: { item: GameItem; amount: number; won: number }[];
}

interface GameState {
  balance: number;
  bets: Record<GameItem, number>;
  dice: GameItem[];
  displayDice: GameItem[]; // For animation/display purposes
  isRolling: boolean;
  history: GameItem[][];
  lastResult: RoundResult | null;
  
  // Actions
  placeBet: (item: GameItem, amount: number) => void;
  removeBet: (item: GameItem) => void;
  resetBets: () => void;
  rollDice: () => Promise<void>;
  resetGame: () => void; // Reset balance to default
  dismissResult: () => void;
  // Generic transaction for other games
  transaction: (amount: number) => boolean; // Returns true if successful (enough balance)

  // Fish Hunter
  gunLevel: number;
  upgradeGun: () => boolean;
  resetGun: () => void;
}

const DEFAULT_BALANCE = 1000000; // 1,000,000 VND

export const useGameStore = create<GameState>()(
    (set, get) => ({
      balance: DEFAULT_BALANCE,
      bets: {
        bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0
      },
      dice: ['bau', 'bau', 'bau'],
      displayDice: ['bau', 'bau', 'bau'],
      isRolling: false,
      history: [],

      lastResult: null,
      gunLevel: 1, // Default gun level

      placeBet: (item, amount) => {
        const { balance, bets, isRolling } = get();
        if (isRolling) return;
        if (balance < amount) return; // Not enough money

        set({
          balance: balance - amount,
          bets: { ...bets, [item]: bets[item] + amount }
        });
      },

      removeBet: (item) => {
        const { bets, balance, isRolling } = get();
        if (isRolling) return;
        const amount = bets[item];
        if (amount === 0) return;

        set({
          balance: balance + amount,
          bets: { ...bets, [item]: 0 }
        });
      },

      resetBets: () => {
        const { bets, balance, isRolling } = get();
        if (isRolling) return;
        
        const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);
        set({
          balance: balance + totalBet,
          bets: { bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 }
        });
      },

      rollDice: async () => {
        const { bets, isRolling } = get();
        if (isRolling) return;

        set({ isRolling: true, lastResult: null });
        
        // Wait for animation (component handles this duration visually)
        // We simulate logic delay here
        await new Promise(resolve => setTimeout(resolve, 3000)); // Longer shake!

        const newDice = [
          GAME_ITEMS[Math.floor(Math.random() * 6)],
          GAME_ITEMS[Math.floor(Math.random() * 6)],
          GAME_ITEMS[Math.floor(Math.random() * 6)]
        ];

        // Calculate winnings
        let totalWinnings = 0;
        const counts = newDice.reduce((acc, item) => {
          acc[item] = (acc[item] || 0) + 1;
          return acc;
        }, {} as Record<GameItem, number>);

        let totalBetAmount = 0;
        const roundDetails: { item: GameItem; amount: number; won: number }[] = [];
        
        Object.entries(bets).forEach(([item, amount]) => {
            const gameItem = item as GameItem;
            if (amount > 0) {
                totalBetAmount += amount;
                const count = counts[gameItem] || 0;
                let wonAmount = 0;
                
                if (count > 0) {
                    // Return stake + (stake * count)
                    wonAmount = amount * (1 + count);
                    totalWinnings += wonAmount;
                }
                
                roundDetails.push({
                    item: gameItem,
                    amount: amount,
                    won: wonAmount
                });
            }
        });
        
        const netGain = totalWinnings - totalBetAmount;

        set((state) => ({
          balance: state.balance + totalWinnings,
          dice: newDice,
          displayDice: newDice,
          history: [newDice, ...state.history].slice(0, 10),
          isRolling: false,
          bets: { bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 },
          lastResult: {
              won: totalWinnings > 0,
              totalKo: totalWinnings,
              netGain: netGain,
              details: roundDetails
          }
        }));
        
        if (netGain > 0) {
             import('canvas-confetti').then((confetti) => {
                 confetti.default({
                     particleCount: 150,
                     spread: 100,
                     origin: { y: 0.6 }
                 });
             });
        }
      },

      resetGame: () => {
        set({
           balance: DEFAULT_BALANCE,
           bets: { bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 },
           history: [],
           lastResult: null
        });
      },

      dismissResult: () => {
        set({ lastResult: null });
      },

      transaction: (amount: number) => {
          const { balance } = get();
          if (balance + amount < 0) return false;
          set({ balance: balance + amount });
          return true;
      },

      upgradeGun: () => {
        const { balance, gunLevel } = get();
        let cost = 0;
        
        // Cost to reach NEXT level
        switch (gunLevel) {
            case 1: cost = 50000; break;    // To Lv 2
            case 2: cost = 200000; break;   // To Lv 3
            case 3: cost = 1000000; break;  // To Lv 4
            case 4: cost = 5000000; break;  // To Lv 5
            default: return false; // Max level
        }

        if (balance < cost) return false;

        set({ balance: balance - cost, gunLevel: gunLevel + 1 });
        return true;
      },

      resetGun: () => {
          set({ gunLevel: 1 });
      }

    })
);
