
"use client";

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { getTournaments, setTournamentWinners } from '@/app/actions/admin';
import type { Tournament } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Award, Save, Trophy, Calendar } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function SubmitButton() {  
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full mt-4" disabled={pending}>
            {pending ? "Saving..." : <><Save className="mr-2 size-4"/> Save Winners</>}
        </Button>
    )
}

function WinnerForm({ tournament }: { tournament: Tournament }) {
    const [state, formAction] = useActionState(setTournamentWinners, { message: null, error: null });

    return (
        <form action={formAction}>
            <input type="hidden" name="tournamentId" value={tournament.id} />
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <Label htmlFor={`first-${tournament.id}`} className="flex items-center gap-1"><Trophy className="text-yellow-400"/> 1st Place</Label>
                    <Input id={`first-${tournament.id}`} name="firstPlace" placeholder="Enter winner's name" defaultValue={tournament.winners?.firstPlace} />
                </div>
                 <div>
                    <Label htmlFor={`second-${tournament.id}`} className="flex items-center gap-1"><Trophy className="text-gray-400"/> 2nd Place</Label>
                    <Input id={`second-${tournament.id}`} name="secondPlace" placeholder="Enter runner-up's name" defaultValue={tournament.winners?.secondPlace} />
                </div>
                 <div>
                    <Label htmlFor={`third-${tournament.id}`} className="flex items-center gap-1"><Trophy className="text-orange-600"/> 3rd Place</Label>
                    <Input id={`third-${tournament.id}`} name="thirdPlace" placeholder="Enter third place name" defaultValue={tournament.winners?.thirdPlace} />
                </div>
            </div>
            <SubmitButton />

            {state?.error && (
                <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Update Failed</AlertTitle>
                    <AlertDescription>{state.error}</AlertDescription>
                </Alert>
            )}
            {state?.message && (
                <Alert variant="default" className="mt-4 bg-green-800">
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}
        </form>
    )
}


export default function AdminWinnersPage() {
    const [completedTournaments, setCompletedTournaments] = useState<Tournament[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchTournaments() {
            setLoading(true);
            const tournaments = await getTournaments('completed');
            setCompletedTournaments(tournaments);
            setLoading(false);
        }
        fetchTournaments();
    }, [])

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                    <Award className="size-6 text-primary" />
                    Manage Tournament Winners
                </CardTitle>
                <Link href="/admin">
                    <Button variant="outline">Back to Admin</Button>
                </Link>
            </div>
            <CardDescription>
                Select a completed tournament to add or update the winner information.
            </CardDescription>

            {loading ? (
                <Card><CardContent className="p-6">Loading tournaments...</CardContent></Card>
            ) : completedTournaments.length === 0 ? (
                 <Card><CardContent className="p-6">No completed tournaments found.</CardContent></Card>
            ) : (
                <Card>
                    <CardContent className="p-4">
                        <Accordion type="single" collapsible className="w-full">
                            {completedTournaments.map(t => (
                                <AccordionItem key={t.id} value={t.id}>
                                    <AccordionTrigger>
                                        <div className="flex flex-col text-left">
                                            <span className="font-bold">{t.name}</span>
                                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                                                <Calendar className="size-4"/> {new Date(t.date).toLocaleString()}
                                            </span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                       <WinnerForm tournament={t} />
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            )}

        </div>
    )
}
