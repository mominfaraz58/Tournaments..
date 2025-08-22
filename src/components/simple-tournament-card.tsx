
"use client";

import Image from "next/image";
import type { Tournament } from "@/lib/types";
import Link from "next/link";

interface SimpleTournamentCardProps {
  tournament: Tournament;
}

export function SimpleTournamentCard({ tournament }: SimpleTournamentCardProps) {
  return (
    <Link href={`/tournaments/${tournament.id}`} className="group relative">
      <div className="aspect-square w-full rounded-lg overflow-hidden border-2 border-transparent group-hover:border-primary transition-all">
        <Image
            src={tournament.imageUrl || "https://placehold.co/400x400.png"}
            alt={tournament.name}
            data-ai-hint={tournament.imageHint}
            width={200}
            height={200}
            className="w-full h-full object-cover"
        />
         <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-2">
            <h3 className="text-white text-base md:text-lg font-bold text-center uppercase">{tournament.name}</h3>
         </div>
      </div>
    </Link>
  );
}
