import { Heart, Mail, Phone, Instagram } from 'lucide-react';
import { Link } from 'wouter';

export default function Footer() {
  const handleEmail = () => {
    window.location.href = 'mailto:mariiainnerglow@gmail.com?subject=Intimacy Coaching Inquiry';
  };

  const handlePhone = () => {
    window.location.href = 'tel:+17542801469';
  };

  const handleInstagram = () => {
    window.open('https://www.instagram.com/inner_glow_connection/?hl=en', '_blank');
  };

  return (
    <footer className="bg-muted border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="font-serif text-xl font-semibold text-foreground">Mariia</span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Helping women and couples rediscover connection, build confidence, 
              and create lasting harmony in their relationships.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Quick Links</h3>
            <nav className="space-y-2">
              <Link 
                href="/services" 
                className="block text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="footer-link-services"
              >
                Services
              </Link>
              <Link 
                href="/events" 
                className="block text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="footer-link-events"
              >
                Friday Events
              </Link>
              <Link 
                href="/about" 
                className="block text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="footer-link-about"
              >
                About Mariia
              </Link>
              <Link 
                href="/contact" 
                className="block text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="footer-link-contact"
              >
                Contact
              </Link>
            </nav>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Get in Touch</h3>
            <div className="space-y-3">
              <button
                onClick={handlePhone}
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="button-footer-phone"
              >
                <Phone className="h-4 w-4" />
                <span>+1 (754) 280-1469</span>
              </button>
              <button
                onClick={handleEmail}
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="button-footer-email"
              >
                <Mail className="h-4 w-4" />
                <span>mariiainnerglow@gmail.com</span>
              </button>
              <button
                onClick={handleInstagram}
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary hover-elevate px-2 py-1 rounded-md"
                data-testid="button-footer-instagram"
              >
                <Instagram className="h-4 w-4" />
                <span>Follow on Instagram</span>
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 Mariia Intimacy Coaching. All rights reserved. • Professional intimacy coaching for women and couples.
          </p>
        </div>
      </div>
    </footer>
  );
}