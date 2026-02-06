"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Gamepad2,
    Dices,
    TrendingUp,
    Bomb,
    Disc,
    Target
} from 'lucide-react';

const sidebarItems = [
    { name: 'Lobby', href: '/', icon: Gamepad2 },
    { name: 'Mines', href: '/games/mines', icon: Bomb },
    { name: 'Plinko', href: '/games/plinko', icon: Target }, // Using Target as proxy for Plinko
    { name: 'Crash', href: '/games/crash', icon: TrendingUp },
    { name: 'Blackjack', href: '/games/blackjack', icon: Dices }, // Dices as proxy for cards/gambling generally
    { name: 'Roulette', href: '/games/roulette', icon: Disc },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="hidden border-r bg-background/95 backdrop-blur lg:block w-64 h-[calc(100vh-4rem)] sticky top-16">
            <ScrollArea className="h-full py-6 pr-6 pl-4">
                <div className="mb-4">
                    <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                        Menu
                    </h2>
                    <div className="space-y-1">
                        {sidebarItems.map((item) => (
                            <Button
                                key={item.href}
                                variant={pathname === item.href ? "secondary" : "ghost"}
                                className={cn(
                                    "w-full justify-start",
                                    pathname === item.href && "bg-secondary text-primary"
                                )}
                                asChild
                            >
                                <Link href={item.href}>
                                    <item.icon className="mr-2 h-4 w-4" />
                                    {item.name}
                                </Link>
                            </Button>
                        ))}
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
}
