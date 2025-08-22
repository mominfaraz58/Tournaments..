
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament } from "@/lib/types";
import { TournamentCard } from "@/components/tournament-card";
import { Crown, Gem, Target, Trophy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function TournamentSkeleton() {
  return (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-48 w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
      <div className="flex justify-between pt-2">
         <Skeleton className="h-8 w-24" />
         <Skeleton className="h-8 w-24" />
      </div>
       <Skeleton className="h-12 w-full mt-4" />
    </div>
  )
}


export default function TournamentsPage() {
  const [liveTournaments, setLiveTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tournamentsRef = collection(db, 'tournaments');
    const q = query(tournamentsRef, where('isLive', '==', true));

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
    <div className="space-y-4">
      <div className="bg-card text-card-foreground rounded-lg p-4 space-y-4">
        <h2 className="text-center text-lg font-bold tracking-wider text-primary">
          <span role="img" aria-label="fire">🔥</span> WELCOME TO SJ BATTLE <span role="img" aria-label="fire">🔥</span>
        </h2>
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
          <div className="bg-primary text-primary-foreground text-center p-2 rounded-md font-bold">
            CONTACT ADMINE - 03114714991
          </div>
        </Link>
      </div>
      
      <div className="relative rounded-lg overflow-hidden">
        <Image 
          src="https://placehold.co/600x300.png"
          data-ai-hint="esports tournament update"
          alt="New Update" 
          width={600} 
          height={300} 
          className="w-full object-cover" 
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <h2 className="text-white text-4xl font-extrabold text-center drop-shadow-lg">
                <span className="text-green-400">FIRST TOURNAMENT</span>
                <br />
                <span className="text-xl">APP IN PAKISTAN</span>
            </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
            Array.from({ length: 3 }).map((_, i) => <TournamentSkeleton key={i} />)
        ) : liveTournaments.length > 0 ? (
            liveTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))
        ) : (
            <p className="col-span-full text-center text-muted-foreground py-10">
                No live tournaments at the moment. Check back soon!
            </p>
        )}
      </div>
    </div>
  );
}
