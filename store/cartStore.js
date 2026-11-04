import { create } from 'zustand';

export const useCartStore = create((set) => ({
  items: [],

  addItem: (product, size, color, quantity = 1) =>
    set((state) => {
      const key = `${product.id}-${size}-${color}`;
      const existingItem = state.items.find((item) => item.key === key);

      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          ),
        };
      }

      return {
        items: [
          ...state.items,
          {
            key,
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            image: product.image,
            size,
            color,
            quantity,
          },
        ],
      };
    }),

  removeItem: (key) =>
    set((state) => ({
      items: state.items.filter((item) => item.key !== key),
    })),

  updateQuantity: (key, quantity) =>
    set((state) => ({
      items: state.items
        .map((item) =>
          item.key === key ? { ...item, quantity } : item,
        )
        .filter((item) => item.quantity > 0),
    })),

  clearCart: () => set({ items: [] }),
}));

export function getCartCount(items) {
  return items.reduce((total, item) => total + item.quantity, 0);
}
