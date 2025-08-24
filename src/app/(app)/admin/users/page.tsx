

import { getUsers } from '@/app/actions/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User, UserPlus, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default async function AdminUsersPage() {
    const users = await getUsers();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                    <UserPlus className="size-6 text-primary" />
                    Manage Users
                </CardTitle>
                 <Link href="/admin">
                    <Button variant="outline">Back to Admin</Button>
                </Link>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>All Registered Users</CardTitle>
                    <CardDescription>A list of all users in the system, sorted by registration date.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Full Name</TableHead>
                                <TableHead>In-Game Name</TableHead>
                                <TableHead>UID</TableHead>
                                <TableHead>Mobile No.</TableHead>
                                <TableHead>Password</TableHead>
                                <TableHead>Referred?</TableHead>
                                <TableHead>Registered</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.fullName}</TableCell>
                                    <TableCell>{user.inGameName}</TableCell>
                                    <TableCell>{user.uid}</TableCell>
                                    <TableCell>{user.mobileNo}</TableCell>
                                    <TableCell>{user.password}</TableCell>
                                    <TableCell>
                                        {user.referredBy && <CheckCircle className="size-5 text-green-500" />}
                                    </TableCell>
                                    <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
