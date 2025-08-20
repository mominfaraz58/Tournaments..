
"use client";

import React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { searchUserByMobile } from "@/app/actions/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Gem, CircleDollarSign, Search, User } from "lucide-react";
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
  const [state, formAction] = useFormState(searchUserByMobile, { user: null, error: null });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin User Lookup</CardTitle>
          <CardDescription>
            Enter a user's 10-digit mobile number (without the country code) to view their details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="mobileNo">Mobile Number</Label>
               <div className="relative mt-1">
                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">+92</span>
                 <Input
                    id="mobileNo"
                    name="mobileNo"
                    type="text"
                    placeholder="3123456789"
                    className="pl-12"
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
