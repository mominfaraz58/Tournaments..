
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Transaction, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { approveTransaction, rejectTransaction } from '@/app/actions/admin';
import { ListChecks, User as UserIcon, Calendar, Hash, CircleDollarSign, Gem } from 'lucide-react';
import Link from 'next/link';

async function getPendingTransactions() {
  const transactionsRef = collection(db, 'transactions');
  const q = query(transactionsRef, where('status', '==', 'pending'));
  const querySnapshot = await getDocs(q);

  const transactions = [];
  for (const docSnap of querySnapshot.docs) {
    const transaction = { id: docSnap.id, ...docSnap.data() } as Transaction;
    
    // Fetch user data for each transaction
    const userRef = doc(db, 'users', transaction.userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const user = userSnap.data() as User;
      transactions.push({ ...transaction, user });
    }
  }

  return transactions;
}

function ActionButtons({ transactionId }: { transactionId: string }) {
    return (
        <form className="flex gap-2 mt-4">
            <input type="hidden" name="transactionId" value={transactionId} />
            <Button formAction={approveTransaction} variant="default" className="w-full bg-green-600 hover:bg-green-700">Approve</Button>
            <Button formAction={rejectTransaction} variant="destructive" className="w-full">Reject</Button>
        </form>
    )
}

export default async function AdminTransactionsPage() {
  const pendingTransactions = await getPendingTransactions();

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
                <ListChecks className="size-6 text-primary" />
                Pending Transactions
            </CardTitle>
            <Link href="/admin">
                <Button variant="outline">Back to Admin</Button>
            </Link>
        </div>
        <CardDescription>
            Review and approve or reject pending user transactions.
        </CardDescription>

      {pendingTransactions.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No pending transactions found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingTransactions.map((tx) => (
            <Card key={tx.id} className="bg-background">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-lg">
                  <span className="capitalize">{tx.type.replace('_', ' ')} Request</span>
                  <Badge variant={tx.type === 'deposit' ? 'secondary' : 'destructive'} className="flex items-center gap-1">
                     {tx.type === 'deposit' ? <CircleDollarSign className="size-4"/> : <Gem className="size-4"/>}
                    {tx.amount.toLocaleString()}
                  </Badge>
                </CardTitle>
                 <CardDescription>
                  <div className="flex items-center gap-2"><UserIcon className="size-4"/> {tx.user.fullName} ({tx.user.mobileNo})</div>
                  <div className="flex items-center gap-2"><Calendar className="size-4"/> {new Date(tx.date).toLocaleString()}</div>
                  <div className="flex items-center gap-2"><Hash className="size-4"/> {tx.id}</div>
                  {tx.details && <p className="mt-1"><strong>Details:</strong> {tx.details}</p>}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ActionButtons transactionId={tx.id} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
