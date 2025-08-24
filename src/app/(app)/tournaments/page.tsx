
"use client";

import Image from "next/image";
import Link from "next/link";
import { SimpleTournamentCard } from "@/components/simple-tournament-card";
import { Crown, Gem, Target, Trophy, Sparkles } from "lucide-react";
import type { Tournament } from "@/lib/types";

const tournamentCategories = [
    { id: 'br-solo', name: 'Battle Royale (Solo)', imageUrl: 'https://placehold.co/200x200.png', imageHint: 'solo battle royale' },
    { id: 'br-duo', name: 'Battle Royale (Duo/Team)', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/E8j8043VkAkg1wh_imresizer_nj1yap.jpg', imageHint: 'duo battle royale' },
    { id: 'br-squad', name: 'Battle Royale (Squad/Team)', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/v1724594297/file_00000000f4d461f585491a199fe77f43_o7e0r8.png', imageHint: 'squad battle royale' },
    { id: 'lw-1v1', name: 'Lone Wolf (1v1)', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/download_3__imresizer_lm9leo.jpg', imageHint: 'lone wolf 1v1' },
    { id: 'lw-2v2', name: 'Lone Wolf (2v2)', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/sddefault_imresizer_yuemhf.jpg', imageHint: 'lone wolf 2v2' },
    { id: 'lw-low-entry', name: 'LW Low Entry', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/v1721584852/0097a35575f6b8c41da5ab373e543995_1_imresizer_lqntfh.jpg', imageHint: 'low entry fee' },
    { id: 'cs-1v1', name: 'CS 1 Vs 1', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/download_3__imresizer_lm9leo.jpg', imageHint: '1v1 clash squad' },
    { id: 'cs-2v2', name: 'CS 2 Vs 2', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/da00cc50f0d10806c1f23e22dd18471e_bofgso.jpg', imageHint: '2v2 clash squad' },
    { id: 'cs-4v4', name: 'CS 4 Vs 4', imageUrl: 'https://res.cloudinary.com/dsodp3ild/image/upload/v1724594297/file_00000000f4d461f585491a199fe77f43_o7e0r8.png', imageHint: '4v4 clash squad' },
];

const InfoItem = ({ icon, text }: { icon: string, text: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-xl">{icon}</span>
    <span className="font-semibold text-sm">{text}</span>
  </div>
);

export default function TournamentsPage() {
  return (
    <div className="space-y-6">
       <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Sparkles className="text-primary"/>
             Welcome to Duel Vault
            <Sparkles className="text-primary"/>
          </h1>
          <p className="text-muted-foreground">Your daily source for competitive matches!</p>
       </div>

      <div className="bg-card p-4 rounded-lg space-y-3">
        <InfoItem icon="💎" text="DIAMONDS & CASH PRIZES" />
        <InfoItem icon="🛡️" text="FAIR GAMEPLAY, ZERO HACKS" />
        <InfoItem icon="⚔️" text="SOLO / DUO / SQUAD MATCHES" />
        <a href="https://wa.me/923114714991" target="_blank" rel="noopener noreferrer">
            <button className="w-full bg-primary text-primary-foreground font-bold py-2 px-4 rounded-md mt-2">
                CONTACT ADMIN - 03114714991
            </button>
        </a>
      </div>

       <div className="relative w-full h-auto rounded-lg overflow-hidden">
         <Image 
          src="https://res.cloudinary.com/dsodp3ild/image/upload/Screenshot_2025-08-17-04-13-43-19_487fa795940b7fca558af088f3649260_Edit_22082025_0608_Edit_22082025_0609_psuneg.png"
          alt="Main banner"
          data-ai-hint="esports character warrior"
          width={600}
          height={300}
          className="w-full h-auto object-cover"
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
