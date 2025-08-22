
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

export async function getBinanceClient() {
    try {
        const db = getAdminDb();
        // This check is important. If db is null or a proxy that throws, we catch it.
        if (!db || typeof db.collection !== 'function') {
            throw new Error('Firestore is not properly initialized. Check server logs.');
        }

        const doc = await db.collection('settings').doc('apiKeys').get();
        if (!doc.exists) {
            console.log('API keys document does not exist.');
            return null;
        }
        const apiKeys = doc.data();

        if (!apiKeys || !apiKeys.binanceApiKey || !apiKeys.binanceSecretKey) {
            console.log('Binance API keys not found in Firestore document.');
            return null;
        }

        const binance = new Binance().options({
            APIKEY: apiKeys.binanceApiKey,
            APISECRET: apiKeys.binanceSecretKey,
            // You can add other options here if needed, like testing against the sandbox
            // test: true,
        });

        // The official library doesn't have a dedicated "test" function,
        // so we make a lightweight call to verify credentials.
        await binance.account();

        return binance;
    } catch (error: any) {
        console.error("Error getting or authenticating Binance client:", error.body ? JSON.parse(error.body) : error.message);
        // If there's an error, it's likely due to invalid keys or permissions.
        // We re-throw a more user-friendly error to be caught by the server action.
        if (error.body) {
          // Re-throw with a specific message from Binance to be caught by server actions
          throw new Error(`Binance API error: ${JSON.parse(error.body).msg}`);
        }
        // Throw the original message if it's not a Binance-specific error
        throw new Error(error.message || 'Failed to initialize Binance client. Please check your API keys and server logs.');
    }
}
