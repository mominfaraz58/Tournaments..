
"use client";

import React from "react";
import { Gem, CircleDollarSign } from "lucide-react";
import { useWallet } from "@/context/wallet-provider";
import { SidebarTrigger } from "./ui/sidebar";
import { Logo } from "./logo";
import { Button } from "./ui/button";
import Link from "next/link";

export function Header() {
  const { funds, diamonds } = useWallet();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between bg-background px-4">
      <div className="flex items-center gap-2">
        <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <Logo />
      </div>
      <div className="flex items-center gap-2">
        <Link href="/wallet">
           <Button variant="outline" className="h-auto rounded-full border-primary border-2">
            <div className="flex items-center gap-2 px-2 py-1">
                <CircleDollarSign className="size-5 text-primary"/>
                <span className="font-bold">{funds.toLocaleString()}</span>
            </div>
          </Button>
        </Link>
         <Link href="/wallet">
           <Button variant="outline" className="h-auto rounded-full border-cyan-400 border-2">
            <div className="flex items-center gap-2 px-2 py-1">
                <Gem className="size-5 text-cyan-400"/>
                <span className="font-bold">{diamonds.toLocaleString()}</span>
            </div>
          </Button>
        </Link>
      </div>
    </header>
  );
}
