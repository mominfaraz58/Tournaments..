
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { sendNotification } from "@/app/actions/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bell, Send } from "lucide-react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Sending..." : <><Send className="mr-2 size-4" /> Send Notification</>}
    </Button>
  );
}

export default function AdminNotificationsPage() {
  const [state, formAction] = useActionState(sendNotification, { message: null, error: null });

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
                <Bell className="size-6 text-primary" />
                Send Notification
            </CardTitle>
            <Link href="/admin">
                <Button variant="outline">Back to Admin</Button>
            </Link>
        </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Compose Message</CardTitle>
          <CardDescription>
            This message will be sent as a notification to all registered users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" placeholder="Enter notification title" required />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" placeholder="Enter your message here..." required rows={5} />
            </div>
            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      {state?.error && (
        <Alert variant="destructive" className="mt-4">
          <AlertTitle>Send Failed</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state?.message && (
        <Alert variant="default" className="mt-4 bg-green-800">
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
