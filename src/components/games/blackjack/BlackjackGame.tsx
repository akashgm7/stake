"use client"

import { useState, useEffect } from "react";
import { BetControls } from "../BetControls";
import { useWallet } from "@/context/WalletContext";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Club, Diamond, Heart, Spade } from "lucide-react";

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

interface Card {
    suit: Suit;
    rank: Rank;
    value: number;
    id: string; // unique for keys
}

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function BlackjackGame() {
    const { balance, updateBalance } = useWallet();
    const [betAmount, setBetAmount] = useState(0);
    const [status, setStatus] = useState<'idle' | 'playing' | 'dealer_turn' | 'finished'>('idle');
    const [playerHand, setPlayerHand] = useState<Card[]>([]);
    const [dealerHand, setDealerHand] = useState<Card[]>([]);
    const [deck, setDeck] = useState<Card[]>([]);
    const [result, setResult] = useState<'win' | 'loss' | 'push' | 'blackjack' | null>(null);

    const createDeck = () => {
        const newDeck: Card[] = [];
        SUITS.forEach(suit => {
            RANKS.forEach(rank => {
                let value = parseInt(rank);
                if (isNaN(value)) {
                    if (rank === 'A') value = 11;
                    else value = 10;
                }
                newDeck.push({ suit, rank, value, id: Math.random().toString() });
            });
        });
        // Shuffle
        for (let i = newDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
        }
        return newDeck;
    };

    const getHandValue = (hand: Card[]) => {
        let value = 0;
        let aces = 0;
        hand.forEach(card => {
            value += card.value;
            if (card.rank === 'A') aces++;
        });
        while (value > 21 && aces > 0) {
            value -= 10;
            aces--;
        }
        return value;
    };

    const startRound = (amount: number) => {
        if (amount > balance) return;
        updateBalance(amount, 'bet', 'Blackjack');
        setBetAmount(amount);
        const newDeck = createDeck();

        const pHand = [newDeck.pop()!, newDeck.pop()!];
        const dHand = [newDeck.pop()!, newDeck.pop()!];

        setDeck(newDeck);
        setPlayerHand(pHand);
        setDealerHand(dHand);
        setStatus('playing');
        setResult(null);

        // Check for instant blackjack
        if (getHandValue(pHand) === 21) {
            if (getHandValue(dHand) === 21) {
                setResult('push');
                setStatus('finished');
                updateBalance(amount, 'win', 'Blackjack'); // Refund
            } else {
                setResult('blackjack');
                setStatus('finished');
                updateBalance(amount * 2.5, 'win', 'Blackjack');
            }
        }
    };

    const hit = () => {
        const newDeck = [...deck];
        const card = newDeck.pop()!;
        const newHand = [...playerHand, card];
        setDeck(newDeck);
        setPlayerHand(newHand);

        if (getHandValue(newHand) > 21) {
            setStatus('finished');
            setResult('loss');
        }
    };

    const stand = () => {
        setStatus('dealer_turn');
    };

    // Dealer logic
    useEffect(() => {
        if (status === 'dealer_turn') {
            const playDealer = async () => {
                let dHand = [...dealerHand];
                let dDeck = [...deck];

                // Simple AI: Hit until 17
                while (getHandValue(dHand) < 17) {
                    await new Promise(r => setTimeout(r, 800)); // Delay for dramatic effect
                    dHand.push(dDeck.pop()!);
                    setDealerHand([...dHand]);
                    setDeck(dDeck);
                }

                // Compare
                const pVal = getHandValue(playerHand);
                const dVal = getHandValue(dHand);

                let res: 'win' | 'loss' | 'push' = 'loss';
                if (dVal > 21 || pVal > dVal) res = 'win';
                else if (pVal === dVal) res = 'push';
                else res = 'loss';

                setResult(res);
                setStatus('finished');

                if (res === 'win') updateBalance(betAmount * 2, 'win', 'Blackjack');
                if (res === 'push') updateBalance(betAmount, 'win', 'Blackjack');
            };
            playDealer();
        }
    }, [status]); // Dependencies tricky here, logic should be robust

    const double = () => {
        if (balance < betAmount) return; // Need extra funds
        updateBalance(betAmount, 'bet', 'Blackjack');
        setBetAmount(prev => prev * 2);

        const newDeck = [...deck];
        const card = newDeck.pop()!;
        const newHand = [...playerHand, card];
        setDeck(newDeck);
        setPlayerHand(newHand);

        if (getHandValue(newHand) > 21) {
            setStatus('finished');
            setResult('loss');
        } else {
            setStatus('dealer_turn');
        }
    };

    const renderCard = (card: Card, index: number, hidden = false) => {
        if (hidden) {
            return (
                <motion.div
                    initial={{ rotateY: 180, scale: 0.8 }}
                    animate={{ rotateY: 0, scale: 1 }}
                    className="w-20 h-28 lg:w-24 lg:h-32 bg-blue-900 rounded-lg border-2 border-white/20 flex items-center justify-center shadow-lg"
                    key="hidden"
                >
                    <div className="w-full h-full bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.1)_10px,rgba(255,255,255,0.1)_20px)] rounded opacity-50" />
                </motion.div>
            );
        }

        const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
        const Icon = card.suit === 'hearts' ? Heart : card.suit === 'diamonds' ? Diamond : card.suit === 'clubs' ? Club : Spade;

        return (
            <motion.div
                key={card.id}
                initial={{ scale: 0.5, y: -50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="w-20 h-28 lg:w-24 lg:h-32 bg-white rounded-lg flex flex-col items-center justify-between p-2 shadow-lg relative select-none"
            >
                <div className={cn("text-lg font-bold self-start", isRed ? "text-red-600" : "text-black")}>
                    {card.rank}
                </div>
                <Icon className={cn("w-8 h-8 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2", isRed ? "text-red-600" : "text-black")} fill="currentColor" />
                <div className={cn("text-lg font-bold self-end rotate-180", isRed ? "text-red-600" : "text-black")}>
                    {card.rank}
                </div>
            </motion.div>
        );
    };

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-[600px] border border-border rounded-xl overflow-hidden bg-card shadow-xl">
            <BetControls
                onBet={startRound}
                gameStatus={status === 'finished' ? 'idle' : status === 'idle' ? 'idle' : 'playing'} // Playing disables bet
                disableControls={status !== 'idle' && status !== 'finished'}
                customControls={
                    status === 'playing' ? (
                        <div className="grid grid-cols-2 gap-2">
                            <Button onClick={hit} className="bg-blue-600 hover:bg-blue-700">Hit</Button>
                            <Button onClick={stand} className="bg-orange-600 hover:bg-orange-700">Stand</Button>
                            <Button onClick={double} className="col-span-2 bg-purple-600 hover:bg-purple-700" disabled={playerHand.length > 2}>Double</Button>
                        </div>
                    ) : null
                }
            />

            <div className="flex-1 bg-[#1a3c2f] flex flex-col relative p-6 items-center justify-between">
                {/* Dealer */}
                <div className="flex flex-col items-center gap-4 mt-8">
                    <div className="flex gap-2 relative">
                        {dealerHand.map((card, i) => (
                            <div key={i} className="" style={{ transform: `translateX(${i * -40}px)` }}>
                                {renderCard(card, i, status === 'playing' && i === 1)}
                            </div>
                        ))}
                        {dealerHand.length === 0 && <div className="h-32 w-24 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center opacity-50">Dealer</div>}
                    </div>
                    {status !== 'playing' && dealerHand.length > 0 && (
                        <div className="bg-black/50 px-3 py-1 rounded-full text-white font-mono">
                            {getHandValue(dealerHand)}
                        </div>
                    )}
                </div>

                {/* Result Overlay */}
                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                        >
                            <div className="bg-background border border-border p-6 rounded-xl shadow-2xl text-center">
                                <h2 className={cn("text-4xl font-black uppercase mb-2",
                                    result === 'win' || result === 'blackjack' ? "text-green-500" :
                                        result === 'loss' ? "text-red-500" : "text-yellow-500"
                                )}>
                                    {result === 'blackjack' ? 'BLACKJACK!' : result === 'win' ? 'YOU WIN' : result === 'loss' ? 'DEALER WINS' : 'PUSH'}
                                </h2>
                                {result === 'win' && <p className="text-xl font-mono text-green-400">+${betAmount * 2}</p>}
                                {result === 'blackjack' && <p className="text-xl font-mono text-green-400">+${betAmount * 2.5}</p>}
                                <Button className="mt-4" onClick={() => { setStatus('idle'); setPlayerHand([]); setDealerHand([]); setResult(null); }}>
                                    Play Again
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Player */}
                <div className="flex flex-col items-center gap-4 mb-8">
                    {playerHand.length > 0 && (
                        <div className="bg-black/50 px-3 py-1 rounded-full text-white font-mono mb-2">
                            {getHandValue(playerHand)}
                        </div>
                    )}
                    <div className="flex gap-2">
                        {playerHand.map((card, i) => (
                            <div key={card.id} style={{ transform: `translateX(${i * 20}px)` }}>
                                {renderCard(card, i)}
                            </div>
                        ))}
                        {playerHand.length === 0 && <div className="h-32 w-24 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center opacity-50">Player</div>}
                    </div>
                </div>
            </div>
        </div>
    );
}
