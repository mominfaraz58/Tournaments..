
"use client";

import Image from "next/image";
import Link from "next/link";
import { SimpleTournamentCard } from "@/components/simple-tournament-card";
import { Crown, Gem, Target, Trophy } from "lucide-react";
import type { Tournament } from "@/lib/types";

const tournamentCategories = [
    { id: 'br-solo', name: 'BATTLE ROYALE (SOLO)', imageUrl: 'https://placehold.co/400x400.png', imageHint: 'solo battle royale' },
    { id: 'br-duo', name: 'BATTLE ROYALE (DUO/TEAM)', imageUrl: 'https://placehold.co/400x400.png', imageHint: 'duo battle royale' },
    { id: 'br-squad', name: 'BATTLE ROYALE (SQUAD/TEAM)', imageUrl: 'https://placehold.co/400x400.png', imageHint: 'squad battle royale' },
    { id: 'br-duo-2', name: 'BATTLE ROYALE (DUO/TEAM)', imageUrl: 'https://placehold.co/400x400.png', imageHint: 'duo team battle' },
    { id: 'lw-low-entry', name: 'LW LOW ENTRY', imageUrl: 'https://placehold.co/400x400.png', imageHint: 'low entry fee' },
    { id: 'cs-1v1', name: 'CS 1 VS 1', imageUrl: 'https://placehold.co/400x400.png', imageHint: '1v1 clash squad' },
    { id: 'cs-2v2', name: 'CS 2 VS 2', imageUrl: 'https://placehold.co/400x400.png', imageHint: '2v2 clash squad' },
    { id: 'solo-1v1', name: 'SOLO 1 VS 1', imageUrl: 'https://placehold.co/400x400.png', imageHint: '1v1 solo duel' },
    { id: 'cs-4v4', name: 'CS 4 VS 4', imageUrl: 'https://placehold.co/400x400.png', imageHint: '4v4 clash squad' },
];


export default function TournamentsPage() {
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-xl font-bold mb-4">MATCHES</h2>
         <div className="grid grid-cols-3 gap-4">
          {tournamentCategories.map((category) => (
            // This is a temporary type assertion. We should probably have a separate type for categories.
            <SimpleTournamentCard key={category.id} tournament={category as unknown as Tournament} />
          ))}
        </div>
      </div>
    </div>
  );
}
