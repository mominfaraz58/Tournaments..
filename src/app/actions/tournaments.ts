
"use server";

import { doc, runTransaction, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function joinTournamentSlot(
  tournamentId: string,
  slotNumber: number,
  userId: string,
  inGameName: string,
  entryFee: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await runTransaction(db, async (transaction) => {
      const tournamentRef = doc(db, "tournaments", tournamentId);
      const userRef = doc(db, "users", userId);
      const participantRef = doc(collection(db, "tournaments", tournamentId, "participants"), userId);
      const slotQueryRef = doc(collection(db, "tournaments", tournamentId, "participants"), `slot_${slotNumber}`);


      // 1. Check if user already joined this tournament
      const existingParticipantDoc = await transaction.get(participantRef);
      if (existingParticipantDoc.exists()) {
        throw new Error("You have already registered for this tournament.");
      }

      // 2. Check if the slot is already taken by someone else
      const allParticipantsCollection = collection(db, "tournaments", tournamentId, "participants");
      const allParticipantsSnapshot = await transaction.get(collection(db, "tournaments", tournamentId, "participants"));

      const isSlotTaken = allParticipantsSnapshot.docs.some(doc => doc.data().slotNumber === slotNumber);
      if(isSlotTaken) {
         throw new Error(`Slot ${slotNumber} has already been taken.`);
      }


      // 3. Check tournament and user data
      const tournamentDoc = await transaction.get(tournamentRef);
      if (!tournamentDoc.exists()) {
        throw new Error("Tournament not found.");
      }
      const tournamentData = tournamentDoc.data();

      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) {
        throw new Error("User not found.");
      }
      const userData = userDoc.data();
      
      // 4. Check funds and slots
      if (userData.funds < entryFee) {
        throw new Error("Insufficient funds.");
      }
      if (tournamentData.filledSlots >= tournamentData.slots) {
          throw new Error("This tournament is already full.");
      }
      
      // 5. Perform updates
      // Deduct funds from user
      transaction.update(userRef, { funds: userData.funds - entryFee });
      
      // Increment filled slots
      transaction.update(tournamentRef, { filledSlots: tournamentData.filledSlots + 1 });
      
      // Add user to participants subcollection
      transaction.set(participantRef, {
          userId,
          slotNumber,
          inGameName
      });
      
      // Create transaction record for the entry fee
      const transactionsCollection = collection(db, 'transactions');
      transaction.set(doc(transactionsCollection), {
          userId: userId,
          type: 'entry_fee',
          amount: entryFee,
          date: new Date().toISOString(),
          details: `Joined tournament ${tournamentData.name} - Slot ${slotNumber}`,
          status: 'approved',
          processed: true
      });
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error joining tournament slot:", error);
    return { success: false, error: error.message };
  }
}
