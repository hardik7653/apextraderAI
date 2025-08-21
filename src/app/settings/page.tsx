
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Settings /> Settings</h1>
      <p className="text-muted-foreground">
        Manage your application settings.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
            <p className="mt-4 text-muted-foreground">Settings content goes here.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
