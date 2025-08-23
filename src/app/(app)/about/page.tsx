import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export default function AboutUsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="text-primary" />
          About Us
        </CardTitle>
        <CardDescription>Learn more about our mission and team.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>
          Welcome to Victory Fire, the premier eSports platform for Free Fire enthusiasts in Pakistan. 
          Our mission is to provide a fair, competitive, and rewarding environment for gamers of all skill levels.
        </p>
        <p>
          We host a variety of tournaments, from intense solo battles to strategic squad-based warfare, 
          ensuring there's always a challenge waiting for you. With a commitment to fair play and a growing community, 
          Victory Fire is the ultimate destination to test your skills, win amazing prizes, and connect with fellow gamers.
        </p>
        <p>
          Join us today and forge your path to victory!
        </p>
      </CardContent>
    </Card>
  );
}
