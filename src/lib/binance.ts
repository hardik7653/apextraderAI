
import { getAdminDb } from './firebase-admin';
// @ts-ignore
import Binance from 'node-binance-api';

export async function getBinanceClient() {
    try {
        const doc = await getAdminDb().collection('settings').doc('apiKeys').get();
        const apiKeys = doc.data();

        if (!apiKeys || !apiKeys.binanceApiKey || !apiKeys.binanceSecretKey) {
            console.log('Binance API keys not found in Firestore.');
            return null;
        }

        const binance = new Binance().options({
            APIKEY: apiKeys.binanceApiKey,
            APISECRET: apiKeys.binanceSecretKey,
            // You can add other options here if needed, like testing against the sandbox
            // test: true, 
        });

        return binance;
    } catch (error) {
        console.error("Error getting Binance client: ", error);
        return null;
    }
}
