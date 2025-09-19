import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Star, Award, Users, Phone, Mail } from 'lucide-react';
import mariiPhoto from '@assets/My image_1758130491503.jpg';

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="order-2 lg:order-1">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
                Meet Mariia
              </h1>
              <h2 className="text-xl text-primary font-medium mb-6">
                Certified Intimacy Coach & Relationship Specialist
              </h2>
              <div className="space-y-6 text-muted-foreground">
                <p className="text-lg leading-relaxed">
                  As a single mom and business owner, I understand the complexities of modern relationships 
                  and the challenges women face in maintaining intimacy while balancing life's demands.
                </p>
                <p className="text-lg leading-relaxed">
                  My journey into intimacy coaching began from my own experiences of transformation. 
                  I discovered that when we feel truly connected to ourselves and our partners, 
                  everything else flows with more ease and joy.
                </p>
                <p className="text-lg leading-relaxed">
                  Today, I help women and couples rediscover their passion, build deeper connections, 
                  and create lasting harmony in their relationships through personalized coaching 
                  and supportive group experiences.
                </p>
              </div>
              <div className="mt-8 space-y-4 sm:space-y-0 sm:space-x-4 sm:flex">
                <Button size="lg" asChild data-testid="button-schedule-consultation">
                  <a href="mailto:mariiainnerglow@gmail.com?subject=Consultation Request">
                    Schedule Free Consultation
                  </a>
                </Button>
                <Button variant="outline" size="lg" asChild data-testid="button-call-mariia">
                  <a href="tel:+17542801469">Call (754) 280-1469</a>
                </Button>
              </div>
            </div>

            {/* Photo */}
            <div className="order-1 lg:order-2">
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <img
                    src={mariiPhoto}
                    alt="Mariia - Certified Intimacy Coach"
                    className="w-full h-96 lg:h-[500px] object-cover"
                    data-testid="img-mariia-about"
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Credentials & Certifications */}
      <section className="py-16 bg-accent/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Professional Training & Certifications
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              My commitment to excellence drives me to continuously expand my knowledge and skills 
              in intimacy coaching and relationship therapy.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="text-center hover-elevate" data-testid="card-certification-intimacy">
              <CardHeader>
                <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-xl font-serif">Certified Intimacy Coach</CardTitle>
                <CardDescription>
                  Professional certification in intimacy and relationship coaching
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover-elevate" data-testid="card-certification-relationships">
              <CardHeader>
                <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-xl font-serif">Relationship Specialist</CardTitle>
                <CardDescription>
                  Specialized training in couple's therapy and relationship dynamics
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover-elevate" data-testid="card-certification-empowerment">
              <CardHeader>
                <Star className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-xl font-serif">Women's Empowerment</CardTitle>
                <CardDescription>
                  Focus on female empowerment and self-confidence building
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* My Approach */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              My Coaching Approach
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Every person and relationship is unique. I believe in creating personalized approaches 
              that honor your individual journey while providing practical tools for lasting change.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-serif font-bold text-foreground mb-6">
                What Makes My Approach Different
              </h3>
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-4 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Judgment-Free Zone</h4>
                    <p className="text-muted-foreground">
                      A safe space where you can explore your desires and challenges without fear of judgment.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-4 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Practical Tools</h4>
                    <p className="text-muted-foreground">
                      Real techniques you can implement immediately to improve intimacy and communication.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-4 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Holistic Perspective</h4>
                    <p className="text-muted-foreground">
                      Addressing emotional, physical, and spiritual aspects of intimacy for complete healing.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-4 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Ongoing Support</h4>
                    <p className="text-muted-foreground">
                      Continuous guidance through your transformation journey, not just one-time sessions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <Card className="p-6 bg-primary/5 border-primary/20">
                <h4 className="font-serif text-lg font-semibold text-foreground mb-3">
                  "Intimacy isn't just physical—it's the foundation of joy, love, and fulfillment in relationships."
                </h4>
                <p className="text-sm text-muted-foreground">- Mariia</p>
              </Card>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-accent/30 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary mb-1" data-testid="stat-clients">50+</div>
                  <div className="text-sm text-muted-foreground">Women Empowered</div>
                </div>
                <div className="bg-accent/30 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary mb-1" data-testid="stat-couples">25+</div>
                  <div className="text-sm text-muted-foreground">Couples Transformed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Story */}
      <section className="py-16 bg-accent/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              My Personal Journey
            </h2>
            <p className="text-lg text-muted-foreground">
              Understanding comes from experience, and healing comes from shared vulnerability.
            </p>
          </div>

          <div className="space-y-8 text-muted-foreground">
            <p className="text-lg leading-relaxed">
              Like many women, I've navigated the complexities of relationships, motherhood, and personal growth. 
              As a single mom building my own business, I understand firsthand the challenges of maintaining 
              intimacy while juggling life's endless responsibilities.
            </p>

            <p className="text-lg leading-relaxed">
              My own transformation began when I realized that true intimacy starts with self-acceptance and 
              self-love. This revelation led me to pursue professional training in intimacy coaching, 
              not just to heal myself, but to help other women discover their own path to fulfillment.
            </p>

            <p className="text-lg leading-relaxed">
              Today, I'm passionate about helping women reconnect with their authentic selves and create 
              relationships that nourish their souls. Whether you're single and exploring self-love, 
              in a relationship seeking deeper connection, or a fellow single mom balancing it all, 
              I'm here to support your journey.
            </p>

            <div className="text-center mt-12">
              <div className="inline-flex items-center space-x-2 bg-primary/10 px-6 py-3 rounded-full">
                <Heart className="h-5 w-5 text-primary" />
                <span className="font-medium text-primary">
                  "When we feel truly connected to ourselves and our partners, everything flows with more ease and joy."
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Let's have a conversation about your goals and how I can support you in creating 
            the intimate, fulfilling relationship you deserve.
          </p>
          
          <div className="space-y-6">
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
              <Button size="lg" asChild data-testid="button-free-consultation-about">
                <a href="mailto:mariiainnerglow@gmail.com?subject=Free Consultation - About Mariia">
                  <Mail className="w-4 h-4 mr-2" />
                  Schedule Free Consultation
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild data-testid="button-call-about">
                <a href="tel:+17542801469">
                  <Phone className="w-4 h-4 mr-2" />
                  Call (754) 280-1469
                </a>
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              All consultations are confidential and judgment-free.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}