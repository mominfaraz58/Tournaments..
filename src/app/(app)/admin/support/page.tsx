
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { SupportTicket } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, User, Calendar, Tag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

async function getSupportTickets() {
  const ticketsRef = collection(db, 'support_tickets');
  const q = query(ticketsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);

  const tickets: SupportTicket[] = [];
  querySnapshot.forEach((doc) => {
    tickets.push({ id: doc.id, ...doc.data() } as SupportTicket);
  });
  
  return tickets;
}


export default async function AdminSupportPage() {
  const supportTickets = await getSupportTickets();

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
                <MessageSquare className="size-6 text-primary" />
                Customer Support Tickets
            </CardTitle>
            <Link href="/admin">
                <Button variant="outline">Back to Admin</Button>
            </Link>
        </div>
        <CardDescription>
            Review and respond to customer support tickets.
        </CardDescription>

      {supportTickets.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No support tickets found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {supportTickets.map((ticket) => (
            <Card key={ticket.id} className="bg-background">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <User className="size-5 text-primary" />
                            <span className="font-bold text-lg">{ticket.userInfo.fullName}</span>
                        </div>
                        <Badge variant={ticket.status === 'open' ? 'destructive' : 'secondary'}>{ticket.status.toUpperCase()}</Badge>
                    </div>
                     <CardDescription className="space-y-1 pt-2">
                       <div className="flex items-center gap-2"><Tag className="size-4"/>{ticket.id}</div>
                       <div className="flex items-center gap-2"><Calendar className="size-4" /> {new Date(ticket.createdAt).toLocaleString()}</div>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="font-semibold text-muted-foreground">Last Message:</p>
                    <blockquote className="mt-1 border-l-2 pl-3 italic">
                        "{ticket.messages[ticket.messages.length - 1].content}"
                    </blockquote>
                </CardContent>
                <CardFooter>
                    <Link href={`/admin/support/${ticket.id}`} className="w-full">
                        <Button className="w-full">View Conversation <ArrowRight className="ml-2 size-4"/></Button>
                    </Link>
                </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

