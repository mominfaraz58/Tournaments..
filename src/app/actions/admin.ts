
"use server";

import { z } from "zod";
import { collection, query, where, getDocs, or, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/types";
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
    const isNumeric = !isNaN(Number(searchQuery));
    const fullMobileNo = isNumeric ? `+92${searchQuery}` : null;

    const usersRef = collection(db, "users");
    
    const conditions = [
        where("inGameName", "==", searchQuery),
        where("uid", "==", searchQuery)
    ];

    if(fullMobileNo) {
        conditions.push(where("mobileNo", "==", fullMobileNo));
    }
    
    const q = query(usersRef, or(...conditions));

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { user: null, error: "No user found with that mobile number, name, or UID." };
    }

    const userDoc = querySnapshot.docs[0];
    const user = { id: userDoc.id, ...userDoc.data() } as User;

    return { user, error: null };
  } catch (error) {
    console.error("Error searching for user:", error);
    return {
      user: null,
      error: "An unexpected error occurred. Please try again.",
    };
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
        await updateDoc(transactionRef, { status: "Approve" });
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
        await updateDoc(transactionRef, { status: "rejected" });
        revalidatePath("/admin/transactions");
    } catch (error) {
        console.error("Error rejecting transaction:", error);
    }
}
