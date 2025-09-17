import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import connectionArt from '@assets/generated_images/Abstract_couple_connection_artwork_6960c4ae.png';

export default function AboutPreview() {
  const handleLearnMore = () => {
    console.log('Learn more about Mariia clicked');
    // TODO: Navigate to full about page
  };

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Image */}
          <div className="order-2 lg:order-1">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <img
                  src={connectionArt}
                  alt="Artistic representation of connection and intimacy"
                  className="w-full h-80 lg:h-96 object-cover"
                  data-testid="img-connection-art"
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Content */}
          <div className="order-1 lg:order-2">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Why Intimacy Coaching Matters
            </h2>
            <div className="space-y-6 text-muted-foreground">
              <p className="text-lg leading-relaxed">
                Many relationships transform once partners learn how to truly give each other 
                what they need in the bedroom. Intimacy isn't just physical—it's an essential 
                part of joy, love, and fulfillment.
              </p>
              <p className="text-lg leading-relaxed">
                My coaching helps women connect with their bodies, build confidence, and 
                create harmony in their relationships. As a single mom and business owner, 
                I understand the challenges of balancing life, relationships, and self-growth.
              </p>
              <p className="text-lg leading-relaxed">
                I became an intimacy coach because I believe that when we feel truly connected 
                to ourselves and our partners, everything else flows with more ease and joy.
              </p>
            </div>
            <div className="mt-8">
              <Button 
                variant="outline" 
                size="lg"
                onClick={handleLearnMore}
                data-testid="button-learn-more-about"
              >
                Learn More About My Journey
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}