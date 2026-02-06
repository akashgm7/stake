"use client"

import { RouletteGame } from "@/components/games/roulette/RouletteGame";

export default function RoulettePage() {
    return (
        <div className="container py-10 max-w-7xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    Wheel
                </h1>
                <p className="text-muted-foreground">
                    Spin the wheel for big multipliers. Higher risk means bigger rewards.
                </p>
            </div>
            <RouletteGame />
        </div>
    );
}
