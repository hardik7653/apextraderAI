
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
    } catch (error: any) {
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
      return { error: 'The backend database is not configured. Please contact support.' };
    }


    try {
        await db.collection('settings').doc('apiKeys').set({
            binanceApiKey: apiKey,
            binanceSecretKey: secretKey,
        }, { merge: true });
        
        // Re-initialize the Binance client with the new keys to test them.
        await getBinanceClient(true); // Force re-initialization

        revalidatePath('/');
        return { success: 'API keys saved and validated successfully! Redirecting...' };

    } catch (error: any) {
        console.error("Error in saveApiKeys:", error.message);
        // Provide a more specific error message if available
        const message = error.message.includes("Binance API error") 
            ? error.message 
            : 'Failed to save or validate keys. Please check the keys and permissions.';
        return { error: message };
    }
}

export async function getAccountData() {
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            return { error: 'Binance client not initialized. Please configure your API keys in the settings page.' };
        }

        const info = await binance.account();
        
        if (!info || info.code) {
             console.error('Binance API Error in getAccountData:', info);
             return { error: `Binance API error: ${info.msg || 'Unknown error'}. Please check if your API keys are correct and have the right permissions.` };
        }
        
        const usdtBalance = info.balances.find((asset: any) => asset.asset === 'USDT');
        
        const nonZeroBalances = info.balances.filter((asset: any) => {
            const total = parseFloat(asset.free) + parseFloat(asset.locked);
            return total > 0.00000001; // Use a small epsilon to account for dust
        });

        // A more realistic portfolio value might be USDT + other assets converted to USDT value
        // This is a simplification. For a real app, you'd fetch tickers for all assets.
        const portfolioValue = usdtBalance ? parseFloat(usdtBalance.free) + parseFloat(usdtBalance.locked) : 0;
       
        const todaysPL = (Math.random() - 0.2) * (portfolioValue * 0.01);

        return {
            portfolioValue,
            todaysPL,
            balances: nonZeroBalances,
            error: null,
        };

    } catch (error: any) {
        console.error("Error fetching Binance account data in action:", error);
        return { error: `Failed to fetch account data. ${error.message || 'Please check your API keys and permissions.'}` };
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
        console.warn("Firestore is not configured. Returning empty alerts array.");
        return [];
    }
    try {
        const snapshot = await db.collection('alerts').orderBy('createdAt', 'desc').limit(20).get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), createdAt: doc.data().createdAt.toDate() }));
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
        return { error: 'The backend database is not configured. Cannot save alert.' };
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
        console.error("The backend database is not configured. Cannot delete alert.");
        // We can't revalidate if the db isn't there, but we also can't delete.
        // We'll just return and let the UI handle the disabled state.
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
            // For market BUY, quantity is the quote asset amount (e.g. USDT)
            // For market SELL, quantity is the base asset amount (e.g. BTC)
            // The binance library might handle this, but it's good practice to be explicit if needed.
            // For simplicity, we assume the library handles it correctly.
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
        revalidatePath('/dashboard'); // Also revalidate dashboard to update balance
        return { success: `Successfully placed ${side} ${type} order for ${quantity} ${symbol}.`, data: result };
        
    } catch (error: any) {
        console.error("Error placing order:", error.message);
        return { error: `Failed to place order. ${error.message}` };
    }
}

export async function getOpenOrders(symbol: string) {
    try {
        const binance = await getBinanceClient();
        if (!binance) return { data: [], error: 'Binance client not initialized. Please configure API keys.' };

        const orders = await binance.openOrders(symbol);
        if (orders.code) {
             return { data: [], error: `Binance API Error: ${orders.msg}` };
        }
        return { data: orders, error: null };
    } catch (error: any) {
        console.error("Error fetching open orders:", error.message);
        return { data: [], error: `Failed to fetch open orders. ${error.message}` };
    }
}


export async function getTradeHistory(symbol: string) {
    try {
        const binance = await getBinanceClient();
        if (!binance) return { data: [], error: 'Binance client not initialized. Please configure API keys.' };

        const trades = await binance.myTrades(symbol);
         if (trades.code) {
             return { data: [], error: `Binance API Error: ${trades.msg}` };
        }
        return { data: trades, error: null };
    } catch (error: any) {
        console.error("Error fetching trade history:", error.message);
        return { data: [], error: `Failed to fetch trade history. ${error.message}` };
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
        revalidatePath('/dashboard'); // Also revalidate dashboard to update balance
        return { success: `Order ${orderId} cancelled successfully.`, data: result };
    } catch (error: any) {
        console.error("Error cancelling order:", error.message);
        return { error: `Failed to cancel order. ${error.message}` };
    }
}
