"use client"

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bomb, TrendingUp, Target, Dices, Disc, Zap, Users, Trophy, Gift } from "lucide-react";
import { motion } from "framer-motion";
import { LiveBetsFeed } from "@/components/layout/LiveBetsFeed";

const games = [
  {
    id: "mines",
    name: "Mines",
    description: "Uncover diamonds, avoid bombs.",
    icon: Bomb,
    href: "/games/mines",
    color: "from-yellow-500/20 to-orange-500/20",
    border: "hover:border-yellow-500/50",
    iconColor: "text-yellow-500",
    popular: true,
  },
  {
    id: "plinko",
    name: "Plinko",
    description: "Watch the balls fall into multipliers.",
    icon: Target,
    href: "/games/plinko",
    color: "from-pink-500/20 to-rose-500/20",
    border: "hover:border-pink-500/50",
    iconColor: "text-pink-500",
  },
  {
    id: "crash",
    name: "Crash",
    description: "Cash out before the rocket crashes.",
    icon: TrendingUp,
    href: "/games/crash",
    color: "from-blue-500/20 to-cyan-500/20",
    border: "hover:border-blue-500/50",
    iconColor: "text-blue-500",
    popular: true,
  },
  {
    id: "blackjack",
    name: "Blackjack",
    description: "Beat the dealer to 21.",
    icon: Dices,
    href: "/games/blackjack",
    color: "from-green-500/20 to-emerald-500/20",
    border: "hover:border-green-500/50",
    iconColor: "text-green-500",
  },
  {
    id: "roulette",
    name: "Wheel",
    description: "Spin the wheel of fortune.",
    icon: Disc,
    href: "/games/roulette",
    color: "from-purple-500/20 to-violet-500/20",
    border: "hover:border-purple-500/50",
    iconColor: "text-purple-500",
  },
];

const stats = [
  { label: "Players Online", value: "12,847", icon: Users, color: "text-green-500" },
  { label: "Total Wagered", value: "$142.8M", icon: Zap, color: "text-yellow-500" },
  { label: "Biggest Win Today", value: "$58,420", icon: Trophy, color: "text-purple-500" },
];

export default function Home() {
  return (
    <div className="container py-8 max-w-7xl mx-auto px-4">
      {/* Hero Section */}
      <div className="relative mb-12 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/20 border border-primary/20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative p-8 md:p-12 text-center space-y-6">
          <Badge variant="secondary" className="animate-pulse">
            <Gift className="h-3 w-3 mr-1" /> Welcome Bonus Active
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-r from-white via-primary to-purple-400 bg-clip-text text-transparent">
            The Ultimate Casino Experience
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Play provably fair games. Instant withdrawals. Industry-leading rewards.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="text-lg px-8 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-700">
              Start Playing
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8">
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50 backdrop-blur"
          >
            <div className={`p-3 rounded-lg bg-secondary ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Games Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Our Games</h2>
            <Badge variant="outline">5 Available</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {games.map((game, index) => (
              <Link href={game.href} key={game.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="h-full"
                >
                  <Card className={`h-full bg-gradient-to-br ${game.color} border-zinc-800/50 transition-all duration-300 ${game.border} hover:shadow-xl hover:shadow-primary/5`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg font-bold">{game.name}</CardTitle>
                        {game.popular && (
                          <Badge variant="default" className="text-[10px] px-1.5 py-0 bg-primary/80">HOT</Badge>
                        )}
                      </div>
                      <game.icon className={`h-5 w-5 ${game.iconColor}`} />
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {game.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Live Bets Sidebar */}
        <div className="lg:col-span-1">
          <LiveBetsFeed />
        </div>
      </div>
    </div>
  );
}
