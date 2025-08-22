

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament } from "@/lib/types";
import { SimpleTournamentCard } from "@/components/simple-tournament-card";
import { Crown, Gem, Target, Trophy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function TournamentSkeleton() {
  return (
    <div className="flex flex-col space-y-2">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <Skeleton className="h-6 w-full rounded-md" />
    </div>
  )
}

export default function TournamentsPage() {
  const [liveTournaments, setLiveTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tournamentsRef = collection(db, 'tournaments');
    const q = query(tournamentsRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const tournaments: Tournament[] = [];
      querySnapshot.forEach((doc) => {
        tournaments.push({ id: doc.id, ...doc.data() } as Tournament);
      });
      setLiveTournaments(tournaments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching live tournaments:", error);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);


  return (
    <div className="space-y-6">
      <div className="bg-card text-card-foreground rounded-lg p-4 space-y-4">
        <ul className="space-y-3 font-medium">
           <li className="flex items-center gap-3">
            <Trophy className="size-5 text-yellow-500" />
            <span>DAILY MATCHES</span>
          </li>
          <li className="flex items-center gap-3">
            <Gem className="size-5 text-blue-500" />
            <span>DIAMONDS & CASH PRIZES</span>
          </li>
          <li className="flex items-center gap-3">
            <Crown className="size-5 text-yellow-400" />
            <span>FAIR GAMEPLAY, ZERO HACKS</span>
          </li>
          <li className="flex items-center gap-3">
            <Target className="size-5 text-red-500" />
            <span>SOLO / DUO / SQUAD MATCHES</span>
          </li>
        </ul>
        <Link href="https://wa.me/923114714991" target="_blank" rel="noopener noreferrer" className="block">
          <div className="bg-primary text-primary-foreground text-center p-3 rounded-md font-bold text-lg">
            CONTACT ADMINE - 03114714991
          </div>
        </Link>
      </div>
      
      <div className="rounded-lg overflow-hidden">
        <Image 
          src="https://placehold.co/600x300.png"
          data-ai-hint="esports character futuristic"
          alt="New Update" 
          width={600} 
          height={300} 
          className="w-full object-cover" 
        />
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">MATCHES</h2>
         <div className="grid grid-cols-3 gap-4">
          {loading ? (
              Array.from({ length: 6 }).map((_, i) => <TournamentSkeleton key={i} />)
          ) : liveTournaments.length > 0 ? (
              liveTournaments.map((tournament) => (
                <SimpleTournamentCard key={tournament.id} tournament={tournament} />
              ))
          ) : (
              <p className="col-span-full text-center text-muted-foreground py-10">
                  No live tournaments at the moment. Check back soon!
              </p>
          )}
        </div>
      </div>
    </div>
  );
}
