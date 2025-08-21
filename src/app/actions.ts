
'use server';

import {
  aiModelPerformanceSummary,
  AiModelPerformanceSummaryInput,
} from '@/ai/flows/ai-model-performance-summary';
import {
  generateTradingSignal,
  TradingSignalInput,
} from '@/ai/flows/trading-signal-generation';
import { getAdminDb } from '@/lib/firebase-admin';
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

export async function saveApiKeys(prevState: any, formData: FormData) {
    const apiKey = formData.get('apiKey') as string;
    const secretKey = formData.get('secretKey') as string;

    if (!apiKey || !secretKey) {
        return { error: 'Both API Key and Secret Key are required.' };
    }
    
    // In a real app, you would encrypt these keys and store them securely.
    // Since we've removed user accounts, we'll store them in a general document.
    // This is NOT secure for a production application.
    try {
        await getAdminDb().collection('settings').doc('apiKeys').set({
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
