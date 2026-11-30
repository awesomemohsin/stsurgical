# ST Surgical - Medical & Surgical Health Products Landing Page

A high-converting, performance-optimized e-commerce landing page built for **ST Surgical** (মেডিকেল ও সার্জিক্যাল স্বাস্থ্যপণ্য) catering to Bangladesh customers with Cash on Delivery (ক্যাশ অন ডেলিভারি), automated Google Sheets order management, Bengali numerals, and mobile-first responsive design.

---

## 🌟 Key Features

- **High-Converting 2-Column Product Grid**: Displaying products side-by-side on both mobile and desktop with 2-second smooth autoplay photo sliders.
- **Interactive Product Details Modal**: View complete high-resolution photo galleries and 5-point medical benefits without leaving the page.
- **Instant Order Checkout**: Streamlined split-layout form (customer details on left, selected products and real-time calculation summary on right).
- **Bangladeshi Phone Number Validation**: Strict regex verification accepting `01XXXXXXXXX` and `+8801XXXXXXXXX`.
- **Automated Google Sheets Management**: Orders are instantly inserted into Row 2 of your Google Sheet via secure webhook, shifting previous records downward with all details and `Pending` status.
- **Celebratory Order Completion Modal**: Displays order number (`ST-XXXXXXXX`), itemized receipt, hotline call, and WhatsApp confirmation buttons.
- **Bengali Typography & Numerals**: Beautiful KaTeX/Bangla formatting (`Anek Bangla`, `Hind Siliguri`, `Taka ৳` currency symbols).
- **Live Social Proof & Urgency**: Randomized live order ticker in navbar and bottom-left social proof toasts.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Library**: React 19
- **Styling**: Tailwind CSS v4 & Custom Fluid CSS
- **Icons**: Lucide React
- **Integration**: Google Sheets Webhook / Apps Script
- **Language**: TypeScript (Strict Mode)

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/awesomemohsin/stsurgical.git
cd stsurgical
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

### 4. Run Development Server
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📞 Support & Hotline

- **Hotline**: `01531958663`
- **WhatsApp**: `01531958663`
- **Delivery**: সারা বাংলাদেশে ক্যাশ অন ডেলিভারি (ঢাকার ভেতরে ৮০ টাকা, ঢাকার বাইরে ১৩০ টাকা)

---

## 📄 License

Private & Proprietary - ST Surgical. All rights reserved.
