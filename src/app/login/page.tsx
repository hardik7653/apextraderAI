
'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApexTraderLogo } from '@/components/icons';
import Link from 'next/link';
import { signIn } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSearchParams } from 'next/navigation';
import { Terminal } from 'lucide-react';

const initialState = {
  error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return <Button className="w-full" type="submit" disabled={pending}>{pending ? 'Signing In...' : 'Sign In'}</Button>;
}

export default function LoginPage() {
  const [state, formAction] = useActionState(signIn, initialState);
  const searchParams = useSearchParams();
  const message = searchParams.get('message');


  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <form action={formAction}>
            <Card>
            <CardHeader className="text-center">
                <div className="mb-4 flex justify-center">
                    <ApexTraderLogo className="size-12" />
                </div>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>
                Enter your credentials to access your account.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {message && (
                    <Alert>
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Heads up!</AlertTitle>
                        <AlertDescription>{message}</AlertDescription>
                    </Alert>
                )}
                <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="m@example.com" required />
                </div>
                <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required />
                </div>
                 {state?.error && (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Authentication Error</AlertTitle>
                        <AlertDescription>{state.error}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter className="flex-col gap-4">
                <SubmitButton />
                <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link
                    href="/register"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                >
                    Sign Up
                </Link>
                </p>
            </CardFooter>
            </Card>
        </form>
      </div>
    </div>
  );
}
