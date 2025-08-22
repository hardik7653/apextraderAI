
'use server';

import {
  aiModelPerformanceSummary,
  AiModelPerformanceSummaryInput,
} from '@/ai/flows/ai-model-performance-summary';
import {
  generateTradingSignal,
  TradingSignalInput,
} from '@/ai/flows/trading-signal-generation';
import {
    analyzePortfolio,
    PortfolioAnalysisInput,
} from '@/ai/flows/portfolio-analysis';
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

export async function getPortfolioAnalysis(prevState: any, formData: FormData) {
    const portfolio = formData.get('portfolio') as string;

    if (!portfolio) {
        return { ...prevState, error: 'Portfolio data is required.' };
    }

    try {
        const input: PortfolioAnalysisInput = { portfolio };
        const result = await analyzePortfolio(input);
        return { ...result, error: null };
    } catch (error) {
        console.error(error);
        return { ...prevState, error: 'Failed to generate portfolio analysis.' };
    }
}


export async function saveApiKeys(prevState: any, formData: FormData) {
    const apiKey = formData.get('apiKey') as string;
    const secretKey = formData.get('secretKey') as string;

    if (!apiKey || !secretKey) {
        return { error: 'Both API Key and Secret Key are required.' };
    }
    
    const db = getAdminDb();
    if (!db) {
        console.error("Critical Error: Firestore database is not initialized. Check server logs and Firebase Admin credentials.");
        return { error: 'The backend database is not configured. Please contact support.' };
    }

    try {
        await db.collection('settings').doc('apiKeys').set({
            binanceApiKey: apiKey,
            binanceSecretKey: secretKey,
        }, { merge: true });
        
        revalidatePath('/'); // Revalidate the root to trigger dashboard reload after redirect
        return { success: 'API keys saved successfully! Redirecting...' };

    } catch (error: any) {
        console.error("Error saving API keys to Firestore: ", error.message);
        return { error: 'Failed to save keys to the database. Please check server logs.' };
    }
}

export async function getAccountData() {
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            return { error: 'Binance client not initialized. Please configure your API keys.' };
        }

        const info = await binance.account();
        
        // The binance API can return an error object with `code` and `msg`
        if (!info || info.code) {
             console.error('Binance API Error in getAccountData:', info);
             return { error: `Binance API error: ${info.msg || 'Unknown error'}. Please check if your API keys are correct and have the right permissions.` };
        }
        
        const usdtBalance = info.balances.find((asset: any) => asset.asset === 'USDT');
        const portfolioValue = usdtBalance ? parseFloat(usdtBalance.free) + parseFloat(usdtBalance.locked) : 0;
       
        // This is a placeholder for a real P/L calculation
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


export async function getChartData() {
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            return { error: 'Binance client not initialized. Please configure your API keys.' };
        }
        // Fetch daily candlestick data for BTC/USDT for the last 30 days
        const ticks = await binance.candlesticks("BTCUSDT", "1d", null, { limit: 30 });
        
        if (!ticks || ticks.code) {
            console.error('Binance API Error in getChartData:', ticks);
            return { error: `Binance API error: ${ticks.msg || 'Unknown error'}.` };
        }
        
        const formattedData = ticks.map((tick: any) => {
            let [time, open, high, low, close, volume, closeTime, assetVolume, trades, buyBaseVolume, buyAssetVolume, ignored] = tick;
            return {
                date: new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                price: parseFloat(close)
            };
        });

        return { data: formattedData, error: null };
    } catch (error: any) {
        console.error("Error fetching Binance chart data:", error);
        return { error: `Failed to fetch chart data from Binance. ${error.message || ''}` };
    }
}


export async function getAlerts() {
    const db = getAdminDb();
    if (!db) {
        console.error("Critical Error: Firestore database is not initialized.");
        return [];
    }
    try {
        const snapshot = await db.collection('alerts').orderBy('createdAt', 'desc').limit(20).get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching alerts from Firestore:", error);
        return [];
    }
}

export async function addAlert(prevState: any, formData: FormData) {
    const asset = formData.get('asset') as string;
    const condition = formData.get('condition') as string;
    const target = formData.get('target') as string;

    if (!asset || !condition || !target) {
        return { error: 'All fields are required.' };
    }
    
    const db = getAdminDb();
    if (!db) {
        console.error("Critical Error: Firestore database is not initialized.");
        return { error: 'Database connection failed.' };
    }

    try {
        await db.collection('alerts').add({
            asset,
            condition,
            target: parseFloat(target),
            status: 'Active',
            createdAt: new Date(),
        });
        
        revalidatePath('/alerts');
        return { success: 'Alert created successfully.' };
    } catch (error) {
        console.error("Error adding alert to Firestore:", error);
        return { error: 'Failed to create alert.' };
    }
}

export async function deleteAlert(id: string) {
    const db = getAdminDb();
    if (!db) {
        console.error("Critical Error: Firestore database is not initialized.");
        // We don't return an error to the client here to avoid complexity,
        // but the error is logged server-side.
        return;
    }
    try {
        await db.collection('alerts').doc(id).delete();
        revalidatePath('/alerts');
    } catch (error) {
        console.error("Error deleting alert from Firestore:", error);
    }
}

// Trading Actions
export async function placeOrder(prevState: any, formData: FormData) {
    const symbol = formData.get('symbol') as string;
    const side = formData.get('side') as string;
    const type = formData.get('type') as string;
    const quantity = formData.get('quantity') as string;
    const price = formData.get('price') as string | null;

    if (!symbol || !side || !type || !quantity) {
        return { error: 'Missing required order parameters.' };
    }
    
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            return { error: 'Binance client is not initialized.' };
        }
        
        let result;
        if (type.toUpperCase() === 'MARKET') {
            result = await binance.market(side.toLowerCase(), symbol, quantity);
        } else if (type.toUpperCase() === 'LIMIT') {
             if (!price) return { error: 'Price is required for limit orders.' };
             result = await binance.order(side.toLowerCase(), symbol, quantity, price, {type: 'LIMIT'});
        } else {
            return { error: `Unsupported order type: ${type}` };
        }

        if (result.code) {
             console.error("Binance order error:", result);
             return { error: `Binance API Error: ${result.msg}` };
        }

        revalidatePath('/trade');
        return { success: `Successfully placed ${side} ${type} order for ${quantity} ${symbol}.`, data: result };
        
    } catch (error: any) {
        console.error("Error placing order:", error.message);
        return { error: `Failed to place order. ${error.message}` };
    }
}

export async function getOpenOrders(symbol: string) {
    try {
        const binance = await getBinanceClient();
        if (!binance) return { error: 'Binance client not initialized.' };

        const orders = await binance.openOrders(symbol);
        return { data: orders, error: null };
    } catch (error: any) {
        console.error("Error fetching open orders:", error.message);
        return { error: `Failed to fetch open orders. ${error.message}` };
    }
}


export async function getTradeHistory(symbol: string) {
    try {
        const binance = await getBinanceClient();
        if (!binance) return { error: 'Binance client not initialized.' };

        const trades = await binance.myTrades(symbol);
        return { data: trades, error: null };
    } catch (error: any) {
        console.error("Error fetching trade history:", error.message);
        return { error: `Failed to fetch trade history. ${error.message}` };
    }
}


export async function cancelOrder(symbol: string, orderId: number) {
     try {
        const binance = await getBinanceClient();
        if (!binance) return { error: 'Binance client not initialized.' };

        const result = await binance.cancel(symbol, orderId);
        
         if (result.code) {
             console.error("Binance cancel order error:", result);
             return { error: `Binance API Error: ${result.msg}` };
        }
        
        revalidatePath('/trade');
        return { success: `Order ${orderId} cancelled successfully.`, data: result };
    } catch (error: any) {
        console.error("Error cancelling order:", error.message);
        return { error: `Failed to cancel order. ${error.message}` };
    }
}
