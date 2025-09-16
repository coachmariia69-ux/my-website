import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star } from 'lucide-react';

interface TestimonialCardProps {
  name: string;
  text: string;
  rating: number;
  initials: string;
}

export default function TestimonialCard({ name, text, rating, initials }: TestimonialCardProps) {
  return (
    <Card className="h-full hover-elevate">
      <CardContent className="p-6">
        {/* Rating Stars */}
        <div className="flex items-center space-x-1 mb-4">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < rating ? 'fill-primary text-primary' : 'text-muted-foreground'
              }`}
            />
          ))}
        </div>

        {/* Testimonial Text */}
        <blockquote className="text-muted-foreground mb-6 leading-relaxed">
          "{text}"
        </blockquote>

        {/* Author */}
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-primary font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-foreground" data-testid={`text-testimonial-author-${name.toLowerCase().replace(/\s+/g, '-')}`}>
              {name}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}