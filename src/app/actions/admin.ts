
"use server";

import { z } from "zod";
import { collection, query, where, getDocs, or } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/types";

const formSchema = z.object({
  searchQuery: z.string().min(1, "Search query cannot be empty."),
});

type State = {
  user?: User | null;
  error?: string | null;
};

export async function searchUser(
  prevState: State,
  formData: FormData
): Promise<State> {
  try {
    const validatedFields = formSchema.safeParse({
      searchQuery: formData.get("searchQuery"),
    });

    if (!validatedFields.success) {
      return {
        user: null,
        error: "Invalid search query.",
      };
    }
    
    const { searchQuery } = validatedFields.data;
    const fullMobileNo = `+92${searchQuery}`;

    const usersRef = collection(db, "users");
    
    // Create a query to search by mobile number, in-game name, or UID
    const q = query(usersRef, or(
        where("mobileNo", "==", fullMobileNo),
        where("inGameName", "==", searchQuery),
        where("uid", "==", searchQuery)
    ));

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
