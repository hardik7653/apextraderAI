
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
    if (binanceClient && !forceReinitialization) {
        return binanceClient;
    }

    const db = getAdminDb();
    if (!db) {
        console.error("Firestore is not configured. Binance client cannot be initialized.");
        binanceClient = null;
        return null;
    }
    
    try {
        const doc = await db.collection('settings').doc('binance').get();
        if (!doc.exists) {
            console.log('Binance settings document does not exist in Firestore.');
            binanceClient = null; 
            return null;
        }
        const config = doc.data() as { apiKey: string, secretKey: string, environment: 'live' | 'testnet' };

        if (!config || !config.apiKey || !config.secretKey || !config.environment) {
            console.log('Binance API settings are incomplete in Firestore document.');
            binanceClient = null; 
            return null;
        }

        // If client exists, config is the same, and not forcing re-init, return it
        if (
            binanceClient && 
            !forceReinitialization && 
            lastUsedConfig?.apiKey === config.apiKey && 
            lastUsedConfig?.secretKey === config.secretKey &&
            lastUsedConfig?.environment === config.environment
        ) {
            return binanceClient;
        }
        
        lastUsedConfig = config;

        const options: {
            APIKEY: string;
            APISECRET: string;
            recvWindow: number;
            test?: boolean;
        } = {
            APIKEY: config.apiKey,
            APISECRET: config.secretKey,
            recvWindow: 5000, 
        };

        if (config.environment === 'testnet') {
            options.test = true;
        }

        const newBinance = new Binance().options(options);

        // Test the connection by making a lightweight call.
        // This will throw an error if keys are invalid, which is caught below.
        const accountInfo = await newBinance.account();
         if (accountInfo.code) { // Binance signals errors with a 'code' field
            throw new Error(accountInfo.msg || 'Invalid API keys or permissions.');
        }
        
        console.log(`Binance client initialized for ${config.environment.toUpperCase()} environment.`);
        binanceClient = newBinance;

        return binanceClient;
    } catch (error: any) {
        const errorMessage = error.body ? JSON.parse(error.body).msg : error.message;
        console.error("Error getting or authenticating Binance client:", errorMessage);
        
        binanceClient = null; // Clear faulty client

        throw new Error(`Binance API error: ${errorMessage || 'Please check your API keys and permissions.'}`);
    }
}

export async function getCurrentBinanceEnvironment() {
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
