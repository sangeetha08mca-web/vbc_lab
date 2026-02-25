# Looped Template - Clone Guide 🚀

This guide provides a blueprint for recreating the "Looped" Framer template (a high-energy, conversion-focused landing page for social media agencies) using standard code (HTML/CSS/JS or a framework like React/Next.js).

## 1. Project Overview
* **Niche:** Social Media Marketing Agencies, Digital Marketers, Branding Firms.
* **Vibe:** Modern, bold, premium, edgy, and interactive.
* **Architecture:** One-page scrolling landing page with deep sections for services, case studies, and testimonials.

## 2. Design System & Aesthetics

### Color Palette
* **Primary Background:** Deep Forest Green (e.g., `#0A2B22` or similar).
* **Accent/Brand Color:** Vibrant Neon/Lime Green (e.g., `#C1FF00` or `#A3FF12`). Used for CTAs, highlighted text, and active states.
* **Text Colors:** Pure White (`#FFFFFF`) for primary headings, light gray/off-white for body text to reduce eye strain.

### Typography
* **Headings (H1, H2):** Massive, bold, and heavily condensed sans-serif (e.g., *Impact*, *Oswald*, *Anton*, or a premium equivalent like *Tungsten*). 
* **Body/UI Text:** Clean, modern, highly legible sans-serif (e.g., *Inter*, *SF Pro*, or *Helvetica Neue*).

## 3. Recommended Tech Stack
If you are building this from scratch instead of using Framer, the following stack is highly recommended to achieve the same performance and animation quality:
* **Framework:** Next.js (React)
* **Styling:** Tailwind CSS (perfect for rapid, utility-first styling)
* **Animations:** Framer Motion or GSAP (essential for the smooth scroll effects and staggering card entrances)
* **Icons:** Lucide React or Phosphor Icons (for the social media engagement icons like hearts, comments, etc.)

## 4. Component Breakdown & Implementation Steps

### Step 1: The Navigation Bar
* **Layout:** Flexbox, `justify-between`, `items-center`. Sticky or fixed at the top with a slight backdrop blur (`backdrop-blur-md`).
* **Left:** Logo mark (geometric shape + "LOOPED" text).
* **Center:** Hidden on mobile. On desktop, links (Home, Features, About, Pricing, Team) with subtle hover effects.
* **Right:** "Contact Us" pill-shaped CTA button in the lime green accent. Hamburger menu on mobile.

### Step 2: The Hero Section (The Hook)
* **Text:** Centered, giant typography. Use alternating text colors (White and Lime Green) for emphasis. 
  * *Example:* `<span class="text-white">MASTERING</span> <span class="text-lime-400">SOCIAL</span> <span class="text-white">MEDIA SUCCESS</span>`
* **Buttons:** Two buttons centered below the subtext. 
  * Primary: Solid lime green background, black text (`rounded-full px-6 py-3 bg-lime-400 text-black`).
  * Secondary: Transparent with white outline and white text.

### Step 3: The "Social Cards" Component (The Visuals)
This is the signature visual element of the hero section.
* **Layout:** Three overlapping cards fanning out (use CSS `transform: rotate()` and `translate`).
* **Structure of a Card:**
  * White background, slight drop shadow (`bg-white rounded-xl shadow-lg`).
  * **Header:** Small profile pic + Name + Location.
  * **Image:** Main visual (lifestyle, fashion, automotive).
  * **Footer:** Social icons (Heart, Comment, Share, Bookmark).
* **Animation Idea:** Use Framer Motion to have these cards slide up and fan out dynamically when the page loads.

### Step 4: Core Sections (Scrolling Down)
* **Services Breakdown:** Grid layout (CSS Grid or Flexbox wrapper) showing core offerings.
* **Case Studies/ROI:** Large numbers, minimal text. Focus on metrics (e.g., "+150% Conversion Rate").
* **Testimonials:** Carousel or masonry grid showing client reviews to build trust.

## 5. Animation Details (Crucial for the "Framer" feel)
To make it feel like the original template, you must include:
1. **Reveal on Scroll:** Elements should fade in and slide up slightly as they enter the viewport.
2. **Hover States:** Buttons should scale up slightly (`scale-105`), and cards should elevate (`-translate-y-2`) on hover.
3. **Smooth Scrolling:** Implement smooth scrolling for anchor links within the one-page layout.
