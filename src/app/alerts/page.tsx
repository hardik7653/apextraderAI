
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BellRing, PlusCircle, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface Alert {
  id: number;
  asset: string;
  condition: string;
  target: string;
  status: 'Active' | 'Triggered';
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    try {
        const storedAlerts = localStorage.getItem('apex-trader-alerts');
        if (storedAlerts) {
            setAlerts(JSON.parse(storedAlerts));
        }
    } catch (error) {
        console.error("Could not parse alerts from localStorage", error);
        setAlerts([]);
    }
  }, []);

  useEffect(() => {
    if(isClient) {
        try {
            localStorage.setItem('apex-trader-alerts', JSON.stringify(alerts));
        } catch (error) {
             console.error("Could not save alerts to localStorage", error);
        }
    }
  }, [alerts, isClient]);

  const addAlert = (newAlert: Omit<Alert, 'id' | 'status'>) => {
    const alertWithId: Alert = { ...newAlert, id: Date.now(), status: 'Active' };
    setAlerts((prev) => [alertWithId, ...prev]);
    toast({
        title: 'Alert Created',
        description: `You will be notified when ${newAlert.asset} ${newAlert.condition} ${newAlert.target}.`,
        className: 'bg-green-100 border-green-500 text-green-700',
    })
    setIsDialogOpen(false); // Close dialog on success
  };

  const deleteAlert = (id: number) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
     toast({
        variant: 'destructive',
        title: 'Alert Deleted',
        description: `The alert has been removed.`,
    })
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const asset = formData.get('asset') as string;
    const condition = formData.get('condition') as string;
    const target = formData.get('target') as string;
    
    if (asset && condition && target) {
        addAlert({ asset, condition, target });
    } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Please fill out all fields to create an alert.',
        })
    }
  };


  if (!isClient) {
      return null;
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Alerts</h1>
          <p className="text-muted-foreground">
            Manage and review your trading alerts.
          </p>
        </div>
         <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Create New Alert
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create a New Alert</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="asset" className="text-right">Asset</Label>
                            <Input id="asset" name="asset" defaultValue="BTC/USDT" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="condition" className="text-right">Condition</Label>
                             <Select name="condition" defaultValue="rises-above">
                                <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select a condition" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="rises-above">Rises Above</SelectItem>
                                    <SelectItem value="drops-below">Drops Below</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="target" className="text-right">Target Price</Label>
                            <Input id="target" name="target" type="number" placeholder="e.g., 70000" className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                         <DialogClose asChild>
                            <Button type="button" variant="secondary">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit">Create Alert</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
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
                      {alert.condition.replace('-', ' ')} ${parseFloat(alert.target).toLocaleString()}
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
                        <Button variant="ghost" size="icon" onClick={() => deleteAlert(alert.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Delete alert</span>
                        </Button>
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
                <DialogTrigger asChild>
                    <Button variant="outline" className="mt-4" onClick={() => setIsDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Create an Alert
                    </Button>
              </DialogTrigger>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
