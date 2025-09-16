import { Button } from '@/components/ui/button';
import heroBackground from '@assets/generated_images/Soft_wellness_hero_background_5bd250c0.png';
import mariiPhoto from '@assets/generated_images/Professional_intimacy_coach_portrait_26f1ee08.png';

export default function Hero() {
  const handleBookConsultation = () => {
    console.log('Book consultation clicked');
    // TODO: Connect to Square booking integration
  };

  const handleLearnMore = () => {
    console.log('Learn more clicked');
    // TODO: Navigate to about section
  };

  return (
    <section 
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight mb-6">
              Rediscover
              <span className="text-primary block">Connection & Joy</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-8 leading-relaxed">
              Hi, I'm Mariia — a certified intimacy coach helping women and couples 
              create deeper connections and lasting harmony in their relationships.
            </p>
            <p className="text-lg text-gray-300 mb-10">
              When we feel truly connected to ourselves and our partners, 
              everything else flows with more ease and joy.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                size="lg" 
                onClick={handleBookConsultation}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg"
                data-testid="button-book-consultation"
              >
                Book Your Consultation
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={handleLearnMore}
                className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8 py-3 text-lg"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>

          {/* Right Column - Photo */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="w-80 h-96 md:w-96 md:h-[480px] rounded-lg overflow-hidden shadow-2xl">
                <img
                  src={mariiPhoto}
                  alt="Mariia - Intimacy Coach"
                  className="w-full h-full object-cover"
                  data-testid="img-mariia-portrait"
                />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-xl"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}