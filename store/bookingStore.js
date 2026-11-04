import { create } from 'zustand';

export const useBookingStore = create((set) => ({
  bookings: [],
  cancelledSampleIds: [],

  addBooking: (booking) =>
    set((state) => ({
      bookings: [booking, ...state.bookings],
    })),

  cancelBooking: (id) =>
    set((state) => ({
      bookings: state.bookings.map((booking) =>
        booking.id === id
          ? { ...booking, cancelled: true, cancelledAt: 'Just now' }
          : booking,
      ),
    })),

  cancelSampleRecord: (id) =>
    set((state) =>
      state.cancelledSampleIds.includes(id)
        ? state
        : { cancelledSampleIds: [...state.cancelledSampleIds, id] },
    ),
}));
