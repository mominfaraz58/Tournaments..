

"use client";

import { useEffect, useState, use } from 'react';
import { doc, getDoc, collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Tournament, Participant } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';
import { useWallet } from '@/context/wallet-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckSquare, Square } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { joinTournamentSlot } from '@/app/actions/tournaments';

function TournamentSlotSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-6 w-32" />
      <div className="space-y-2 mt-4">
        {[...Array(10)].map((_, i) => (
           <div key={i} className="flex items-center justify-between p-3 bg-card rounded-md">
                <div className="flex items-center gap-3">
                    <Skeleton className="size-6 rounded" />
                    <Skeleton className="h-5 w-24" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
            </div>
        ))}
      </div>
    </div>
  )
}


export default function TournamentSlotPage({ params }: { params: { id: string } }) {
  const { id: tournamentId } = use(params);
  const { user } = useAuth();
  const { funds } = useWallet();
  const { toast } = useToast();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userHasJoined = participants.some(p => p.userId === user?.id);
  const userSlot = participants.find(p => p.userId === user?.id)?.slotNumber;

  useEffect(() => {
    if (!tournamentId) return;

    const fetchTournament = async () => {
      setLoading(true);
      try {
        const tournamentRef = doc(db, 'tournaments', tournamentId);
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
    
    const participantsRef = collection(db, 'tournaments', tournamentId, 'participants');
    const q = query(participantsRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const participantList: Participant[] = [];
        querySnapshot.forEach((doc) => {
            participantList.push(doc.data() as Participant);
        });
        setParticipants(participantList);
    });

    return () => unsubscribe();
  }, [tournamentId]);

  const handleSlotSelect = (slotNumber: number) => {
    const isTaken = participants.some(p => p.slotNumber === slotNumber);
    if (!isTaken) {
        setSelectedSlot(slotNumber);
    }
  }

  const handleJoin = async () => {
    if (!user || !tournament || selectedSlot === null) return;

    if (funds < tournament.entryFee) {
        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: "Insufficient funds. Please deposit more to join."
        });
        return;
    }
    
    setIsSubmitting(true);
    const result = await joinTournamentSlot(tournamentId, selectedSlot, user.id, user.inGameName, tournament.entryFee);
    setIsSubmitting(false);

    if (result.success) {
        toast({
            title: "Registration Successful!",
            description: `You have successfully joined Slot ${selectedSlot}.`
        });
        setSelectedSlot(null);
    } else {
        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: result.error
        });
    }
  }

  if (loading) {
    return <TournamentSlotSkeleton />;
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  if (!tournament) {
    return null;
  }

  return (
    <div className="space-y-4">
        <Link href={`/tournaments/category/${tournament.category}`}>
            <Button variant="outline"><ArrowLeft className="mr-2 size-4" /> Back to Matches</Button>
        </Link>
      
        <div>
            <h1 className="text-2xl font-bold text-orange-500">{tournament.name}</h1>
            <p className="font-semibold text-muted-foreground">Slots: {participants.length}/{tournament.slots}</p>
        </div>

        <hr className="border-muted" />

        <div className="space-y-2">
            {Array.from({ length: tournament.slots }, (_, i) => i + 1).map(slotNumber => {
                const participant = participants.find(p => p.slotNumber === slotNumber);
                const isTaken = !!participant;
                const isSelected = selectedSlot === slotNumber;
                const isUserSlot = userSlot === slotNumber;

                return (
                    <div 
                        key={slotNumber} 
                        onClick={() => !userHasJoined && handleSlotSelect(slotNumber)}
                        className={`flex items-center justify-between p-3 rounded-md transition-colors ${
                            !isTaken && !userHasJoined ? 'cursor-pointer hover:bg-card/80' : 'cursor-not-allowed opacity-70'
                        } ${isSelected ? 'bg-primary/20' : 'bg-card'}`}
                    >
                         <div className="flex items-center gap-3">
                            {isSelected || isUserSlot ? <CheckSquare className="size-6 text-primary" /> : <Square className="size-6 text-muted-foreground" />}
                            <span className={`font-bold text-lg ${isTaken ? 'text-red-500' : 'text-foreground'}`}>
                                Slot {slotNumber}
                            </span>
                        </div>
                        <Badge variant={isTaken ? "destructive" : "secondary"} className={`
                            ${isTaken ? 'bg-red-600' : 'bg-green-600'} text-white
                        `}>
                            {isUserSlot ? 'YOUR SLOT' : isTaken ? 'TAKEN' : 'AVAILABLE'}
                        </Badge>
                    </div>
                )
            })}
        </div>

         {!userHasJoined && selectedSlot !== null && (
            <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-auto md:w-full md:max-w-sm mx-auto z-20">
                <Button
                    size="lg"
                    className="w-full font-bold shadow-lg"
                    onClick={handleJoin}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Processing..." : `Confirm & Join Slot ${selectedSlot}`}
                </Button>
            </div>
        )}
        
        {userHasJoined && (
             <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-auto md:w-full md:max-w-sm mx-auto z-20">
                <Button size="lg" className="w-full font-bold shadow-lg" disabled>
                    You have joined Slot {userSlot}
                </Button>
            </div>
        )}

    </div>
  );
}
