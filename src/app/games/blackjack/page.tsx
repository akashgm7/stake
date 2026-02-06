"use client"

import { BlackjackGame } from "@/components/games/blackjack/BlackjackGame";

export default function BlackjackPage() {
    return (
        <div className="container py-10 max-w-7xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    Blackjack
                </h1>
                <p className="text-muted-foreground">
                    Get closest to 21 without going over. Beat the dealer!
                </p>
            </div>
            <BlackjackGame />
        </div>
    );
}
