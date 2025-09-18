import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar, Clock, DollarSign, AlertCircle, CreditCard, CheckCircle } from 'lucide-react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { Service, InsertBooking } from '@shared/schema';

interface BookingModalProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
}

interface TimeSlot {
  startISO: string;
  startTime: string;
}

interface PaymentMode {
  bookingId: string;
  amount: number;
  serviceName: string;
}

export default function BookingModal({ service, isOpen, onClose }: BookingModalProps) {
  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    appointmentDate: '',
    selectedSlot: null as TimeSlot | null,
    notes: ''
  });
  
  const [paymentMode, setPaymentMode] = useState<PaymentMode | null>(null);
  const [paymentCardNumber, setPaymentCardNumber] = useState('');
  const [paymentExpiry, setPaymentExpiry] = useState('');
  const [paymentCvv, setPaymentCvv] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available slots when date is selected
  const { data: availableSlots, isLoading: slotsLoading, error: slotsError } = useQuery({
    queryKey: ['/api/availability/slots', formData.appointmentDate, service?.id],
    queryFn: async () => {
      if (!formData.appointmentDate || !service?.id) return [];
      const response = await apiRequest('GET', `/api/availability/slots?date=${formData.appointmentDate}&serviceId=${service.id}`);
      return await response.json();
    },
    enabled: !!(formData.appointmentDate && service?.id),
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: InsertBooking) => {
      const response = await apiRequest('POST', '/api/bookings', bookingData);
      return await response.json();
    },
    onSuccess: (booking) => {
      // Show booking created message and redirect to payment
      toast({
        title: "Booking Slot Reserved!",
        description: `Your ${service?.title} appointment slot is reserved. Please complete payment to confirm.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/availability/slots'] });
      
      // Redirect to payment step
      setPaymentMode({
        bookingId: booking.id,
        amount: booking.totalAmount,
        serviceName: service?.title || 'Service'
      });
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Unable to create booking. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Payment processing mutation
  const processPaymentMutation = useMutation({
    mutationFn: async (paymentData: { bookingId: string; sourceId: string }) => {
      const response = await apiRequest('POST', `/api/bookings/${paymentData.bookingId}/pay`, {
        sourceId: paymentData.sourceId
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Payment failed');
      }
      
      const result = await response.json();
      console.log('[Payment] Success response:', result);
      return result;
    },
    onSuccess: (result) => {
      console.log('[Payment] Success handler called with:', result);
      toast({
        title: "Payment Successful!",
        description: `Your ${paymentMode?.serviceName} appointment is confirmed. You'll receive a confirmation email shortly.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      console.error('[Payment] Error handler called with:', error);
      toast({
        title: "Payment Failed",
        description: error.message || "Unable to process payment. Please try again.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      appointmentDate: '',
      selectedSlot: null,
      notes: ''
    });
    setPaymentMode(null);
    setPaymentCardNumber('');
    setPaymentExpiry('');
    setPaymentCvv('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!service || !formData.selectedSlot) return;

    // Use the selected slot's ISO datetime
    const appointmentDateTime = new Date(formData.selectedSlot.startISO);

    const bookingData: InsertBooking = {
      serviceId: service.id,
      clientName: formData.clientName,
      clientEmail: formData.clientEmail,
      clientPhone: formData.clientPhone || null,
      appointmentDate: appointmentDateTime,
      notes: formData.notes || null,
      totalAmount: service.price,
      status: "pending"
    };

    createBookingMutation.mutate(bookingData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: value,
      // Clear selected slot when date changes
      ...(field === 'appointmentDate' && { selectedSlot: null })
    }));
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setFormData(prev => ({ ...prev, selectedSlot: slot }));
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentMode) return;

    // For sandbox testing, use a test source ID
    // In production, this would integrate with Square Web Payments SDK
    const testSourceId = 'cnon:card-nonce-ok'; // Square sandbox test nonce
    
    processPaymentMutation.mutate({
      bookingId: paymentMode.bookingId,
      sourceId: testSourceId
    });
  };

  const handleBackToBooking = () => {
    setPaymentMode(null);
  };

  if (!service) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            {paymentMode ? (
              <>
                <CreditCard className="h-5 w-5 text-primary" />
                <span>Complete Payment</span>
              </>
            ) : (
              <>
                <Calendar className="h-5 w-5 text-primary" />
                <span>Book {service.title}</span>
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Service Summary */}
        <div className="bg-card p-4 rounded-lg border mb-4">
          <h3 className="font-semibold text-card-foreground mb-2">{service.title}</h3>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{service.duration} min</span>
            </div>
            <div className="flex items-center space-x-1">
              <DollarSign className="h-4 w-4" />
              <span>${(service.price / 100).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {paymentMode ? (
          /* Payment Form */
          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center space-x-2 text-yellow-800 dark:text-yellow-200">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Payment Required</span>
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                Your appointment slot is reserved. Complete payment to confirm your booking.
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2 text-blue-800 dark:text-blue-200">
                <CreditCard className="h-4 w-4" />
                <span className="text-sm font-medium">Sandbox Payment (Test Mode)</span>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                This is a test payment. Your card will not be charged.
              </p>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <Label htmlFor="cardNumber">Card Number (Test)</Label>
                <Input
                  id="cardNumber"
                  placeholder="4111 1111 1111 1111"
                  value={paymentCardNumber}
                  onChange={(e) => setPaymentCardNumber(e.target.value)}
                  data-testid="input-card-number"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={paymentExpiry}
                    onChange={(e) => setPaymentExpiry(e.target.value)}
                    data-testid="input-card-expiry"
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={paymentCvv}
                    onChange={(e) => setPaymentCvv(e.target.value)}
                    data-testid="input-card-cvv"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleBackToBooking}
                  data-testid="button-back-to-booking"
                >
                  ← Back to Booking
                </Button>
                <Button 
                  type="submit" 
                  disabled={processPaymentMutation.isPending}
                  className="flex-1"
                  data-testid="button-complete-payment"
                >
                  {processPaymentMutation.isPending ? 'Processing...' : `Pay $${(paymentMode.amount / 100).toFixed(2)}`}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          /* Booking Form */

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientName">Full Name *</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => handleInputChange('clientName', e.target.value)}
                required
                data-testid="input-client-name"
              />
            </div>
            <div>
              <Label htmlFor="clientEmail">Email *</Label>
              <Input
                id="clientEmail"
                type="email"
                value={formData.clientEmail}
                onChange={(e) => handleInputChange('clientEmail', e.target.value)}
                required
                data-testid="input-client-email"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="clientPhone">Phone Number</Label>
            <Input
              id="clientPhone"
              type="tel"
              value={formData.clientPhone}
              onChange={(e) => handleInputChange('clientPhone', e.target.value)}
              data-testid="input-client-phone"
            />
          </div>

          <div>
            <Label htmlFor="appointmentDate">Select Date *</Label>
            <Input
              id="appointmentDate"
              type="date"
              value={formData.appointmentDate}
              onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
              data-testid="input-appointment-date"
            />
          </div>

          {formData.appointmentDate && (
            <div>
              <Label>Available Time Slots *</Label>
              <div className="mt-2">
                {slotsLoading ? (
                  <div className="flex items-center space-x-2 text-muted-foreground" data-testid="slots-loading">
                    <Clock className="h-4 w-4 animate-spin" />
                    <span>Finding available times...</span>
                  </div>
                ) : slotsError ? (
                  <div className="flex items-center space-x-2 text-destructive" data-testid="slots-error">
                    <AlertCircle className="h-4 w-4" />
                    <span>Unable to load available times. Please try a different date.</span>
                  </div>
                ) : !availableSlots || availableSlots.length === 0 ? (
                  <div className="flex items-center space-x-2 text-muted-foreground" data-testid="slots-empty">
                    <AlertCircle className="h-4 w-4" />
                    <span>No available time slots for this date. Please choose another date.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" data-testid="slots-container">
                    {availableSlots.map((slot: TimeSlot, index: number) => (
                      <Button
                        key={index}
                        type="button"
                        variant={formData.selectedSlot?.startISO === slot.startISO ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleSlotSelect(slot)}
                        className="justify-center"
                        data-testid={`slot-button-${index}`}
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        {slot.startTime}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Any special requests or questions..."
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-booking"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createBookingMutation.isPending || !formData.selectedSlot}
              data-testid="button-submit-booking"
            >
              {createBookingMutation.isPending ? 'Creating...' : 'Schedule Appointment'}
            </Button>
          </DialogFooter>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
}