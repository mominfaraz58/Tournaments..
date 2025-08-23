
"use server";

import { z } from "zod";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { User } from "@/lib/types";
import { revalidatePath } from "next/cache";

const profileFormSchema = z.object({
  userId: z.string().min(1),
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  inGameName: z.string().min(3, "In-game name must be at least 3 characters"),
  uid: z.string().min(5, "In-game UID is required"),
  profilePicture: z
    .any()
    .optional()
    .refine(
      (file) => !file || (file instanceof File && file.size <= 1024 * 1024 * 5), // 5MB max size
      "Max file size is 5MB."
    )
    .refine(
      (file) => !file || (file instanceof File && file.type.startsWith("image/")),
      "Only image files are allowed."
    ),
});

type UpdateProfileState = {
  success: boolean;
  user?: User | null;
  error?: string | null;
};

export async function updateUserProfile(
  formData: FormData
): Promise<UpdateProfileState> {
  const rawData = Object.fromEntries(formData.entries());
  
  const validatedFields = profileFormSchema.safeParse({
    ...rawData,
    profilePicture: rawData.profilePicture,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      error: validatedFields.error.flatten().fieldErrors.profilePicture?.[0] || "Invalid data provided.",
    };
  }
  
  const { userId, fullName, inGameName, uid, profilePicture } = validatedFields.data;

  try {
    const userRef = doc(db, "users", userId);
    let profilePictureUrl: string | undefined = undefined;

    if (profilePicture && profilePicture instanceof File && profilePicture.size > 0) {
      const storageRef = ref(storage, `profile_pictures/${userId}/${profilePicture.name}`);
      const snapshot = await uploadBytes(storageRef, profilePicture);
      profilePictureUrl = await getDownloadURL(snapshot.ref);
    }
    
    const updateData: { [key: string]: any } = {
      fullName,
      inGameName,
      uid,
    };

    if (profilePictureUrl) {
      updateData.profilePicture = profilePictureUrl;
    }

    await updateDoc(userRef, updateData);
    
    const updatedUserDoc = await getDoc(userRef);
    const updatedUser = { id: updatedUserDoc.id, ...updatedUserDoc.data() } as User;

    revalidatePath("/profile");
    revalidatePath("/profile/edit");

    return { success: true, user: updatedUser };

  } catch (error) {
    console.error("Error updating profile:", error);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}
