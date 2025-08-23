
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Notification } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Calendar } from 'lucide-react';


async function getNotifications() {
    const notificationsRef = collection(db, "notifications");
    const q = query(notificationsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    const notifications: Notification[] = [];
    querySnapshot.forEach((doc) => {
        notifications.push({ id: doc.id, ...doc.data() } as Notification);
    });
    return notifications;
}

export default async function NotificationsPage() {
    const notifications = await getNotifications();

    return (
        <div className="space-y-6">
            <CardTitle className="flex items-center gap-2 text-2xl font-bold">
                <Bell className="size-7 text-primary" />
                Notifications
            </CardTitle>
            
            {notifications.length === 0 ? (
                 <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                        You have no new notifications.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {notifications.map((notification) => (
                        <Card key={notification.id}>
                            <CardHeader>
                                <CardTitle>{notification.title}</CardTitle>
                                <CardDescription className="flex items-center gap-2 pt-1">
                                    <Calendar className="size-4" />
                                    {new Date(notification.createdAt).toLocaleString()}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p>{notification.message}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
