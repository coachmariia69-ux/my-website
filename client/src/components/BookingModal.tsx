import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar, Clock, DollarSign, AlertCircle } from 'lucide-react';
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

export default function BookingModal({ service, isOpen, onClose }: BookingModalProps) {
  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    appointmentDate: '',
    selectedSlot: null as TimeSlot | null,
    notes: ''
  });
  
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
      toast({
        title: "Booking Created!",
        description: `Your ${service?.title} appointment has been scheduled. You'll receive a confirmation email shortly.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/availability/slots'] });
      onClose();
      resetForm();
      
      // TODO: Redirect to payment page or show payment form
      console.log('Booking created, redirect to payment:', booking.id);
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Unable to create booking. Please try again.",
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

  if (!service) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-primary" />
            <span>Book {service.title}</span>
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
      </DialogContent>
    </Dialog>
  );
}