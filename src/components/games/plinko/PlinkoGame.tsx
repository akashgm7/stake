"use client"

import { useEffect, useRef, useState, useCallback } from "react";
import { BetControls } from "../BetControls";
import { useWallet } from "@/context/WalletContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const BOARD_COLOR = '#0f212e';
const PEG_COLOR = 'white';

interface Ball {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
    value: number; // Bet amount
    id: string;
}

export function PlinkoGame() {
    const { balance, updateBalance } = useWallet();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [rows, setRows] = useState(16);
    const [balls, setBalls] = useState<Ball[]>([]);
    const requestRef = useRef<number | undefined>(undefined);

    // Multipliers based on rows (simplified standard sets)
    // Low Risk: Center is 1ish, Edges are high
    const getMultipliers = (rowCount: number) => {
        // Simplified generation: symmetric, growing towards edges
        const count = rowCount + 1;
        const mid = Math.floor(count / 2);
        const result = [];
        for (let i = 0; i < count; i++) {
            const dist = Math.abs(i - mid);
            // simple exponential curve
            let val = 0.5 + Math.pow(dist, 2.5) * 0.1;
            if (rowCount === 16 && (i === 0 || i === count - 1)) val = 1000; // Jackpot
            result.push(val);
        }
        // Normalize/Clamp specific values to look nice
        return result.map(v => Math.max(0.2, parseFloat(v.toFixed(1))));
    };

    const multipliers = getMultipliers(rows);

    // Physics Engine
    const update = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Pegs
        // Triangle shape
        const spacing = canvas.width / (rows + 2);
        const startY = 50;

        ctx.fillStyle = PEG_COLOR;
        const pegs: { x: number, y: number }[] = [];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c <= r; c++) {
                const x = canvas.width / 2 - (r * spacing / 2) + (c * spacing);
                const y = startY + r * spacing;

                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
                pegs.push({ x, y });
            }
        }

        // Draw Multipliers (Bins) at bottom
        const bottomY = startY + rows * spacing + 20;
        const binWidth = spacing; // Approx

        // Draw Balls
        setBalls(prevBalls => {
            const nextBalls = prevBalls.map(ball => {
                // Gravity
                ball.vy += 0.2; // Gravity
                ball.x += ball.vx;
                ball.y += ball.vy;

                // Collision with Pegs
                // Naive checks for now, optimize later if needed
                // Only check pegs near the ball row to save perf
                // For this simple demo, check all (rows ~16, pegs ~136, balls ~10 = ~1360 checks/frame, fine)

                let hitPeg = false;
                for (const peg of pegs) {
                    const dx = ball.x - peg.x;
                    const dy = ball.y - peg.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < ball.radius + 3) {
                        // Bounce
                        // Simple deflection: add random horizontal velocity
                        // deterministic randomness based on position to act like proper physics or forced random
                        ball.vy *= -0.5; // Dampen
                        ball.y = peg.y - 4 - ball.radius; // push out
                        // Randomly go left or right mostly
                        ball.vx += (Math.random() - 0.5) * 2;
                        ball.vx += dx * 0.1; // Respond to angle
                        hitPeg = true;
                    }
                }

                // Floor / Bins
                if (ball.y > bottomY) {
                    // Determine bin
                    // relative to center
                    // This is tricky visually matching the pegs. 
                    // Let's just remove ball and award payout based on X position
                    // Mapping x to bin index
                    // Bin 0 is far left
                    const firstPegX = canvas.width / 2 - ((rows - 1) * spacing / 2); // roughly
                    // Actually easiest is just map X to range 0..width
                    const totalWidth = rows * spacing; // width at bottom
                    const leftEdge = (canvas.width - totalWidth) / 2;

                    let binIndex = Math.floor((ball.x - leftEdge + spacing / 2) / spacing);
                    binIndex = Math.max(0, Math.min(multipliers.length - 1, binIndex));

                    // Award
                    const mult = multipliers[binIndex];
                    updateBalance(ball.value * mult, 'win', 'Plinko');

                    return null; // Remove ball
                }

                return ball;
            }).filter(Boolean) as Ball[];

            return nextBalls;
        });

        // Draw Balls (after update)
        if (balls.length > 0) { // Using ref balls would be better for rendering inside requestAnimationFrame to avoid stale closure if strictly needed, but state in dependency is ok for simple game loop
            // Actually balls state inside update is stale closure unless we use functional updates or ref interaction
            // We did setBalls(prev => ...), but we need to draw them.
            // We can't draw the *updated* balls here easily because setBalls is async.
            // Actually, we should use a Ref for game state (balls) for the loop, and forceUpdate or sync to state for React rendering if needed, or just draw from Ref.
        }

        // Drawing from State inside effect which has dep [balls] causes loop? No, requestAnimationFrame is recursive
        // Improved loop:
    }, [rows, multipliers, updateBalance]); // updateBalance stable?

    // Real loop implementation with Ref for balls to avoid re-render loop
    const ballsRef = useRef<Ball[]>([]);
    // Sync state for debug only? No, we need state for something? no Canvas manages itself mostly

    const animate = useCallback((time: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        ctx.fillStyle = BOARD_COLOR;
        ctx.fillRect(0, 0, canvas.width, canvas.height); // Clear with bg

        const spacing = canvas.width / (rows + 2);
        const startY = 50;

        // Draw Multipliers
        const bottomY = startY + rows * spacing;
        multipliers.forEach((m, i) => {
            const x = canvas.width / 2 - ((rows) * spacing / 2) + i * spacing;
            const y = bottomY + 20;
            ctx.fillStyle = 'rgba(255, 100, 100, 0.2)'; // Gradient based on value later
            if (m >= 10) ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
            else if (m < 1) ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';

            ctx.fillRect(x - spacing / 2 + 2, y, spacing - 4, 30);

            ctx.fillStyle = '#fff';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(m + 'x', x, y + 20);
        });

        // Draw Pegs
        ctx.fillStyle = PEG_COLOR;
        const pegs: { x: number, y: number }[] = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c <= r; c++) {
                const x = canvas.width / 2 - (r * spacing / 2) + (c * spacing);
                const y = startY + r * spacing;
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
                pegs.push({ x, y });
            }
        }

        // Update and Draw Balls
        ballsRef.current = ballsRef.current.map(ball => {
            ball.vy += 0.25; // gravity
            ball.x += ball.vx;
            ball.y += ball.vy;

            // Peg Collision
            for (const peg of pegs) {
                const dx = ball.x - peg.x;
                const dy = ball.y - peg.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < ball.radius + 3) {
                    const angle = Math.atan2(dy, dx);
                    ball.vy = Math.sin(angle) * 2; // Bounce out
                    ball.vx += Math.cos(angle) * 2 + (Math.random() - 0.5);
                    ball.y += Math.sin(angle) * 2; // push out
                }
            }

            // Floor Collision
            if (ball.y > bottomY + 10) {
                const totalWidth = rows * spacing;
                const leftEdge = (canvas.width - totalWidth) / 2;
                let binIndex = Math.floor((ball.x - leftEdge + spacing / 2) / spacing);
                binIndex = Math.max(0, Math.min(multipliers.length - 1, binIndex));

                updateBalance(ball.value * multipliers[binIndex], 'win', 'Plinko');
                return null;
            }

            // Wall collision
            if (ball.x < 0 || ball.x > canvas.width) ball.vx *= -1;

            // Draw
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            ctx.fillStyle = ball.color;
            ctx.fill();

            return ball;
        }).filter(Boolean) as Ball[];

        requestRef.current = requestAnimationFrame(animate);
    }, [rows, multipliers, updateBalance]);

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current!);
    }, [animate]);

    const dropBall = (amount: number) => {
        if (amount > balance) return;
        updateBalance(amount, 'bet', 'Plinko');

        const canvas = canvasRef.current;
        if (!canvas) return;

        const newBall: Ball = {
            x: canvas.width / 2 + (Math.random() - 0.5) * 10, // Slight random start X
            y: 20,
            vx: (Math.random() - 0.5) * 2,
            vy: 0,
            radius: 6,
            color: '#ef4444', // Red ball
            value: amount,
            id: Math.random().toString()
        };

        ballsRef.current.push(newBall);
    };

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-[600px] border border-border rounded-xl overflow-hidden bg-card shadow-xl">
            <BetControls
                onBet={dropBall}
                gameStatus="playing" // Plinko is always playing/ready
                minBet={1}
                customControls={
                    <div className="space-y-2">
                        <Label>Rows</Label>
                        <Select value={rows.toString()} onValueChange={(v: string) => setRows(Number(v))}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[8, 10, 12, 14, 16].map(r => (
                                    <SelectItem key={r} value={r.toString()}>{r}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                }
            />
            <div className="flex-1 p-6 flex justify-center bg-zinc-900/50">
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={600}
                    className="w-full max-w-[800px] h-auto rounded shadow-inner bg-black/20"
                />
            </div>
        </div>
    );
}
