
'use client';

import { createTournament, getTournaments, updateTournamentStatus, updateTournament } from '@/app/actions/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Tournament } from '@/lib/types';
import { Trophy, Save, Edit } from 'lucide-react';
import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { useEffect, useState, useTransition, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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

function CreateTournamentForm() {
    const { pending } = useFormStatus();
    const formRef = useRef<HTMLFormElement>(null);

    async function handleCreate(formData: FormData) {
        await createTournament(formData);
        formRef.current?.reset();
    }

    return (
        <form ref={formRef} action={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="name">Tournament Name</Label>
                    <Input id="name" name="name" required />
                </div>
                <div>
                    <Label htmlFor="category">Category</Label>
                    <Select name="category" required>
                        <SelectTrigger id="category">
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                            {tournamentCategories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label htmlFor="format">Format</Label>
                     <Select name="format">
                        <SelectTrigger id="format">
                            <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1v1">1v1</SelectItem>
                            <SelectItem value="2v2">2v2</SelectItem>
                            <SelectItem value="4v4 Squad">4v4 Squad</SelectItem>
                            <SelectItem value="Solo">Solo</SelectItem>
                            <SelectItem value="Duo">Duo</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="map">Map</Label>
                    <Input id="map" name="map" />
                </div>
                 <div>
                    <Label htmlFor="prizePool">Prize Pool</Label>
                    <Input id="prizePool" name="prizePool" type="number" defaultValue="0" required />
                </div>
                <div>
                    <Label htmlFor="perKill">Per Kill</Label>
                    <Input id="perKill" name="perKill" type="number" defaultValue="0" required />
                </div>
                <div>
                    <Label htmlFor="entryFee">Entry Fee</Label>
                    <Input id="entryFee" name="entryFee" type="number" defaultValue="0" required />
                </div>
                <div>
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" required />
                </div>
                 <div>
                    <Label htmlFor="time">Time</Label>
                    <Input id="time" name="time" type="time" defaultValue="12:00" required />
                </div>
                <div>
                    <Label htmlFor="slots">Slots</Label>
                    <Input id="slots" name="slots" type="number" defaultValue="10" required />
                </div>
                 <div className="flex items-center space-x-2 pt-6">
                    <Switch id="isLive" name="isLive" />
                    <Label htmlFor="isLive">Make Live</Label>
                </div>
                 <div>
                    <Label htmlFor="roomId">Room ID</Label>
                    <Input id="roomId" name="roomId" />
                </div>
                 <div>
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" name="password" />
                </div>
            </div>
             <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1" disabled={pending}>
                    {pending ? 'Saving...' : <><Save className="mr-2 size-4"/> Save Tournament</>}
                </Button>
                <Button type="reset" variant="outline" className="flex-1">Reset</Button>
            </div>
        </form>
    )
}

function LiveStatusToggle({ tournament }: { tournament: Tournament }) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const [isLive, setIsLive] = useState(tournament.isLive);

    const handleToggle = (checked: boolean) => {
        setIsLive(checked); 
        startTransition(async () => {
            const result = await updateTournamentStatus(tournament.id, checked);
            if (result.error) {
                toast({
                    variant: 'destructive',
                    title: 'Update Failed',
                    description: result.error,
                });
                setIsLive(!checked); 
            }
        });
    };

    return <Switch checked={isLive} onCheckedChange={handleToggle} disabled={isPending} />;
}

function EditTournamentForm({ tournament, onFormAction, onOpenChange }: { tournament: Tournament, onFormAction: (state: any) => void, onOpenChange: (open: boolean) => void }) {
    const [state, formAction] = useFormState(updateTournament, { message: null, error: null });
    const { pending } = useFormStatus();

    useEffect(() => {
        if (state?.message) {
            onOpenChange(false);
            onFormAction(state); // Pass state up to parent
        }
         if (state?.error) {
            onFormAction(state); // Pass state up to parent
        }
    }, [state, onOpenChange, onFormAction]);
    
    return (
         <form action={formAction} className="space-y-4">
            <input type="hidden" name="tournamentId" value={tournament.id} />
            <div>
                <Label htmlFor="editRoomId">Room ID</Label>
                <Input id="editRoomId" name="roomId" defaultValue={tournament.roomId} />
            </div>
            <div>
                <Label htmlFor="editPassword">Password</Label>
                <Input id="editPassword" name="password" defaultValue={tournament.password} />
            </div>
             {state?.error && (
                <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Update Failed</AlertTitle>
                    <AlertDescription>{state.error}</AlertDescription>
                </Alert>
            )}
            <DialogFooter>
                 <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={pending}>
                    {pending ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogFooter>
        </form>
    )
}

export default function AdminTournamentsPage() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { toast } = useToast();

    const fetchTournaments = async () => {
        const data = await getTournaments();
        setTournaments(data);
        setLoading(false);
    }
    
    useEffect(() => {
        fetchTournaments();
    }, []);

    const handleFormAction = (state: { message?: string | null, error?: string | null }) => {
        if (state.message) {
            toast({ title: 'Success', description: state.message });
            fetchTournaments(); // Re-fetch tournaments to show updated data
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <CardTitle className="flex items-center gap-2">
                    <Trophy className="text-primary" />
                    Manage Tournaments
                </CardTitle>
                 <Link href="/admin">
                    <Button variant="outline">Back to Admin</Button>
                </Link>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Create New Tournament</CardTitle>
                    <CardDescription>Fill out the form to add a new tournament to the app.</CardDescription>
                </CardHeader>
                <CardContent>
                    <CreateTournamentForm />
                </CardContent>
            </Card>

            <Card>
                 <CardHeader>
                    <CardTitle>Existing Tournaments</CardTitle>
                </CardHeader>
                <CardContent>
                     {loading ? (
                        <p>Loading tournaments...</p>
                     ) : (
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Format</TableHead>
                                    <TableHead>Entry Fee</TableHead>
                                    <TableHead>Prize Pool</TableHead>
                                    <TableHead>Live</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tournaments.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="font-medium">{t.name}</TableCell>
                                        <TableCell>{t.format}</TableCell>
                                        <TableCell>Rs. {t.entryFee}</TableCell>
                                        <TableCell>{t.prizePool} Diamonds</TableCell>
                                        <TableCell>
                                            <LiveStatusToggle tournament={t} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <Dialog onOpenChange={setIsDialogOpen}>
                                                <DialogTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <Edit className="size-4" />
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Edit Tournament: {t.name}</DialogTitle>
                                                        <DialogDescription>
                                                            Update the Room ID and Password for this tournament.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <EditTournamentForm tournament={t} onFormAction={handleFormAction} onOpenChange={setIsDialogOpen} />
                                                </DialogContent>
                                            </Dialog>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                     )}
                </CardContent>
            </Card>

        </div>
    )
}
