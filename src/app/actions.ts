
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
    
    try {
        const db = getAdminDb();
        // The getAdminDb() will now throw an error if not initialized,
        // which will be caught by the catch block, so this check is redundant but safe.
        if (!db) {
            console.error("Error: Firestore database is not initialized.");
            return { error: 'The database is not connected. Please contact support.' };
        }
        await db.collection('settings').doc('apiKeys').set({
            binanceApiKey: apiKey,
            binanceSecretKey: secretKey,
        });
        
        revalidatePath('/dashboard');
        return { success: 'API keys saved successfully! Redirecting...' };

    } catch (error) {
        console.error("Error saving API keys to Firestore: ", error);
        return { error: 'Failed to save keys to the database. Please check server logs.' };
    }
}

export async function getAccountData() {
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            // This case might happen if keys are not set at all.
            return { error: 'Binance client not initialized. Please configure your API keys.' };
        }

        const info = await binance.account();
        
        if (!info || info.code) {
             console.error('Binance API Error in getAccountData:', info);
             return { error: `Binance API error: ${info.msg || 'Unknown error'}. Please check if your API keys are correct and have the right permissions.` };
        }
        
        const usdtBalance = info.balances.find((asset: any) => asset.asset === 'USDT');
        const portfolioValue = usdtBalance ? parseFloat(usdtBalance.free) + parseFloat(usdtBalance.locked) : 0;
       
        // P/L is complex and requires historical data. We will mock this for now.
        const todaysPL = (Math.random() - 0.2) * (portfolioValue * 0.01);

        return {
            portfolioValue,
            todaysPL,
            balances: info.balances.filter((asset: any) => parseFloat(asset.free) > 0 || parseFloat(asset.locked) > 0),
            error: null,
        };

    } catch (error: any) {
        console.error("Error fetching Binance account data in action:", error);
        return { error: `Failed to fetch account data from Binance. ${error.message || 'Please check your API keys and permissions.'}` };
    }
}
