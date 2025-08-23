
"use client";

import { useEffect, useState, use } from 'react';
import { collection, query, where, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament } from '@/lib/types';
import { UpcomingMatchCard } from '@/components/upcoming-match-card';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound } from 'next/navigation';

function TournamentListSkeleton() {
  return (
    <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  )
}

const tournamentCategories = [
    { id: 'br-solo', name: 'Battle Royale (Solo)' },
    { id: 'br-duo', name: 'Battle Royale (Duo/Team)' },
    { id: 'br-squad', name: 'Battle Royale (Squad/Team)' },
    { id: 'lw-1v1', name: 'Lone Wolf (1v1)' },
    { id: 'lw-2v2', name: 'Lone Wolf (2v2)' },
    { id: 'lw-low-entry', name: 'LW Low Entry' },
    { id: 'cs-1v1', name: 'CS 1 Vs 1' },
    { id: 'cs-2v2', name: 'CS 2 Vs 2' },
    { id: 'cs-4v4', name: 'CS 4 Vs 4' },
];


export default function TournamentCategoryPage({ params }: { params: { id: string } }) {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const { id: categoryId } = use(params);

  const category = tournamentCategories.find(c => c.id === categoryId);

  useEffect(() => {
    if (!categoryId) return;

    setLoading(true);
    const tournamentsRef = collection(db, 'tournaments');
    const q = query(tournamentsRef, where('category', '==', categoryId), where('isLive', '==', true));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const liveTournaments: Tournament[] = [];
      const now = new Date();
      // Add 15 minutes to the tournament date for the grace period
      const gracePeriod = 15 * 60 * 1000; 

      querySnapshot.forEach((doc) => {
        const tournament = { id: doc.id, ...doc.data() } as Tournament;
        const tournamentDate = new Date(tournament.date);
        
        // Only show tournaments that have not ended yet (plus grace period)
        if (tournamentDate.getTime() + gracePeriod > now.getTime()) {
           liveTournaments.push(tournament);
        }
      });

      // Sort by date ascending (soonest first)
      liveTournaments.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setTournaments(liveTournaments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching live tournaments:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [categoryId]);

  if (!category) {
      notFound();
  }

  return (
    <div className="space-y-4">
        <div className="text-center">
            <h1 className="text-2xl font-bold uppercase">Upcoming Matches</h1>
            <p className="text-muted-foreground">{category.name}</p>
        </div>

        {loading ? (
            <TournamentListSkeleton />
        ) : tournaments.length > 0 ? (
            <div className="space-y-4">
            {tournaments.map((tournament) => (
                <UpcomingMatchCard key={tournament.id} tournament={tournament} />
            ))}
            </div>
        ) : (
            <p className="text-center text-muted-foreground py-10">No live tournaments in this category right now.</p>
        )}
    </div>
  );
}
