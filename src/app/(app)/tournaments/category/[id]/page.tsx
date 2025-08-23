
'use client';

import { useEffect, useState, use } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  getDoc,
  doc,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament } from '@/lib/types';
import { UpcomingMatchCard } from '@/components/upcoming-match-card';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Gem, Calendar } from 'lucide-react';
import { Rank1, Rank2, Rank3 } from '@/components/rank-icons';

function TournamentListSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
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

function WinnerCard({ tournament }: { tournament: Tournament }) {
  if (!tournament.winners || (!tournament.winners.firstPlace && !tournament.winners.secondPlace && !tournament.winners.thirdPlace)) {
    return null;
  }
    
  return (
    <Card className="bg-background/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg truncate">{tournament.name}</CardTitle>
        <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="size-3"/> {new Date(tournament.date).toLocaleDateString()}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {tournament.winners.firstPlace && (
          <div className="flex items-center justify-between bg-card p-2 rounded-md">
            <div className="flex items-center gap-2">
              <Rank1 /> <span className="font-bold">{tournament.winners.firstPlace}</span>
            </div>
            <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                <Gem className="size-4"/> {tournament.winners.firstPlacePrize}
            </div>
          </div>
        )}
         {tournament.winners.secondPlace && (
          <div className="flex items-center justify-between bg-card p-2 rounded-md">
            <div className="flex items-center gap-2">
              <Rank2 /> <span className="font-bold">{tournament.winners.secondPlace}</span>
            </div>
             <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                <Gem className="size-4"/> {tournament.winners.secondPlacePrize}
            </div>
          </div>
        )}
         {tournament.winners.thirdPlace && (
          <div className="flex items-center justify-between bg-card p-2 rounded-md">
            <div className="flex items-center gap-2">
              <Rank3 /> <span className="font-bold">{tournament.winners.thirdPlace}</span>
            </div>
             <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                <Gem className="size-4"/> {tournament.winners.thirdPlacePrize}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function TournamentCategoryPage({
  params,
}: {
  params: { id: string };
}) {
  const [liveTournaments, setLiveTournaments] = useState<Tournament[]>([]);
  const [completedTournaments, setCompletedTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const { id: categoryId } = use(params);

  const category = tournamentCategories.find((c) => c.id === categoryId);

  useEffect(() => {
    if (!categoryId) return;

    setLoading(true);
    const tournamentsRef = collection(db, 'tournaments');
    const q = query(
      tournamentsRef,
      where('category', '==', categoryId),
      where('isLive', '==', true)
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const upcoming: Tournament[] = [];
        const completed: Tournament[] = [];
        const now = new Date();
        const gracePeriod = 15 * 60 * 1000; // 15 minutes

        querySnapshot.forEach((doc) => {
          const tournament = { id: doc.id, ...doc.data() } as Tournament;
          const tournamentDate = new Date(tournament.date);

          if (tournamentDate.getTime() + gracePeriod > now.getTime()) {
            upcoming.push(tournament);
          } else {
            completed.push(tournament);
          }
        });

        // Sort upcoming by date ascending (soonest first)
        upcoming.sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
         // Sort completed by date descending (most recent first) and limit
        completed.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        setLiveTournaments(upcoming);
        setCompletedTournaments(completed.slice(0, 5)); // show last 5 completed
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching tournaments:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [categoryId]);

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold uppercase">Upcoming Matches</h1>
        <p className="text-muted-foreground">{category.name}</p>
      </div>

      {loading ? (
        <TournamentListSkeleton />
      ) : liveTournaments.length > 0 ? (
        <div className="space-y-4">
          {liveTournaments.map((tournament) => (
            <UpcomingMatchCard key={tournament.id} tournament={tournament} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          No live tournaments in this category right now.
        </p>
      )}

      {completedTournaments.length > 0 && (
        <div className="space-y-4">
             <div className="text-center">
                <h2 className="text-2xl font-bold uppercase flex items-center justify-center gap-2">
                    <Trophy className="text-primary"/>
                    Recent Winners
                </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedTournaments.map(t => <WinnerCard key={t.id} tournament={t} />)}
            </div>
        </div>
      )}

    </div>
  );
}
