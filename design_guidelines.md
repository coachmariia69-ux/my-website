# Design Guidelines: Intimacy Coaching Website

## Design Approach: Reference-Based (Wellness/Coaching Industry)
Drawing inspiration from premium wellness and coaching platforms like Headspace, Calm, and modern therapy platforms. Focus on creating a warm, professional, and trustworthy aesthetic that balances intimacy with approachability.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Light Mode: Warm rose/blush tones (340 25% 85%) for backgrounds, soft coral (15 35% 65%) for accents
- Dark Mode: Deep burgundy (340 30% 15%) backgrounds, warm rose (340 20% 75%) for text/accents

**Supporting Colors:**
- Neutral warm grays (30 5% 95% to 30 15% 20%)
- Success/CTA: Soft gold (45 25% 70%) - used sparingly for booking buttons
- Background gradients: Subtle rose to cream (340 15% 95% to 35 20% 97%)

### B. Typography
- Primary: Inter (Google Fonts) - clean, professional readability
- Accent: Playfair Display (Google Fonts) - elegant headers and quotes
- Sizes: 14px base, headers 24-48px, maintain 1.6 line-height

### C. Layout System
Tailwind spacing primitives: 4, 8, 12, 16 units
- Generous whitespace using p-8, m-12
- Section spacing: mb-16, py-12
- Component spacing: gap-4, space-y-8

### D. Component Library

**Navigation:** Clean horizontal nav with soft hover states, mobile hamburger menu
**Hero Section:** Full-viewport with gradient overlay, centered content, soft CTA buttons
**Service Cards:** Rounded corners (rounded-lg), subtle shadows, hover lift effects
**Booking Integration:** Seamless Square embedded widgets with custom styling
**Forms:** Soft rounded inputs, warm focus states, clear validation
**Calendar:** Clean grid layout with booking state indicators

## Content Structure

### Homepage Sections (4 total):
1. **Hero:** Full-viewport with warm gradient background, professional headshot, compelling headline about transformation through intimacy coaching
2. **Services Overview:** Grid of 4 main packages with pricing and booking CTAs
3. **About Preview:** Brief story with photo, emphasizing single mom journey and expertise
4. **Social Proof/CTA:** Testimonial highlights with main booking call-to-action

### Services Page:
Detailed package descriptions with pricing, benefits, and Square booking widgets

### Events Page:
Calendar view of Friday events and workshops with filtering and booking capabilities

### About Page:
Personal story, credentials, philosophy on intimacy coaching importance

### Contact Page:
Contact form, WhatsApp integration, and alternative contact methods

## Images
- **Hero Image:** Professional, warm portrait of Mariia in a softly lit, cozy setting
- **About Section:** Lifestyle photo showing warmth and approachability
- **Service Cards:** Abstract, tasteful imagery representing connection and wellness
- **Background Elements:** Subtle gradient overlays, no distracting patterns

## Key Design Principles
- **Trust-Building:** Professional yet approachable visual language
- **Warmth:** Soft colors, rounded corners, gentle gradients
- **Clarity:** Clear pricing, obvious booking CTAs, intuitive navigation
- **Mobile-First:** Responsive design prioritizing mobile experience
- **Conversion-Focused:** Strategic placement of Square booking integration

## Accessibility
- High contrast ratios maintained in both light/dark modes
- Clear focus indicators for keyboard navigation
- Alt text for all images
- Semantic HTML structure for screen readers