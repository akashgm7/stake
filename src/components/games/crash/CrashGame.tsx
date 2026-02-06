"use client"

import { useState, useEffect, useRef } from "react";
import { BetControls } from "../BetControls";
import { useWallet } from "@/context/WalletContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CrashGame() {
    const { balance, updateBalance } = useWallet();
    const [multiplier, setMultiplier] = useState(1.00);
    const [status, setStatus] = useState<'idle' | 'playing' | 'crashed' | 'cashed_out' | 'won_but_waiting'>('idle');
    const [crashPoint, setCrashPoint] = useState(0);
    const [betAmount, setBetAmount] = useState(0);
    const [startTime, setStartTime] = useState(0);
    const [cashedOutAt, setCashedOutAt] = useState<number | null>(null);
    const requestRef = useRef<number | undefined>(undefined);

    const startRound = (amount: number) => {
        if (amount > balance) return;
        updateBalance(amount, 'bet', 'Crash');
        setBetAmount(amount);
        setStatus('playing');
        setMultiplier(1.00);
        setCashedOutAt(null);
        setStartTime(Date.now());

        // Generate crash point
        // Simple distribution: 1 / (1-random) with 1% house edge instant crash
        const r = Math.random();
        let crash = 0.99 / (1 - r);
        if (crash < 1) crash = 1; // Actually instant crash at 1.00 possible
        // Stake logic is more complex, but this is a good approximation
        // 0.99 for house edge means 1% of games crash instantly (multiplier < 1? no strict 1.00)

        setCrashPoint(crash);
    };

    const cashout = () => {
        if (status !== 'playing') return;
        const currentMult = multiplier;
        setCashedOutAt(currentMult);
        setStatus('won_but_waiting');
        // Don't award yet, wait for crash to show "results"?
        // Usually you get money instantly, but graph continues.
        updateBalance(betAmount * currentMult, 'win', 'Crash');
    };

    const update = () => {
        if (status !== 'playing' && status !== 'won_but_waiting') return;

        const now = Date.now();
        const elapsed = (now - startTime) / 1000; // seconds
        // Exponential growth: 1 * e^(0.06 * t) or similar
        // Standard crash is roughly: multiplier(t) = e^(0.06 * t)  (approximate speed)
        // Let's tweak speed to feel good
        const nextMult = Math.pow(Math.E, 0.06 * elapsed * 2.5); // 2.5x speed because e^0.06 is slow

        if (status === 'playing' && nextMult >= crashPoint) {
            setMultiplier(crashPoint);
            setStatus('crashed');
            return;
        }

        // If we already cashed out, we still update the graph until crash
        if (status === 'won_but_waiting' && nextMult >= crashPoint) {
            setMultiplier(crashPoint);
            setStatus('cashed_out'); // Game over state for "Round Over"
            return;
        }

        setMultiplier(nextMult);
        requestRef.current = requestAnimationFrame(update);
    };

    useEffect(() => {
        if (status === 'playing' || status === 'won_but_waiting') {
            requestRef.current = requestAnimationFrame(update);
        }
        return () => cancelAnimationFrame(requestRef.current!);
    }, [status, startTime, crashPoint]); // Deps? update function is closed over these values?
    // update needs to use refs or get fresh state if defined outside.
    // Actually simpler: stick to values available in scope if closures are fresh.
    // BUT requestAnimationFrame loop holds onto the function definition from the render where it started?
    // Use a ref for current status to check inside loop

    // Re-define update logic for stability:
    const statusRef = useRef(status);
    statusRef.current = status;

    // Actually, Effect-based loop is tricky with state.
    // Let's use `update` defined in effect to capture scope or minimal refs.

    // Correct loop logic:
    useEffect(() => {
        if (status !== 'playing' && status !== 'won_but_waiting') return;

        let animationFrame: number;

        const loop = () => {
            const now = Date.now();
            const elapsed = (now - startTime) / 1000;
            const nextMult = Math.pow(Math.E, 0.15 * elapsed); // speed adjusted

            if (nextMult >= crashPoint) {
                setMultiplier(crashPoint);
                // Determine end state based on ref
                if (statusRef.current === 'won_but_waiting') {
                    setStatus('cashed_out');
                } else {
                    setStatus('crashed');
                }
                return;
            }

            setMultiplier(nextMult);
            animationFrame = requestAnimationFrame(loop);
        };

        animationFrame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrame);
    }, [status, startTime, crashPoint]); // Only restarts if status changes phase (playing -> won_but_waiting)

    // Calculate SVG path
    // Map time/multiplier to X/Y
    // X = Time, Y = Multiplier
    // We need to scale constantly.
    // X domain: 0 to elapsed + 2s (lookahead)
    // Y domain: 1 to multiplier + 1 (headroom)
    // Simple view: static curve shape that scales? No, real graph.

    // For simplicity, just render the number big and a simple curve
    const points = [];
    // generate points for current time
    const maxT = (Math.log(multiplier) / 0.15); // inverse of formula
    const step = maxT / 20; // 20 points
    for (let t = 0; t <= maxT; t += step) {
        const m = Math.pow(Math.E, 0.15 * t);
        // normalize to 0..100
        points.push({ t, m });
    }
    // add current
    points.push({ t: maxT, m: multiplier });

    // Map points to 0,0 - 100,100 coordinate space
    // x: 0..maxT -> 0..100
    // y: 1..multiplier -> 100..0 (y is inverted in SVG)
    // But to keep curve looking stable, we might want fixed windows or expanding windows.
    // Expanding window:
    const maxX = Math.max(10, maxT);
    const maxY = Math.max(2, multiplier);

    const pathData = points.map((p, i) => {
        const x = (p.t / maxX) * 1000; // viewbox 1000
        const y = 600 - ((p.m - 1) / (maxY - 1)) * 600; // viewbox 600, start at bottom (600) for m=1
        return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
    }).join(' ');

    // Fill area
    const fillPath = `${pathData} L ${(maxT / maxX) * 1000},600 L 0,600 Z`;

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-[600px] border border-border rounded-xl overflow-hidden bg-card shadow-xl">
            <BetControls
                onBet={startRound}
                onCashout={cashout}
                gameStatus={status === 'won_but_waiting' ? 'playing' : status === 'cashed_out' || status === 'crashed' ? 'idle' : status}
            />

            <div className="flex-1 relative bg-zinc-900/50 flex flex-col p-6">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <div className="text-center">
                        <div className={cn(
                            "text-6xl md:text-8xl font-black font-mono tabular-nums transition-colors",
                            status === 'crashed' ? "text-red-600" :
                                status === 'won_but_waiting' || status === 'cashed_out' ? "text-green-500" : "text-white"
                        )}>
                            {multiplier.toFixed(2)}x
                        </div>
                        {status === 'crashed' && <div className="text-red-500 font-bold mt-2 text-2xl animate-in fade-in slide-in-from-top-4">CRASHED</div>}
                        {(status === 'cashed_out' || status === 'won_but_waiting') && (
                            <div className="text-green-500 font-bold mt-2 text-xl animate-in fade-in slide-in-from-top-4">
                                Cashed Out @ {cashedOutAt?.toFixed(2)}x
                            </div>
                        )}
                    </div>
                </div>

                <svg viewBox="0 0 1000 600" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="crashGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={status === 'crashed' ? 'rgba(239, 68, 68, 0.5)' : 'rgba(34, 197, 94, 0.5)'} />
                            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                        </linearGradient>
                    </defs>

                    {/* Grid lines (mock) */}
                    <line x1="0" y1="150" x2="1000" y2="150" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
                    <line x1="0" y1="300" x2="1000" y2="300" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
                    <line x1="0" y1="450" x2="1000" y2="450" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />

                    {status !== 'idle' && (
                        <>
                            <path d={fillPath} fill="url(#crashGradient)" />
                            <path d={pathData} fill="none" stroke={status === 'crashed' ? '#ef4444' : '#22c55e'} strokeWidth="8" vectorEffect="non-scaling-stroke" />
                        </>
                    )}
                </svg>
            </div>
        </div>
    );
}
