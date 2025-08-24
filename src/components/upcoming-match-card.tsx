

"use client";

import Image from "next/image";
import { Clock, Gem, KeyRound, Lock, Unlock } from "lucide-react";
import type { Tournament } from "@/lib/types";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"


interface UpcomingMatchCardProps {
  tournament: Tournament;
}

const InfoItem = ({ label, value, icon: Icon }: { label: string, value: string | number, icon?: React.ElementType }) => (
    <div className="flex flex-col items-center justify-center p-2 text-center border-r border-b border-muted last:border-r-0">
        <span className="text-xs text-muted-foreground font-semibold uppercase">{label}</span>
        <div className="flex items-center gap-1 font-bold text-white">
            {Icon && <Icon className="size-4 text-cyan-400"/>}
            <span>{value}</span>
        </div>
    </div>
)


export function UpcomingMatchCard({ tournament }: UpcomingMatchCardProps) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!tournament.date) return;
    const interval = setInterval(() => {
        const targetDate = new Date(tournament.date).getTime();
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            setTimeLeft("00d 00h 00m 00s");
            clearInterval(interval);
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(`${String(days).padStart(2, '0')}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [tournament.date]);


  const slotsLeft = tournament.slots - tournament.filledSlots;
  const progress = (tournament.filledSlots / tournament.slots) * 100;
  const hasCredentials = tournament.roomId && tournament.password;

  return (
    <div className="bg-card rounded-xl overflow-hidden border border-muted/50">
        <div className="relative h-40 w-full">
          <Image
            src={tournament.imageUrl || "https://placehold.co/400x200.png"}
            alt={tournament.name}
            data-ai-hint={tournament.imageHint}
            fill
            className="object-cover"
          />
        </div>

        <div className="p-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Image src="https://placehold.co/50x50.png" alt="Battle Icon" width={50} height={50} className="rounded-md" data-ai-hint="battle logo"/>
                    <div>
                        <h3 className="font-bold text-lg text-white">{tournament.name}</h3>
                        <p className="text-xs text-muted-foreground">{new Date(tournament.date).toLocaleString()}</p>
                    </div>
                </div>
                 {hasCredentials && (
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="secondary" size="icon"><Unlock className="size-5 text-primary"/></Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Room Credentials</DialogTitle>
                                <DialogDescription>
                                    Use these details to join the match in-game.
                                </DialogDescription>
                            </DialogHeader>
                             <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <KeyRound className="text-primary size-5" />
                                    <p><strong>Room ID:</strong> {tournament.roomId}</p>
                                </div>
                                 <div className="flex items-center gap-2">
                                    <Lock className="text-primary size-5" />
                                    <p><strong>Password:</strong> {tournament.password}</p>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
            <div className="flex items-center gap-2 text-sm text-yellow-400 mt-2">
                 <Clock className="size-4"/>
                 <span>{timeLeft}</span>
            </div>
        </div>

        <div className="grid grid-cols-3">
            <InfoItem label="Prize Pool" value={tournament.prizePool.toLocaleString()} icon={Gem} />
            <InfoItem label="Per Kill" value={tournament.perKill} icon={Gem} />
            <InfoItem label="Entry Fee" value={tournament.entryFee} icon={Gem} />
            <InfoItem label="Type" value={tournament.format} />
            <InfoItem label="Map" value={tournament.map} />
             <div className="flex items-center justify-center p-2 text-center border-b border-muted">
                <Link href={`/tournaments/${tournament.id}`} className="w-full">
                    <Button size="sm" className="w-full bg-primary/20 text-primary border-2 border-primary hover:bg-primary/30">
                        JOIN
                    </Button>
                </Link>
            </div>
        </div>

        <div className="p-3 space-y-2">
            <div className="flex items-center gap-4">
                <Progress value={progress} className="h-6 bg-gray-700"/>
                <Button variant="secondary" className="bg-gray-700 text-white font-bold" disabled>
                    {new Date(tournament.date).getTime() < new Date().getTime() ? 'Time Out' : 'Live'}
                </Button>
            </div>
            <p className="text-sm font-semibold text-white">Only {slotsLeft} slots left</p>
        </div>
    </div>
  );
}
