
'use server';

import {
  aiModelPerformanceSummary,
  AiModelPerformanceSummaryInput,
} from '@/ai/flows/ai-model-performance-summary';
import {
  generateTradingSignal,
  TradingSignalInput,
} from '@/ai/flows/trading-signal-generation';
import { auth } from '@/lib/firebase-admin';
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
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
        await auth.createUser({
            email,
            password,
            displayName: name,
        });
        return redirect('/login');
    } catch (error: any) {
        console.error(error);
        if (error.code === 'auth/email-already-exists') {
            return { error: 'An account with this email already exists.' };
        }
        return { error: 'An unexpected error occurred. Please try again.' };
    }
}


export async function signIn(prevState: any, formData: FormData) {
    // This is a placeholder for the actual sign-in logic.
    console.log('Signing in with:', {
        email: formData.get('email'),
    });
    // For demonstration, we'll just redirect to the dashboard on success.
    return redirect('/');
}

