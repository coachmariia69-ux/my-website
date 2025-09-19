import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ServiceCardProps {
  title: string;
  description: string;
  price: string;
  duration: string;
  features: string[];
  isPopular?: boolean;
  showContactButton?: boolean;
  onContact?: () => void;
}

export default function ServiceCard({ 
  title, 
  description, 
  price, 
  duration, 
  features, 
  isPopular = false,
  showContactButton = true,
  onContact
}: ServiceCardProps) {
  return (
    <Card className={`relative h-full flex flex-col hover-elevate transition-all duration-300 ${
      isPopular ? 'ring-2 ring-rose-200 dark:ring-rose-800' : ''
    }`}>
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-rose-600 text-white">
          Most Popular
        </Badge>
      )}
      
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-serif mb-3" data-testid={`text-service-title-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {title}
        </CardTitle>
        <p className="text-muted-foreground text-sm leading-relaxed" data-testid={`text-service-description-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {description}
        </p>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-rose-600 dark:text-rose-400 mb-1" data-testid={`text-service-price-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {price}
          </div>
          <div className="text-sm text-muted-foreground font-medium" data-testid={`text-service-duration-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {duration}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-center text-card-foreground">What's Included:</h4>
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li 
                key={index} 
                className="text-sm text-muted-foreground flex items-start"
                data-testid={`text-service-feature-${title.toLowerCase().replace(/\s+/g, '-')}-${index}`}
              >
                <span className="text-rose-500 mr-2 mt-1 font-medium">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>

      {showContactButton && (
        <CardFooter className="pt-6">
          <Button 
            className={`w-full transition-colors ${
              isPopular 
                ? "bg-rose-600 hover:bg-rose-700 text-white" 
                : "border-rose-200 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/20"
            }`}
            variant={isPopular ? "default" : "outline"}
            onClick={onContact}
            data-testid={`button-contact-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {title === "Custom Package" ? "Get Custom Quote" : "Learn More"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}