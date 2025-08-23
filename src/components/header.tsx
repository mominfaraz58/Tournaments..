
"use client";

import React from "react";
import { Gem } from "lucide-react";
import { useWallet } from "@/context/wallet-provider";
import { Button } from "./ui/button";
import Image from "next/image";
import { SidebarTrigger } from "./ui/sidebar";
import { useAuth } from "@/context/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export function Header() {
  const { diamonds } = useWallet();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between bg-background px-4">
      <div className="flex items-center gap-2">
         <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <Image src="https://placehold.co/40x40.png" alt="Duel vault Logo" data-ai-hint="flaming logo" width={40} height={40} className="rounded-md hidden md:block" />
        <h1 className="text-lg font-bold text-foreground">DUEL VAULT</h1>
      </div>
      <div className="flex items-center gap-4">
         <Button variant="outline" className="flex items-center gap-2 font-bold border-2 border-primary text-primary">
            <Gem className="size-5" />
            <span>{diamonds}</span>
        </Button>
        {user && (
           <Avatar className="size-9">
             {user.profilePicture && <AvatarImage src={user.profilePicture} alt={user.fullName} />}
             <AvatarFallback>{user.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
           </Avatar>
        )}
      </div>
    </header>
  );
}
