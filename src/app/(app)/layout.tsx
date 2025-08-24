
"use client";

import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import { Gift, Home, User, Users, Wallet, Wrench } from "lucide-react";
import Image from "next/image";

import { BottomNav } from "@/components/bottom-nav";
import { Header } from "@/components/header";
import { useAuth } from "@/context/auth-provider";
import { useEffect, useState } from "react";
import { getMaintenanceStatus } from "@/app/actions/admin";
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";

const navItems = [
  { href: "/tournaments", label: "Home", icon: Home },
  { href: "/wallet",label: "Wallet", icon: Wallet },
  { href: "/leaderboard", label: "Leaderboard", icon: Users },
  { href: "/refer", label: "Refer & Earn", icon: Gift },
  { href: "/profile", label: "Profile", icon: User },
];

function MaintenancePage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
            <Wrench className="size-24 text-primary animate-bounce"/>
            <h1 className="text-4xl font-bold mt-4">Under Maintenance</h1>
            <p className="text-muted-foreground mt-2">
                We are currently performing scheduled maintenance.
                We should be back online shortly. Thank you for your patience.
            </p>
             <Image 
                src="https://placehold.co/300x200.png"
                data-ai-hint="sad robot"
                alt="Under Maintenance"
                width={300}
                height={200}
                className="mt-8"
            />
        </div>
    )
}

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [isMaintenance, setIsMaintenance] = useState(true);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    async function checkStatus() {
        const status = await getMaintenanceStatus();
        setIsMaintenance(status);
        setIsChecking(false);
    }
    checkStatus();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      redirect('/auth/login');
    }
  }, [user, loading, pathname]);

  if (loading || isChecking) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null; // Or a redirect component
  }

  if (isMaintenance && user.id !== 'admin') {
    return <MaintenancePage />;
  }
  
  // Don't render app layout for admin pages, but allow access during maintenance
  if (user.id === 'admin') {
      return <div className="p-4">{children}</div>;
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent className="p-2">
            <div className="p-2 pb-4">
               <Logo />
            </div>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={{
                      children: item.label,
                    }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 pb-20 md:pb-0">
            <div className="p-4">
              {children}
            </div>
          </main>
          <div className="md:hidden">
            <BottomNav />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppLayoutContent>{children}</AppLayoutContent>
  );
}
