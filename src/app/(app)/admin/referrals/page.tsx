
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Referral } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { approveReferral, rejectReferral } from '@/app/actions/admin';
import { Users, User, ArrowRight, Calendar, Check, X } from 'lucide-react';
import Link from 'next/link';

async function getPendingReferrals() {
  const referralsRef = collection(db, 'referrals');
  const q = query(referralsRef, where('status', '==', 'pending'));
  const querySnapshot = await getDocs(q);

  const referrals: Referral[] = [];
  querySnapshot.forEach((doc) => {
    referrals.push({ id: doc.id, ...doc.data() } as Referral);
  });
  
  // Sort by date in code to avoid needing a composite index
  referrals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return referrals;
}

function ActionButtons({ referral }: { referral: Referral }) {
    return (
        <form className="flex gap-2 mt-4">
            <input type="hidden" name="referralId" value={referral.id} />
            <input type="hidden" name="referrerId" value={referral.referrerId} />
            <input type="hidden" name="newUserId" value={referral.newUserId} />
            <Button formAction={approveReferral} variant="default" className="w-full bg-green-600 hover:bg-green-700">
                <Check className="mr-2 size-4" /> Approve
            </Button>
            <Button formAction={rejectReferral} variant="destructive" className="w-full">
                 <X className="mr-2 size-4" /> Reject
            </Button>
        </form>
    )
}

export default async function AdminReferralsPage() {
  const pendingReferrals = await getPendingReferrals();

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
                <Users className="size-6 text-primary" />
                Pending Referrals
            </CardTitle>
            <Link href="/admin">
                <Button variant="outline">Back to Admin</Button>
            </Link>
        </div>
        <CardDescription>
            Approve or reject referrals. Approving will grant a 50 diamond bonus to both users.
        </CardDescription>

      {pendingReferrals.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No pending referrals found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingReferrals.map((referral) => (
            <Card key={referral.id} className="bg-background">
                <CardHeader>
                    <div className="flex items-center justify-between text-lg font-bold">
                        <span>Referral Request</span>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="size-4" /> {new Date(referral.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        {/* Referrer */}
                        <div className="text-center md:text-left">
                            <p className="text-sm text-muted-foreground">Referrer</p>
                            <p className="font-bold flex items-center gap-2"><User className="size-4 text-primary"/> {referral.referrerInfo.fullName}</p>
                            <p className="text-xs text-muted-foreground">{referral.referrerInfo.mobileNo}</p>
                        </div>
                        
                        <ArrowRight className="size-8 text-primary hidden md:block" />

                        {/* New User */}
                        <div className="text-center md:text-right">
                             <p className="text-sm text-muted-foreground">New User</p>
                             <p className="font-bold flex items-center gap-2 justify-end">{referral.newUserInfo.inGameName} <User className="size-4 text-primary"/></p>
                             <p className="text-xs text-muted-foreground">{referral.newUserInfo.mobileNo}</p>
                        </div>
                    </div>

                    <ActionButtons referral={referral} />
                </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
