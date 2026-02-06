"use client"

import { PlinkoGame } from "@/components/games/plinko/PlinkoGame";

export default function PlinkoPage() {
    return (
        <div className="container py-10 max-w-7xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    Plinko
                </h1>
                <p className="text-muted-foreground">
                    Drop the ball and watch it bounce to big multipliers. Adjust rows for risk.
                </p>
            </div>
            <PlinkoGame />
        </div>
    );
}
