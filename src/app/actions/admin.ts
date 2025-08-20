
"use server";

import { z } from "zod";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/types";

const formSchema = z.object({
  mobileNo: z.string().min(10, "Mobile number must be at least 10 digits.").max(10, "Mobile number must be at most 10 digits."),
});

type State = {
  user?: User | null;
  error?: string | null;
};

export async function searchUserByMobile(
  prevState: State,
  formData: FormData
): Promise<State> {
  try {
    const validatedFields = formSchema.safeParse({
      mobileNo: formData.get("mobileNo"),
    });

    if (!validatedFields.success) {
      return {
        user: null,
        error: "Invalid mobile number. Please enter a 10-digit number.",
      };
    }
    
    const fullMobileNo = `+92${validatedFields.data.mobileNo}`;

    const usersRef = collection(db, "users");
    const q = query(usersRef, where("mobileNo", "==", fullMobileNo));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { user: null, error: "No user found with that mobile number." };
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
