
"use client";

import Image from "next/image";
import type { Tournament } from "@/lib/types";
import Link from "next/link";

interface SimpleTournamentCardProps {
  tournament: Tournament;
}

export function SimpleTournamentCard({ tournament }: SimpleTournamentCardProps) {
  return (
    <Link href={`/tournaments/${tournament.id}`} className="group">
      <div className="flex flex-col space-y-2">
         <div className="aspect-square w-full rounded-lg overflow-hidden border-2 border-transparent group-hover:border-primary transition-all">
            <Image
                src={tournament.imageUrl || "https://placehold.co/200x200.png"}
                alt={tournament.name}
                data-ai-hint={tournament.imageHint}
                width={200}
                height={200}
                className="w-full h-full object-cover"
            />
         </div>
         <div className="bg-card text-card-foreground text-center p-2 rounded-md">
            <h3 className="text-sm font-semibold truncate">{tournament.name}</h3>
         </div>
      </div>
    </Link>
  );
}
