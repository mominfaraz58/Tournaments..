
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="text-primary" />
          Privacy Policy
        </CardTitle>
        <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h2 className="text-xl font-bold mb-2">1. Introduction</h2>
          <p>
            Welcome to Duel vault. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">2. Information We Collect</h2>
          <p>
            We may collect information about you in a variety of ways. The information we may collect via the Application includes:
          </p>
          <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
            <li><strong>Personal Data:</strong> Personally identifiable information, such as your name, mobile number, and in-game information (like your in-game name and UID) that you voluntarily give to us when you register with the Application.</li>
            <li><strong>Financial Data:</strong> Financial information, such as data related to your payment method (e.g., transaction IDs for deposits/withdrawals) that we collect when you choose to use our services.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">3. Use of Your Information</h2>
          <p>
            Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Application to manage your account, process transactions, and manage tournaments.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">4. Security of Your Information</h2>
          <p>
            We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">5. Contact Us</h2>
          <p>
            If you have questions or comments about this Privacy Policy, please contact us through the support channels provided in the application.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}
