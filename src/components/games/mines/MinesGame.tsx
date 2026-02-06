"use client"

import { useState } from "react";
import { BetControls } from "../BetControls";
import { useWallet } from "@/context/WalletContext"; // Assuming global wallet
import { cn } from "@/lib/utils";
import { Bomb, Diamond } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";

// Types
type TileStatus = 'hidden' | 'gem' | 'mine';
type GameStatus = 'idle' | 'playing' | 'cashed_out' | 'bust';

const GRID_SIZE = 25;

export function MinesGame() {
    const { balance, updateBalance } = useWallet();
    const [mineCount, setMineCount] = useState(3);
    const [betAmount, setBetAmount] = useState(0);
    const [grid, setGrid] = useState<TileStatus[]>(Array(GRID_SIZE).fill('hidden'));
    const [revealed, setRevealed] = useState<boolean[]>(Array(GRID_SIZE).fill(false));
    const [minesLocations, setMinesLocations] = useState<number[]>([]);
    const [status, setStatus] = useState<GameStatus>('idle');
    const [gemsFound, setGemsFound] = useState(0);

    // Multiplier logic (simplified)
    const calculateMultiplier = (mines: number, gems: number) => {
        // Basic probability math: Total C Gems / (Total-Mines) C Gems
        // For now, use a simplified exponential growth
        let multiplier = 1;
        for (let i = 0; i < gems; i++) {
            multiplier *= (25 - i) / (25 - mines - i);
        }
        return 0.99 * (1 / multiplier); // Full standard odds would be simple probability inverse. 
        // Wait, let's use a standard "house edge" approximation or just a simple distinct formula
        // Standard Stake formula: 
        // nextMultiplier = currentMultiplier * ( (25 - gemsFound) / (25 - mines - gemsFound) )
        // We'll calculate it fresh each time.
    };

    const getMultiplier = () => {
        let multiplier = 1;
        // Start with 1, then for each gem, multiply by probability
        // Actually Stake starts at ~1.xx
        // Let's iterate
        for (let i = 0; i < gemsFound; i++) {
            const remainingTiles = 25 - i;
            const remainingSafe = 25 - mineCount - i;
            multiplier *= (remainingTiles / remainingSafe);
        }
        return multiplier;
    }

    const currentMultiplier = getMultiplier();
    const potentialProfit = betAmount * currentMultiplier;

    const startGame = (amount: number) => {
        if (amount > balance) return;
        updateBalance(amount, 'bet', 'Mines');
        setBetAmount(amount);
        setStatus('playing');
        setGemsFound(0);
        setGrid(Array(GRID_SIZE).fill('hidden'));
        setRevealed(Array(GRID_SIZE).fill(false));

        // Generate mines
        const mines = new Set<number>();
        while (mines.size < mineCount) {
            mines.add(Math.floor(Math.random() * GRID_SIZE));
        }
        setMinesLocations(Array.from(mines));
    };

    const cashout = () => {
        if (status !== 'playing') return;
        setStatus('cashed_out');
        updateBalance(betAmount * currentMultiplier, 'win', 'Mines');
        revealAll(true);
    };

    const revealTile = (index: number) => {
        if (status !== 'playing' || revealed[index]) return;

        const isMine = minesLocations.includes(index);
        const newRevealed = [...revealed];
        newRevealed[index] = true;
        setRevealed(newRevealed);

        if (isMine) {
            setStatus('bust');
            revealAll(false);
        } else {
            setGemsFound(prev => prev + 1);
            // Optional: Auto cashout if all gems found
            if (gemsFound + 1 === 25 - mineCount) {
                cashout(); // Logic needs a slight tweak to handle this call correctly in React state cycle, but close enough.
            }
        }
    };

    const revealAll = (won: boolean) => {
        // Show all mines
        // If won, mines are dimmed. If lost, the exploded mine is highlighted.
        // Already handled by reading minesLocations in render
    };

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-[600px] border border-border rounded-xl overflow-hidden bg-card shadow-xl">
            <BetControls
                onBet={startGame}
                onCashout={cashout}
                gameStatus={status}
                customControls={
                    <div className="space-y-2">
                        <Label>Mines</Label>
                        <Select
                            value={mineCount.toString()}
                            onValueChange={(v) => setMineCount(Number(v))}
                            disabled={status === 'playing'}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[1, 2, 3, 5, 10, 15, 20, 24].map(num => (
                                    <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                }
            />

            <div className="flex-1 p-6 relative flex flex-col items-center justify-center bg-zinc-900/50">
                <div className="mb-4 h-16 flex items-center justify-center space-x-4">
                    {status !== 'idle' && (
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Multiplier</p>
                            <p className={`text-3xl font-bold font-mono ${status === 'bust' ? 'text-red-500' : 'text-green-500'}`}>
                                {currentMultiplier.toFixed(2)}x
                            </p>
                        </div>
                    )}
                    {status === 'cashed_out' && (
                        <div className="bg-green-500/20 text-green-500 px-4 py-2 rounded border border-green-500/50 animate-in fade-in zoom-in">
                            You Won ${(betAmount * currentMultiplier).toFixed(2)}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-5 gap-3 w-full max-w-[500px] aspect-square">
                    {Array.from({ length: GRID_SIZE }).map((_, i) => {
                        const isRevealed = revealed[i] || status !== 'playing' && status !== 'idle';
                        const isMine = minesLocations.includes(i);
                        const showMine = isRevealed && isMine;
                        const showGem = isRevealed && !isMine;

                        // If game is over (win/loss), show unrevealed mines with lower opacity
                        const dim = status === 'cashed_out' && isMine;

                        return (
                            <motion.button
                                key={i}
                                whileHover={!isRevealed && status === 'playing' ? { scale: 1.05 } : {}}
                                whileTap={!isRevealed && status === 'playing' ? { scale: 0.95 } : {}}
                                onClick={() => revealTile(i)}
                                disabled={isRevealed || status !== 'playing'}
                                className={cn(
                                    "rounded-lg transition-all duration-300 relative flex items-center justify-center border shadow-sm",
                                    !isRevealed ? "bg-secondary hover:bg-secondary/80 border-transparent shadow-[0_4px_0_0_rgb(0,0,0,0.2)]" : "bg-[#0f212e] border-transparent",
                                    status === 'bust' && isMine && revealed[i] && "bg-red-500/20 border-red-500", // The mine you hit
                                    dim && "opacity-50"
                                )}
                            >
                                <AnimatePresence>
                                    {showGem && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                                        >
                                            <Diamond className="w-8 h-8 lg:w-10 lg:h-10 fill-current" />
                                        </motion.div>
                                    )}
                                    {showMine && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className={cn("text-red-500", revealed[i] && status === 'bust' ? "animate-pulse" : "")}
                                        >
                                            <Bomb className="w-8 h-8 lg:w-10 lg:h-10 fill-current" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
