import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar, Clock, DollarSign, AlertCircle, CreditCard, CheckCircle, Shield, Phone } from 'lucide-react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { Service, InsertBooking } from '@shared/schema';
import { PaymentForm, CreditCard as SquareCreditCard } from 'react-square-web-payments-sdk';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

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
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [phoneValidation, setPhoneValidation] = useState<{valid: boolean, message?: string, e164?: string} | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch Square configuration from API
  const { data: squareConfig } = useQuery({
    queryKey: ['square-config'],
    queryFn: async () => {
      const response = await fetch('/api/config/square');
      if (!response.ok) throw new Error('Failed to fetch Square config');
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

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
      setIsProcessingPayment(false);
      
      // Handle duplicate payment response gracefully
      if (result.message === 'Payment already processed') {
        toast({
          title: "Payment Already Confirmed!",
          description: `Your ${paymentMode?.serviceName} appointment was already confirmed.`,
        });
      } else {
        toast({
          title: "Payment Successful!",
          description: `Your ${paymentMode?.serviceName} appointment is confirmed. You'll receive a confirmation email shortly.`,
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      console.error('[Payment] Error handler called with:', error);
      setIsProcessingPayment(false);
      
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
    // Payment form is now handled by Square SDK - no manual reset needed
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
      clientPhone: phoneValidation?.e164 || formData.clientPhone || null, // Use E.164 format if validated
      appointmentDate: appointmentDateTime,
      notes: formData.notes || null,
      totalAmount: service.price,
      status: "pending"
    };

    createBookingMutation.mutate(bookingData);
  };

  const validatePhoneNumber = (phone: string) => {
    console.log('[Phone Validation] Input:', phone);
    
    if (!phone) {
      setPhoneValidation(null);
      return;
    }
    
    try {
      // Try parsePhoneNumberFromString which is more reliable
      const phoneNumber = parsePhoneNumberFromString(phone, 'US');
      console.log('[Phone Validation] Parsed phone:', phoneNumber);
      console.log('[Phone Validation] Is valid:', phoneNumber?.isValid());
      
      if (phoneNumber && phoneNumber.isValid()) {
        const formatted = phoneNumber.formatNational();
        const e164 = phoneNumber.format('E.164'); // Store E.164 format for submission
        console.log('[Phone Validation] SUCCESS - Formatted:', formatted, 'E.164:', e164);
        setPhoneValidation({ valid: true, message: `✓ ${formatted}`, e164: e164 });
      } else {
        console.log('[Phone Validation] FAILED - Invalid phone number, trying fallback validation');
        
        // Fallback validation for common US phone formats
        const phoneRegex = /^(\+1|1)?[\s\-\.]?(\(?[0-9]{3}\)?)?[\s\-\.]?[0-9]{3}[\s\-\.]?[0-9]{4}$/;
        const digitsOnly = phone.replace(/\D/g, '');
        
        if (phoneRegex.test(phone) && (digitsOnly.length === 10 || (digitsOnly.length === 11 && digitsOnly.startsWith('1')))) {
          const cleanPhone = digitsOnly.length === 11 ? digitsOnly.substring(1) : digitsOnly;
          const formatted = `(${cleanPhone.substring(0,3)}) ${cleanPhone.substring(3,6)}-${cleanPhone.substring(6)}`;
          console.log('[Phone Validation] SUCCESS - Fallback formatted:', formatted);
          setPhoneValidation({ valid: true, message: `✓ ${formatted}` });
        } else {
          setPhoneValidation({ valid: false, message: 'Please enter a valid phone number' });
        }
      }
    } catch (error) {
      console.log('[Phone Validation] ERROR:', error);
      
      // Fallback validation if libphonenumber-js fails completely
      const phoneRegex = /^(\+1|1)?[\s\-\.]?(\(?[0-9]{3}\)?)?[\s\-\.]?[0-9]{3}[\s\-\.]?[0-9]{4}$/;
      const digitsOnly = phone.replace(/\D/g, '');
      
      if (phoneRegex.test(phone) && (digitsOnly.length === 10 || (digitsOnly.length === 11 && digitsOnly.startsWith('1')))) {
        const cleanPhone = digitsOnly.length === 11 ? digitsOnly.substring(1) : digitsOnly;
        const formatted = `(${cleanPhone.substring(0,3)}) ${cleanPhone.substring(3,6)}-${cleanPhone.substring(6)}`;
        console.log('[Phone Validation] SUCCESS - Error fallback formatted:', formatted);
        setPhoneValidation({ valid: true, message: `✓ ${formatted}` });
      } else {
        setPhoneValidation({ valid: false, message: 'Invalid phone number format' });
      }
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: value,
      // Clear selected slot when date changes
      ...(field === 'appointmentDate' && { selectedSlot: null })
    }));
    
    // Validate phone number on change
    if (field === 'clientPhone') {
      validatePhoneNumber(value);
    }
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setFormData(prev => ({ ...prev, selectedSlot: slot }));
  };

  const handleCardTokenizeResponse = (token: any) => {
    if (!paymentMode) return;

    // Prevent multiple payment attempts - set processing state immediately
    if (processPaymentMutation.isPending || isProcessingPayment) {
      console.log('[Payment Debug] Payment already in progress, ignoring tokenization');
      return;
    }

    console.log('[Square SDK] Token received:', token);
    setIsProcessingPayment(true);
    
    processPaymentMutation.mutate({
      bookingId: paymentMode.bookingId,
      sourceId: token.token
    });
  };

  const handlePaymentError = (error: any) => {
    console.error('[Square SDK] Payment error:', error);
    toast({
      title: "Payment Error",
      description: error.message || "There was an error processing your payment.",
      variant: "destructive",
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

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-2 text-green-800 dark:text-green-200">
                <Shield className="h-4 w-4" />
                <span className="text-sm font-medium">Secure Payment - PCI Compliant</span>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Your payment is processed securely through Square. Card details never touch our servers.
              </p>
            </div>

            <div className="space-y-4">
              <PaymentForm
                applicationId={squareConfig?.applicationId || ""}
                locationId={squareConfig?.locationId || "sandbox-sq0idb-PoVFsyhHdJnLzPbhZzGQjQ"}
                cardTokenizeResponseReceived={handleCardTokenizeResponse}
                onError={handlePaymentError}
                createPaymentRequest={() => ({
                  countryCode: "US",
                  currencyCode: "USD",
                  total: {
                    amount: ((paymentMode?.amount || 0) / 100).toFixed(2),
                    label: paymentMode?.serviceName || "Service"
                  }
                })}
                formProps={{
                  focusStyle: "outline"
                }}
              >
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-card">
                    <SquareCreditCard 
                      includeInputLabels={true}
                      postalCode={true}
                      buttonProps={{
                        css: {
                          backgroundColor: "hsl(var(--primary))",
                          color: "hsl(var(--primary-foreground))",
                          fontSize: "16px",
                          borderRadius: "6px",
                          "&:hover": {
                            backgroundColor: "hsl(var(--primary) / 0.9)"
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </PaymentForm>

              <div className="flex items-center space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleBackToBooking}
                  disabled={processPaymentMutation.isPending}
                  data-testid="button-back-to-booking"
                >
                  ← Back to Booking
                </Button>
              </div>
            </div>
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
              placeholder="(555) 123-4567"
              value={formData.clientPhone}
              onChange={(e) => handleInputChange('clientPhone', e.target.value)}
              className={phoneValidation?.valid === false ? "border-destructive" : phoneValidation?.valid === true ? "border-green-500" : ""}
              data-testid="input-client-phone"
            />
            {phoneValidation && (
              <div className={`text-sm mt-1 flex items-center space-x-1 ${
                phoneValidation.valid ? 'text-green-600' : 'text-destructive'
              }`}>
                {phoneValidation.valid ? (
                  <CheckCircle className="h-3 w-3" />
                ) : (
                  <AlertCircle className="h-3 w-3" />
                )}
                <span>{phoneValidation.message}</span>
              </div>
            )}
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