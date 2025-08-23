
'use client'

import { useState, useEffect } from 'react';
import { doc, getDoc, collection, addDoc, onSnapshot, query, orderBy, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { SupportTicket, ChatMessage } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';
import { notFound, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Send, User as UserIcon, MessageSquare, ArrowLeft, CheckCircle, XCircle, User, Phone, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const Message = ({ message }: { message: ChatMessage }) => {
  const isUser = message.role === 'user';
  const isAdmin = message.role === 'model'; // In this context, 'model' is the admin
  return (
    <div className={cn("flex items-start gap-3", isUser ? "justify-start" : "justify-end")}>
      {isUser && (
         <Avatar className="size-8">
            <AvatarFallback><UserIcon className="size-5" /></AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-xs md:max-w-md rounded-xl p-3 px-4",
          isUser
            ? "bg-muted"
            : "bg-primary text-primary-foreground"
        )}
      >
        <p className="text-sm">{message.content}</p>
      </div>
      {isAdmin && (
        <Avatar className="size-8 bg-primary text-primary-foreground">
          <Bot className="size-5" />
        </Avatar>
      )}
    </div>
  );
};


export default function AdminSupportTicketPage({ params }: { params: { id: string } }) {
  const { id: ticketId } = params;
  const { user } = useAuth();
  const router = useRouter();

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!ticketId || !user || user.id !== 'admin') return;

    const ticketRef = doc(db, 'support_tickets', ticketId);
    
    const unsubscribe = onSnapshot(ticketRef, (docSnap) => {
        if (docSnap.exists()) {
            const ticketData = { id: docSnap.id, ...docSnap.data() } as SupportTicket;
            setTicket(ticketData);
            setMessages(ticketData.messages);
        } else {
            notFound();
        }
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [ticketId, user]);


  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !ticket) return;

    const ticketRef = doc(db, "support_tickets", ticketId);
    
    const newMessages: ChatMessage[] = [...messages, { role: 'model', content: input }];
    
    await updateDoc(ticketRef, {
        messages: newMessages,
        updatedAt: new Date().toISOString(),
    });
    
    setInput('');
  };

  const handleStatusChange = async (status: 'open' | 'closed') => {
      if (!ticket) return;
      const ticketRef = doc(db, "support_tickets", ticketId);
      await updateDoc(ticketRef, { status });
  }

  if (isLoading) {
      return <div>Loading ticket...</div>
  }

  if (!ticket) {
      return notFound();
  }

  return (
    <div className="space-y-4">
        <div className="flex justify-between items-center">
            <Link href="/admin/support">
                <Button variant="outline"><ArrowLeft className="mr-2 size-4" /> Back to Tickets</Button>
            </Link>
             <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleStatusChange('open')} disabled={ticket.status === 'open'}>
                    <XCircle className="mr-2 size-4 text-yellow-500"/> Re-open Ticket
                </Button>
                 <Button variant="outline" size="sm" onClick={() => handleStatusChange('closed')} disabled={ticket.status === 'closed'}>
                    <CheckCircle className="mr-2 size-4 text-green-500"/> Mark as Closed
                </Button>
            </div>
        </div>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                     <MessageSquare className="text-primary"/> Support Conversation
                </CardTitle>
                <CardDescription>
                    Conversation with {ticket.userInfo.fullName}
                </CardDescription>
                <div className="text-sm text-muted-foreground pt-2 space-y-1">
                     <div className="flex items-center gap-2"><User className="size-4" /> {ticket.userInfo.fullName}</div>
                     <div className="flex items-center gap-2"><Phone className="size-4" /> {ticket.userInfo.mobileNo}</div>
                     <div className="flex items-center gap-2"><Calendar className="size-4" /> {new Date(ticket.createdAt).toLocaleString()}</div>
                </div>
            </CardHeader>
        </Card>
        
        <Card className="flex flex-col h-[calc(100vh-320px)]">
            <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
                    <div className="space-y-4">
                        {messages.map((msg, index) => (
                            <Message key={index} message={msg} />
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
            <CardFooter className="p-4 border-t">
                <form onSubmit={handleReply} className="flex w-full items-center space-x-2">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your reply..."
                    className="flex-1"
                />
                <Button type="submit" size="icon">
                    <Send className="size-4" />
                </Button>
                </form>
            </CardFooter>
        </Card>
    </div>
  );
}
