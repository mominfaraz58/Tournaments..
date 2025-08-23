
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function TermsAndConditionsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="text-primary" />
          Terms & Conditions
        </CardTitle>
        <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h2 className="text-xl font-bold mb-2">1. Agreement to Terms</h2>
          <p>
            By using our application, you agree to be bound by these Terms and Conditions. If you do not agree, do not use the application. We may modify these terms at any time, and such modifications shall be effective immediately upon posting.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">2. User Accounts</h2>
          <p>
            You are responsible for safeguarding your account and for any activities or actions under your password. You agree not to disclose your password to any third party. Using fraudulent information to register is strictly prohibited.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">3. Fair Play</h2>
          <p>
            Any form of cheating, hacking, or exploiting bugs is strictly forbidden. We reserve the right to suspend or terminate accounts of users found to be engaging in such activities without a refund.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">4. Payments and Withdrawals</h2>
          <p>
            All deposits and withdrawals are processed manually by our admin team. We are not responsible for any incorrect transaction details provided by the user. Processing times may vary.
          </p>
        </section>
         <section>
          <h2 className="text-xl font-bold mb-2">5. Limitation of Liability</h2>
          <p>
            In no event shall Duel vault, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">6. Governing Law</h2>
          <p>
            These Terms shall be governed and construed in accordance with the laws of Pakistan, without regard to its conflict of law provisions.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}
