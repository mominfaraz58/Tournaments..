
"use server";

import { z } from "zod";
import { collection, query, where, getDocs, or, doc, updateDoc, runTransaction, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User, Tournament } from "@/lib/types";
import { revalidatePath } from "next/cache";

const searchFormSchema = z.object({
  searchQuery: z.string().min(1, "Search query cannot be empty."),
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
      searchQuery: formData.get("searchQuery"),
    });

    if (!validatedFields.success) {
      return {
        user: null,
        error: "Invalid search query.",
      };
    }
    
    const { searchQuery } = validatedFields.data;
    
    const usersRef = collection(db, "users");
    
    const conditions = [
        where("inGameName", "==", searchQuery),
        where("uid", "==", searchQuery),
        where("mobileNo", "==", `+92${searchQuery}`),
        where("mobileNo", "==", searchQuery) // For full numbers with +92
    ];
    
    const q = query(usersRef, or(...conditions));

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { user: null, error: "No user found with that mobile number, name, or UID." };
    }

    const userDoc = querySnapshot.docs[0];
    const user = { id: userDoc.id, ...userDoc.data() } as User;

    revalidatePath('/admin');
    return { user, error: null };
  } catch (error) {
    console.error("Error searching for user:", error);
    return {
      user: null,
      error: "An unexpected error occurred. Please try again.",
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
}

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
        console.error("Error updating balances:", error);
        return { error: 'Failed to update user balances.' };
    }
}


const transactionActionSchema = z.object({
    transactionId: z.string().min(1, "Transaction ID is required."),
});


export async function approveTransaction(formData: FormData) {
    const validatedFields = transactionActionSchema.safeParse({
        transactionId: formData.get("transactionId"),
    });

    if (!validatedFields.success) {
        console.error("Invalid transaction ID");
        return;
    }

    const { transactionId } = validatedFields.data;
    const transactionRef = doc(db, "transactions", transactionId);

    try {
        await runTransaction(db, async (t) => {
            const txDoc = await t.get(transactionRef);
            if (!txDoc.exists()) {
                throw "Transaction does not exist!";
            }
            const transaction = txDoc.data();

            // Prevent double processing
            if (transaction.processed) return;

            const userRef = doc(db, "users", transaction.userId);
            const userDoc = await t.get(userRef);

            if (!userDoc.exists()) {
                throw "User does not exist!";
            }

            const userData = userDoc.data();
            let newFunds = userData.funds || 0;
            let newWinnings = userData.winnings || 0;

            if (transaction.type === 'deposit') {
                newFunds += transaction.amount;
            } else if (transaction.type === 'withdraw') {
                 if (newWinnings < transaction.amount) {
                    throw "Insufficient winnings for withdrawal.";
                }
                newWinnings -= transaction.amount;
            }

            t.update(userRef, { funds: newFunds, winnings: newWinnings });
            t.update(transactionRef, { status: "approved", processed: true });
        });

        revalidatePath("/admin/transactions");
    } catch (error) {
        console.error("Error approving transaction:", error);
    }
}

export async function rejectTransaction(formData: FormData) {
     const validatedFields = transactionActionSchema.safeParse({
        transactionId: formData.get("transactionId"),
    });

    if (!validatedFields.success) {
        console.error("Invalid transaction ID");
        return;
    }

    const { transactionId } = validatedFields.data;
    const transactionRef = doc(db, "transactions", transactionId);

    try {
        await updateDoc(transactionRef, { status: "rejected", processed: true });
        revalidatePath("/admin/transactions");
    } catch (error) {
        console.error("Error rejecting transaction:", error);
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
        const fullDate = `${validatedFields.data.date} ${validatedFields.data.time}`;
        
        const dataToSave = {
            ...validatedFields.data,
            date: fullDate, // Store combined date and time
            imageUrl: "https://placehold.co/400x200.png",
            imageHint: "esports tournament",
            filledSlots: 0,
        };

        await addDoc(collection(db, "tournaments"), dataToSave);
        revalidatePath("/admin/tournaments");
        revalidatePath("/tournaments");
    } catch (error) {
        console.error("Error creating tournament:", error);
    }
}

export async function getTournaments(): Promise<Tournament[]> {
    try {
        const tournamentsRef = collection(db, "tournaments");
        const querySnapshot = await getDocs(tournamentsRef);
        
        const tournaments: Tournament[] = [];
        querySnapshot.forEach((doc) => {
            tournaments.push({ id: doc.id, ...doc.data() } as Tournament);
        });

        return tournaments;
    } catch (error) {
        console.error("Error fetching tournaments:", error);
        return [];
    }
}
