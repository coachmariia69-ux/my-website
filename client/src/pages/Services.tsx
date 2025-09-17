import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Clock, Heart } from 'lucide-react';

interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  duration: number;
  features: string[];
  isPopular?: boolean;
  isActive: boolean;
}

export default function Services() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const { data: services = [], isLoading, error } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  const handleBookService = (serviceId: string) => {
    setSelectedService(serviceId);
    console.log('Booking service:', serviceId);
    // TODO: Implement booking flow
  };

  const formatPrice = (priceInCents: number) => {
    if (priceInCents === 0) return 'Contact for pricing';
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD' 
    }).format(priceInCents / 100);
  };

  const formatDuration = (duration: number) => {
    return duration === 60 ? '1 hour' : `${duration} minutes`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-muted rounded w-96 mx-auto mb-8"></div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded mb-4"></div>
                    <div className="h-8 bg-muted rounded w-24"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
              Unable to Load Services
            </h2>
            <p className="text-muted-foreground mb-8">
              We're having trouble connecting to our services. Please contact Mariia directly for booking and pricing information.
            </p>
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
              <Button asChild data-testid="button-call-mariia">
                <a href="tel:+17542801469">Call (754) 280-1469</a>
              </Button>
              <Button variant="outline" asChild data-testid="button-email-mariia">
                <a href="mailto:coachmariia69@gmail.com">Email Mariia</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-16 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
            Intimacy Coaching Services
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Transform your relationships through personalized intimacy coaching. 
            Each session is designed to help you reconnect with yourself and your partner.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
                Services Coming Soon
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Mariia is currently setting up her service offerings. 
                In the meantime, please reach out directly to discuss your needs and schedule a consultation.
              </p>
              <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
                <Button size="lg" asChild data-testid="button-contact-consultation">
                  <a href="mailto:coachmariia69@gmail.com?subject=Consultation Request">
                    Schedule Consultation
                  </a>
                </Button>
                <Button variant="outline" size="lg" asChild data-testid="button-call-consultation">
                  <a href="tel:+17542801469">Call (754) 280-1469</a>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.filter(service => service.isActive).map((service) => (
                <Card 
                  key={service.id} 
                  className={`relative hover-elevate ${service.isPopular ? 'ring-2 ring-primary' : ''}`}
                  data-testid={`card-service-${service.id}`}
                >
                  {service.isPopular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary" data-testid="badge-popular">
                      <Star className="w-3 h-3 mr-1" />
                      Most Popular
                    </Badge>
                  )}
                  
                  <CardHeader>
                    <CardTitle className="text-xl font-serif" data-testid={`text-service-title-${service.id}`}>
                      {service.title}
                    </CardTitle>
                    <CardDescription data-testid={`text-service-description-${service.id}`}>
                      {service.description}
                    </CardDescription>
                    <div className="flex items-center justify-between pt-2">
                      <div className="text-2xl font-bold text-primary" data-testid={`text-service-price-${service.id}`}>
                        {formatPrice(service.price)}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground" data-testid={`text-service-duration-${service.id}`}>
                        <Clock className="w-4 h-4 mr-1" />
                        {formatDuration(service.duration)}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <ul className="space-y-2">
                      {service.features.map((feature, index) => (
                        <li key={index} className="flex items-start text-sm" data-testid={`text-service-feature-${service.id}-${index}`}>
                          <Check className="w-4 h-4 text-primary mt-0.5 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter>
                    <Button 
                      className="w-full" 
                      variant={service.isPopular ? "default" : "outline"}
                      onClick={() => handleBookService(service.id)}
                      data-testid={`button-book-service-${service.id}`}
                    >
                      Book This Service
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {/* Contact CTA */}
          <div className="mt-16 text-center">
            <div className="bg-accent/50 rounded-lg p-8 max-w-4xl mx-auto">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
                Have Questions About Which Service Is Right for You?
              </h2>
              <p className="text-muted-foreground mb-6">
                Every journey is unique. Let's discuss your specific needs and find the perfect approach for your growth.
              </p>
              <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
                <Button size="lg" asChild data-testid="button-free-consultation">
                  <a href="mailto:coachmariia69@gmail.com?subject=Free Consultation Request">
                    Schedule Free Consultation
                  </a>
                </Button>
                <Button variant="outline" size="lg" asChild data-testid="button-call-questions">
                  <a href="tel:+17542801469">Call with Questions</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}