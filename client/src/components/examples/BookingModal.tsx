import BookingModal from '../BookingModal';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function BookingModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  const mockService = {
    id: "1",
    title: "One-on-One Consultation",
    description: "Personalized guidance to help you rediscover intimacy",
    price: 15000,
    duration: 90,
    features: ["Private consultation", "Action plan", "Follow-up"],
    isPopular: true,
    isActive: true,
    createdAt: new Date(),
  };

  return (
    <div className="p-8">
      <Button onClick={() => setIsOpen(true)}>
        Open Booking Modal
      </Button>
      <BookingModal 
        service={mockService} 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
      />
    </div>
  );
}