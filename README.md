# ST Surgical - Medical & Surgical Health Products

A high-converting, mobile-first e-commerce landing page built for **ST Surgical** (মেডিকেল ও সার্জিক্যাল স্বাস্থ্যপণ্য). Designed specifically for Bangladeshi buyers with Cash on Delivery (ক্যাশ অন ডেলিভারি), real-time Google Sheets order automation, celebratory completion modals, and native Bengali typography.

---

## 🌟 Key Highlights

- **High-Converting Two-Column Grid**: Responsive 2-column product layout on both mobile and desktop with smooth 2-second autoplay photo sliders.
- **Interactive Product Details Modal**: Allows customers to view full image galleries and 5-point medical benefits without leaving the page.
- **Single-Click Cash on Delivery Checkout**: Split-form layout featuring customer input fields on the left and dynamic item summary calculations on the right.
- **Strict Bangladeshi Phone Validation**: Robust verification accepting valid BD mobile numbers starting with `01...` or `+8801...`.
- **Automated Google Sheets Management**: New orders are automatically inserted into **Row 2** of Google Sheets via secure webhook, shifting previous records downward with order details and `Pending` status.
- **Order Completion Modal**: Immediate celebratory confirmation modal displaying order number (`ST-XXXXXXXX`), itemized receipt, direct call (`01531958663`), and WhatsApp confirmation links.
- **Live Social Proof & Urgency**: Randomized live order ticker in the navigation header and floating notification toasts to build trust.
- **Bengali Typography & Formatting**: Full support for Bengali numerals and currency formatting using custom fonts (`Anek Bangla`, `Hind Siliguri`).

---

## 📦 Products Catalog

1. **Sitz Bath Bowl (সিটজ বাথ বোল)** - উষ্ণ বাথ থেরাপিতে পাইলস, ফিশার ও প্রসবোত্তর ব্যথায় দ্রুত স্বস্তি।
2. **Tynor Heel Cushion Pad (হিল কুশন)** - ১০০% সিলিকন জেল উপাদানযুক্ত গোড়ালির ব্যথা নিরাময়ক প্যাড।
3. **Ring Cushion (অর্থোপেডিক রিং কুশন)** - দীর্ঘক্ষণ আরামদায়ক বসার জন্য মেরুদণ্ড ও টেইলবোন প্রেশার রিলিফ কুশন।
4. **Insole Full Silicone (ফুল সিলিকন ইনসোল)** - পায়ের পাতার জ্বালাপোড়া ও ক্লান্তি কমাতে সম্পূর্ণ সিলিকন ইনসোল।

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Library**: React 19
- **Styling**: Tailwind CSS v4 & Custom Fluid Stylesheet
- **Icons**: Lucide React
- **Integration**: Google Apps Script / Google Sheets Webhook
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

## 📞 Hotline & Customer Support

- **হটলাইন / কল**: `01531958663`
- **WhatsApp**: `01531958663`
- **ডেলিভারি চার্জ**: ঢাকার ভেতরে ৮০ টাকা, ঢাকার বাইরে ১৩০ টাকা (সারা দেশে ক্যাশ অন ডেলিভারি)

---

## 📄 License

Private & Proprietary - ST Surgical. All rights reserved.
