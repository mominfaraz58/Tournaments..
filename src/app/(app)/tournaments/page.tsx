
"use client";

import Image from "next/image";
import Link from "next/link";
import { SimpleTournamentCard } from "@/components/simple-tournament-card";
import { Crown, Gem, Target, Trophy } from "lucide-react";
import type { Tournament } from "@/lib/types";

const tournamentCategories = [
    { id: 'br-solo', name: 'Battle Royale (Solo)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'solo battle royale' },
    { id: 'br-duo', name: 'Battle Royale (Duo/Team)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'duo battle royale' },
    { id: 'br-squad', name: 'Battle Royale (Squad/Team)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'squad battle royale' },
    { id: 'lw-1v1', name: 'Lone Wolf (1v1)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'lone wolf 1v1' },
    { id: 'lw-2v2', name: 'Lone Wolf (2v2)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'lone wolf 2v2' },
    { id: 'lw-low-entry', name: 'LW Low Entry', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'low entry fee' },
    { id: 'cs-1v1', name: 'CS 1 Vs 1', imageUrl: 'https://placehold.co/200x200.png', imageHint: '1v1 clash squad' },
    { id: 'cs-2v2', name: 'CS 2 Vs 2', imageUrl: 'https://placehold.co/200x200.png', imageHint: '2v2 clash squad' },
    { id: 'cs-4v4', name: 'CS 4 Vs 4', imageUrl: 'https://placehold.co/200x200.png', imageHint: '4v4 clash squad' },
];

const InfoItem = ({ icon: Icon, text }: { icon: React.ElementType, text: string }) => (
  <div className="flex items-center gap-2">
    <Icon className="size-5 text-primary" />
    <span className="font-semibold text-sm">{text}</span>
  </div>
);

export default function TournamentsPage() {
  return (
    <div className="space-y-6">
      <div className="bg-card p-4 rounded-lg space-y-3">
        <InfoItem icon={Gem} text="DIAMONDS & CASH PRIZES" />
        <InfoItem icon={Crown} text="FAIR GAMEPLAY, ZERO HACKS" />
        <InfoItem icon={Target} text="SOLO / DUO / SQUAD MATCHES" />
        <a href="https://wa.me/923114714991" target="_blank" rel="noopener noreferrer">
            <button className="w-full bg-primary text-primary-foreground font-bold py-2 px-4 rounded-md mt-2">
                CONTACT ADMINE - 03114714991
            </button>
        </a>
      </div>

       <div className="relative w-full h-48 rounded-lg overflow-hidden">
         <Image 
          src="https://placehold.co/600x400.png"
          alt="Main banner"
          data-ai-hint="esports character warrior"
          fill
          className="object-cover"
        />
       </div>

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
