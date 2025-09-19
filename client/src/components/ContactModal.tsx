import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceTitle: string;
}

export default function ContactModal({ isOpen, onClose, serviceTitle }: ContactModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
    preferredTime: '',
    message: ''
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create email content
    const emailSubject = `${serviceTitle} - Inquiry from ${formData.name}`;
    const emailBody = `
Service Interest: ${serviceTitle}

Contact Information:
Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone}

Preferred Date: ${formData.preferredDate}
Preferred Time: ${formData.preferredTime}

Message:
${formData.message}
    `.trim();

    // Create mailto link
    const mailtoLink = `mailto:mariiainnerglow@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    // Open email client
    window.location.href = mailtoLink;

    // Show success message
    toast({
      title: "Email client opened!",
      description: "Your email client should open with the pre-filled message. Please send when ready.",
    });

    // Reset form and close modal
    setFormData({
      name: '',
      email: '',
      phone: '',
      preferredDate: '',
      preferredTime: '',
      message: ''
    });
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto" data-testid="modal-contact">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif text-center" data-testid="text-modal-title">
            Contact Me About {serviceTitle}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium">
                Your Name *
              </Label>
              <Input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="mt-1"
                data-testid="input-contact-name"
              />
            </div>

            <div>
              <Label htmlFor="phone" className="text-sm font-medium">
                Phone Number
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="(555) 123-4567"
                className="mt-1"
                data-testid="input-contact-phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address *
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@example.com"
              className="mt-1"
              data-testid="input-contact-email"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="preferredDate" className="text-sm font-medium">
                Preferred Date
              </Label>
              <Input
                id="preferredDate"
                name="preferredDate"
                type="date"
                value={formData.preferredDate}
                onChange={handleChange}
                className="mt-1"
                data-testid="input-contact-date"
              />
            </div>

            <div>
              <Label htmlFor="preferredTime" className="text-sm font-medium">
                Preferred Time
              </Label>
              <Input
                id="preferredTime"
                name="preferredTime"
                type="time"
                value={formData.preferredTime}
                onChange={handleChange}
                className="mt-1"
                data-testid="input-contact-time"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="message" className="text-sm font-medium">
              Tell me about your event or questions
            </Label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Describe your event, special requests, group size, location preferences, or any questions you have..."
              className="mt-1 min-h-[100px]"
              data-testid="input-contact-message"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-contact-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              data-testid="button-contact-submit"
            >
              Send Message
            </Button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg border">
          <p className="text-sm text-muted-foreground text-center">
            <strong>Questions?</strong> Call or text me directly at{' '}
            <a href="tel:+17542801469" className="text-primary hover:underline font-medium">
              (754) 280-1469
            </a>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}