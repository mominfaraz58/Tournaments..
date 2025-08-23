
"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Headset } from "lucide-react";

const faqItems = [
    {
        question: "How do I deposit money into my wallet?",
        answer: "To deposit funds, go to the Wallet section and select 'Deposit'. You can transfer money via Easypaisa, Jazzcash, or SadaPay to the provided account details. After transferring, you must submit the transaction ID on the deposit page for verification by an admin. Your funds will be added to your 'Deposit Balance'."
    },
    {
        question: "How do I withdraw my winnings?",
        answer: "You can withdraw your 'Winning Balance' (diamonds) to your Easypaisa or Jazzcash account. Go to the Wallet, select 'Withdraw', enter the amount of diamonds you want to withdraw, and provide your account details. The request will be processed by an admin."
    },
    {
        question: "How do I register for a tournament?",
        answer: "Browse the available tournaments on the Home screen. When you find one you want to join, tap on it to see the details. If you have enough 'Deposit Balance' to cover the entry fee, you can tap the 'Register' or 'Join' button to participate."
    },
    {
        question: "What is the difference between Deposit and Winning balance?",
        answer: "Your 'Deposit Balance' is in PKR and is the money you add to your wallet to pay for tournament entry fees. Your 'Winning Balance' is in diamonds, which you earn from winning tournaments. You can only withdraw your winning balance."
    },
    {
        question: "How does the referral system work?",
        answer: "You can find your unique referral code in the 'Refer & Earn' section. Share this code with your friends. When a friend signs up using your code and plays their first paid match, both you and your friend will receive bonus diamonds."
    },
    {
        question: "What if I have a problem that's not listed here?",
        answer: "For any other issues or if you need to speak with a human agent, please contact us directly via WhatsApp at +923114714991. Our team will assist you as soon as possible."
    }
];


export default function SupportPage() {

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Headset className="text-primary"/> Customer Support</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">
            Find answers to common questions below. If you can't find what you're looking for, please contact us.
        </p>
         <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
