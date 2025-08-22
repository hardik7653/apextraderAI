
import { getAlerts } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BellRing, PlusCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CreateAlertButton } from '@/components/alerts/create-alert-button';
import { DeleteAlertButton } from '@/components/alerts/delete-alert-button';

interface Alert {
  id: string;
  asset: string;
  condition: string;
  target: number;
  status: 'Active' | 'Triggered';
}

export default async function AlertsPage() {
  const alerts: Alert[] = (await getAlerts()) as Alert[];

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Alerts</h1>
          <p className="text-muted-foreground">
            Manage your trading alerts stored in Firestore.
          </p>
        </div>
        <CreateAlertButton />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Your Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-medium">{alert.asset}</TableCell>
                    <TableCell>
                      {alert.condition.replace('-', ' ')}{' '}
                      ${alert.target.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          alert.status === 'Active' ? 'default' : 'secondary'
                        }
                        className={
                          alert.status === 'Active'
                            ? 'bg-green-500/20 text-green-700 hover:bg-green-500/30'
                            : ''
                        }
                      >
                        {alert.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DeleteAlertButton id={alert.id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
              <BellRing className="w-12 h-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                You have no alerts saved in the database.
              </p>
              <div className="mt-4">
                 <CreateAlertButton />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
