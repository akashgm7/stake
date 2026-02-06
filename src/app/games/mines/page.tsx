"use client"

import { MinesGame } from "@/components/games/mines/MinesGame";

export default function MinesPage() {
    return (
        <div className="container py-10 max-w-7xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    Mines
                </h1>
                <p className="text-muted-foreground">
                    Guess safe tiles to increase your multiplier. Cash out anytime.
                </p>
            </div>
            <MinesGame />
        </div>
    );
}
