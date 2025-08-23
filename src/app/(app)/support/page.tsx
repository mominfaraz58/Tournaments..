
'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Send, User as UserIcon, Headset, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chatWithSupport } from '@/ai/flows/support-chat';
import type { ChatMessage } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const Message = ({ message }: { message: ChatMessage }) => {
  const isUser = message.role === 'user';
  return (
    <div className={cn("flex items-start gap-3", isUser ? "justify-start" : "justify-end")}>
      {isUser && (
        <Avatar className="size-8 border">
          <AvatarFallback><UserIcon className="size-5" /></AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-xs md:max-w-md rounded-xl p-3 px-4 shadow",
          isUser
            ? "bg-muted"
            : "bg-primary text-primary-foreground"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
      {!isUser && (
        <Avatar className="size-8 bg-primary text-primary-foreground">
            <AvatarFallback><Bot className="size-5" /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

const predefinedQuestions = [
    "How do I deposit money?",
    "How do I withdraw my winnings?",
    "How do I register for a tournament?",
    "What's the difference between deposit and winning balance?",
    "How does the referral system work?",
    "I want to talk to a human agent.",
];

export default function SupportPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    const handleQuestionSelect = async (question: string) => {
        if (isLoading || !user) return;
        
        const newMessages: ChatMessage[] = [...messages, { role: 'user', content: question }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const response = await chatWithSupport({ messages: newMessages, user: { id: user.id, fullName: user.fullName, mobileNo: user.mobileNo }});
            setMessages([...newMessages, { role: 'model', content: response.reply }]);
        } catch (error) {
            console.error("Error with AI chat:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "The AI agent is currently unavailable. Please try again later.",
            });
            // remove the user message if AI fails
            setMessages(messages);
        } finally {
            setIsLoading(false);
        }
    };


  return (
    <Card className="flex flex-col h-[calc(100vh-150px)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Headset className="text-primary" /> Customer Support
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
             <Message message={{ role: 'model', content: "Hello! How can I help you today? Please select one of the common questions below." }} />
            {messages.map((msg, index) => (
              <Message key={index} message={msg} />
            ))}
             {isLoading && (
                <div className="flex justify-end">
                    <div className="flex items-center gap-2 bg-primary/80 text-primary-foreground p-3 rounded-xl max-w-xs md:max-w-md">
                        <Loader2 className="size-5 animate-spin" />
                        <p className="text-sm">Thinking...</p>
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-2 border-t">
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 pb-2">
                 {predefinedQuestions.map((q, i) => (
                    <Button key={i} variant="outline" size="sm" onClick={() => handleQuestionSelect(q)} disabled={isLoading}>
                        {q}
                    </Button>
                ))}
            </div>
        </ScrollArea>
      </CardFooter>
    </Card>
  );
}
