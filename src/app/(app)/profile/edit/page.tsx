
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/context/auth-provider';
import { updateUserProfile } from '@/app/actions/user';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, User, Gamepad2, AtSign } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  inGameName: z.string().min(3, 'In-game name must be at least 3 characters'),
  uid: z.string().min(5, 'In-game UID is required'),
});

export default function EditProfilePage() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.profilePicture || null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      inGameName: user?.inGameName || '',
      uid: user?.uid || '',
    },
  });

  if (!user) {
    return <div>Loading...</div>;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePicFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('userId', user.id);
    formData.append('fullName', values.fullName);
    formData.append('inGameName', values.inGameName);
    formData.append('uid', values.uid);
    if (profilePicFile) {
      formData.append('profilePicture', profilePicFile);
    }
    
    const result = await updateUserProfile(formData);

    if (result.success && result.user) {
      setUser(result.user);
      toast({ title: 'Profile Updated', description: 'Your profile has been successfully updated.' });
      router.push('/profile');
    } else {
      setError(result.error || 'An unexpected error occurred.');
    }

    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>Update your personal and in-game information.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Avatar className="w-32 h-32 text-5xl">
                {previewUrl ? <AvatarImage src={previewUrl} alt="Profile Preview" /> : null}
                <AvatarFallback>{user.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Label htmlFor="profilePicture" className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90">
                <Camera className="size-5" />
                <Input id="profilePicture" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </Label>
            </div>
          </div>

          <div className="space-y-4">
             <div>
                <Label htmlFor="fullName" className="flex items-center gap-2"><User className="size-4" /> Full Name</Label>
                <Input id="fullName" {...form.register('fullName')} />
                {form.formState.errors.fullName && <p className="text-red-500 text-sm mt-1">{form.formState.errors.fullName.message}</p>}
             </div>
              <div>
                <Label htmlFor="inGameName" className="flex items-center gap-2"><Gamepad2 className="size-4" /> In-Game Name</Label>
                <Input id="inGameName" {...form.register('inGameName')} />
                {form.formState.errors.inGameName && <p className="text-red-500 text-sm mt-1">{form.formState.errors.inGameName.message}</p>}
             </div>
             <div>
                <Label htmlFor="uid" className="flex items-center gap-2"><AtSign className="size-4" /> In-Game UID</Label>
                <Input id="uid" {...form.register('uid')} />
                {form.formState.errors.uid && <p className="text-red-500 text-sm mt-1">{form.formState.errors.uid.message}</p>}
             </div>
          </div>

          {error && (
              <Alert variant="destructive">
                <AlertTitle>Update Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
