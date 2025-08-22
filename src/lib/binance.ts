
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
        console.warn("Firestore is not configured. Binance client cannot be initialized.");
        binanceClient = null;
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

        // If client exists and keys are the same, and we are not forcing a re-init, return the existing client
        if (binanceClient && !forceReinitialization && lastApiKey === apiKeys.binanceApiKey && lastSecretKey === apiKeys.binanceSecretKey) {
            return binanceClient;
        }
        
        // Update stored keys and create a new client instance
        lastApiKey = apiKeys.binanceApiKey;
        lastSecretKey = apiKeys.binanceSecretKey;

        const binance = new Binance().options({
            APIKEY: lastApiKey,
            APISECRET: lastSecretKey,
            // Setting the timeout to a reasonable value
            recvWindow: 5000, 
        });

        // The official library doesn't have a dedicated "test connection" function.
        // Making a lightweight call like `account()` is a common way to verify credentials.
        // This will throw an error if keys are invalid, which will be caught below.
        await binance.account();
        
        // Cache the successfully authenticated client
        binanceClient = binance;

        return binanceClient;
    } catch (error: any) {
        // This block will catch errors from both Firestore and the Binance API client.
        // The binance client often throws errors with a 'body' property containing JSON.
        const errorMessage = error.body ? JSON.parse(error.body).msg : error.message;
        console.error("Error getting or authenticating Binance client:", errorMessage);
        
        // Invalidate the client if authentication fails
        binanceClient = null; 

        // We re-throw a more user-friendly error to be caught by the server action.
        throw new Error(`Binance API error: ${errorMessage || 'Please check your API keys and permissions.'}`);
    }
}
