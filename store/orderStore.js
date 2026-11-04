import { create } from 'zustand';

export const useOrderStore = create((set) => ({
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
}));
