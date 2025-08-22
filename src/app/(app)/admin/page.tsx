
"use client";

import React from "react";
import Link from "next/link";
import { useActionState, useFormStatus } from "react-dom";
import { searchUser } from "@/app/actions/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Gem, CircleDollarSign, Search, User, List, Trophy } from "lucide-react";
import type { User as UserType } from "@/lib/types";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Searching..." : <><Search className="mr-2 size-4" /> Search User</>}
    </Button>
  );
}

function UserDetails({ user }: { user: UserType }) {
    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="size-6 text-primary"/> {user.fullName}</CardTitle>
                <CardDescription>@{user.inGameName} | {user.mobileNo}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
                <div className="bg-background p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground">Winning Balance</div>
                    <div className="flex items-center gap-2 text-2xl font-bold">
                        <Gem className="size-6 text-cyan-400"/>
                        <span>{user.winnings.toLocaleString()}</span>
                    </div>
                </div>
                 <div className="bg-background p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground">Deposit Balance</div>
                    <div className="flex items-center gap-2 text-2xl font-bold">
                        <CircleDollarSign className="size-6 text-primary"/>
                        <span>{user.funds.toLocaleString()}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default function AdminDashboardPage() {
  const [state, formAction] = useActionState(searchUser, { user: null, error: null });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>
            Use the tools below to manage your application.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          <Link href="/admin/tournaments">
             <Button variant="outline" className="w-full">
                <Trophy className="mr-2 size-4"/>
                Manage Tournaments
             </Button>
          </Link>
          <Link href="/admin/transactions">
             <Button variant="outline" className="w-full">
                <List className="mr-2 size-4"/>
                View Pending Transactions
             </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Admin User Lookup</CardTitle>
          <CardDescription>
            Enter a user's mobile number, in-game name, or UID to view their details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="searchQuery">Search Query</Label>
               <div className="relative mt-1">
                 <Input
                    id="searchQuery"
                    name="searchQuery"
                    type="text"
                    placeholder="Enter mobile, name, or UID"
                    required
                  />
               </div>
            </div>
            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      {state.error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.user && <UserDetails user={state.user} />}
    </div>
  );
}
