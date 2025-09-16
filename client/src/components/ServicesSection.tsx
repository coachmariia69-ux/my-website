import ServiceCard from './ServiceCard';

export default function ServicesSection() {
  // TODO: Remove mock data when connecting to real booking system
  const services = [
    {
      title: "One-on-One Consultation",
      description: "Personalized guidance to help you rediscover intimacy and strengthen your relationship",
      price: "$150",
      duration: "90 minutes",
      features: [
        "Private consultation session",
        "Personalized action plan", 
        "Follow-up resources",
        "Email support for 1 week"
      ],
      isPopular: true
    },
    {
      title: "Friday Group Events",
      description: "Join other women in a supportive environment to explore intimacy and connection",
      price: "$45",
      duration: "2 hours",
      features: [
        "Group discussion & activities",
        "Safe, supportive environment",
        "Light refreshments included",
        "Take-home resources"
      ]
    },
    {
      title: "Bachelorette Parties",
      description: "A fun, educational celebration focused on intimacy, connection, and empowerment",
      price: "$350",
      duration: "3 hours",
      features: [
        "Interactive workshops",
        "Games and activities",
        "Personalized advice",
        "Party favors included",
        "Up to 8 participants"
      ]
    },
    {
      title: "Birthday Celebrations",
      description: "Transform your special day into a journey of self-discovery and empowerment",
      price: "$275",
      duration: "2.5 hours",
      features: [
        "Customized experience",
        "Interactive sessions",
        "Celebratory atmosphere",
        "Take-home gifts",
        "Up to 6 participants"
      ]
    }
  ];

  const handleBookService = (serviceTitle: string) => {
    console.log(`Booking ${serviceTitle}`);
    // TODO: Connect to Square booking integration
  };

  return (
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <ServiceCard
              key={index}
              title={service.title}
              description={service.description}
              price={service.price}
              duration={service.duration}
              features={service.features}
              isPopular={service.isPopular}
              onBook={() => handleBookService(service.title)}
            />
          ))}
        </div>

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
  );
}