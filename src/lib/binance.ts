
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

export async function getBinanceClient() {
    try {
        const doc = await getAdminDb().collection('settings').doc('apiKeys').get();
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

        // Test the connection by fetching account info
        await binance.account();

        return binance;
    } catch (error: any) {
        console.error("Error getting or authenticating Binance client: ", error.body ? JSON.parse(error.body) : error);
        // If there's an error, it's likely due to invalid keys, so we return null.
        // The calling function will be responsible for handling this.
        if (error.body) {
          // Re-throw with a more specific message to be caught by server actions
          throw new Error(`Binance API error: ${JSON.parse(error.body).msg}`);
        }
        throw new Error('Failed to initialize Binance client. Please check your API keys.');
    }
}
