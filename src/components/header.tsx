
"use client";

import React from "react";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "@/context/auth-provider";
import { Button } from "./ui/button";
import Image from "next/image";
import { SidebarTrigger } from "./ui/sidebar";
import Link from "next/link";

export function Header() {
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between bg-background px-4">
      <div className="flex items-center gap-2">
         <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <Image src="https://placehold.co/40x40.png" alt="SJ Battle Logo" data-ai-hint="flaming logo" width={40} height={40} className="rounded-md" />
        <h1 className="text-xl font-bold text-foreground">SJ BATTLE</h1>
      </div>
      <div className="flex items-center gap-2">
         <Link href="/notifications">
            <Button variant="ghost" className="flex flex-col items-center h-auto p-1">
                <Bell className="size-6 text-primary"/>
                <span className="text-xs">Alerts</span>
            </Button>
         </Link>
         <Button onClick={logout} variant="ghost" className="flex flex-col items-center h-auto p-1">
            <LogOut className="size-6 text-destructive"/>
            <span className="text-xs">Logout</span>
         </Button>
      </div>
    </header>
  );
}
