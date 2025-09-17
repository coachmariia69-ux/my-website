import ServiceCard from './ServiceCard';
import BookingModal from './BookingModal';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Service } from '@shared/schema';

export default function ServicesSection() {
  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  // TODO: Remove mock data fallback when API is fully working
  const mockServices = [
    {
      id: "1",
      title: "One-on-One Consultation",
      description: "Personalized guidance to help you rediscover intimacy and strengthen your relationship",
      price: 15000, // $150.00 in cents
      duration: 90,
      features: [
        "Private consultation session",
        "Personalized action plan", 
        "Follow-up resources",
        "Email support for 1 week"
      ],
      isPopular: true,
      isActive: true,
      createdAt: new Date(),
    },
    {
      id: "2",
      title: "Friday Group Events",
      description: "Join other women in a supportive environment to explore intimacy and connection",
      price: 4500, // $45.00 in cents
      duration: 120,
      features: [
        "Group discussion & activities",
        "Safe, supportive environment",
        "Light refreshments included",
        "Take-home resources"
      ],
      isPopular: false,
      isActive: true,
      createdAt: new Date(),
    },
    {
      id: "3",
      title: "Bachelorette Parties",
      description: "A fun, educational celebration focused on intimacy, connection, and empowerment",
      price: 35000, // $350.00 in cents
      duration: 180,
      features: [
        "Interactive workshops",
        "Games and activities",
        "Personalized advice",
        "Party favors included",
        "Up to 8 participants"
      ],
      isPopular: false,
      isActive: true,
      createdAt: new Date(),
    },
    {
      id: "4",
      title: "Birthday Celebrations",
      description: "Transform your special day into a journey of self-discovery and empowerment",
      price: 27500, // $275.00 in cents
      duration: 150,
      features: [
        "Customized experience",
        "Interactive sessions",
        "Celebratory atmosphere",
        "Take-home gifts",
        "Up to 6 participants"
      ],
      isPopular: false,
      isActive: true,
      createdAt: new Date(),
    }
  ];

  // Use real services if available, otherwise fall back to mock data
  const displayServices = services.length > 0 ? services : mockServices;

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const handleBookService = (service: Service) => {
    setSelectedService(service);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setSelectedService(null);
  };

  return (
    <>
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-card-foreground mb-4">
              My Services
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Whether you're seeking personal guidance, joining a group experience, or celebrating a special occasion, 
              I offer different ways to help you connect with yourself and strengthen your relationships.
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading services...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayServices.map((service, index) => (
                <ServiceCard
                  key={service.id || index}
                  title={service.title}
                  description={service.description}
                  price={typeof service.price === 'number' ? `$${(service.price / 100).toFixed(2)}` : service.price.toString()}
                  duration={typeof service.duration === 'number' ? `${service.duration} minutes` : service.duration}
                  features={Array.isArray(service.features) ? service.features : []}
                  isPopular={service.isPopular || false}
                  onBook={() => handleBookService(service)}
                />
              ))
            }
            </div>
          )}

          <div className="text-center mt-12">
            <p className="text-sm text-muted-foreground mb-4">
              Have questions or need a custom package?
            </p>
            <button 
              className="text-primary hover:text-primary/80 font-medium hover-elevate px-4 py-2 rounded-md"
              onClick={() => console.log('Contact clicked')}
              data-testid="button-contact-custom"
            >
              Contact me for a personalized consultation
            </button>
          </div>
        </div>
      </section>
      
      <BookingModal 
        service={selectedService}
        isOpen={isBookingModalOpen}
        onClose={closeBookingModal}
      />
    </>
  );
}