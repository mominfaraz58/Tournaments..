
'use server';

import { z } from 'zod';
import {
  collection,
  query,
  where,
  getDocs,
  or,
  doc,
  updateDoc,
  runTransaction,
  addDoc,
  serverTimestamp,
  writeBatch,
  orderBy,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User, Tournament, Referral, Participant, AppSettings } from '@/lib/types';
import { revalidatePath } from 'next/cache';

const searchFormSchema = z.object({
  searchQuery: z.string().min(1, 'Search query cannot be empty.'),
});

type SearchState = {
  user?: User | null;
  error?: string | null;
};

export async function searchUser(
  prevState: SearchState,
  formData: FormData
): Promise<SearchState> {
  try {
    const validatedFields = searchFormSchema.safeParse({
      searchQuery: formData.get('searchQuery'),
    });

    if (!validatedFields.success) {
      return {
        user: null,
        error: 'Invalid search query.',
      };
    }

    const { searchQuery } = validatedFields.data;

    const usersRef = collection(db, 'users');

    const conditions = [
      where('inGameName', '==', searchQuery),
      where('uid', '==', searchQuery),
      where('mobileNo', '==', `+92${searchQuery}`),
      where('mobileNo', '==', searchQuery), // For full numbers with +92
    ];

    const q = query(usersRef, or(...conditions));

    const querySnapshot = await getDocs(q);

if (querySnapshot.empty) {
      return {
        user: null,
        error: 'No user found with that mobile number, name, or UID.',
      };
    }

    const userDoc = querySnapshot.docs[0];
    const user = { id: userDoc.id, ...userDoc.data() } as User;

    revalidatePath('/admin');
    return { user, error: null };
  } catch (error) {
    console.error('Error searching for user:', error);
    return {
      user: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
}

const updateBalancesSchema = z.object({
  userId: z.string().min(1),
  winnings: z.coerce.number().min(0),
  funds: z.coerce.number().min(0),
});

type UpdateState = {
  message?: string | null;
  error?: string | null;
};

export async function updateUserBalances(
  prevState: UpdateState,
  formData: FormData
): Promise<UpdateState> {
  const validatedFields = updateBalancesSchema.safeParse({
    userId: formData.get('userId'),
    winnings: formData.get('winnings'),
    funds: formData.get('funds'),
  });

  if (!validatedFields.success) {
    return { error: 'Invalid data provided.' };
  }

  const { userId, winnings, funds } = validatedFields.data;

  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { winnings, funds });
    revalidatePath('/admin');
    return { message: 'User balances updated successfully.' };
  } catch (error) {
    console.error('Error updating balances:', error);
    return { error: 'Failed to update user balances.' };
  }
}

const transactionActionSchema = z.object({
  transactionId: z.string().min(1, 'Transaction ID is required.'),
});

export async function approveTransaction(formData: FormData) {
  const validatedFields = transactionActionSchema.safeParse({
    transactionId: formData.get('transactionId'),
  });

  if (!validatedFields.success) {
    console.error('Invalid transaction ID');
    return;
  }

  const { transactionId } = validatedFields.data;
  const transactionRef = doc(db, 'transactions', transactionId);

  try {
    await runTransaction(db, async (t) => {
      const txDoc = await t.get(transactionRef);
      if (!txDoc.exists()) {
        throw 'Transaction does not exist!';
      }
      const transaction = txDoc.data();

      // Prevent double processing
      if (transaction.processed) return;

      const userRef = doc(db, 'users', transaction.userId);
      const userDoc = await t.get(userRef);

      if (!userDoc.exists()) {
        throw 'User does not exist!';
      }

      const userData = userDoc.data();
      let newFunds = userData.funds || 0;
      let newWinnings = userData.winnings || 0;

      if (transaction.type === 'deposit') {
        newFunds += transaction.amount;
      } else if (transaction.type === 'withdraw') {
        if (newWinnings < transaction.amount) {
          throw 'Insufficient winnings for withdrawal.';
        }
        newWinnings -= transaction.amount;
      }

      t.update(userRef, { funds: newFunds, winnings: newWinnings });
      t.update(transactionRef, { status: 'approved', processed: true });
    });

    revalidatePath('/admin/transactions');
  } catch (error) {
    console.error('Error approving transaction:', error);
  }
}

export async function rejectTransaction(formData: FormData) {
  const validatedFields = transactionActionSchema.safeParse({
    transactionId: formData.get('transactionId'),
  });

  if (!validatedFields.success) {
    console.error('Invalid transaction ID');
    return;
  }

  const { transactionId } = validatedFields.data;
  const transactionRef = doc(db, 'transactions', transactionId);

  try {
    await updateDoc(transactionRef, { status: 'rejected', processed: true });
    revalidatePath('/admin/transactions');
  } catch (error) {
    console.error('Error rejecting transaction:', error);
  }
}

const tournamentSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  format: z.string().min(1),
  map: z.string().optional(),
  prizePool: z.coerce.number().min(0),
  perKill: z.coerce.number().min(0),
  entryFee: z.coerce.number().min(0),
  date: z.string().min(1),
  time: z.string().min(1),
  slots: z.coerce.number().min(2),
  isLive: z.preprocess((val) => val === 'on', z.boolean()).default(false),
  roomId: z.string().optional(),
  password: z.string().optional(),
});

export async function createTournament(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = tournamentSchema.safeParse(rawData);

  if (!validatedFields.success) {
    console.error(validatedFields.error.flatten().fieldErrors);
    // Handle error, maybe return a message
    return;
  }

  try {
    const fullDate = `${validatedFields.data.date}T${validatedFields.data.time}`;

    const dataToSave = {
      ...validatedFields.data,
      date: fullDate, // Store combined date and time
      imageUrl: 'https://placehold.co/400x200.png',
      imageHint: 'esports tournament',
      filledSlots: 0,
    };

    await addDoc(collection(db, 'tournaments'), dataToSave);
    revalidatePath('/admin/tournaments');
    revalidatePath('/tournaments', 'layout');
  } catch (error) {
    console.error('Error creating tournament:', error);
  }
}

const updateTournamentSchema = z.object({
    tournamentId: z.string().min(1),
    roomId: z.string().optional(),
    password: z.string().optional(),
});

export async function updateTournament(prevState: UpdateState, formData: FormData): Promise<UpdateState> {
    const validatedFields = updateTournamentSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return { error: 'Invalid data submitted.' };
    }

    const { tournamentId, roomId, password } = validatedFields.data;

    try {
        const tournamentRef = doc(db, 'tournaments', tournamentId);
        await updateDoc(tournamentRef, {
            roomId: roomId || '',
            password: password || '',
        });

        revalidatePath('/admin/tournaments');
        revalidatePath('/tournaments', 'layout');
        return { message: 'Tournament updated successfully.' };

    } catch (error) {
        console.error("Error updating tournament:", error);
        return { error: 'Failed to update tournament.' };
    }
}


export async function getTournaments(
  filter: 'all' | 'completed' = 'all'
): Promise<Tournament[]> {
  try {
    const tournamentsRef = collection(db, 'tournaments');
    const q = query(tournamentsRef, orderBy('date', 'desc'));
    const querySnapshot = await getDocs(q);

    const tournaments: Tournament[] = [];
    querySnapshot.forEach((doc) => {
      tournaments.push({ id: doc.id, ...doc.data() } as Tournament);
    });

    if (filter === 'completed') {
      const now = new Date();
      return tournaments.filter((t) => new Date(t.date) < now);
    }

    return tournaments;
  } catch (error) {
    console.error('Error fetching tournaments:', error);
    return [];
  }
}

export async function updateTournamentStatus(tournamentId: string, isLive: boolean): Promise<{ success: boolean; error?: string }> {
    try {
        const tournamentRef = doc(db, 'tournaments', tournamentId);
        await updateDoc(tournamentRef, { isLive });
        revalidatePath('/admin/tournaments');
        revalidatePath('/tournaments', 'layout');
        return { success: true };
    } catch (error) {
        console.error('Error updating tournament status:', error);
        return { success: false, error: 'Failed to update status.' };
    }
}

const referralActionSchema = z.object({
  referralId: z.string().min(1),
  referrerId: z.string().min(1),
  newUserId: z.string().min(1),
});

const REFERRAL_BONUS = 50;

export async function approveReferral(formData: FormData) {
  const validatedFields = referralActionSchema.safeParse({
    referralId: formData.get('referralId'),
    referrerId: formData.get('referrerId'),
    newUserId: formData.get('newUserId'),
  });

  if (!validatedFields.success) {
    console.error('Invalid referral data');
    return;
  }

  const { referralId, referrerId, newUserId } = validatedFields.data;

  try {
    await runTransaction(db, async (t) => {
      const referralRef = doc(db, 'referrals', referralId);
      const referrerRef = doc(db, 'users', referrerId);
      const newUserRef = doc(db, 'users', newUserId);

      const referralDoc = await t.get(referralRef);
      if (!referralDoc.exists() || referralDoc.data().status !== 'pending') {
        throw new Error('Referral not found or already processed.');
      }

      const referrerDoc = await t.get(referrerRef);
      const newUserDoc = await t.get(newUserRef);

      if (!referrerDoc.exists() || !newUserDoc.exists()) {
        throw new Error('Referrer or new user not found.');
      }

      // Update balances
      const referrerData = referrerDoc.data();
      const newUserData = newUserDoc.data();
      t.update(referrerRef, {
        winnings: (referrerData.winnings || 0) + REFERRAL_BONUS,
      });
      t.update(newUserRef, {
        winnings: (newUserData.winnings || 0) + REFERRAL_BONUS,
      });

      // Update referral status
      t.update(referralRef, {
        status: 'approved',
        approvedAt: new Date().toISOString(),
      });

      // Add transactions for both users
      const transactionsCollection = collection(db, 'transactions');
      const timestamp = new Date().toISOString();

      // Referrer's bonus transaction
      t.set(doc(transactionsCollection), {
        userId: referrerId,
        type: 'referral_bonus',
        amount: REFERRAL_BONUS,
        date: timestamp,
        details: `Bonus for referring ${newUserData.inGameName}`,
        status: 'approved',
        processed: true,
      });

      // New user's bonus transaction
      t.set(doc(transactionsCollection), {
        userId: newUserId,
        type: 'referral_bonus',
        amount: REFERRAL_BONUS,
        date: timestamp,
        details: `Bonus for being referred by ${referrerData.inGameName}`,
        status: 'approved',
        processed: true,
      });
    });
    revalidatePath('/admin/referrals');
  } catch (error) {
    console.error('Error approving referral:', error);
    // Optionally, return an error message
  }
}

export async function rejectReferral(formData: FormData) {
  const validatedFields = referralActionSchema.safeParse({
    referralId: formData.get('referralId'),
    referrerId: formData.get('referrerId'), // Not needed but for consistency
    newUserId: formData.get('newUserId'), // Not needed but for consistency
  });

  if (!validatedFields.success) {
    console.error('Invalid referral data');
    return;
  }

  const { referralId } = validatedFields.data;

  try {
    const referralRef = doc(db, 'referrals', referralId);
    await updateDoc(referralRef, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
    });
    revalidatePath('/admin/referrals');
  } catch (error) {
    console.error('Error rejecting referral:', error);
  }
}

export async function getUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const users: User[] = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() } as User);
    });

    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

const notificationSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty.'),
  message: z.string().min(1, 'Message cannot be empty.'),
});

type NotificationState = {
  message?: string | null;
  error?: string | null;
};

export async function sendNotification(
  prevState: NotificationState,
  formData: FormData
): Promise<NotificationState> {
  const validatedFields = notificationSchema.safeParse({
    title: formData.get('title'),
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    return { error: 'Title and message are required.' };
  }

  try {
    await addDoc(collection(db, 'notifications'), {
      ...validatedFields.data,
      createdAt: new Date().toISOString(),
    });
    revalidatePath('/admin/notifications');
    revalidatePath('/notifications');
    return { message: 'Notification sent successfully!' };
  } catch (error) {
    console.error('Error sending notification:', error);
    return { error: 'Failed to send notification.' };
  }
}

const setWinnersSchema = z.object({
  tournamentId: z.string().min(1),
  firstPlace: z.string().optional(),
  firstPlaceUid: z.string().optional(),
  firstPlacePrize: z.coerce.number().optional(),
  secondPlace: z.string().optional(),
  secondPlaceUid: z.string().optional(),
  secondPlacePrize: z.coerce.number().optional(),
  thirdPlace: z.string().optional(),
  thirdPlaceUid: z.string().optional(),
  thirdPlacePrize: z.coerce.number().optional(),
});

type SetWinnersState = {
  message?: string | null;
  error?: string | null;
};

async function findUserByUid(uid: string): Promise<User | null> {
  if (!uid) return null;
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('uid', '==', uid));
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) {
    return null;
  }
  return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as User;
}

export async function setTournamentWinners(
  prevState: SetWinnersState,
  formData: FormData
): Promise<SetWinnersState> {
  const validatedFields = setWinnersSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    console.error(validatedFields.error.flatten().fieldErrors);
    return { error: 'Invalid data provided.' };
  }

  const {
    tournamentId,
    firstPlace,
    firstPlaceUid,
    firstPlacePrize,
    secondPlace,
    secondPlaceUid,
    secondPlacePrize,
    thirdPlace,
    thirdPlaceUid,
    thirdPlacePrize,
  } = validatedFields.data;

  try {
    await runTransaction(db, async (transaction) => {
      const tournamentRef = doc(db, 'tournaments', tournamentId);
       const tournamentDoc = await transaction.get(tournamentRef);
        if (!tournamentDoc.exists()) {
            throw new Error("Tournament not found.");
        }
        const tournamentData = tournamentDoc.data();

      // Save winner names to tournament doc
      transaction.update(tournamentRef, {
        'winners.firstPlace': firstPlace || null,
        'winners.secondPlace': secondPlace || null,
        'winners.thirdPlace': thirdPlace || null,
        'winners.firstPlaceUid': firstPlaceUid || null,
        'winners.secondPlaceUid': secondPlaceUid || null,
        'winners.thirdPlaceUid': thirdPlaceUid || null,
        'winners.firstPlacePrize': firstPlacePrize || 0,
        'winners.secondPlacePrize': secondPlacePrize || 0,
        'winners.thirdPlacePrize': thirdPlacePrize || 0,
      });

      const winnersToProcess = [
        { uid: firstPlaceUid, prize: firstPlacePrize, name: firstPlace },
        { uid: secondPlaceUid, prize: secondPlacePrize, name: secondPlace },
        { uid: thirdPlaceUid, prize: thirdPlacePrize, name: thirdPlace },
      ];

      for (const winner of winnersToProcess) {
        if (winner.uid && winner.prize && winner.prize > 0) {
          const user = await findUserByUid(winner.uid);
          if (user) {
            const userRef = doc(db, 'users', user.id);
            const userDoc = await transaction.get(userRef);
            if(userDoc.exists()) {
              const userData = userDoc.data();
              const newWinnings = (userData.winnings || 0) + winner.prize;
              transaction.update(userRef, { winnings: newWinnings });

              // Add transaction log for the win
               const transactionsCollection = collection(db, 'transactions');
                transaction.set(doc(transactionsCollection), {
                    userId: user.id,
                    type: 'win',
                    amount: winner.prize,
                    date: new Date().toISOString(),
                    details: `Prize for tournament ${tournamentData.name}`,
                    status: 'approved',
                    processed: true
                });
            }
          } else {
              console.warn(`User with UID ${winner.uid} not found. Prize not awarded.`);
          }
        }
      }
    });

    revalidatePath('/admin/winners');
    revalidatePath(`/tournaments/category/.*`, 'layout');
    return { message: 'Winner information has been saved successfully!' };
  } catch (error) {
    console.error('Error setting tournament winners:', error);
    return { error: 'Failed to save winner information.' };
  }
}


export async function getTournamentParticipants(tournamentId: string): Promise<(Participant & { user: User | null })[]> {
    try {
        const participantsRef = collection(db, 'tournaments', tournamentId, 'participants');
        const participantsSnapshot = await getDocs(participantsRef);

        const participants: (Participant & { user: User | null })[] = [];

        for (const pDoc of participantsSnapshot.docs) {
            const participantData = pDoc.data() as Participant;
            const userRef = doc(db, 'users', participantData.userId);
            const userSnap = await getDoc(userRef);
            const user = userSnap.exists() ? userSnap.data() as User : null;
            participants.push({ ...participantData, user });
        }
        
        return participants;

    } catch (error) {
        console.error("Error fetching participants:", error);
        return [];
    }
}

// Maintenance Mode Actions
const appConfigRef = doc(db, 'app_config', 'settings');

const appSettingsSchema = z.object({
  maintenanceMode: z.preprocess((val) => val === 'true', z.boolean()),
  maintenanceMessage: z.string().optional(),
  apkLink: z.string().url().or(z.literal('')).optional(),
});


export async function updateAppSettings(prevState: UpdateState, formData: FormData): Promise<UpdateState> {
    const validatedFields = appSettingsSchema.safeParse({
        maintenanceMode: formData.get('maintenanceMode'),
        maintenanceMessage: formData.get('maintenanceMessage'),
        apkLink: formData.get('apkLink'),
    });

    if (!validatedFields.success) {
        console.error("Validation errors:", validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid data provided. Please ensure the APK link is a valid URL.' };
    }

    try {
        await setDoc(appConfigRef, validatedFields.data, { merge: true });
        revalidatePath('/', 'layout'); // Revalidate all pages
        return { message: 'App settings updated successfully.' };
    } catch (error) {
        console.error("Error updating app settings:", error);
        return { error: 'Failed to update app settings.' };
    }
}

export async function getAppSettings(): Promise<AppSettings> {
    try {
        const docSnap = await getDoc(appConfigRef);
        if (docSnap.exists()) {
            return docSnap.data() as AppSettings;
        }
        // Return default values if no settings are found
        return { maintenanceMode: false, maintenanceMessage: '', apkLink: '' };
    } catch (error) {
        console.error("Error getting app settings:", error);
        // Return default values in case of an error
        return { maintenanceMode: false, maintenanceMessage: '', apkLink: '' };
    }
}
