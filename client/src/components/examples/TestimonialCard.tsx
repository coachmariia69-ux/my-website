import TestimonialCard from '../TestimonialCard';

export default function TestimonialCardExample() {
  return (
    <div className="p-8 max-w-md">
      <TestimonialCard
        name="Sarah M."
        text="Mariia helped me rediscover confidence and joy in my relationship. Her gentle approach and practical guidance made all the difference."
        rating={5}
        initials="SM"
      />
    </div>
  );
}