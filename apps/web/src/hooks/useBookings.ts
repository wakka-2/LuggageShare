import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import { track } from '@/lib/analytics';
import { useAuth } from '@/providers/AuthProvider';

export interface ApiBooking {
  id: string;
  listingId: string;
  senderId: string;
  carrierId: string;
  status:
    | 'pending'
    | 'accepted'
    | 'rejected'
    | 'picked_up'
    | 'in_transit'
    | 'delivered'
    | 'cancelled';
  totalWeight: number;
  totalPrice: number;
  currency: string;
  cancelledBy: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  listing: {
    id: string;
    departureCity: string;
    departureCode: string | null;
    arrivalCity: string;
    arrivalCode: string | null;
    departureDate: string;
    price: number;
  };
  sender: {
    id: string;
    name: string;
    avatarUrl: string | null;
    isVerified: boolean;
  };
  paymentProofUrl: string | null;
  paymentStatus: string;
  carrier: {
    id: string;
    name: string;
    avatarUrl: string | null;
    isVerified: boolean;
    iban?: string | null;
    bankName?: string | null;
  };
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    weight: number;
    value: number;
    imageUrls: string[];
  }>;
}

export interface BookingItemParam {
  name: string;
  description?: string;
  weight: number;
  value: number;
  imageUrls?: string[];
}

interface CreateBookingParams {
  listingId: string;
  totalWeight: number;
  items?: BookingItemParam[];
}

export function useBookings() {
  const { isAuthenticated } = useAuth();
  return useQuery<ApiBooking[]>({
    queryKey: ['bookings'],
    queryFn: async () => {
      const { data } = await apiClient.get('/bookings');
      return data.data ?? data;
    },
    enabled: isAuthenticated,
  });
}

export function useListingBookings(listingId: string | null, limit?: number) {
  return useQuery<ApiBooking[]>({
    queryKey: ['listingBookings', listingId, limit],
    queryFn: async () => {
      const params = limit ? `?limit=${limit}` : '';
      const { data } = await apiClient.get(`/bookings/by-listing/${listingId}${params}`);
      return Array.isArray(data) ? data : (data?.data ?? data);
    },
    enabled: !!listingId,
  });
}

export function useBooking(id: string | null) {
  return useQuery<ApiBooking>({
    queryKey: ['booking', id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/bookings/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateBookingParams) => {
      const { data } = await apiClient.post('/bookings', params);
      return data;
    },
    onSuccess: (_data, params) => {
      track('booking_created', { weight: params.totalWeight });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useAcceptBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/accept`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/reject`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useMarkPickedUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/pickup`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useMarkInTransit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/in-transit`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useMarkDelivered() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/deliver`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/cancel`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.put(`/bookings/${id}/confirm-payment`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
    },
  });
}

export function useSubmitPaymentProof() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      bookingId,
      proofImageUrl,
    }: {
      bookingId: string;
      proofImageUrl: string;
    }) => {
      const { data } = await apiClient.post(`/bookings/${bookingId}/payment-proof`, {
        proofImageUrl,
      });
      return data;
    },
    onSuccess: (_, { bookingId }) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
    },
  });
}
