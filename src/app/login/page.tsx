
'use client';

import { useState } from 'react';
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
import { useSearchParams, useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase';
import { signIn as createSession } from '@/app/actions';


export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = searchParams.get('message');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const auth = getFirebaseAuth();
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      await createSession(idToken); // Create session cookie on the server
      // The layout will handle the redirect, but we can push to trigger re-evaluation
      router.push('/');
      router.refresh();
    } catch (error: any) {
        console.error(error);
        if (error.code === 'auth/invalid-credential') {
            setError('Invalid email or password.');
        } else {
            setError('An unexpected error occurred. Please try again.');
        }
        setLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <form onSubmit={handleSignIn}>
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
                <Input id="email" name="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                 {error && (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Authentication Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter className="flex-col gap-4">
                <Button className="w-full" type="submit" disabled={loading}>{loading ? 'Signing In...' : 'Sign In'}</Button>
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
