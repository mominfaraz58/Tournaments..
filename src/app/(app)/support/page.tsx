
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Headset } from "lucide-react";

const faqItems = [
  {
    id: "faq-1",
    question: "How do I deposit money?",
    answer: "You can deposit money via Easypaisa, Jazzcash, or SadaPay. Go to the Wallet section, select 'Deposit', and follow the instructions to transfer money. After transferring, you must submit the transaction ID in the app for verification by an admin."
  },
  {
    id: "faq-2",
    question: "How do I withdraw my winnings?",
    answer: "You can withdraw your 'Winning Balance' (diamonds) to your Easypaisa or Jazzcash account. Go to the Wallet, select 'Withdraw', enter the amount you wish to withdraw, and provide your account details. Withdrawals are processed by an admin."
  },
  {
    id: "faq-3",
    question: "How do I register for a tournament?",
    answer: "To join a tournament, find a match you want to play on the home screen and click on it. Select an open slot and confirm your registration. The entry fee will be deducted from your 'Deposit Balance'."
  },
  {
    id: "faq-4",
    question: "What's the difference between deposit and winning balance?",
    answer: "Your 'Deposit Balance' is the money (in PKR) you add to your wallet to pay for tournament entry fees. Your 'Winning Balance' is the diamonds you earn from winning tournaments or from bonuses. Only the Winning Balance can be withdrawn."
  },
  {
    id: "faq-5",
    question: "How does the referral system work?",
    answer: "You can find your unique referral code in the 'Refer & Earn' section. Share this code with friends. When a friend registers using your code and plays their first match, you both receive bonus diamonds."
  },
  {
    id: "faq-6",
    question: "What if I need to talk to a human agent?",
    answer: "If you can't find an answer to your question here, you can contact our support team directly through WhatsApp for assistance."
  }
];


export default function SupportPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Headset className="text-primary" />
          Frequently Asked Questions
        </CardTitle>
        <CardDescription>
          Find answers to common questions below. If you still need help, feel free to contact us.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item) => (
            <AccordionItem value={item.id} key={item.id}>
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
