
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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

const alerts = [
  {
    asset: 'BTC/USD',
    condition: 'Price rises above $70,000',
    status: 'Active',
  },
  {
    asset: 'ETH/USD',
    condition: 'Price drops below $3,400',
    status: 'Triggered',
  },
  {
    asset: 'SOL/USD',
    condition: 'AI Signal Confidence > 95%',
    status: 'Active',
  },
];

export default function AlertsPage() {
  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Alerts</h1>
          <p className="text-muted-foreground">
            Manage and review your trading alerts.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Alert
        </Button>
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
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.map((alert, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{alert.asset}</TableCell>
                    <TableCell>{alert.condition}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={
                          alert.status === 'Active' ? 'default' : 'secondary'
                        }
                        className={
                          alert.status === 'Active'
                            ? 'bg-green-500/20 text-green-700'
                            : ''
                        }
                      >
                        {alert.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
              <BellRing className="w-12 h-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                You have no active alerts.
              </p>
              <Button variant="outline" className="mt-4">
                <PlusCircle className="mr-2 h-4 w-4" /> Create an Alert
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
