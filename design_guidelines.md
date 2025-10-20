# Design Guidelines: Melanoma Identification Quiz

## Design Approach
**Selected System:** Material Design + Apple HIG Hybrid  
**Rationale:** Medical/educational application requiring clarity, accessibility, and mobile-first touch interactions. Clean, professional aesthetic that builds trust in educational content.

**Key Principles:**
- Clinical clarity over visual flair
- Touch-optimized interactions for mobile learning
- Immediate, unambiguous feedback
- Minimal cognitive load during quiz flow

## Core Design Elements

### A. Color Palette

**Light Mode (Primary):**
- Background: 0 0% 98% (off-white, reduces eye strain)
- Surface: 0 0% 100% (white cards/containers)
- Primary: 210 80% 45% (medical blue - trust/professionalism)
- Success: 142 71% 45% (correct feedback)
- Error: 0 72% 51% (incorrect feedback)
- Text Primary: 220 15% 20%
- Text Secondary: 220 10% 50%

**Dark Mode:**
- Background: 220 15% 12%
- Surface: 220 12% 18%
- Primary: 210 70% 60%
- Maintain same success/error colors with adjusted saturation

### B. Typography
**Font Stack:** System fonts (San Francisco/Roboto)
- Headings: 600 weight, 1.5rem - 2rem
- Body: 400 weight, 1rem, 1.5 line-height
- Buttons: 500 weight, 0.95rem
- Feedback Text: 600 weight, 1.1rem (high visibility)

### C. Layout System
**Spacing Scale:** Tailwind units 2, 4, 6, 8, 12, 16
- Container padding: p-4 (mobile), p-6 (tablet+)
- Component gaps: gap-4 to gap-6
- Vertical rhythm: space-y-6 for major sections

**Layout Structure:**
- Max width: max-w-2xl (optimal for mobile/tablet)
- Centered container: mx-auto
- Full viewport height on mobile for immersive quiz experience

### D. Component Library

**1. Dropdown Selector**
- Full-width select element with 3rem height
- Rounded corners (rounded-lg)
- Clear label above: "Number of Questions"
- Border: 2px solid primary color
- Touch target: minimum 44px height

**2. Image Display Cards**
- Two-column grid on mobile (grid-cols-2, gap-3)
- White background cards with subtle shadow (shadow-md)
- Aspect ratio: square (1:1)
- Rounded corners: rounded-xl
- Padding: p-2 around image
- Images: object-fit cover, rounded-lg

**3. Enlarge/Zoom Modal**
- Full-screen overlay: bg-black/90
- Centered image with pinch-zoom capability
- Close button: top-right, white color, large touch target
- Smooth fade-in transition (200ms)

**4. Selection Buttons**
- Full width below each image
- Height: 3rem (48px minimum touch target)
- Default state: bg-gray-400, text-white
- Rounded: rounded-lg
- Success state: bg-green-500, "Correct!"
- Error state: bg-red-500, "Incorrect"
- Transition: 200ms for color changes

**5. Next Button**
- Fixed at bottom or in flow below selections
- Full width with max-w-md centered
- Height: 3.5rem (prominent CTA)
- Primary color background
- White text, 500 weight
- Rounded: rounded-xl
- Margin top: mt-8

**6. Quiz Container**
- Clean white card (light mode) or dark surface (dark mode)
- Shadow: shadow-lg
- Rounded: rounded-2xl
- Padding: p-6
- Margin: m-4

### E. Interactions & Micro-animations

**Image Interactions:**
- Tap feedback: subtle scale (scale-95) on touch
- Enlarge: smooth scale-up from thumbnail to full screen
- Zoom: native pinch-to-zoom, no custom animations

**Button States:**
- Active/pressed: slight scale (scale-98)
- Color transitions: 200ms ease
- No hover effects (mobile-first)

**Feedback Animation:**
- Button text change: instant (no fade)
- Color change: 150ms transition
- Optional subtle pulse on correct answer

## Mobile-First Specifications

**Viewport Strategy:**
- Single viewport for quiz flow (ideal for mobile focus)
- Overflow scroll only if dropdown expanded significantly
- Fixed bottom button on small screens

**Touch Targets:**
- Minimum 44x44px for all interactive elements
- Generous spacing between selection buttons (mt-3)
- Large, clearly labeled buttons

**Responsive Breakpoints:**
- Mobile (base): Single column, full attention on quiz
- Tablet (md:): Slightly wider container, same layout
- Desktop: Max width constraint, centered layout

## Accessibility

**Color Contrast:**
- All text meets WCAG AA standards (4.5:1 minimum)
- Success/error states clearly distinguishable beyond color
- Focus indicators: 2px outline in primary color

**Screen Reader Support:**
- Semantic HTML (nav, main, section)
- ARIA labels for image pairs ("Melanoma candidate", "Non-melanoma candidate")
- Live region announcements for correct/incorrect feedback

## Images Section

**No hero image needed** - This is a functional quiz application, not a marketing page.

**Image Treatment:**
- Medical images displayed in clean white/light gray cards
- Adequate padding around images to avoid cramped feeling
- Maintain aspect ratio with object-fit: cover
- High contrast borders when enlarged for clinical clarity