
"use client";

import Image from "next/image";
import type { Tournament } from "@/lib/types";
import Link from "next/link";

interface SimpleTournamentCardProps {
  tournament: Tournament;
}

export function SimpleTournamentCard({ tournament }: SimpleTournamentCardProps) {
  return (
    <Link href={`/tournaments/category/${tournament.id}`} className="group flex flex-col">
      <div className="aspect-square w-full rounded-lg overflow-hidden border-2 border-card bg-card">
        <Image
            src={tournament.imageUrl || "https://placehold.co/200x200.png"}
            alt={tournament.name}
            data-ai-hint={tournament.imageHint}
            width={200}
            height={200}
            className="w-full h-full object-contain"
        />
      </div>
       <div className="bg-card text-center p-2 rounded-b-lg">
            <h3 className="text-white text-xs font-bold uppercase truncate">{tournament.name}</h3>
       </div>
    </Link>
  );
}
