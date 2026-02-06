"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useWallet } from "@/context/WalletContext";
import { useState } from "react";

interface BetControlsProps {
    onBet: (amount: number, options?: any) => void;
    onCashout?: () => void;
    gameStatus: 'idle' | 'playing' | 'cashed_out' | 'bust';
    minBet?: number;
    maxBet?: number;
    customControls?: React.ReactNode;
    disableControls?: boolean;
}

export function BetControls({
    onBet,
    onCashout,
    gameStatus,
    minBet = 0.1,
    maxBet = 100,
    customControls,
    disableControls = false
}: BetControlsProps) {
    const { balance } = useWallet();
    const [betAmount, setBetAmount] = useState(10); // Default bet

    const handleBet = () => {
        if (betAmount > balance) {
            alert("Insufficient balance");
            return;
        }
        if (betAmount < minBet) return;
        onBet(betAmount);
    };

    return (
        <div className="w-full lg:w-80 bg-background/50 border-r border-border/50 flex flex-col p-4 gap-6 h-full min-h-[500px]">
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Bet Amount</Label>
                    <div className="relative">
                        <Input
                            type="number"
                            value={betAmount}
                            onChange={(e) => setBetAmount(Number(e.target.value))}
                            className="pr-12"
                            disabled={gameStatus === 'playing' || disableControls}
                        />
                        <div className="absolute right-1 top-1 flex gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => setBetAmount(betAmount / 2)}
                                disabled={gameStatus === 'playing' || disableControls}
                            >
                                ½
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => setBetAmount(betAmount * 2)}
                                disabled={gameStatus === 'playing' || disableControls}
                            >
                                2x
                            </Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                        {[1, 10, 100, "Max"].map((val) => (
                            <Button
                                key={val}
                                variant="secondary"
                                size="sm"
                                className="text-xs"
                                onClick={() => setBetAmount(val === "Max" ? balance : Number(val))}
                                disabled={gameStatus === 'playing' || disableControls}
                            >
                                {val}
                            </Button>
                        ))}
                    </div>
                </div>

                {customControls}

                <Button
                    size="lg"
                    className={`w-full text-lg font-bold h-14 ${gameStatus === 'playing' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}
                    onClick={gameStatus === 'playing' && onCashout ? onCashout : handleBet}
                    disabled={(gameStatus === 'playing' && !onCashout) || disableControls}
                >
                    {gameStatus === 'playing' ? "Cashout" : "Bet"}
                </Button>
            </div>
        </div>
    );
}
