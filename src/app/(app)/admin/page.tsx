

"use client";

import { useActionState, useState, useOptimistic, startTransition, useEffect, useTransition } from "react";
import { useFormStatus }from "react-dom";
import Link from "next/link";
import { searchUser, updateUserBalances, updateAppSettings, getAppSettings } from "@/app/actions/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Gem, CircleDollarSign, Search, User, List, Trophy, Save, Users, UserPlus, Bell, MessageSquare, Award, ClipboardList, Settings, Wrench, Link as LinkIcon, Edit } from "lucide-react";
import type { User as UserType } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";

function SearchSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Searching..." : <><Search className="mr-2 size-4" /> Search User</>}
    </Button>
  );
}
function UpdateSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full mt-4">
      {pending ? "Saving..." : <><Save className="mr-2 size-4" /> Save Balances</>}
    </Button>
  );
}

function SettingsSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full mt-4">
            {pending ? "Saving Settings..." : <><Save className="mr-2 size-4" /> Save Settings</>}
        </Button>
    )
}

function UserDetails({ user }: { user: UserType }) {
    const [updateState, updateFormAction] = useActionState(updateUserBalances, { message: null, error: null });

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="size-6 text-primary"/> {user.fullName}</CardTitle>
                <CardDescription>@{user.inGameName} | {user.mobileNo}</CardDescription>
            </CardHeader>
            <CardContent>
                 <form action={updateFormAction}>
                    <input type="hidden" name="userId" value={user.id} />
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="winnings" className="flex items-center gap-2 mb-1"><Gem className="size-4 text-cyan-400"/> Winning Balance</Label>
                            <Input id="winnings" name="winnings" type="number" defaultValue={user.winnings} required />
                        </div>
                        <div>
                            <Label htmlFor="funds" className="flex items-center gap-2 mb-1"><CircleDollarSign className="size-4 text-primary"/> Deposit Balance</Label>
                            <Input id="funds" name="funds" type="number" defaultValue={user.funds} required />
                        </div>
                    </div>
                    <UpdateSubmitButton />
                 </form>

                  {updateState?.error && (
                    <Alert variant="destructive" className="mt-4">
                      <AlertTitle>Update Failed</AlertTitle>
                      <AlertDescription>{updateState.error}</AlertDescription>
                    </Alert>
                  )}
                  {updateState?.message && (
                    <Alert variant="default" className="mt-4 bg-green-800">
                      <AlertTitle>Success</AlertTitle>
                      <AlertDescription>{updateState.message}</AlertDescription>
                    </Alert>
                  )}
            </CardContent>
        </Card>
    )
}

function AppSettingsForm() {
    const [settings, setSettings] = useState({ maintenanceMode: false, maintenanceMessage: '', apkLink: '' });
    const [state, formAction] = useActionState(updateAppSettings, { message: null, error: null });
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        async function fetchSettings() {
            const currentSettings = await getAppSettings();
            setSettings(currentSettings);
        }
        fetchSettings();
    }, []);

    const handleMaintenanceToggle = (checked: boolean) => {
        startTransition(() => {
            setSettings(prev => ({ ...prev, maintenanceMode: checked }));
        });
    }

    return (
        <form action={formAction} className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                 <div className="flex items-center gap-2">
                    <Wrench className="size-5 text-primary"/>
                    <Label htmlFor="maintenance-mode" className="font-bold text-lg">Maintenance Mode</Label>
                </div>
                {/* Hidden input to pass the boolean value */}
                <input type="hidden" name="maintenanceMode" value={String(settings.maintenanceMode)} />
                <Switch
                    id="maintenance-mode"
                    name="maintenanceModeSwitch" // This is just for the visual switch, not for form data
                    checked={settings.maintenanceMode}
                    onCheckedChange={handleMaintenanceToggle}
                />
            </div>
            
            <div>
              <Label htmlFor="maintenanceMessage" className="flex items-center gap-2 mb-1"><Edit className="size-4"/> Maintenance Message</Label>
              <Textarea id="maintenanceMessage" name="maintenanceMessage" defaultValue={settings.maintenanceMessage} placeholder="e.g. We are down for scheduled maintenance." />
            </div>

            <div>
              <Label htmlFor="apkLink" className="flex items-center gap-2 mb-1"><LinkIcon className="size-4"/> APK Download Link</Label>
              <Input id="apkLink" name="apkLink" defaultValue={settings.apkLink} placeholder="https://example.com/app.apk" />
            </div>
            
            <SettingsSubmitButton />

             {state?.error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertTitle>Update Failed</AlertTitle>
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              )}
              {state?.message && (
                <Alert variant="default" className="mt-4 bg-green-800">
                  <AlertTitle>Success</AlertTitle>
                  <AlertDescription>{state.message}</AlertDescription>
                </Alert>
              )}
        </form>
    );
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
          <Link href="/admin/users">
             <Button variant="outline" className="w-full">
                <UserPlus className="mr-2 size-4"/>
                Manage Users
             </Button>
          </Link>
          <Link href="/admin/tournaments">
             <Button variant="outline" className="w-full">
                <Trophy className="mr-2 size-4"/>
                Manage Tournaments
             </Button>
          </Link>
           <Link href="/admin/winners">
             <Button variant="outline" className="w-full">
                <Award className="mr-2 size-4"/>
                Manage Winners
             </Button>
          </Link>
          <Link href="/admin/participants">
             <Button variant="outline" className="w-full">
                <ClipboardList className="mr-2 size-4"/>
                Manage Participants
             </Button>
          </Link>
           <Link href="/admin/referrals">
             <Button variant="outline" className="w-full">
                <Users className="mr-2 size-4"/>
                Manage Referrals
             </Button>
          </Link>
          <Link href="/admin/transactions">
             <Button variant="outline" className="w-full">
                <List className="mr-2 size-4"/>
                View Pending Transactions
             </Button>
          </Link>
           <Link href="/admin/notifications">
             <Button variant="outline" className="w-full">
                <Bell className="mr-2 size-4"/>
                Send Notification
             </Button>
          </Link>
          <Link href="/admin/support">
             <Button variant="outline" className="w-full">
                <MessageSquare className="mr-2 size-4"/>
                Customer Support Tickets
             </Button>
          </Link>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Settings className="text-primary"/> App Settings</CardTitle>
        </CardHeader>
        <CardContent>
            <AppSettingsForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Admin User Lookup</CardTitle>
          <CardDescription>
            Enter a user's mobile number, in-game name, or UID to view and edit their details.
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
            <SearchSubmitButton />
          </form>
        </CardContent>
      </Card>

      {state?.error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state?.user && <UserDetails user={state.user} />}
    </div>
  );
}
