import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// ✅ FIXED PATHS (CRITICAL)
import HomeScreen from './screens/HomeScreen';
import TableSelectionScreen from './screens/TableSelectionScreen';
import OrderScreen from './screens/OrderScreen';
import KitchenScreen from './screens/KitchenScreen';
import OngoingOrdersScreen from './screens/OngoingOrdersScreen';
import CompletedOrdersScreen from './screens/CompletedOrdersScreen';
import WaitlistScreen from './screens/WaitlistScreen';

import ToastContainer from './components/ToastContainer';
import { OngoingOrder } from './services/orderService';
import type { AssignResult } from './services/waitlistService';

// TYPES
type ScreenType = 'home' | 'tables' | 'order' | 'kitchen' | 'ongoing' | 'completed' | 'waitlist';
type OrderType = 'dine-in' | 'takeaway' | 'delivery' | null;

const OrderModule: React.FC = () => {
  const [screen, setScreen] = useState<ScreenType>('home');
  const [orderType, setOrderType] = useState<OrderType>(null);
  const [table, setTable] = useState<any>(null);
  const [ongoingFilter, setOngoingFilter] = useState<
    'dine-in' | 'takeaway' | 'delivery' | undefined
  >(undefined);
  const [completedFilter, setCompletedFilter] = useState<
    'dine-in' | 'takeaway' | 'delivery' | undefined
  >(undefined);
  const [selectedOrder, setSelectedOrder] =
    useState<OngoingOrder | null>(null);
  const [waitlistOrder, setWaitlistOrder] = useState<AssignResult | null>(null);

  const handleSelectOrderType = (
    type: 'dine-in' | 'takeaway' | 'delivery'
  ) => {
    setOrderType(type);

    if (type === 'dine-in') {
      setScreen('tables');
    } else {
      setTable(null);
      setScreen('order');
    }
  };

  const handleSelectTable = (table: any) => {
    setTable(table);
    setScreen('order');
  };

  const resolvedTableName = (() => {
    if (selectedOrder?.table_number)
      return `Table ${selectedOrder.table_number}`;
    if (table?.table_number)
      return `Table ${table.table_number}`;
    return 'Table';
  })();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>

        {screen === 'home' && (
          <HomeScreen
            onSelectOrderType={handleSelectOrderType}
            onQuickOrder={() => {
              setOrderType('takeaway');
              setTable(null);
              setSelectedOrder(null);
              setScreen('order');
            }}
            onKitchen={() => setScreen('kitchen')}
            onViewOngoing={(filter) => {
              setOngoingFilter(filter);
              setScreen('ongoing');
            }}
            onViewCompleted={(filter) => {
              setCompletedFilter(filter);
              setScreen('completed');
            }}
            onViewWaitlist={() => setScreen('waitlist')}
          />
        )}

        {screen === 'tables' && (
          <TableSelectionScreen
            onSelectTable={handleSelectTable}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'order' && (
          <OrderScreen
            onSubmit={() => {}}
            onBack={() => {
              setSelectedOrder(null);
              setWaitlistOrder(null);
              if (selectedOrder) {
                setScreen('ongoing');
              } else {
                setScreen(orderType === 'dine-in' ? 'tables' : 'home');
              }
            }}
            onGoToTables={() => setScreen('tables')}
            onCancelOrder={() => {
              setSelectedOrder(null);
              setWaitlistOrder(null);
              setScreen('home');
            }}
            tableNumber={selectedOrder?.table_id || table?.id || null}
            tableName={resolvedTableName}
            orderType={
              (selectedOrder?.order_type || orderType) as
                | 'dine-in'
                | 'takeaway'
                | 'delivery'
            }
            existingOrder={
              selectedOrder
                ? {
                    order_id: selectedOrder.order_id,
                    daily_order_number: selectedOrder.daily_order_number,
                    order_sub_type: selectedOrder.order_sub_type,
                    payment_status: selectedOrder.payment_status,
                    items: selectedOrder.items,
                    customer_name: selectedOrder.customer_name,
                    customer_mobile: selectedOrder.customer_mobile,
                  }
                : waitlistOrder
                ? {
                    order_id: waitlistOrder.order_id,
                    daily_order_number: waitlistOrder.daily_order_number,
                    items: [],
                    customer_name: waitlistOrder.customer_name,
                    customer_mobile: waitlistOrder.customer_mobile,
                  }
                : null
            }
          />
        )}

        {screen === 'ongoing' && (
          <OngoingOrdersScreen
            onBack={() => setScreen('home')}
            initialFilter={ongoingFilter}
            onEditOrder={(order) => {
              setSelectedOrder(order);
              setOrderType(order.order_type);
              setTable(
                order.table_id
                  ? {
                      id: order.table_id,
                      table_number: order.table_number,
                    }
                  : null
              );
              setScreen('order');
            }}
          />
        )}

        {screen === 'completed' && (
          <CompletedOrdersScreen
            onBack={() => setScreen('home')}
            initialFilter={completedFilter}
          />
        )}

        {screen === 'kitchen' && (
          <KitchenScreen onBack={() => setScreen('home')} />
        )}

        {screen === 'waitlist' && (
          <WaitlistScreen
            onBack={() => setScreen('home')}
            onTableAssigned={(assignedTable, order) => {
              setTable(assignedTable);
              setOrderType('dine-in');
              setSelectedOrder(null);
              setWaitlistOrder(order);
              setScreen('order');
            }}
          />
        )}

        <ToastContainer />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default OrderModule;