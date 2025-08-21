
'use server';

import {
  aiModelPerformanceSummary,
  AiModelPerformanceSummaryInput,
} from '@/ai/flows/ai-model-performance-summary';
import {
  generateTradingSignal,
  TradingSignalInput,
} from '@/ai/flows/trading-signal-generation';
import { getFirebaseAuth } from '@/lib/firebase-admin';
import { redirect } from 'next/navigation';

export async function getModelPerformance() {
  const input: AiModelPerformanceSummaryInput = {
    modelName: 'ApexTrader-XGBoost-v1',
  };
  try {
    const result = await aiModelPerformanceSummary(input);
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getTradingSignal(
  prevState: any,
  formData: FormData
) {
  const marketData = formData.get('marketData') as string;
  const userPreferences = formData.get('userPreferences') as string;

  if (!marketData || !userPreferences) {
    return { ...prevState, error: 'Market data and preferences are required.' };
  }
  
  try {
    const input: TradingSignalInput = {
      marketData,
      userPreferences,
    };
    const result = await generateTradingSignal(input);
    return { ...result, error: null };
  } catch (error) {
    console.error(error);
    return { ...prevState, error: 'Failed to generate trading signal.' };
  }
}

export async function signUp(prevState: any, formData: FormData) {
    const auth = getFirebaseAuth();
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
        await auth.createUser({
            email,
            password,
            displayName: name,
        });
        return redirect('/login?message=Account created successfully. Please sign in.');
    } catch (error: any) {
        console.error(error);
        if (error.code === 'auth/email-already-exists') {
            return { error: 'An account with this email already exists.' };
        }
        return { error: 'An unexpected error occurred. Please try again.' };
    }
}


export async function signIn(idToken: string) {
    // This is a placeholder for the actual sign-in logic.
    // In a real app, you would verify the idToken and create a session cookie.
    console.log('ID Token received, would create session here.');
}

export async function signOut() {
    // This is a placeholder for the actual sign-out logic.
    console.log('Signing out');
}
