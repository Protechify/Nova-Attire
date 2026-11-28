import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';

export const useOrderStore = create(persist((set) => ({
  orders: [],

  addOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders],
    })),

  cancelOrder: (id) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === id
          ? { ...order, cancelled: true, cancelledAt: 'Just now' }
          : order,
      ),
    })),
}), { name: 'nova-orders-v1', storage: createJSONStorage(() => AsyncStorage) }));
