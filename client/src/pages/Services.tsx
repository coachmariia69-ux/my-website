import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Clock, Heart } from 'lucide-react';

interface Service {
  id: string;
  title: string;
  description: string;
  price: string;
  duration: string;
  features: string[];
  isPopular?: boolean;
}

export default function Services() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  // Use the same service data as the homepage
  const services: Service[] = [
    {
      id: "bachelorette",
      title: "Bachelorette Parties",
      description: "A fun, educational celebration focused on intimacy, connection, and empowerment.",
      duration: "2 hours",
      price: "from $650.00",
      features: [
        "Interactive workshops",
        "Games and activities", 
        "Personalized advice",
        "Party favors included",
        "Up to 8 participants",
        "*Additional participants for an extra fee (please contact)"
      ],
      isPopular: true
    },
    {
      id: "birthday",
      title: "Birthday Celebrations",
      description: "Transform your special day into a journey of self-discovery and empowerment.",
      duration: "2 hours", 
      price: "from $600.00",
      features: [
        "Customized experience",
        "Interactive sessions",
        "Celebratory atmosphere", 
        "Take-home gifts",
        "Up to 6 participants",
        "*Additional participants for an extra fee (please contact)"
      ],
      isPopular: false
    },
    {
      id: "girls-night",
      title: "Girls Night",
      description: "Turn an ordinary night into something extraordinary. Gather your girlfriends for a cozy, laughter-filled evening where we mix learning, games, and connection for a night you won't forget.",
      duration: "1 hour",
      price: "from $350",
      features: [
        "Fun group activities and games",
        "Guided discussions on intimacy and self-discovery", 
        "Relaxed, celebratory atmosphere",
        "Take-home resources",
        "Up to 6 participants",
        "*Additional participants for an extra fee (please contact)"
      ],
      isPopular: false
    },
    {
      id: "friday-group",
      title: "Friday Group Events", 
      description: "Join other women in a supportive environment to explore intimacy and connection.",
      duration: "1.5 hours",
      price: "from $45.00",
      features: [
        "Group discussion & activities",
        "Safe, supportive environment",
        "Light refreshments included", 
        "Take-home resources"
      ],
      isPopular: false
    },
    {
      id: "consultation", 
      title: "One-on-One Consultation",
      description: "Personalized guidance to help you rediscover intimacy and strengthen your relationship.",
      duration: "1 hour",
      price: "$150",
      features: [
        "Private consultation session",
        "Personalized action plan",
        "Follow-up resources"
      ],
      isPopular: false
    },
    {
      id: "kegel-training",
      title: "Online Kegel Training", 
      description: "A guided online program to strengthen your pelvic floor, enhance intimacy, and boost confidence.",
      duration: "1 hour",
      price: "$60",
      features: [
        "Live online training session",
        "Tailored exercises for your level", 
        "Progress tracking & improvement plan"
      ],
      isPopular: false
    },
    {
      id: "custom",
      title: "Custom Package",
      description: "Every situation is unique. Let's create something special that's perfectly tailored to your needs and occasion.",
      duration: "Varies",
      price: "Contact for pricing",
      features: [
        "Completely customized experience",
        "Flexible scheduling",
        "Tailored to your specific needs",
        "Perfect for unique celebrations"
      ],
      isPopular: false
    }
  ];

  const handleContactService = (serviceTitle: string) => {
    // Create mailto link for contacting about specific service
    const emailSubject = `${serviceTitle} - Service Inquiry`;
    const emailBody = `Hi Mariia,

I'm interested in learning more about your ${serviceTitle} service.

Could you please provide more details about:
- Pricing and packages available
- Scheduling options
- What to expect during the session

I'd love to discuss how this service might be right for me.

Thank you!`;

    const mailtoLink = `mailto:mariiainnerglow@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoLink;
  };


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
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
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
                        {service.price}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground" data-testid={`text-service-duration-${service.id}`}>
                        <Clock className="w-4 h-4 mr-1" />
                        {service.duration}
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
                      onClick={() => handleContactService(service.title)}
                      data-testid={`button-contact-service-${service.id}`}
                    >
                      Contact Me
                    </Button>
                  </CardFooter>
                </Card>
              ))}
          </div>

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
                  <a href="mailto:mariiainnerglow@gmail.com?subject=Free Consultation Request">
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