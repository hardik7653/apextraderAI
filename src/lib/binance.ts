
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

let binanceClient: any = null;
let lastApiKey: string | null = null;
let lastSecretKey: string | null = null;


// This function will fetch keys and initialize the Binance client.
// It will reuse an existing client if the keys haven't changed.
export async function getBinanceClient() {
    const db = getAdminDb();
    if (!db) {
        // This is a critical server configuration issue.
        // The error will be logged in getAdminDb, so we just return null here.
        return null;
    }
    
    try {
        const doc = await db.collection('settings').doc('apiKeys').get();
        if (!doc.exists) {
            console.log('API keys document does not exist in Firestore.');
            binanceClient = null; // Invalidate client if keys are removed
            return null;
        }
        const apiKeys = doc.data();

        if (!apiKeys || !apiKeys.binanceApiKey || !apiKeys.binanceSecretKey) {
            console.log('Binance API keys not found in Firestore document.');
            binanceClient = null; // Invalidate client if keys are incomplete
            return null;
        }

        // If client exists and keys are the same, return the existing client
        if (binanceClient && lastApiKey === apiKeys.binanceApiKey && lastSecretKey === apiKeys.binanceSecretKey) {
            return binanceClient;
        }
        
        // Update stored keys and create a new client instance
        lastApiKey = apiKeys.binanceApiKey;
        lastSecretKey = apiKeys.binanceSecretKey;

        const binance = new Binance().options({
            APIKEY: lastApiKey,
            APISECRET: lastSecretKey,
        });

        // The official library doesn't have a dedicated "test connection" function.
        // Making a lightweight call like `account()` is a common way to verify credentials.
        await binance.account();
        
        // Cache the successfully authenticated client
        binanceClient = binance;

        return binanceClient;
    } catch (error: any) {
        // This block will catch errors from both Firestore and the Binance API client.
        console.error("Error getting or authenticating Binance client:", error.body ? JSON.parse(error.body) : error.message);
        
        // Invalidate the client if authentication fails
        binanceClient = null; 

        // If there's an error, it's likely due to invalid keys or permissions.
        // We re-throw a more user-friendly error to be caught by the server action.
        if (error.body && JSON.parse(error.body).msg) {
          // Re-throw with a specific message from Binance
          throw new Error(`Binance API error: ${JSON.parse(error.body).msg}`);
        }
        // Throw a generic message if it's not a Binance-specific error
        throw new Error('Failed to initialize Binance client. Please check your API keys and server logs.');
    }
}
