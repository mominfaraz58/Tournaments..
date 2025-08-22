
import { createTournament, getTournaments } from '@/app/actions/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';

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

export default async function AdminTournamentsPage() {
    const tournaments = await getTournaments();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <CardTitle>Manage Tournaments</CardTitle>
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
                    <form action={createTournament} className="space-y-4">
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
                            <Button type="submit" className="flex-1">Save Tournament</Button>
                            <Button type="button" variant="outline" className="flex-1">Cancel</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                 <CardHeader>
                    <CardTitle>Existing Tournaments</CardTitle>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Format</TableHead>
                                <TableHead>Entry Fee</TableHead>
                                <TableHead>Prize Pool</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tournaments.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell className="font-medium">{t.name}</TableCell>
                                    <TableCell>{t.format}</TableCell>
                                    <TableCell>Rs. {t.entryFee}</TableCell>
                                    <TableCell>{t.prizePool} Diamonds</TableCell>
                                    <TableCell>{t.isLive ? 'Live' : 'Draft'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
