
"use client";

import { useEffect, useState, use } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament } from '@/lib/types';
import { TournamentCard } from '@/components/tournament-card';
import { Skeleton } from '@/components/ui/skeleton';

function TournamentDetailSkeleton() {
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


export default function TournamentDetailPage({ params }: { params: { id: string } }) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { id } = use(params);


  useEffect(() => {
    if (!id) return;

    const fetchTournament = async () => {
      setLoading(true);
      try {
        const tournamentRef = doc(db, 'tournaments', id);
        const docSnap = await getDoc(tournamentRef);

        if (docSnap.exists()) {
          setTournament({ id: docSnap.id, ...docSnap.data() } as Tournament);
        } else {
          setError('Tournament not found.');
        }
      } catch (err) {
        console.error('Error fetching tournament:', err);
        setError('Failed to load tournament details.');
      } finally {
        setLoading(false);
      }
    };

    fetchTournament();
  }, [id]);

  if (loading) {
    return <TournamentDetailSkeleton />;
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  if (!tournament) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto">
        <TournamentCard tournament={tournament} />
    </div>
  );
}
