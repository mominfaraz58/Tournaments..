
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTournaments, getTournamentParticipants } from '@/app/actions/admin';
import type { Tournament, Participant, User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardList, Calendar, User as UserIcon, Gamepad2, AtSign } from 'lucide-react';

function ParticipantsList({ participants }: { participants: (Participant & { user: User | null })[] }) {
    if (participants.length === 0) {
        return <p className="text-muted-foreground text-center p-4">No participants have registered for this tournament yet.</p>;
    }
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Slot</TableHead>
                    <TableHead>In-Game Name</TableHead>
                    <TableHead>UID</TableHead>
                    <TableHead>Full Name</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {participants.sort((a,b) => a.slotNumber - b.slotNumber).map((p) => (
                    <TableRow key={p.userId}>
                        <TableCell className="font-bold">#{p.slotNumber}</TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <Gamepad2 className="size-4 text-primary" /> {p.user?.inGameName}
                            </div>
                        </TableCell>
                         <TableCell>
                             <div className="flex items-center gap-2">
                                <AtSign className="size-4 text-muted-foreground" /> {p.user?.uid}
                            </div>
                        </TableCell>
                         <TableCell>
                            <div className="flex items-center gap-2">
                                <UserIcon className="size-4 text-muted-foreground" /> {p.user?.fullName}
                            </div>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}


function TournamentAccordionItem({ tournament }: { tournament: Tournament }) {
  const [participants, setParticipants] = useState<(Participant & { user: User | null })[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    // Only fetch if opening and participants aren't loaded yet
    if (!isOpen && participants.length === 0) {
      setIsLoading(true);
      const fetchedParticipants = await getTournamentParticipants(tournament.id);
      setParticipants(fetchedParticipants);
      setIsLoading(false);
    }
    setIsOpen(!isOpen);
  };
  
  return (
     <AccordionItem value={tournament.id}>
        <AccordionTrigger onClick={handleToggle}>
             <div className="flex flex-col text-left">
                <span className="font-bold">{tournament.name}</span>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-4" />{' '}
                    {new Date(tournament.date).toLocaleString()}
                </span>
            </div>
        </AccordionTrigger>
        <AccordionContent>
            {isLoading ? <p>Loading participants...</p> : <ParticipantsList participants={participants} />}
        </AccordionContent>
    </AccordionItem>
  )
}

export default function AdminParticipantsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTournaments() {
      setLoading(true);
      const allTournaments = await getTournaments('all');
      setTournaments(allTournaments);
      setLoading(false);
    }
    fetchTournaments();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="size-6 text-primary" />
          Manage Tournament Participants
        </CardTitle>
        <Link href="/admin">
          <Button variant="outline">Back to Admin</Button>
        </Link>
      </div>
      <CardDescription>
        Select a tournament to view the list of registered players.
      </CardDescription>

      {loading ? (
        <Card>
          <CardContent className="p-6">Loading tournaments...</CardContent>
        </Card>
      ) : tournaments.length === 0 ? (
        <Card>
          <CardContent className="p-6">
            No tournaments found. Create one to see it here.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-4">
            <Accordion type="single" collapsible className="w-full">
              {tournaments.map((t) => (
                <TournamentAccordionItem key={t.id} tournament={t} />
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
