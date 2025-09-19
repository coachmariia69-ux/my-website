import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Users, Heart, Mail, Phone } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  location: string;
  capacity: number;
  currentAttendees: number;
  price: number;
  isActive: boolean;
  type: 'workshop' | 'group_session' | 'webinar';
}

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  // For now, we'll use mock data since events aren't in Square
  const mockEvents: Event[] = [
    {
      id: 'friday-group-1',
      title: 'Friday Group Session: Building Intimacy',
      description: 'Join other women in a supportive environment to explore intimacy, build confidence, and share experiences. This weekly group provides a safe space for growth and connection.',
      date: '2025-01-17',
      time: '7:00 PM',
      duration: 90,
      location: 'Virtual (Zoom)',
      capacity: 8,
      currentAttendees: 5,
      price: 4500, // $45
      isActive: true,
      type: 'group_session'
    },
    {
      id: 'workshop-relationship-harmony',
      title: 'Couples Workshop: Creating Relationship Harmony',
      description: 'A transformative workshop for couples ready to deepen their connection and intimacy. Learn communication techniques, intimacy exercises, and tools for lasting harmony.',
      date: '2025-01-25',
      time: '2:00 PM',
      duration: 180,
      location: 'Miami, FL (Address provided upon booking)',
      capacity: 6,
      currentAttendees: 2,
      price: 15000, // $150 per couple
      isActive: true,
      type: 'workshop'
    },
    {
      id: 'webinar-single-mom-empowerment',
      title: 'Webinar: Single Mom Empowerment & Self-Love',
      description: 'A special session for single mothers focusing on self-care, personal empowerment, and maintaining healthy relationships while balancing motherhood.',
      date: '2025-01-31',
      time: '8:00 PM',
      duration: 60,
      location: 'Virtual (Zoom)',
      capacity: 25,
      currentAttendees: 12,
      price: 2500, // $25
      isActive: true,
      type: 'webinar'
    }
  ];

  const handleContactEvent = (eventTitle: string) => {
    // Create mailto link for contacting about specific event
    const emailSubject = `${eventTitle} - Event Registration Inquiry`;
    const emailBody = `Hi Mariia,

I'm interested in registering for the following event:
${eventTitle}

Could you please provide more details about:
- Registration process
- What to expect during the event
- Any preparation needed
- Payment options

I'd love to join this session and learn more about the experience.

Thank you!`;

    const mailtoLink = `mailto:coachmariia69@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoLink;
  };

  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD' 
    }).format(priceInCents / 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getEventTypeColor = (type: Event['type']) => {
    switch (type) {
      case 'group_session': return 'bg-primary';
      case 'workshop': return 'bg-secondary';
      case 'webinar': return 'bg-accent';
      default: return 'bg-primary';
    }
  };

  const getEventTypeLabel = (type: Event['type']) => {
    switch (type) {
      case 'group_session': return 'Group Session';
      case 'workshop': return 'Workshop';
      case 'webinar': return 'Webinar';
      default: return 'Event';
    }
  };

  const availableEvents = mockEvents.filter(event => event.isActive);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-16 bg-gradient-to-r from-secondary/10 to-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
            Events & Workshops
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Join Mariia and other women on the journey of self-discovery and relationship growth. 
            Connect with like-minded individuals in supportive group settings.
          </p>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {availableEvents.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
                No Upcoming Events
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                New events and workshops are being planned! 
                Contact Mariia to be notified about upcoming sessions or to request a specific topic.
              </p>
              <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
                <Button size="lg" asChild data-testid="button-notify-events">
                  <a href="mailto:coachmariia69@gmail.com?subject=Event Notifications Request">
                    Get Event Updates
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {availableEvents.map((event) => (
                <Card 
                  key={event.id} 
                  className="hover-elevate"
                  data-testid={`card-event-${event.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getEventTypeColor(event.type)} data-testid={`badge-event-type-${event.id}`}>
                        {getEventTypeLabel(event.type)}
                      </Badge>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary" data-testid={`text-event-price-${event.id}`}>
                          {formatPrice(event.price)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {event.type === 'workshop' && event.title.includes('Couples') ? 'per couple' : 'per person'}
                        </div>
                      </div>
                    </div>
                    
                    <CardTitle className="text-xl font-serif leading-tight" data-testid={`text-event-title-${event.id}`}>
                      {event.title}
                    </CardTitle>
                    
                    <CardDescription data-testid={`text-event-description-${event.id}`}>
                      {event.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Date & Time */}
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-2 text-primary" />
                      <span data-testid={`text-event-date-${event.id}`}>
                        {formatDate(event.date)}
                      </span>
                    </div>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="w-4 h-4 mr-2 text-primary" />
                      <span data-testid={`text-event-time-${event.id}`}>
                        {event.time} ({event.duration} minutes)
                      </span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-2 text-primary" />
                      <span data-testid={`text-event-location-${event.id}`}>
                        {event.location}
                      </span>
                    </div>

                    {/* Capacity */}
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="w-4 h-4 mr-2 text-primary" />
                      <span data-testid={`text-event-capacity-${event.id}`}>
                        {event.currentAttendees}/{event.capacity} attendees
                      </span>
                      {event.currentAttendees >= event.capacity && (
                        <Badge variant="secondary" className="ml-2">Full</Badge>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter>
                    <Button 
                      className="w-full" 
                      onClick={() => handleContactEvent(event.title)}
                      data-testid={`button-contact-event-${event.id}`}
                    >
                      Contact to Register
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {/* Friday Group Sessions Info */}
          <div className="mt-16">
            <Card className="bg-gradient-to-r from-primary/5 to-secondary/5">
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
                    Join Our Friday Group Sessions
                  </h2>
                  <p className="text-muted-foreground max-w-3xl mx-auto">
                    Every Friday evening, women gather virtually to support each other's journey toward 
                    greater intimacy and self-confidence. These sessions provide a safe, judgment-free 
                    space to share, learn, and grow together.
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div>
                    <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h3 className="font-semibold text-foreground mb-2">Small Groups</h3>
                    <p className="text-sm text-muted-foreground">
                      Limited to 8 women for intimate, meaningful connections
                    </p>
                  </div>
                  <div>
                    <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h3 className="font-semibold text-foreground mb-2">Weekly Sessions</h3>
                    <p className="text-sm text-muted-foreground">
                      Every Friday 7:00 PM EST, 90 minutes of focused growth
                    </p>
                  </div>
                  <div>
                    <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h3 className="font-semibold text-foreground mb-2">Safe Space</h3>
                    <p className="text-sm text-muted-foreground">
                      Confidential, supportive environment for honest sharing
                    </p>
                  </div>
                </div>

                <div className="mt-8 text-center">
                  <Button size="lg" asChild data-testid="button-friday-group-info">
                    <a href="mailto:coachmariia69@gmail.com?subject=Friday Group Sessions - More Info">
                      Learn More About Friday Groups
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact CTA */}
          <div className="mt-16 text-center">
            <div className="bg-accent/50 rounded-lg p-8 max-w-4xl mx-auto">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
                Want to Host a Private Workshop?
              </h2>
              <p className="text-muted-foreground mb-6">
                Mariia offers private workshops for couples, friend groups, or organizations. 
                Create a customized experience for your specific needs and schedule.
              </p>
              <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
                <Button size="lg" asChild data-testid="button-private-workshop">
                  <a href="mailto:coachmariia69@gmail.com?subject=Private Workshop Request">
                    <Mail className="w-4 h-4 mr-2" />
                    Request Private Workshop
                  </a>
                </Button>
                <Button variant="outline" size="lg" asChild data-testid="button-call-workshop">
                  <a href="tel:+17542801469">
                    <Phone className="w-4 h-4 mr-2" />
                    Call (754) 280-1469
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}