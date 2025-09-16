import ServiceCard from '../ServiceCard';

export default function ServiceCardExample() {
  const handleBook = () => {
    console.log('Booking service');
  };

  return (
    <div className="p-8 max-w-sm">
      <ServiceCard
        title="One-on-One Consultation"
        description="Personalized guidance to help you rediscover intimacy and strengthen your relationship"
        price="$150"
        duration="90 minutes"
        features={[
          "Private consultation session",
          "Personalized action plan",
          "Follow-up resources",
          "Email support for 1 week"
        ]}
        isPopular={true}
        onBook={handleBook}
      />
    </div>
  );
}