
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

let binanceClient: any = null;
let lastApiKey: string | null = null;
let lastSecretKey: string | null = null;

// This function will fetch keys and initialize the Binance client.
// It will reuse an existing client if the keys haven't changed.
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
        const doc = await db.collection('settings').doc('apiKeys').get();
        if (!doc.exists) {
            console.log('API keys document does not exist in Firestore.');
            binanceClient = null; 
            return null;
        }
        const apiKeys = doc.data();

        if (!apiKeys || !apiKeys.binanceApiKey || !apiKeys.binanceSecretKey) {
            console.log('Binance API keys not found in Firestore document.');
            binanceClient = null; 
            return null;
        }

        // If client exists, keys are the same, and not forcing re-init, return it
        if (binanceClient && !forceReinitialization && lastApiKey === apiKeys.binanceApiKey && lastSecretKey === apiKeys.binanceSecretKey) {
            return binanceClient;
        }
        
        lastApiKey = apiKeys.binanceApiKey;
        lastSecretKey = apiKeys.binanceSecretKey;

        const newBinance = new Binance().options({
            APIKEY: lastApiKey,
            APISECRET: lastSecretKey,
            recvWindow: 5000, 
        });

        // Test the connection by making a lightweight call.
        // This will throw an error if keys are invalid, which is caught below.
        const accountInfo = await newBinance.account();
         if (accountInfo.code) { // Binance signals errors with a 'code' field
            throw new Error(accountInfo.msg || 'Invalid API keys or permissions.');
        }
        
        binanceClient = newBinance;

        return binanceClient;
    } catch (error: any) {
        const errorMessage = error.body ? JSON.parse(error.body).msg : error.message;
        console.error("Error getting or authenticating Binance client:", errorMessage);
        
        binanceClient = null; 

        throw new Error(`Binance API error: ${errorMessage || 'Please check your API keys and permissions.'}`);
    }
}
