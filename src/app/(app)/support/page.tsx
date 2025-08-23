
"use client";

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/auth-provider';
import { chatWithSupport } from '@/ai/flows/support-chat';
import type { ChatMessage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Send, User as UserIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

const Message = ({ message }: { message: ChatMessage }) => {
  const isUser = message.role === 'user';
  return (
    <div className={cn("flex items-start gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <Avatar className="size-8 bg-primary text-primary-foreground">
          <Bot className="size-5" />
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-xs md:max-w-md rounded-xl p-3 px-4",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted"
        )}
      >
        <p className="text-sm">{message.content}</p>
      </div>
       {isUser && (
        <Avatar className="size-8">
            <AvatarFallback><UserIcon className="size-5" /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};


export default function SupportPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Add initial greeting from the bot
    setMessages([{ role: 'model', content: 'Hello! How can I help you with the Victory Fire app today?' }]);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages are added
     if (scrollAreaRef.current) {
        const scrollableView = scrollAreaRef.current.querySelector('div');
        if (scrollableView) {
            scrollableView.scrollTop = scrollableView.scrollHeight;
        }
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !user) return;

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const result = await chatWithSupport({ messages: newMessages, user });
      setMessages([...newMessages, { role: 'model', content: result.reply }]);
    } catch (err) {
      console.error(err);
      setError("Sorry, I'm having trouble connecting right now. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-100px)] md:h-[calc(100vh-120px)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bot className="text-primary"/> AI Support</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
            <div className="space-y-4">
                {messages.map((msg, index) => (
                    <Message key={index} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                        <Avatar className="size-8 bg-primary text-primary-foreground">
                            <Bot className="size-5" />
                        </Avatar>
                        <Skeleton className="w-40 h-12 rounded-xl" />
                    </div>
                )}
            </div>
          </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t">
        {error && (
            <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={isLoading || !user}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="size-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
