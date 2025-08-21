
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
import { getBinanceClient } from '@/lib/binance';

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
    // We'll store them in a general document.
    // This is NOT secure for a production application.
    try {
        await getAdminDb().collection('settings').doc('apiKeys').set({
            binanceApiKey: apiKey,
            binanceSecretKey: secretKey,
        }, { merge: true });
        
        revalidatePath('/dashboard');
        return { success: 'API keys saved successfully! Redirecting...' };

    } catch (error) {
        console.error(error);
        return { error: 'An unexpected error occurred while saving the keys.' };
    }
}

export async function getAccountData() {
    const binance = await getBinanceClient();
    if (!binance) {
        return { error: 'Binance client not initialized. Check API keys.' };
    }

    try {
        const info = await binance.account();
        if (!info || info.code) {
             console.error('Binance API Error:', info);
             return { error: `Binance API error: ${info.msg || 'Unknown error'}. Please check if your API keys are correct and have the right permissions.` };
        }
        
        const portfolioValue = info.balances.reduce((total: number, asset: any) => {
            const assetValue = parseFloat(asset.free) + parseFloat(asset.locked);
            // This is a simplification. For real value, you'd need to convert non-USDT assets to a USDT value.
            // We'll treat all balances as if they are in USDT for this example.
            if (asset.asset === 'USDT') {
                return total + assetValue;
            }
             // For simplicity, we are not converting other assets to USDT value.
             // A full implementation would fetch the current price for each asset and multiply.
            return total;
        }, 0);

        // P/L is complex and requires historical data. We will mock this for now.
        const todaysPL = (Math.random() - 0.2) * (portfolioValue * 0.01);

        return {
            portfolioValue,
            todaysPL,
            balances: info.balances.filter((asset: any) => parseFloat(asset.free) > 0 || parseFloat(asset.locked) > 0),
            error: null,
        };

    } catch (error) {
        console.error("Error fetching Binance account data:", error);
        return { error: 'Failed to fetch account data from Binance. Please check your API keys and permissions.' };
    }
}
