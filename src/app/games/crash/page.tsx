"use client"

import { CrashGame } from "@/components/games/crash/CrashGame";

export default function CrashPage() {
    return (
        <div className="container py-10 max-w-7xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    Crash
                </h1>
                <p className="text-muted-foreground">
                    Predict when the rocket will crash. Cash out before it's too late!
                </p>
            </div>
            <CrashGame />
        </div>
    );
}
