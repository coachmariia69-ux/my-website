import { useState } from 'react';
import ServiceCard from './ServiceCard';
import ContactModal from './ContactModal';

export default function ServicesSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  // Your beautiful services with descriptions and pricing
  const services = [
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

  const handleContactClick = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setIsModalOpen(true);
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                price={service.price}
                duration={service.duration}
                features={service.features}
                isPopular={service.isPopular}
                onContact={() => handleContactClick(service.title)}
              />
            ))}
          </div>

          <div className="text-center mt-16">
            <div className="bg-accent/50 p-8 rounded-xl border border-accent">
              <h3 className="text-xl font-semibold text-card-foreground mb-3">
                Ready to Begin Your Journey?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Every woman's journey is unique. Let's discuss which service would be the perfect fit for you, 
                or create something completely custom for your special occasion.
              </p>
              <button 
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 py-3 rounded-lg transition-colors hover-elevate"
                onClick={() => handleContactClick('General Inquiry')}
                data-testid="button-contact-main"
              >
                Get in Touch
              </button>
            </div>
          </div>
        </div>
      </section>

      <ContactModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        serviceTitle={selectedService}
      />
    </>
  );
}