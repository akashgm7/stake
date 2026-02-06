"use client"

import { useState } from "react";
import { BetControls } from "../BetControls";
import { useWallet } from "@/context/WalletContext";
import { motion, useAnimation } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// Segments for different risk levels
const RISKS = {
    low: [1.5, 1.2, 1.2, 1.2, 1.2, 1.2, 1.5, 1.2, 1.2, 1.2, 1.2, 1.2, 1.5, 1.2, 1.2, 1.2, 1.2, 1.2], // Safer
    medium: [2.0, 0.0, 1.5, 0.0, 2.0, 0.0, 1.5, 0.0, 3.0, 0.0, 1.5, 0.0, 2.0, 0.0, 1.5, 0.0],
    high: [9.9, 0.0, 0.0, 0.0, 0.0, 0.0, 9.9, 0.0, 0.0, 0.0, 0.0, 0.0, 9.9, 0.0, 0.0, 0.0], // High risk
} as const;

type RiskLevel = keyof typeof RISKS;

export function RouletteGame() {
    const { balance, updateBalance } = useWallet();
    const [risk, setRisk] = useState<RiskLevel>('medium');
    const [segments, setSegments] = useState(RISKS['medium'].length);
    const [betAmount, setBetAmount] = useState(0);
    const [status, setStatus] = useState<'idle' | 'spinning' | 'won' | 'loss'>('idle');
    const [result, setResult] = useState<number | null>(null);
    const controls = useAnimation();

    const currentSegments = RISKS[risk];
    const segmentAngle = 360 / currentSegments.length;

    const spin = async (amount: number) => {
        if (amount > balance) return;
        updateBalance(amount, 'bet', 'Wheel');
        setBetAmount(amount);
        setStatus('spinning');
        setResult(null);

        // Determine result beforehand (server-side logic simulation)
        // Random segment
        const segmentIndex = Math.floor(Math.random() * currentSegments.length);
        const multiplier = currentSegments[segmentIndex];

        // Calculate rotation
        // We want to land on the segment. 
        // Wheel spins clockwise, so segment at index i is at angle: - (i * segmentAngle) ?
        // Let's assume index 0 is at top (0 deg).
        // To land index i at top, we rotate to - (i * segmentAngle).
        // Add multiple full rotations for effect (e.g. 5 rotations = 1800 deg).
        const extraSpins = 5;
        const baseRotation = 360 * extraSpins;
        const targetRotation = baseRotation + (360 - (segmentIndex * segmentAngle));
        // Add some randomness within the segment for realism +/- degrees
        const randomOffset = (Math.random() - 0.5) * (segmentAngle * 0.8);

        await controls.start({
            rotate: targetRotation + randomOffset,
            transition: { duration: 3, ease: "circOut" }
        });

        // Reset rotation visually if needed for next spin to avoid huge numbers, 
        // but for now Framer handles it, though we might want to reset to 0 mod 360 instantly after.
        // Actually simplicity: accumulated rotation is fine.

        if (multiplier > 0) {
            setStatus('won');
            updateBalance(amount * multiplier, 'win', 'Wheel');
        } else {
            setStatus('loss');
        }
        setResult(multiplier);
    };

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-[600px] border border-border rounded-xl overflow-hidden bg-card shadow-xl">
            <BetControls
                onBet={spin}
                gameStatus={status === 'spinning' ? 'playing' : 'idle'}
                customControls={
                    <div className="space-y-2">
                        <Label>Risk Level</Label>
                        <Select value={risk} onValueChange={(v: RiskLevel) => { setRisk(v as RiskLevel); controls.set({ rotate: 0 }); setResult(null); }}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="text-xs text-muted-foreground pt-1">
                            Segments: {currentSegments.length}
                        </div>
                    </div>
                }
            />

            <div className="flex-1 bg-[#0f212e] flex flex-col items-center justify-center p-10 relative overflow-hidden">
                {/* Pointer */}
                <div className="absolute top-1/2 left-1/2 -ml-[2px] -mt-[160px] lg:-mt-[210px] w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[20px] border-t-white z-20" />

                <motion.div
                    className="relative w-[300px] h-[300px] lg:w-[400px] lg:h-[400px] rounded-full border-8 border-gray-800 shadow-2xl bg-gray-900"
                    animate={controls}
                    style={{ rotate: 0 }}
                >
                    {currentSegments.map((mult, i) => {
                        const rotation = i * segmentAngle;
                        const isWin = mult > 0;
                        // const color = isWin ? (mult >= 2 ? '#22c55e' : '#eab308') : '#ef4444'; // Green, Yellow, Red
                        // Better colors:
                        let color = '#3f3f46'; // Default gray/loss
                        if (mult >= 9.9) color = '#ec4899'; // Pink High
                        else if (mult >= 2) color = '#22c55e'; // Green
                        else if (mult > 0) color = '#f59e0b'; // Amber

                        return (
                            <div
                                key={i}
                                className="absolute w-full h-full text-center"
                                style={{
                                    transform: `rotate(${rotation}deg)`,
                                }}
                            >
                                {/* Segment slice visual is hard with div, requires SVG or clip-path. Using SVG inside div */}
                                <div className="w-[1px] h-[50%] bg-gray-800 absolute left-1/2 top-0 origin-bottom transform -translate-x-1/2" />
                                <div
                                    className="absolute top-4 left-1/2 transform -translate-x-1/2 text-white font-bold text-sm lg:text-base"
                                    style={{ color: mult === 0 ? '#ef4444' : '#fff' }}
                                >
                                    {mult.toFixed(1)}x
                                </div>
                            </div>
                        )
                    })}
                    {/* SVG Overlay to draw actual slices */}
                    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                        {currentSegments.map((mult, i) => {
                            // Draw slice
                            // Trig to get path
                            const startAngle = (i * segmentAngle) * (Math.PI / 180);
                            const endAngle = ((i + 1) * segmentAngle) * (Math.PI / 180);
                            const x1 = 50 + 50 * Math.cos(startAngle);
                            const y1 = 50 + 50 * Math.sin(startAngle);
                            const x2 = 50 + 50 * Math.cos(endAngle);
                            const y2 = 50 + 50 * Math.sin(endAngle);

                            let fill = '#18181b'; // Zinc 900
                            if (mult >= 9.9) fill = '#be185d'; // Pink 700
                            else if (mult >= 2) fill = '#15803d'; // Green 700
                            else if (mult > 0) fill = '#b45309'; // Amber 700
                            else fill = '#1f2937'; // Gray 800

                            return (
                                <path
                                    key={i}
                                    d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                                    fill={fill}
                                    stroke="#0f212e"
                                    strokeWidth="0.5"
                                />
                            )
                        })}
                    </svg>
                </motion.div>

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center z-10 border-4 border-gray-800">
                        <span className="font-bold text-gray-900">STAKE</span>
                    </div>
                </div>

                {result !== null && status !== 'spinning' && (
                    <div className="absolute bottom-10 animate-in fade-in slide-in-from-bottom-4 bg-black/60 backdrop-blur px-8 py-4 rounded-xl border border-white/10">
                        <div className="text-sm text-muted-foreground text-center uppercase tracking-wider">Result</div>
                        <div className={`text-4xl font-black ${result > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {result.toFixed(2)}x
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
