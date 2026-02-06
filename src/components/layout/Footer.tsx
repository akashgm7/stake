"use client"

import Link from "next/link";
import { Bitcoin, Shield, Sparkles, Github, Twitter, MessageCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
    return (
        <footer className="border-t border-border/50 bg-background/95 backdrop-blur mt-auto">
            <div className="container max-w-screen-2xl py-12 px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-xl text-primary">STAKE_CLONE</h3>
                        <p className="text-sm text-muted-foreground">
                            Experience the thrill of fair gaming.
                            This is a simulation app for educational purposes only.
                        </p>
                        <div className="flex gap-4">
                            <Link href="#" className="text-muted-foreground hover:text-primary transition">
                                <Twitter className="h-5 w-5" />
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-primary transition">
                                <MessageCircle className="h-5 w-5" />
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-primary transition">
                                <Github className="h-5 w-5" />
                            </Link>
                        </div>
                    </div>

                    {/* Games */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Games</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/games/mines" className="hover:text-primary transition">Mines</Link></li>
                            <li><Link href="/games/plinko" className="hover:text-primary transition">Plinko</Link></li>
                            <li><Link href="/games/crash" className="hover:text-primary transition">Crash</Link></li>
                            <li><Link href="/games/blackjack" className="hover:text-primary transition">Blackjack</Link></li>
                            <li><Link href="/games/roulette" className="hover:text-primary transition">Wheel</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Support</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="#" className="hover:text-primary transition">Help Center</Link></li>
                            <li><Link href="#" className="hover:text-primary transition">Fairness</Link></li>
                            <li><Link href="#" className="hover:text-primary transition">Responsible Gaming</Link></li>
                            <li><Link href="#" className="hover:text-primary transition">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Provably Fair */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Security</h4>
                        <div className="flex flex-wrap gap-2">
                            <div className="flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-lg border border-border/50">
                                <Shield className="h-4 w-4 text-green-500" />
                                <span className="text-xs font-medium">Provably Fair</span>
                            </div>
                            <div className="flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-lg border border-border/50">
                                <Bitcoin className="h-4 w-4 text-orange-500" />
                                <span className="text-xs font-medium">Crypto Ready</span>
                            </div>
                            <div className="flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-lg border border-border/50">
                                <Sparkles className="h-4 w-4 text-purple-500" />
                                <span className="text-xs font-medium">VIP Rewards</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All games use cryptographically secure random number generation.
                        </p>
                    </div>
                </div>

                <Separator className="my-8" />

                <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
                    <p>© 2026 Stake Clone. For educational purposes only.</p>
                    <div className="flex gap-4">
                        <Link href="#" className="hover:text-primary transition">Terms of Service</Link>
                        <Link href="#" className="hover:text-primary transition">Privacy Policy</Link>
                        <Link href="#" className="hover:text-primary transition">Cookies</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
