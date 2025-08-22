
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, AlertCircle, Loader, CheckCircle, FlaskConical } from 'lucide-react';
import { saveApiKeys } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useRouter } from 'next/navigation';
import { Switch } from '@/components/ui/switch';

const initialState = {
  success: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
      ) : (
        'Save API Keys & Continue'
      )}
    </Button>
  );
}

export default function SettingsPage() {
  const [state, formAction] = useActionState(saveApiKeys, initialState);
  const [isTestnet, setIsTestnet] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (state?.error) {
      // The toast is good for transient errors, but for a persistent form error,
      // showing it in an Alert is better. We'll keep the toast for other potential errors.
    }
    if (state?.success) {
      toast({
        variant: 'default',
        className: 'bg-green-100 border-green-500 text-green-700',
        title: 'Success',
        description: state.success,
      });
      // Redirect to dashboard on successful save
      setTimeout(() => router.push('/dashboard'), 1500);
    }
  }, [state, toast, router]);

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background flex justify-center items-center min-h-screen">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound /> Configure Binance API Keys
          </CardTitle>
          <CardDescription>
            Enter your Binance API keys to connect your account. You can switch between Live and Testnet environments.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-4">
             <div className="space-y-3 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                    <Label htmlFor="environment" className="flex flex-col space-y-1">
                        <span className='flex items-center gap-2 font-semibold text-base'><FlaskConical /> Trading Environment</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                            Switch between live trading and the sandbox test environment.
                        </span>
                    </Label>
                    <Switch
                        id="environment"
                        name="environment"
                        checked={isTestnet}
                        onCheckedChange={setIsTestnet}
                        value={isTestnet ? "testnet" : "live"}
                    />
                </div>
                <Alert variant={isTestnet ? "default" : "destructive"} className={isTestnet ? "border-blue-500 text-blue-800" : ""}>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>{isTestnet ? "Testnet Mode" : "Live Trading Mode"}</AlertTitle>
                    <AlertDescription>
                        {isTestnet 
                        ? "You are using the Binance Testnet. No real funds will be used."
                        : "You are in live trading mode. All trades will be executed with real funds."}
                    </AlertDescription>
                </Alert>
            </div>
            
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Security Warning</AlertTitle>
              <AlertDescription>
                For security, ensure API keys only have permission to read data and execute trades. Do not grant withdrawal permissions.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key ({isTestnet ? "Testnet" : "Live"})</Label>
              <Input
                id="apiKey"
                name="apiKey"
                type="password"
                placeholder={`Enter your Binance ${isTestnet ? "Testnet" : "Live"} API Key`}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="secretKey">Secret Key ({isTestnet ? "Testnet" : "Live"})</Label>
              <Input
                id="secretKey"
                name="secretKey"
                type="password"
                placeholder={`Enter your Binance ${isTestnet ? "Testnet" : "Live"} Secret Key`}
                required
              />
            </div>
             {state?.error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Save Error</AlertTitle>
                    <AlertDescription>
                        {state.error}
                    </AlertDescription>
                </Alert>
            )}
            {state?.success && (
                <Alert variant="default" className='border-green-500 text-green-700 dark:bg-green-900/20 dark:text-green-400 dark:border-green-600'>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>
                        {state.success}
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
          <CardFooter className="flex justify-end">
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
