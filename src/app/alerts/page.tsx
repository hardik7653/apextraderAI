import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export default function AlertsPage() {
  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h1 className="text-2xl font-bold">Alerts</h1>
      <p className="text-muted-foreground">
        Manage and review your trading alerts.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Your Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
            <Bell className="w-12 h-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No active alerts.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
