
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

let binanceClient: any = null;
let lastUsedConfig: {
    apiKey: string,
    secretKey: string,
    environment: 'live' | 'testnet'
} | null = null;

// This function will fetch keys and initialize the Binance client.
// It will reuse an existing client if the keys and environment haven't changed.
export async function getBinanceClient(forceReinitialization: boolean = false) {
    const db = getAdminDb();
    if (!db) {
        // This case is important for when Firebase Admin fails to initialize.
        console.error("Firestore is not configured. Binance client cannot be initialized.");
        binanceClient = null;
        return null;
    }
    
    let config;
    try {
        const doc = await db.collection('settings').doc('binance').get();
        if (!doc.exists) {
            console.log('Binance settings document does not exist in Firestore.');
            binanceClient = null; 
            return null;
        }
        config = doc.data() as { apiKey: string, secretKey: string, environment: 'live' | 'testnet' };

        if (!config || !config.apiKey || !config.secretKey || !config.environment) {
            console.log('Binance API settings are incomplete in Firestore document.');
            binanceClient = null; 
            return null;
        }
    } catch (error) {
        console.error("Error fetching Binance settings from Firestore:", error);
        throw new Error("Could not fetch Binance settings from the database.");
    }

    // Check if re-initialization is needed
    const configChanged = !lastUsedConfig || lastUsedConfig.apiKey !== config.apiKey || lastUsedConfig.secretKey !== config.secretKey || lastUsedConfig.environment !== config.environment;

    if (binanceClient && !forceReinitialization && !configChanged) {
        return binanceClient;
    }

    console.log("Re-initializing Binance client...");
    lastUsedConfig = config;

    const options: {
        APIKEY: string;
        APISECRET: string;
        recvWindow: number;
        test?: boolean;
        family?: number;
    } = {
        APIKEY: config.apiKey,
        APISECRET: config.secretKey,
        recvWindow: 6000, 
        family: 4, // Use IPv4
    };

    if (config.environment === 'testnet') {
        options.test = true;
    }

    try {
        const newBinance = new Binance().options(options);

        // Test the connection by making a lightweight call.
        const accountInfo = await newBinance.account();
        if (accountInfo.code) { // Binance signals errors with a 'code' field
            throw new Error(`Code ${accountInfo.code}: ${accountInfo.msg || 'Invalid API keys or permissions.'}`);
        }
        
        console.log(`Binance client initialized successfully for ${config.environment.toUpperCase()} environment.`);
        binanceClient = newBinance;
        return binanceClient;

    } catch (error: any) {
        const errorMessage = error.body ? JSON.parse(error.body).msg : error.message;
        console.error("Error authenticating Binance client:", errorMessage);
        
        binanceClient = null; // Clear faulty client
        throw new Error(`Binance API error: ${errorMessage}`);
    }
}

export async function getCurrentBinanceEnvironment(): Promise<'live' | 'testnet'> {
     const db = getAdminDb();
    if (!db) {
        return 'live'; // Default to live if DB not available
    }

    try {
        const doc = await db.collection('settings').doc('binance').get();
        if (doc.exists && doc.data()?.environment) {
            return doc.data()?.environment;
        }
        return 'live';
    } catch(error) {
        console.error("Could not fetch binance environment", error);
        return 'live';
    }
}
