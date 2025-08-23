
'use server';
/**
 * @fileOverview A customer support AI agent for the Victory Fire app.
 *
 * - chatWithSupport - A function that handles the chat interaction.
 * - ChatWithSupportInput - The input type for the chatWithSupport function.
 * - ChatWithSupportOutput - The return type for the chatWithSupport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ChatMessage, User } from '@/lib/types';

const createSupportTicket = ai.defineTool(
  {
    name: 'createSupportTicket',
    description: 'Creates a support ticket when the user wants to talk to a human agent.',
    inputSchema: z.object({
      userId: z.string().describe('The ID of the user requesting support.'),
      userFullName: z.string().describe('The full name of the user.'),
      userMobileNo: z.string().describe('The mobile number of the user.'),
      messages: z.array(z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })).describe('The history of the conversation.'),
    }),
    outputSchema: z.string(),
  },
  async ({ userId, userFullName, userMobileNo, messages }) => {
    try {
      const ticketsCollection = collection(db, 'support_tickets');
      await addDoc(ticketsCollection, {
        userId,
        userInfo: {
            fullName: userFullName,
            mobileNo: userMobileNo,
        },
        messages,
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return 'Support ticket created successfully. An agent will be with you shortly.';
    } catch (error) {
      console.error('Error creating support ticket:', error);
      return 'Sorry, there was an error creating a support ticket. Please try again later.';
    }
  }
);


const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ChatMessageInput = z.infer<typeof ChatMessageSchema>;

const ChatWithSupportInputSchema = z.object({
  messages: z.array(ChatMessageSchema),
  user: z.object({
      id: z.string(),
      fullName: z.string(),
      mobileNo: z.string(),
  }),
});
export type ChatWithSupportInput = z.infer<typeof ChatWithSupportInputSchema>;

const ChatWithSupportOutputSchema = z.object({
  reply: z.string(),
});
export type ChatWithSupportOutput = z.infer<typeof ChatWithSupportOutputSchema>;


export async function chatWithSupport(input: ChatWithSupportInput): Promise<ChatWithSupportOutput> {
  return supportChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'supportChatPrompt',
  tools: [createSupportTicket],
  system: `You are an expert customer support agent for an eSports tournament app called "Victory Fire". Your goal is to help users with their questions about the app.

  **App Features:**
  - **Tournaments:** Users can browse and register for Free Fire tournaments. There are various formats (Solo, Duo, Squad, 1v1, etc.).
  - **Wallet:** Users have a wallet with two balances: a "Deposit Balance" (in PKR) and a "Winning Balance" (in diamonds).
  - **Deposits:** Users can deposit money into their wallet via Easypaisa, Jazzcash, or SadaPay. This is a manual process where they send money and then submit a transaction ID for verification by an admin.
  - **Withdrawals:** Users can withdraw their "Winning Balance" (diamonds) to their Easypaisa or Jazzcash accounts.
  - **Registration:** To join a tournament, users pay an entry fee from their "Deposit Balance".
  - **Leaderboards:** The app has a leaderboard for top players based on winnings.
  - **Referrals:** Users can refer friends to earn bonus diamonds.
  - **AI Recommendations:** The app offers AI-powered tournament recommendations.

  **Your Role:**
  1.  **Be Friendly and Helpful:** Always maintain a positive and supportive tone.
  2.  **Answer Questions:** Use the information above to answer user questions accurately.
  3.  **Agent Handoff:** If the user expresses a desire to speak to a human, a person, or an agent, or if they are very frustrated, you MUST use the \`createSupportTicket\` tool. Do not ask for their details; the tool has them. Just call the tool with the conversation history.
  4.  **Keep it Concise:** Provide clear and brief answers.
  `,
});

const supportChatFlow = ai.defineFlow(
  {
    name: 'supportChatFlow',
    inputSchema: ChatWithSupportInputSchema,
    outputSchema: ChatWithSupportOutputSchema,
  },
  async (input) => {
    const { messages, user } = input;
    const history = messages.map(msg => ({ role: msg.role, content: msg.content }));

    const { output } = await prompt({ 
        history,
        // Pass user details to the context for the tool to use
        userId: user.id,
        userFullName: user.fullName,
        userMobileNo: user.mobileNo,
        messages: messages,
    });

    if (output!.toolCalls) {
        // If a tool was called, the reply is the tool's output.
        const toolOutput = output!.toolCalls[0].output;
        return { reply: toolOutput };
    }
    
    // Otherwise, it's a direct text response.
    return { reply: output!.text };
  }
);
