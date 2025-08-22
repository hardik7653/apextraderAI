
import { OrderForm } from '@/components/trade/order-form';
import { OpenOrders } from '@/components/trade/open-orders';
import { TradeHistory } from '@/components/trade/trade-history';
import {
  getOpenOrders,
  getTradeHistory,
} from '@/app/actions';

const SYMBOL = 'BTCUSDT';

export default async function TradePage() {
    const [openOrdersData, tradeHistoryData] = await Promise.all([
        getOpenOrders(SYMBOL),
        getTradeHistory(SYMBOL)
    ]);
  
  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h1 className="text-2xl font-bold">Trade {SYMBOL}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
            <OrderForm symbol={SYMBOL} />
        </div>
        <div className="lg:col-span-2 space-y-6">
            <OpenOrders 
                initialData={openOrdersData.data || []} 
                error={openOrdersData.error}
                symbol={SYMBOL}
            />
            <TradeHistory
                initialData={tradeHistoryData.data || []}
                error={tradeHistoryData.error}
                symbol={SYMBOL}
            />
        </div>
      </div>
    </div>
  );
}
