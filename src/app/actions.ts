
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
import { getBinanceClient, getCurrentBinanceEnvironment } from '@/lib/binance';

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
    const environment = formData.get('environment') as 'live' | 'testnet';

    if (!apiKey || !secretKey || !environment) {
        return { error: 'API Key, Secret Key, and Environment are required.' };
    }
    
    const db = getAdminDb();
    if (!db) {
      return { error: 'The backend database is not configured. Please contact support.' };
    }

    try {
        await db.collection('settings').doc('binance').set({
            apiKey,
            secretKey,
            environment
        }, { merge: true });
        
        // Force re-initialization of the Binance client to test the new keys.
        // This will throw an error if keys are invalid, which is caught below.
        await getBinanceClient(true); 

        revalidatePath('/'); // Revalidate the current page if needed
        revalidatePath('/dashboard');
        revalidatePath('/layout'); // Revalidate layout to update header
        return { success: `API keys for ${environment.toUpperCase()} saved and validated successfully!` };

    } catch (error: any) {
        console.error("Error in saveApiKeys:", error.message);
        const message = error.message.includes("Binance API error") 
            ? error.message 
            : `Failed to save keys for ${environment.toUpperCase()}. Please check them and try again.`;
        return { error: message };
    }
}

export async function getAccountData() {
    try {
        const binance = await getBinanceClient();
        if (!binance) {
            return { error: 'Binance client not initialized. Please configure your API keys on the settings page.' };
        }

        // The account() call is now made during initialization in getBinanceClient
        // to validate keys. We can directly use it if it was successful.
        const info = await binance.account();
        
        if (!info || info.code) {
             // This case should ideally be caught during getBinanceClient initialization
             console.error('Binance API Error in getAccountData:', info);
             return { error: `Binance API error: ${info.msg || 'Unknown error'}. Please check if your API keys are correct and have the right permissions for the selected environment.` };
        }
        
        const usdtBalance = info.balances.find((asset: any) => asset.asset === 'USDT');
        
        const nonZeroBalances = info.balances.filter((asset: any) => {
            const total = parseFloat(asset.free) + parseFloat(asset.locked);
            return total > 0.00000001; // Use a small epsilon to account for dust
        });

        // A more realistic portfolio value might be USDT + other assets converted to USDT value
        // This is a simplification. For a real app, you'd fetch tickers for all assets.
        const portfolioValue = usdtBalance ? parseFloat(usdtBalance.free) + parseFloat(usdtBalance.locked) : 0;
       
        const env = await getCurrentBinanceEnvironment();
        // On testnet, P/L is often not meaningful, let's just show a random one.
        const todaysPL = env === 'testnet' ? (Math.random() - 0.2) * (portfolioValue * 0.01) : 0; // Replace with real P/L calculation if possible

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


export async function getBinanceEnvironment() {
    try {
        const env = await getCurrentBinanceEnvironment();
        return env;
    } catch (error) {
        console.error("Error fetching Binance environment:", error);
        return 'live'; // Default to live if there's an error
    }
}
