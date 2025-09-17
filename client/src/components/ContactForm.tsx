import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { InsertContact } from '@shared/schema';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const { toast } = useToast();

  const contactMutation = useMutation({
    mutationFn: async (contactData: InsertContact) => {
      return await apiRequest('/api/contact', 'POST', contactData);
    },
    onSuccess: (response) => {
      toast({
        title: "Message Sent!",
        description: response.message || "Thank you for your message! I'll get back to you soon.",
      });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send",
        description: error.message || "Unable to send your message. Please try again or contact me directly.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const contactData: InsertContact = {
      name: formData.name,
      email: formData.email,
      subject: formData.subject || null,
      message: formData.message,
    };

    contactMutation.mutate(contactData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleWhatsApp = () => {
    console.log('WhatsApp contact clicked');
    // TODO: Connect to actual WhatsApp link with your business number
    window.open('https://wa.me/1234567890?text=Hi%20Mariia%2C%20I%27d%20like%20to%20learn%20more%20about%20your%20intimacy%20coaching%20services.', '_blank');
  };

  const handleEmail = () => {
    console.log('Direct email clicked');
    window.location.href = 'mailto:mariia@example.com?subject=Intimacy Coaching Inquiry';
  };

  const handlePhone = () => {
    console.log('Phone contact clicked');
    window.location.href = 'tel:+1234567890';
  };

  return (
    <section className="py-16 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            Get in Touch
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ready to begin your journey toward deeper connection and joy? 
            I'd love to hear from you and answer any questions you might have.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card>
            <CardHeader>
              <CardTitle>Send Me a Message</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      data-testid="input-contact-email"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                    placeholder="What would you like to discuss?"
                    data-testid="input-contact-subject"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    placeholder="Tell me how I can help you..."
                    rows={5}
                    required
                    data-testid="textarea-contact-message"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={contactMutation.isPending}
                  data-testid="button-send-message"
                >
                  {contactMutation.isPending ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Other Ways to Connect</h3>
                <div className="space-y-4">
                  <button
                    onClick={handleWhatsApp}
                    className="flex items-center space-x-3 w-full p-3 rounded-md hover-elevate text-left"
                    data-testid="button-whatsapp"
                  >
                    <MessageSquare className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">WhatsApp</div>
                      <div className="text-sm text-muted-foreground">
                        Quick and easy messaging
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={handleEmail}
                    className="flex items-center space-x-3 w-full p-3 rounded-md hover-elevate text-left"
                    data-testid="button-direct-email"
                  >
                    <Mail className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Direct Email</div>
                      <div className="text-sm text-muted-foreground">
                        mariia@example.com
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={handlePhone}
                    className="flex items-center space-x-3 w-full p-3 rounded-md hover-elevate text-left"
                    data-testid="button-phone"
                  >
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Phone</div>
                      <div className="text-sm text-muted-foreground">
                        Schedule a quick call
                      </div>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">What to Expect</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    I personally read and respond to every message within 24 hours.
                  </p>
                  <p>
                    Whether you're curious about a specific service, want to discuss your needs, 
                    or simply have questions about intimacy coaching, I'm here to help.
                  </p>
                  <p>
                    All conversations are completely confidential and judgment-free.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}