import { Button } from '@/components/ui/button';
import TestimonialCard from './TestimonialCard';

export default function TestimonialsSection() {
  // TODO: Remove mock testimonials when connecting to real data
  const testimonials = [
    {
      name: "Sarah M.",
      text: "Mariia helped me rediscover confidence and joy in my relationship. Her gentle approach and practical guidance made all the difference.",
      rating: 5,
      initials: "SM"
    },
    {
      name: "Jessica L.",
      text: "The Friday group events are amazing! Such a safe space to explore and learn with other women. I look forward to them every week.",
      rating: 5,
      initials: "JL"
    },
    {
      name: "Amanda R.",
      text: "My bachelorette party with Mariia was unforgettable. Educational, fun, and empowering - exactly what I wanted for my special day.",
      rating: 5,
      initials: "AR"
    }
  ];

  const handleBookConsultation = () => {
    console.log('Book consultation from testimonials clicked');
    // TODO: Connect to Square booking integration
  };

  return (
    <section className="py-16 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-card-foreground mb-4">
            What My Clients Say
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real stories from women who have transformed their relationships and 
            rediscovered joy through intimacy coaching.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={index}
              name={testimonial.name}
              text={testimonial.text}
              rating={testimonial.rating}
              initials={testimonial.initials}
            />
          ))}
        </div>

        <div className="text-center">
          <h3 className="text-2xl font-serif font-semibold text-card-foreground mb-4">
            Ready to Transform Your Relationship?
          </h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Take the first step towards rediscovering connection, confidence, and joy. 
            Book your personalized consultation today.
          </p>
          <Button 
            size="lg" 
            onClick={handleBookConsultation}
            className="px-8 py-3"
            data-testid="button-book-consultation-testimonials"
          >
            Book Your Consultation
          </Button>
        </div>
      </div>
    </section>
  );
}