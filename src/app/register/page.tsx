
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
import { signUp } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

const initialState = {
  error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return <Button className="w-full" type="submit" disabled={pending}>{pending ? 'Signing Up...' : 'Sign Up'}</Button>;
}

export default function RegisterPage() {
  const [state, formAction] = useActionState(signUp, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <form action={formAction}>
            <Card>
            <CardHeader className="text-center">
                <div className="mb-4 flex justify-center">
                    <ApexTraderLogo className="size-12" />
                </div>
                <CardTitle>Create an Account</CardTitle>
                <CardDescription>
                Join ApexTraderAI and start trading with AI.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" placeholder="Alex Volkov" required />
                </div>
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
                        <AlertTitle>Registration Error</AlertTitle>
                        <AlertDescription>{state.error}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter className="flex-col gap-4">
                <SubmitButton />
                <p className="text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link
                    href="/login"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                >
                    Sign In
                </Link>
                </p>
            </CardFooter>
            </Card>
        </form>
      </div>
    </div>
  );
}
