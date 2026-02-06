"use client"

import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Bomb, TrendingUp, Target, Dices, Disc } from "lucide-react";

interface LiveBet {
    id: string;
    game: 'Mines' | 'Plinko' | 'Crash' | 'Blackjack' | 'Wheel';
    user: string;
    bet: number;
    multiplier: number;
    payout: number;
    time: Date;
}

const GAME_ICONS = {
    Mines: Bomb,
    Plinko: Target,
    Crash: TrendingUp,
    Blackjack: Dices,
    Wheel: Disc,
};

const GAME_COLORS = {
    Mines: 'text-yellow-500',
    Plinko: 'text-pink-500',
    Crash: 'text-blue-500',
    Blackjack: 'text-green-500',
    Wheel: 'text-purple-500',
};

const USERNAMES = [
    "CryptoKing42", "LuckyDoge", "DiamondHands", "MoonShooter", "WhaleBet",
    "SatoshiFan", "NeonGambler", "HighRoller99", "StakeWhale", "BetMaster",
    "GoldenTicket", "RakeBack", "BigWinnerX", "LuckySeven7", "JackpotJoe",
    "CashMachine", "ProGamer123", "VIPPlayer", "TopDog", "SpinMaster"
];

const GAMES: LiveBet['game'][] = ['Mines', 'Plinko', 'Crash', 'Blackjack', 'Wheel'];

function generateFakeBet(): LiveBet {
    const game = GAMES[Math.floor(Math.random() * GAMES.length)];
    const bet = parseFloat((Math.random() * 500 + 1).toFixed(2));
    const isWin = Math.random() > 0.4; // 60% win rate for entertainment
    const multiplier = isWin ? parseFloat((Math.random() * 10 + 1).toFixed(2)) : 0;
    const payout = isWin ? parseFloat((bet * multiplier).toFixed(2)) : 0;

    return {
        id: Math.random().toString(36).substr(2, 9),
        game,
        user: USERNAMES[Math.floor(Math.random() * USERNAMES.length)],
        bet,
        multiplier,
        payout,
        time: new Date(),
    };
}

export function LiveBetsFeed() {
    const [bets, setBets] = useState<LiveBet[]>([]);

    useEffect(() => {
        // Initial bets
        const initialBets = Array.from({ length: 15 }, () => generateFakeBet());
        setBets(initialBets);

        // Add new bets periodically
        const interval = setInterval(() => {
            setBets(prev => [generateFakeBet(), ...prev.slice(0, 49)]); // Keep max 50
        }, 2000 + Math.random() * 2000); // Random interval 2-4s

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="border border-border/50 rounded-xl bg-card/50 backdrop-blur overflow-hidden">
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live Bets
                </h3>
                <Badge variant="secondary" className="text-xs">
                    {bets.length} recent
                </Badge>
            </div>
            <ScrollArea className="h-[400px]">
                <div className="divide-y divide-border/30">
                    {bets.map((bet, i) => {
                        const Icon = GAME_ICONS[bet.game];
                        const isWin = bet.payout > 0;
                        return (
                            <div
                                key={bet.id}
                                className={cn(
                                    "px-4 py-3 flex items-center gap-3 text-sm transition-colors",
                                    i === 0 && "animate-in fade-in slide-in-from-top-2 duration-300 bg-primary/5"
                                )}
                            >
                                <Icon className={cn("h-4 w-4 shrink-0", GAME_COLORS[bet.game])} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium truncate">{bet.user}</span>
                                        <span className="text-muted-foreground text-xs hidden sm:inline">{bet.game}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Bet ${bet.bet.toFixed(2)}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className={cn("font-mono font-semibold", isWin ? "text-green-500" : "text-red-500")}>
                                        {isWin ? `+$${bet.payout.toFixed(2)}` : `-$${bet.bet.toFixed(2)}`}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {isWin ? `${bet.multiplier.toFixed(2)}x` : "0.00x"}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </ScrollArea>
        </div>
    );
}
