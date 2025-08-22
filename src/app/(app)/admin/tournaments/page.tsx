
import { createTournament, getTournaments } from '@/app/actions/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';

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
                                <Label htmlFor="category">Category (e.g., Special Event)</Label>
                                <Input id="category" name="category" required />
                            </div>
                             <div>
                                <Label htmlFor="format">Format (e.g., 4v4 Squad)</Label>
                                <Input id="format" name="format" required />
                            </div>
                             <div>
                                <Label htmlFor="prizePool">Prize Pool (Diamonds)</Label>
                                <Input id="prizePool" name="prizePool" type="number" required />
                            </div>
                            <div>
                                <Label htmlFor="entryFee">Entry Fee (PKR)</Label>
                                <Input id="entryFee" name="entryFee" type="number" required />
                            </div>
                            <div>
                                <Label htmlFor="date">Date</Label>
                                <Input id="date" name="date" type="text" placeholder='e.g. August 25, 2024' required />
                            </div>
                            <div>
                                <Label htmlFor="imageUrl">Image URL</Label>
                                <Input id="imageUrl" name="imageUrl" defaultValue="https://placehold.co/400x400.png" required />
                            </div>
                             <div>
                                <Label htmlFor="imageHint">Image AI Hint</Label>
                                <Input id="imageHint" name="imageHint" defaultValue="esports tournament" required />
                            </div>
                        </div>
                         <div className="flex items-center space-x-2">
                            <Switch id="isLive" name="isLive" />
                            <Label htmlFor="isLive">Make Tournament Live?</Label>
                        </div>
                        <Button type="submit">Create Tournament</Button>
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
                                <TableHead>Category</TableHead>
                                <TableHead>Entry Fee</TableHead>
                                <TableHead>Prize Pool</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tournaments.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell className="font-medium">{t.name}</TableCell>
                                    <TableCell>{t.category}</TableCell>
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
