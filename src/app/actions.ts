
'use server';

import {
  aiModelPerformanceSummary,
  AiModelPerformanceSummaryInput,
} from '@/ai/flows/ai-model-performance-summary';
import {
  generateTradingSignal,
  TradingSignalInput,
} from '@/ai/flows/trading-signal-generation';
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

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
        await getAdminAuth().createUser({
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
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await getAdminAuth().createSessionCookie(idToken, { expiresIn });
    cookies().set('session', sessionCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: expiresIn,
        path: '/',
    });
    // This function will now be called from the client, so redirect happens there.
}

export async function signOut() {
    cookies().delete('session');
    // This function will now be called from the client, so redirect happens there.
}

export async function saveApiKeys(prevState: any, formData: FormData) {
    const session = cookies().get('session')?.value;
    if (!session) {
        return { error: 'You must be logged in to save API keys.' };
    }

    try {
        const decodedToken = await getAdminAuth().verifySessionCookie(session, true);
        const uid = decodedToken.uid;

        const apiKey = formData.get('apiKey') as string;
        const secretKey = formData.get('secretKey') as string;

        if (!apiKey || !secretKey) {
            return { error: 'Both API Key and Secret Key are required.' };
        }

        await getAdminDb().collection('users').doc(uid).set({
            binanceApiKey: apiKey,
            binanceSecretKey: secretKey,
        }, { merge: true });
        
        revalidatePath('/settings');
        return { success: 'API keys saved successfully!' };

    } catch (error) {
        console.error(error);
        return { error: 'An unexpected error occurred while saving the keys.' };
    }
}
