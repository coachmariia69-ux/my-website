import { Card, CardContent } from '@/components/ui/card';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function ContactSection() {
  return (
    <section id="contact" className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            Ready to Connect?
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            I'm here to help you on your journey. Whether you have questions about my services or want to create 
            something custom for your special occasion, let's start the conversation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-serif font-semibold mb-6 text-foreground">
                Get in Touch
              </h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-rose-100 dark:bg-rose-900/30 p-3 rounded-lg">
                    <Phone className="h-6 w-6 text-rose-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Phone</h4>
                    <p className="text-muted-foreground">Call or text for questions</p>
                    <a 
                      href="tel:+1234567890" 
                      className="text-rose-600 hover:text-rose-700 font-medium"
                    >
                      (555) 123-4567
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-rose-100 dark:bg-rose-900/30 p-3 rounded-lg">
                    <Mail className="h-6 w-6 text-rose-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Email</h4>
                    <p className="text-muted-foreground">Best for detailed inquiries</p>
                    <a 
                      href="mailto:hello@mariiacoaching.com" 
                      className="text-rose-600 hover:text-rose-700 font-medium"
                    >
                      hello@mariiacoaching.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-rose-100 dark:bg-rose-900/30 p-3 rounded-lg">
                    <MapPin className="h-6 w-6 text-rose-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Location</h4>
                    <p className="text-muted-foreground">Serving the greater area</p>
                    <p className="text-muted-foreground">Miami, FL</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-rose-100 dark:bg-rose-900/30 p-3 rounded-lg">
                    <Clock className="h-6 w-6 text-rose-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Response Time</h4>
                    <p className="text-muted-foreground">I typically respond within 24 hours</p>
                    <p className="text-muted-foreground">Monday - Friday: 9am - 6pm</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <Card className="h-fit">
            <CardContent className="p-8">
              <h3 className="text-2xl font-serif font-semibold mb-6 text-foreground">
                Send Me a Message
              </h3>
              <form className="space-y-6" onSubmit={(e) => {
                e.preventDefault();
                // For now, just show an alert - you can implement actual form submission later
                alert('Thank you for your message! I\'ll get back to you within 24 hours.');
              }}>
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-rose-600 focus:border-transparent bg-background text-foreground"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-rose-600 focus:border-transparent bg-background text-foreground"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label htmlFor="service" className="block text-sm font-medium text-foreground mb-2">
                    Service Interest
                  </label>
                  <select
                    id="service"
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-rose-600 focus:border-transparent bg-background text-foreground"
                  >
                    <option value="">Select a service (optional)</option>
                    <option value="bachelorette">Bachelorette Parties</option>
                    <option value="birthday">Birthday Celebrations</option>
                    <option value="girls-night">Girls Night</option>
                    <option value="friday-group">Friday Group Events</option>
                    <option value="consultation">One-on-One Consultation</option>
                    <option value="kegel-training">Online Kegel Training</option>
                    <option value="custom">Custom Package</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-rose-600 focus:border-transparent bg-background text-foreground resize-vertical"
                    placeholder="Tell me about what you're looking for, your event details, or any questions you have..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-medium py-3 px-6 rounded-lg transition-colors hover-elevate"
                >
                  Send Message
                </button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Additional Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 p-8 rounded-xl border border-rose-200 dark:border-rose-800">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Not Sure Which Service is Right for You?
            </h3>
            <p className="text-muted-foreground mb-4 max-w-2xl mx-auto">
              Every woman's journey is different. Let's have a conversation about your goals and I'll help you 
              choose the perfect experience - or we can create something completely unique together.
            </p>
            <a 
              href="tel:+1234567890"
              className="inline-flex items-center bg-rose-600 hover:bg-rose-700 text-white font-medium px-6 py-3 rounded-lg transition-colors hover-elevate"
            >
              <Phone className="h-4 w-4 mr-2" />
              Call for a Free Consultation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}