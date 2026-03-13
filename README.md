# your20s | For the Ones Building in Silence

Premium editorial fashion for Gen Z. Late nights, quiet ambition, and clothes that move with you.

## 🌟 Vision
your20s is more than a brand; it's a movement for those who work in the shadows, who value process over applause, and who are building their future in silence. Our website reflects this aesthetic—minimal, premium, and focused.

## 🚀 Features
- **Curated Collections**: Browse premium editorial pieces with detailed archival entries.
- **Editorial Journal**: A space for thoughts on stillness, ambition, and the art of essentialism.
- **Admin Ecosystem**: Robust backend for managing products, categories, and editorial content.
- **Dynamic Cart & Checkout**: Integrated with Razorpay for a seamless transaction experience.
- **SEO Optimized**: Fully integrated with custom meta tags, automated sitemaps, and indexing readiness.

## 🛠 Tech Stack
- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion (for high-end micro-animations)
- **UI Components**: Radix UI, Lucide React
- **Backend & Database**: Firebase (Auth, Firestore, Hosting)
- **Rich Text Editing**: Tiptap
- **Analytics & SEO**: Google Tag Manager, React Helmet Async

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your20s/website.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Create a `.env` file with your Firebase and Razorpay credentials.

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

## 🔄 Deployment Workflow
This project uses a dedicated synchronization workflow for the `deploy` directory:
1. Run `npm run build` to generate the production bundle in `dist/`.
2. Clean and synchronize the `dist/` contents to the `deploy/` folder.
3. Push to your preferred hosting provider (e.g., Netlify, Vercel).

## 📬 Contact
For inquiries, reach out to us at [info.your20s@gmail.com](mailto:info.your20s@gmail.com).

---
*Built for the Driven.*
