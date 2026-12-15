'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  HeartHandshake,
  MessageCircle,
  Minus,
  PhoneCall,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  DELIVERY_CHARGES,
  formatTaka,
  getComboDiscount,
  hasFreeDelivery,
  products,
  SITZ_BATH_COLOR_IMAGES,
  SITZ_RING_COMBO,
  toBengaliNumber,
} from '@/lib/products'
import { isValidBdPhone, normalizeBdPhone } from '@/lib/utils'
import recentOrders from '@/lib/recent-orders.json'

type CartLine = { productId: string; quantity: number; variant: string }

declare global {
  interface Window {
    fbq?: (
      command: string,
      eventName: string,
      params?: Record<string, unknown>,
      options?: Record<string, unknown>,
    ) => void
  }
}

function trackMetaPixel(
  eventName: string,
  params?: Record<string, unknown>,
  options?: Record<string, unknown>,
) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    if (options) {
      window.fbq('track', eventName, params, options)
    } else {
      window.fbq('track', eventName, params)
    }
  }
}

function getVariantColorKey(variant: string): 'blue' | 'pink' | 'white' | 'default' {
  if (variant.includes('নীল') || variant.includes('Blue') || variant.includes('ব্লু')) return 'blue'
  if (variant.includes('গোলাপী') || variant.includes('Pink') || variant.includes('পিঙ্ক')) return 'pink'
  if (variant.includes('সাদা') || variant.includes('White') || variant.includes('হোয়াইট')) return 'white'
  return 'default'
}

function ProductImageSlider({
  images,
  alt,
  badge,
}: {
  images: string[]
  alt: string
  badge?: string
}) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!images || images.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length)
    }, 2000)
    return () => clearInterval(timer)
  }, [images])

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  return (
    <div className="product-slider-container">
      <div className="product-slider-wrapper">
        {images.map((src, idx) => (
          <div
            key={src}
            className={`slider-slide ${idx === currentIndex ? 'active' : ''}`}
          >
            <Image
              src={src}
              alt={`${alt} - ছবি ${toBengaliNumber(idx + 1)}`}
              fill
              priority={idx === 0}
              sizes="(max-width: 768px) 50vw, 380px"
              className="slider-image"
            />
          </div>
        ))}
        {badge && <span className="slider-badge">{badge}</span>}
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="slider-arrow slider-arrow-left"
            onClick={prevImage}
            aria-label="আগের ছবি"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="slider-arrow slider-arrow-right"
            onClick={nextImage}
            aria-label="পরের ছবি"
          >
            <ChevronRight size={16} />
          </button>

          <div className="slider-dots">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`slider-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  setCurrentIndex(idx)
                }}
                aria-label={`ছবি ${toBengaliNumber(idx + 1)}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function NavbarOrderTicker({ onOrderClick }: { onOrderClick: (productId?: string) => void }) {
  const [index, setIndex] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    // Start from a randomized index so page reloads don't start at the same order!
    const randomIndex = Math.floor(Math.random() * recentOrders.length)
    setIndex(randomIndex)

    const timer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % recentOrders.length)
        setFade(true)
      }, 250)
    }, 4500)

    return () => clearInterval(timer)
  }, [])

  const current = recentOrders[index]
  if (!current) return null

  return (
    <div
      className="navbar-live-ticker"
      onClick={() => onOrderClick(current.productId)}
      role="button"
      tabIndex={0}
      aria-label="সাম্প্রতিক অর্ডার দেখুন"
    >
      <div className="page-container ticker-inner">
        <div className="ticker-badge">
          <span className="live-dot-pulse" />
          <span>লাইভ অর্ডার</span>
        </div>
        <div className={`ticker-message ${fade ? 'fade-in' : 'fade-out'}`}>
          <span className="ticker-name">{current.name}</span>
          <span className="ticker-loc">({current.location})</span>
          <span className="ticker-time">মাত্র {toBengaliNumber(current.minutesAgo)} মিনিট আগে</span>
          <span className="ticker-prod">{current.productName}</span>
          <span className="ticker-action-tag">অর্ডার করেছেন</span>
        </div>
        <span className="ticker-cta-link">
          অর্ডার করুন <ArrowRight size={13} />
        </span>
      </div>
    </div>
  )
}

function FloatingSocialProofToaster({ onOrderClick }: { onOrderClick: (productId?: string) => void }) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Start at random offset different from ticker
    const randomStart = Math.floor(Math.random() * recentOrders.length)
    setIndex(randomStart)

    let hideTimeout: NodeJS.Timeout
    const interval = setInterval(() => {
      if (dismissed) return
      setIndex((prev) => (prev + 1) % recentOrders.length)
      setVisible(true)

      hideTimeout = setTimeout(() => {
        setVisible(false)
      }, 4500)
    }, 10000)

    // Initial popup after 2.5s
    const initialTimer = setTimeout(() => {
      if (!dismissed) setVisible(true)
      hideTimeout = setTimeout(() => {
        setVisible(false)
      }, 4500)
    }, 2500)

    return () => {
      clearInterval(interval)
      clearTimeout(hideTimeout)
      clearTimeout(initialTimer)
    }
  }, [dismissed])

  if (dismissed) return null
  const current = recentOrders[index]
  if (!current) return null

  return (
    <aside
      className={`floating-proof-toast ${visible ? 'show' : 'hide'}`}
      onClick={() => onOrderClick(current.productId)}
      role="status"
      aria-live="polite"
    >
      <div className="toast-img-box">
        <Image src={current.productImage} alt="" fill sizes="44px" className="object-contain" />
      </div>
      <div className="toast-content">
        <div className="toast-user">
          <strong>{current.name}</strong>
          <small>({current.location})</small>
        </div>
        <p className="toast-text">
          {current.productName} <span>অর্ডার করেছেন</span>
        </p>
        <span className="toast-time">
          <Clock size={11} /> {toBengaliNumber(current.minutesAgo)} মিনিট আগে • ক্যাশ অন ডেলিভারি
        </span>
      </div>
      <button
        type="button"
        className="toast-close-btn"
        onClick={(e) => {
          e.stopPropagation()
          setVisible(false)
          setDismissed(true)
        }}
        aria-label="বিজ্ঞপ্তি বন্ধ করুন"
      >
        <X size={14} />
      </button>
    </aside>
  )
}

function ProductDetailsModal({
  product,
  onClose,
  onOrder,
}: {
  product: Product | null
  onClose: () => void
  onOrder: (productId: string, variant?: string) => void
}) {
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [selectedVariant, setSelectedVariant] = useState<string>('সাদা')
  const [isZoomed, setIsZoomed] = useState(false)

  useEffect(() => {
    if (product) {
      const defaultVar = product.variants ? product.variants[0] : 'স্ট্যান্ডার্ড'
      setSelectedVariant(defaultVar)
      const initialImg =
        (product.id === 'sitz-bath-bowl' && SITZ_BATH_COLOR_IMAGES[defaultVar]) ||
        product.images[0] ||
        product.image
      setSelectedImage(initialImg)
      setIsZoomed(false)
      document.body.style.overflow = 'hidden'
      trackMetaPixel('ViewContent', {
        content_ids: [product.id],
        content_name: product.name,
        content_type: 'product',
        value: Number(product.price),
        currency: 'BDT',
      })
    } else {
      document.body.style.overflow = 'unset'
      setIsZoomed(false)
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [product])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomed) {
          setIsZoomed(false)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, isZoomed])

  if (!product) return null

  const savings = product.compareAt ? product.compareAt - product.price : 0

  return (
    <>
      <div
        className="product-modal-backdrop"
        onClick={onClose}
        role="presentation"
      >
        <div
          className="product-modal-wrapper"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="modal-outside-close-btn"
            onClick={onClose}
            aria-label="মোডাল বন্ধ করুন"
          >
            <X size={20} />
          </button>

          <div
            className="product-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-product-title"
          >
            <div className="modal-body-grid">
              {/* Gallery Column */}
              <div className="modal-gallery-col">
                <div
                  className="modal-main-image-wrap zoomable-image-wrap"
                  onClick={() => setIsZoomed(true)}
                  role="button"
                  tabIndex={0}
                  title="বড় আকারে দেখতে ক্লিক করুন"
                >
                  <Image
                    src={selectedImage || product.image}
                    alt={product.shortName}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="modal-main-img"
                    priority
                  />
                  {product.badge && <span className="modal-badge">{product.badge}</span>}
                  <span className="modal-zoom-hint">
                    <ZoomIn size={13} /> বড় করে দেখুন
                  </span>
                </div>

                {product.images.length > 1 && (
                  <div className="modal-thumbnails-row">
                    {product.images.map((imgSrc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`modal-thumb-btn ${selectedImage === imgSrc ? 'active' : ''}`}
                        onClick={() => setSelectedImage(imgSrc)}
                        aria-label={`ছবি ${toBengaliNumber(idx + 1)}`}
                      >
                        <Image
                          src={imgSrc}
                          alt=""
                          fill
                          sizes="52px"
                          className="object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details Column */}
              <div className="modal-details-col">
                <span className="modal-category-tag">{product.category}</span>
                <h2 id="modal-product-title" className="modal-product-title">
                  {product.shortName}
                </h2>
                <p className="modal-product-desc">{product.description}</p>

                {/* Color or Size Selection */}
                {product.variants && product.variants.length > 1 && (
                  <div className="modal-variant-section">
                    <div className="modal-variant-header">
                      <span className="modal-variant-title">
                        {product.variantType === 'size' ? 'পছন্দের সাইজ:' : 'পছন্দের কালার:'}
                      </span>
                      <strong className="modal-variant-selected">{selectedVariant}</strong>
                    </div>
                    <div className="modal-variant-pills">
                      {product.variants.map((v) => (
                        <button
                          key={v}
                          type="button"
                          className={`modal-variant-pill ${product.variantType === 'size' ? 'size-pill' : ''} ${selectedVariant === v ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedVariant(v)
                            if (product.variantType === 'color' && SITZ_BATH_COLOR_IMAGES[v]) {
                              setSelectedImage(SITZ_BATH_COLOR_IMAGES[v])
                            }
                          }}
                        >
                          {product.variantType !== 'size' && (
                            <span className={`variant-dot variant-dot-${getVariantColorKey(v)}`} />
                          )}
                          <span>{v}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing Box */}
                <div className="modal-pricing-box">
                  <div className="modal-prices">
                    {product.compareAt && (
                      <div className="modal-prev-price">
                        <span>পূর্বের মূল্য:</span>
                        <del>{formatTaka(product.compareAt)}</del>
                      </div>
                    )}
                    <div className="modal-current-price">
                      <span>অফার মূল্য:</span>
                      <strong>{formatTaka(product.price)}</strong>
                    </div>
                  </div>
                  {savings > 0 && (
                    <span className="modal-savings-pill">
                      {formatTaka(savings)} সাশ্রয়!
                    </span>
                  )}
                </div>

                {/* Complete Features */}
                <div className="modal-features-wrap">
                  <h4 className="modal-features-heading">পণ্যের বিস্তারিত উপকারিতা ও বৈশিষ্ট্য:</h4>
                  <ul className="modal-features-list">
                    {product.features.map((feat, fIdx) => (
                      <li key={fIdx}>
                        <Check size={16} className="modal-check-icon" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 3-Step Usage Guide inside Details Modal for Sitz Bath Bowl */}
                {product.id === 'sitz-bath-bowl' && (
                  <div className="modal-usage-guide">
                    <h4 className="modal-usage-heading">৩টি সহজ ধাপে ব্যবহারের নিয়ম:</h4>
                    <div className="modal-usage-steps">
                      <div className="usage-step-card">
                        <span className="usage-step-num">১</span>
                        <p>যেকোনো কমোডে সহজে বসিয়ে নিন</p>
                      </div>
                      <div className="usage-step-card">
                        <span className="usage-step-num">২</span>
                        <p>আরামদায়ক কুসুম গরম পানি ঢালুন</p>
                      </div>
                      <div className="usage-step-card">
                        <span className="usage-step-num">৩</span>
                        <p>১০–১৫ মিনিট বসে আরাম নিন</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivery Reassurance */}
                <div className="modal-delivery-note">
                  <Truck size={17} />
                  <span>
                    {hasFreeDelivery([{ productId: product.id }])
                      ? '🎉 সারা দেশে ফ্রি হোম ডেলিভারি • ক্যাশ অন ডেলিভারি • ১০০% গোপনীয় প্যাকেজিং'
                      : 'ঢাকার ভেতরে ডেলিভারি ৮০ টাকা, ঢাকার বাইরে ১৩০ টাকা • ক্যাশ অন ডেলিভারি'}
                  </span>
                </div>

                {/* Instant Order Button */}
                <button
                  type="button"
                  className="modal-order-btn"
                  onClick={() => {
                    onClose()
                    onOrder(product.id, selectedVariant)
                  }}
                >
                  <span>👉 এখনই অর্ডার করুন</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox High-Res Zoom Overlay */}
      {isZoomed && (
        <div
          className="image-lightbox-backdrop"
          onClick={() => setIsZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label="বড় ছবি দেখুন"
        >
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={() => setIsZoomed(false)}
            aria-label="ছবি বন্ধ করুন"
          >
            <X size={26} />
          </button>
          <div
            className="lightbox-image-container"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedImage || product.image}
              alt={product.shortName}
              fill
              sizes="95vw"
              className="lightbox-img"
              priority
            />
          </div>
          <span className="lightbox-hint">বন্ধ করতে যেকোনো জায়গায় ক্লিক করুন</span>
        </div>
      )}
    </>
  )
}

type CompletedOrder = {
  orderId: string
  customerName: string
  phone: string
  items: { name: string; quantity: number; unitPrice: number }[]
  total: number
  deliveryCharge: number
}

function OrderSuccessModal({
  order,
  onClose,
}: {
  order: CompletedOrder | null
  onClose: () => void
}) {
  useEffect(() => {
    if (order) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [order])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!order) return null

  return (
    <div className="product-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="product-modal-wrapper order-success-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-outside-close-btn"
          onClick={onClose}
          aria-label="মোডাল বন্ধ করুন"
        >
          <X size={20} />
        </button>

        <div className="order-success-dialog">
          <div className="success-icon-wrap">
            <div className="success-icon-circle">
              <Check size={38} strokeWidth={3} />
            </div>
          </div>

          <h2 className="success-heading">আলহামদুলিল্লাহ! আপনার অর্ডারটি সফল হয়েছে 🎉</h2>
          <p className="success-subtext">
            ধন্যবাদ আমাদের সাথে থাকার জন্য। খুব শীঘ্রই আমাদের প্রতিনিধি কল করে আপনার অর্ডারটি নিশ্চিত করবেন।
          </p>

          <div className="success-order-box">
            <div className="success-box-header">
              <span>অর্ডার নম্বর:</span>
              <strong className="order-id-badge">{order.orderId}</strong>
            </div>

            <div className="success-items-list">
              {order.items.map((item, idx) => (
                <div key={idx} className="success-item-row">
                  <span className="success-item-name">
                    {item.name} × {toBengaliNumber(item.quantity)}
                  </span>
                  <strong className="success-item-val">{formatTaka(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}
              <div className="success-item-row success-delivery-row">
                <span>ডেলিভারি চার্জ:</span>
                <span>
                  {order.deliveryCharge === 0 ? 'ফ্রি ডেলিভারি (০ টাকা)' : formatTaka(order.deliveryCharge)}
                </span>
              </div>
              <div className="success-item-row success-total-row">
                <span>সর্বমোট প্রদেয় টাকা:</span>
                <strong>{formatTaka(order.total)}</strong>
              </div>
            </div>

            <div className="success-meta-info">
              <p><strong>কাস্টমার:</strong> {order.customerName}</p>
              <p><strong>মোবাইল:</strong> {order.phone}</p>
              <p><strong>পেমেন্ট পদ্ধতি:</strong> ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পেমেন্ট)</p>
            </div>
          </div>

          <div className="success-actions-row">
            <a href="tel:01353647131" className="success-call-btn">
              <PhoneCall size={16} />
              <span>জরুরি কল: 01353647131</span>
            </a>
            <a
              href={`https://wa.me/8801353647131?text=আমার%20অর্ডার%20নম্বর%20${order.orderId}।%20আমি%20অর্ডারটি%20নিশ্চিত%20করতে%20চাই`}
              target="_blank"
              rel="noreferrer"
              className="success-wa-btn"
            >
              <MessageCircle size={16} />
              <span>WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            className="success-dismiss-btn"
            onClick={onClose}
          >
            <span>ঠিক আছে, ধন্যবাদ</span>
          </button>
        </div>
      </div>
    </div>
  )
}

const CUSTOMER_REVIEWS = [
  {
    rating: 5,
    text: '“আম্মুর জন্য Sitz Bath Bowl নিয়েছি। কমোডে একদম পারফেক্ট ফিট হয়েছে এবং প্যাকেজিং খুব গোপনীয় ছিল।”',
    author: 'ফারহানা আক্তার • মিরপুর, ঢাকা',
  },
  {
    rating: 5,
    text: '“ফ্রি ডেলিভারিতে ১ দিনেই হাতে পেয়েছি। প্লাস্টিক কোয়ালিটি খুবই মজবুত, ব্যবহার করে অনেক আরাম পাচ্ছি।”',
    author: 'মো: রাশেদুল ইসলাম • উত্তরা, ঢাকা',
  },
  {
    rating: 4,
    text: '“সিলিকন ইনসোলটা জুতায় দিয়ে হাঁটলে গোড়ালির ব্যথা অনেক কমে গেছে। ডেলিভারি ১ দিন দেরি হলেও প্রোডাক্ট অরিজিনাল।”',
    author: 'তানজিম আহমেদ • চট্টগ্রাম',
  },
  {
    rating: 5,
    text: '“ডেলিভারির পর ডাক্তার সিটজ বাথ নিতে বলেছিলেন। এটি ব্যবহার করা খুব সহজ, পানি উপচে পড়ে না।”',
    author: 'সুমাইয়া ইসলাম • ধানমন্ডি, ঢাকা',
  },
  {
    rating: 5,
    text: '“অফিসে দীর্ঘক্ষণ বসে থাকতে হয়, রিং কুশনটা নেওয়ার পর কোমরের ব্যথা অনেকটা কমেছে।”',
    author: 'মো: শরিফুল আলম • রাজশাহী',
  },
  {
    rating: 4,
    text: '“হিল কুশন প্যাডটা খুবই নরম। প্রথম দিন একটু অভ্যস্ত হতে সময় লেগেছে, এখন গোড়ালির ব্যথায় দারুণ কাজ করছে।”',
    author: 'নুসরাত জাহান • বসুন্ধরা, ঢাকা',
  },
  {
    rating: 5,
    text: '“আগে অগ্রিম টাকা দিতে হয়নি, পণ্য হাতে পেয়ে চেক করে টাকা দিয়েছি। সার্ভিস খুবই ভালো লেগেছে।”',
    author: 'ইমরান হোসেন • সিলেট',
  },
  {
    rating: 5,
    text: '“সিটজ বাথের গোলাপী কালারটা অর্ডার করেছিলাম, ঠিক ছবির মতোই সুন্দর ও মজবুত বোল পেয়েছি।”',
    author: 'তাসনিম তাবাসসুম • কুমিল্লা',
  },
  {
    rating: 5,
    text: '“বাবার পায়ের জন্য ফুল সিলিকন ইনসোল নিয়েছিলাম, উনি এখন অনেক আরামে হাঁটতে পারেন।”',
    author: 'মো: মাসুদ রানা • খুলনা',
  },
]

const AVERAGE_REVIEW_RATING = (
  CUSTOMER_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / CUSTOMER_REVIEWS.length
).toFixed(1)

function CustomerReviewsStrip() {
  const trackRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)

  useEffect(() => {
    const timer = setInterval(() => {
      const el = trackRef.current
      if (!el || pausedRef.current) return
      const firstCard = el.firstElementChild as HTMLElement | null
      const step = firstCard ? firstCard.offsetWidth + 10 : 270
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' })
      }
    }, 2000)

    return () => clearInterval(timer)
  }, [])

  return (
    <section className="reviews-strip-section" aria-label="কাস্টমার রিভিউ">
      <div className="page-container">
        <div className="reviews-strip-header">
          <span className="reviews-rating-pill">
            <Star size={13} fill="#f59e0b" color="#f59e0b" /> {toBengaliNumber(AVERAGE_REVIEW_RATING)}/৫ • ভেরিফায়েড কাস্টমার রিভিউ ({toBengaliNumber(CUSTOMER_REVIEWS.length)}+)
          </span>
        </div>
        <div
          ref={trackRef}
          className="reviews-grid"
          onMouseEnter={() => {
            pausedRef.current = true
          }}
          onMouseLeave={() => {
            pausedRef.current = false
          }}
          onTouchStart={() => {
            pausedRef.current = true
          }}
          onTouchEnd={() => {
            setTimeout(() => {
              pausedRef.current = false
            }, 3000)
          }}
        >
          {CUSTOMER_REVIEWS.map((rev, idx) => (
            <div key={idx} className="review-card">
              <div className="review-stars">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    fill={i < rev.rating ? '#f59e0b' : 'none'}
                    color={i < rev.rating ? '#f59e0b' : '#cbd5e1'}
                  />
                ))}
              </div>
              <p className="review-text">{rev.text}</p>
              <span className="review-author">{rev.author}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const orderFormRef = useRef<HTMLFormElement>(null)
  const capturedPhonesRef = useRef<Set<string>>(new Set())
  const incompleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null)
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null)
  const [cart, setCart] = useState<CartLine[]>([
    {
      productId: products[0].id,
      quantity: 1,
      variant: products[0].variants?.[0] || 'স্ট্যান্ডার্ড',
    },
  ])
  const [area, setArea] = useState<'insideDhaka' | 'outsideDhaka' | ''>('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [addressError, setAddressError] = useState<string | null>(null)
  const [areaError, setAreaError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState('')

  const rawSubtotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const p = products.find((item) => item.id === line.productId)
        return sum + (p ? p.price * line.quantity : 0)
      }, 0),
    [cart],
  )

  const comboDiscount = useMemo(() => getComboDiscount(cart), [cart])
  const subtotal = Math.max(0, rawSubtotal - comboDiscount)
  const isFreeDelivery = useMemo(() => hasFreeDelivery(cart), [cart])
  const delivery = subtotal > 0 ? (isFreeDelivery ? 0 : area ? DELIVERY_CHARGES[area] : 0) : 0
  const total = subtotal + delivery
  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const scrollToCheckout = () => {
    const checkoutEl = document.getElementById('order-form')
    if (checkoutEl) {
      checkoutEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleMobileStickyOrder = () => {
    if (submitting || !cart.length) return
    if (orderFormRef.current) {
      orderFormRef.current.requestSubmit()
    } else {
      scrollToCheckout()
    }
  }

  const scheduleIncompleteLeadCapture = (rawPhone: string) => {
    if (incompleteTimerRef.current) {
      clearTimeout(incompleteTimerRef.current)
      incompleteTimerRef.current = null
    }
    const trimmed = rawPhone.trim()
    if (!isValidBdPhone(trimmed)) return
    const normalized = normalizeBdPhone(trimmed)
    if (capturedPhonesRef.current.has(normalized)) return

    incompleteTimerRef.current = setTimeout(() => {
      if (capturedPhonesRef.current.has(normalized) || !orderFormRef.current) return
      capturedPhonesRef.current.add(normalized)
      const fd = new FormData(orderFormRef.current)
      fetch('/api/orders/incomplete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') || '').trim(),
          phone: normalized,
          address: String(fd.get('address') || '').trim(),
          area,
          items: cart,
        }),
      }).catch(() => {})
    }, 3000)
  }

  const selectSingleProduct = (productId: string, variant?: string) => {
    const prod = products.find((p) => p.id === productId)
    const chosenVariant = variant || prod?.variants?.[0] || 'স্ট্যান্ডার্ড'
    setCart([{ productId, quantity: 1, variant: chosenVariant }])
    if (prod) {
      trackMetaPixel('InitiateCheckout', {
        content_ids: [prod.id],
        content_name: prod.name,
        content_type: 'product',
        value: Number(prod.price),
        currency: 'BDT',
        num_items: 1,
      })
    }
    scrollToCheckout()
  }

  const selectComboOffer = () => {
    const sitzProd = products.find((p) => p.id === 'sitz-bath-bowl')
    setCart([
      {
        productId: 'sitz-bath-bowl',
        quantity: 1,
        variant: sitzProd?.variants?.[0] || 'সাদা',
      },
      {
        productId: 'ring-cushion',
        quantity: 1,
        variant: 'স্ট্যান্ডার্ড',
      },
    ])
    trackMetaPixel('InitiateCheckout', {
      content_ids: ['sitz-bath-bowl', 'ring-cushion'],
      content_name: 'Sitz Bath + Ring Cushion Combo',
      content_type: 'product',
      value: SITZ_RING_COMBO.comboPrice,
      currency: 'BDT',
      num_items: 2,
    })
    scrollToCheckout()
  }

  const toggleProductInCart = (productId: string) => {
    setCart((current) => {
      const exists = current.some((item) => item.productId === productId)
      if (exists) {
        if (current.length === 1) return current
        return current.filter((item) => item.productId !== productId)
      }
      const prod = products.find((p) => p.id === productId)
      const defaultVariant = prod?.variants?.[0] || 'স্ট্যান্ডার্ড'
      return [...current, { productId, quantity: 1, variant: defaultVariant }]
    })
  }

  const updateCartVariant = (productId: string, variant: string) => {
    setCart((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, variant } : item,
      ),
    )
  }

  const updateQuantity = (productId: string, direction: -1 | 1) => {
    setCart((current) =>
      current.flatMap((line) => {
        if (line.productId !== productId) return [line]
        const nextQty = line.quantity + direction
        if (nextQty <= 0) {
          if (current.length === 1) return [line]
          return []
        }
        return [{ ...line, quantity: nextQty }]
      }),
    )
  }

  async function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!cart.length) {
      setNotice({ type: 'error', text: 'অনুগ্রহ করে অন্তত একটি পণ্য নির্বাচন করুন।' })
      return
    }

    setNotice(null)
    setNameError(null)
    setPhoneError(null)
    setAddressError(null)
    setAreaError(null)

    const formElement = event.currentTarget
    const formData = new FormData(formElement)
    const rawName = String(formData.get('name') || '').trim()
    const rawPhone = String(formData.get('phone') || '').trim()
    const rawAddress = String(formData.get('address') || '').trim()

    if (rawName.length < 2) {
      setNameError('অনুগ্রহ করে আপনার সম্পূর্ণ নাম লিখুন (কমপক্ষে ২ অক্ষর)।')
      const nameInput = document.getElementById('name')
      if (nameInput) {
        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        nameInput.focus()
      }
      return
    }

    if (!isValidBdPhone(rawPhone)) {
      setPhoneError('অনুগ্রহ করে সঠিক বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX অথবা +8801XXXXXXXXX)')
      const phoneInput = document.getElementById('phone')
      if (phoneInput) {
        phoneInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        phoneInput.focus()
      }
      return
    }

    if (rawAddress.length < 8) {
      setAddressError('অনুগ্রহ করে আপনার সম্পূর্ণ ঠিকানা লিখুন (কমপক্ষে ৮ অক্ষর)।')
      const addressInput = document.getElementById('address')
      if (addressInput) {
        addressInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        addressInput.focus()
      }
      return
    }

    if (!area) {
      setAreaError('অনুগ্রহ করে ডেলিভারি এলাকা নির্বাচন করুন (ঢাকার ভেতরে অথবা ঢাকার বাইরে)।')
      const areaEl = document.getElementById('delivery-area-field')
      if (areaEl) {
        areaEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      return
    }

    if (incompleteTimerRef.current) {
      clearTimeout(incompleteTimerRef.current)
      incompleteTimerRef.current = null
    }
    capturedPhonesRef.current.add(normalizeBdPhone(rawPhone))

    setSubmitting(true)

    const generatedId = `ST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`

    const orderPayload = {
      orderId: generatedId,
      customer: {
        name: rawName,
        phone: normalizeBdPhone(rawPhone),
        address: rawAddress,
        area: area === 'insideDhaka' ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে',
      },
      items: cart.map((line) => {
        const prod = products.find((p) => p.id === line.productId)!
        return {
          productId: prod.id,
          name: prod.name,
          variant: line.variant,
          quantity: line.quantity,
          unitPrice: prod.price,
        }
      }),
      subtotal,
      deliveryCharge: delivery,
      total,
      paymentMethod: 'ক্যাশ অন ডেলিভারি',
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': generatedId,
        },
        body: JSON.stringify(orderPayload),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'অর্ডারটি গ্রহণ করা সম্ভব হয়নি। আবার চেষ্টা করুন।')
      }
      setOrderId(generatedId)
      trackMetaPixel(
        'Purchase',
        {
          content_ids: cart.map((line) => line.productId),
          content_type: 'product',
          contents: cart.map((line) => {
            const prod = products.find((p) => p.id === line.productId)!
            return {
              id: prod.id,
              quantity: line.quantity,
              item_price: Number(prod.price),
            }
          }),
          num_items: totalItemCount,
          value: Number(total),
          currency: 'BDT',
        },
        { eventID: generatedId },
      )
      setCompletedOrder({
        orderId: generatedId,
        customerName: rawName,
        phone: normalizeBdPhone(rawPhone),
        items: cart.map((line) => {
          const prod = products.find((p) => p.id === line.productId)!
          const variantLabel =
            line.variant && line.variant !== 'স্ট্যান্ডার্ড'
              ? prod.variantType === 'size'
                ? ` [সাইজ: ${line.variant}]`
                : ` [${line.variant}]`
              : ''
          return {
            name: `${prod.shortName || prod.name}${variantLabel}`,
            quantity: line.quantity,
            unitPrice: prod.price,
          }
        }),
        total,
        deliveryCharge: delivery,
      })
      setNotice(null)
      setNameError(null)
      setPhoneError(null)
      setAddressError(null)
      setAreaError(null)
      formElement.reset()
      setArea('')
      setCart([])
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'অর্ডার প্রক্রিয়া সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা সরাসরি কল করুন।',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="landing-root">
      {/* Top Banner - Responsive Compact Header Bar */}
      <div className="top-banner">
        <div className="page-container top-banner-content">
          <div className="banner-left">
            <span className="banner-pulse" />
            <span className="banner-text">
              সারা দেশে ক্যাশ অন ডেলিভারি | অগ্রিম টাকা নেই | পণ্য দেখে পেমেন্ট
            </span>
          </div>
          <div className="banner-links">
            <a href="tel:01353647131" className="banner-tel">
              <PhoneCall size={13} /> 01353647131
            </a>
            <span className="banner-sep">•</span>
            <a
              href="https://wa.me/8801353647131"
              target="_blank"
              rel="noreferrer"
              className="banner-wa"
            >
              <MessageCircle size={13} /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="main-header">
        <div className="page-container header-inner">
          <div className="logo-group">
            <a href="#home" className="header-brand-logo-link" aria-label="ST Surgical হোম">
              <Image
                src="/logo-wide.png"
                alt="ST Surgical"
                width={220}
                height={42}
                className="header-brand-logo"
                priority
              />
            </a>
          </div>

          <div className="header-actions">
            <a href="tel:01353647131" className="header-call-btn">
              <PhoneCall size={16} />
              <span>01353647131</span>
            </a>
            <button
              type="button"
              className="header-cart-btn"
              onClick={scrollToCheckout}
            >
              <ShoppingCart size={17} />
              <span className="cart-text">অর্ডার ফর্ম</span>
              {totalItemCount > 0 && (
                <span className="cart-count">{toBengaliNumber(totalItemCount)}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Live Recent Order Ticker Headline below Navbar */}
      <NavbarOrderTicker onOrderClick={selectSingleProduct} />

      {/* Hero Headline - Compact & Focused on Mobile */}
      <section className="hero-callout">
        <div className="page-container hero-container">
          <div className="urgent-badge">
            <Clock size={15} />
            <span>সীমিত সময়ের স্পেশাল ডিসকাউন্ট</span>
          </div>
          <h1 className="hero-headline">
            ব্যথামুক্ত ও সুস্থ জীবনের জন্য <br className="hidden sm:inline" />
            <span className="hero-highlight">১০০% অরিজিনাল মেডিকেল স্বাস্থ্যপণ্য</span>
          </h1>
          <p className="hero-subtext">
            ডাক্তার কর্তৃক সুপারিশকৃত প্রিমিয়াম সার্জিক্যাল সাপোর্ট ও স্বাস্থ্যপণ্য। ঘরে বসেই অর্ডার করুন, পণ্য দেখে মূল্য পরিশোধ করুন।
          </p>
          <div className="hero-cta-wrap">
            <button
              type="button"
              className="big-cta-btn"
              onClick={scrollToCheckout}
            >
              <span>পণ্যসমূহ দেখুন ও অর্ডার করুন</span>
              <ArrowDown size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* 2 PRODUCTS IN SAME ROW (DESKTOP & MOBILE) */}
      <section className="products-showcase-section" id="products">
        <div className="page-container">
          <div className="section-title-wrap">
            <h2 className="section-main-title">আমাদের প্রয়োজনীয় পণ্যসমূহ</h2>
            <p className="section-subtitle">
              যে পণ্যটি প্রয়োজন, সেটির নিচে “অর্ডার করুন” বাটনে চাপুন
            </p>
          </div>

          <div className="product-grid-two-cols">
            {products.map((product) => {
              const savings = product.compareAt ? product.compareAt - product.price : 0
              return (
                <article
                  key={product.id}
                  className="grid-product-card"
                  onClick={() => setActiveModalProduct(product)}
                >
                  {/* Auto-sliding Image */}
                  <div className="grid-card-media">
                    <ProductImageSlider
                      images={product.images}
                      alt={product.shortName}
                      badge={product.badge}
                    />
                  </div>

                  {/* Card Content */}
                  <div className="grid-card-body">
                    <span className="grid-card-category">{product.category}</span>
                    <h3 className="grid-card-title">
                      {product.shortName}
                    </h3>
                    <p className="grid-card-desc">{product.description}</p>

                    {/* Features list */}
                    <ul className="grid-card-features">
                      {product.features.slice(0, 2).map((feat, fIdx) => (
                        <li key={fIdx}>
                          <Check size={14} className="feature-check" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Compact Free Delivery & COD Highlight */}
                    <div className="grid-card-perks-bar">
                      {hasFreeDelivery([{ productId: product.id }]) && (
                        <span className="perk-badge perk-badge-free">
                          <Truck size={12} />
                          <span>ফ্রি হোম ডেলিভারি</span>
                        </span>
                      )}
                      <span className="perk-badge perk-badge-cod">
                        <ShieldCheck size={12} />
                        <span>ক্যাশ অন ডেলিভারি</span>
                      </span>
                    </div>

                    {/* Pricing with Bengali numbers */}
                    <div className="grid-card-pricing">
                      {product.compareAt && (
                        <div className="pricing-prev">
                          <span>পূর্বের মূল্য:</span>
                          <del>{formatTaka(product.compareAt)}</del>
                        </div>
                      )}
                      <div className="pricing-offer">
                        <span>অফার মূল্য:</span>
                        <strong>{formatTaka(product.price)}</strong>
                      </div>
                      {savings > 0 && (
                        <span className="pricing-save">
                          {formatTaka(savings)} ছাড়
                        </span>
                      )}
                    </div>

                    {/* Action Buttons: View Details (Desktop) & Order */}
                    <div className="grid-card-actions">
                      <button
                        type="button"
                        className="grid-card-view-btn desktop-only-view-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveModalProduct(product)
                        }}
                        title="পণ্যের বিস্তারিত দেখুন"
                      >
                        <Eye size={14} />
                        <span>বিস্তারিত</span>
                      </button>
                      <button
                        type="button"
                        className="grid-card-order-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          selectSingleProduct(product.id)
                        }}
                      >
                        <span>👉 অর্ডার করুন</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Compact Special Combo Offer Banner (Sitz Bath + Ring Cushion) */}
          <div className="combo-offer-banner">
            <div className="combo-offer-media">
              <div className="combo-thumb">
                <Image
                  src="/images/SITZ BATH/sitz bath (1).webp"
                  alt="Sitz Bath Bowl"
                  fill
                  sizes="68px"
                  className="object-contain"
                />
              </div>
              <span className="combo-plus-badge">+</span>
              <div className="combo-thumb">
                <Image
                  src="/images/Ring Cousion/ring cousion (1).webp"
                  alt="Ring Cushion"
                  fill
                  sizes="68px"
                  className="object-contain"
                />
              </div>
            </div>

            <div className="combo-offer-info">
              <div className="combo-badge-row">
                <span className="combo-hot-tag">স্পেশাল কম্বো অফার</span>
                <span className="combo-free-tag">
                  <Truck size={11} /> ফ্রি ডেলিভারি
                </span>
              </div>
              <h3 className="combo-offer-title">
                Sitz Bath Bowl + Ring Cushion কম্বো
              </h3>
              <p className="combo-offer-sub">
                পাইলস, ফিশার ও প্রসবোত্তর ব্যথায় সম্পূর্ণ সমাধান — একসাথে নিলেই {formatTaka(SITZ_RING_COMBO.discountPerSet)} ছাড়!
              </p>
            </div>

            <div className="combo-offer-cta">
              <div className="combo-price-box">
                <del className="combo-old-price">{formatTaka(SITZ_RING_COMBO.regularPrice)}</del>
                <strong className="combo-new-price">{formatTaka(SITZ_RING_COMBO.comboPrice)}</strong>
              </div>
              <button
                type="button"
                className="combo-order-btn"
                onClick={selectComboOffer}
              >
                <span>👉 কম্বো অর্ডার করুন</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Guarantee Banner */}
      <section className="guarantee-section">
        <div className="page-container">
          <div className="guarantee-grid">
            <div className="guarantee-item">
              <Truck size={28} />
              <div>
                <h4>সারা দেশে হোম ডেলিভারি</h4>
                <p>ঢাকা ও ঢাকার বাইরে দ্রুততম সময়ে সরাসরি আপনার দরজায় পণ্য পৌঁছে দেওয়া হয়।</p>
              </div>
            </div>
            <div className="guarantee-item">
              <ShieldCheck size={28} />
              <div>
                <h4>ক্যাশ অন ডেলিভারি</h4>
                <p>কোনো অগ্রিম টাকা দিতে হবে না। পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ করুন।</p>
              </div>
            </div>
            <div className="guarantee-item">
              <HeartHandshake size={28} />
              <div>
                <h4>১০০% অরিজিনাল কোয়ালিটি</h4>
                <p>চিকিৎসক অনুমোদিত ও প্রিমিয়াম গ্রেডের স্বাস্থ্য ও সার্জিক্যাল প্রোডাক্ট।</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Verified Customer Reviews Strip */}
      <CustomerReviewsStrip />

      {/* ORDER FORM: LEFT = CUSTOMER DETAILS, RIGHT = PRODUCTS & ORDER SUMMARY */}
      <section className="order-form-section" id="order-form">
        <div className="page-container">
          <div className="form-wrapper-card">
            <div className="form-wrapper-header">
              <h2 className="form-main-heading">অর্ডার কনফার্ম করতে নিচের ফর্মটি পূরণ করুন</h2>
              <p className="form-main-sub">
                কোনো অগ্রিম টাকা দিতে হবে না, পণ্য হাতে পেয়ে মূল্য পরিশোধ করবেন
              </p>
            </div>

            <form ref={orderFormRef} onSubmit={handleOrderSubmit} noValidate className="order-split-form">
              <div className="order-form-grid">
                {/* LEFT SIDE: CUSTOMER DETAILS */}
                <div className="order-col-left">
                  <div className="col-section-title">
                    <span className="step-num">{toBengaliNumber(1)}</span>
                    <h3>ডেলিভারি তথ্য দিন</h3>
                  </div>

                  <div className="form-fields-stack">
                    <div className="form-name-phone-row">
                      <div className="form-field">
                        <label htmlFor="name">
                          আপনার সম্পূর্ণ নাম <span className="req">*</span>
                        </label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          minLength={2}
                          placeholder="আপনার নাম লিখুন"
                          autoComplete="name"
                          className={`custom-input ${nameError ? 'input-error' : ''}`}
                          onChange={(e) => {
                            if (nameError && e.target.value.trim().length >= 2) {
                              setNameError(null)
                            }
                          }}
                        />
                        {nameError && (
                          <p className="field-error-hint" role="alert">
                            {nameError}
                          </p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="phone">
                          মোবাইল নম্বর <span className="req">*</span>
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          inputMode="tel"
                          placeholder="01XXXXXXXXX"
                          autoComplete="tel"
                          className={`custom-input ${phoneError ? 'input-error' : ''}`}
                          onChange={(e) => {
                            const val = e.target.value.trim()
                            if (phoneError && isValidBdPhone(val)) {
                              setPhoneError(null)
                            }
                            scheduleIncompleteLeadCapture(val)
                          }}
                        />
                        {phoneError && (
                          <p className="field-error-hint" role="alert">
                            {phoneError}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="address">
                        সম্পূর্ণ ঠিকানা (বাসা/রোড, এলাকা, থানা ও জেলা) <span className="req">*</span>
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        required
                        minLength={8}
                        rows={2}
                        placeholder="সম্পূর্ণ ঠিকানা লিখুন"
                        autoComplete="street-address"
                        className={`custom-input ${addressError ? 'input-error' : ''}`}
                        onChange={(e) => {
                          if (addressError && e.target.value.trim().length >= 8) {
                            setAddressError(null)
                          }
                        }}
                      />
                      {addressError && (
                        <p className="field-error-hint" role="alert">
                          {addressError}
                        </p>
                      )}
                    </div>

                    {/* Delivery Charge Selection: insideDhaka = 80, outsideDhaka = 130 */}
                    <div className="form-field" id="delivery-area-field">
                      <div className="delivery-label-row">
                        <label className="delivery-section-label">
                          ডেলিভারি এলাকা নির্বাচন করুন <span className="req">*</span>
                        </label>
                        {isFreeDelivery && (
                          <span className="free-shipping-alert-badge">
                            🎉 ফ্রি ডেলিভারি অফার সক্রিয়
                          </span>
                        )}
                      </div>
                      <div className={`delivery-options-grid ${areaError ? 'area-error' : ''}`}>
                        <label
                          className={`delivery-option-box ${area === 'insideDhaka' ? 'selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="area_select"
                            checked={area === 'insideDhaka'}
                            onChange={() => {
                              setArea('insideDhaka')
                              setAreaError(null)
                            }}
                          />
                          <div className="delivery-text">
                            <strong>ঢাকার ভেতরে</strong>
                            <span>
                              {isFreeDelivery
                                ? 'ফ্রি ডেলিভারি (০ টাকা)'
                                : formatTaka(DELIVERY_CHARGES.insideDhaka)}
                            </span>
                          </div>
                        </label>

                        <label
                          className={`delivery-option-box ${area === 'outsideDhaka' ? 'selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="area_select"
                            checked={area === 'outsideDhaka'}
                            onChange={() => {
                              setArea('outsideDhaka')
                              setAreaError(null)
                            }}
                          />
                          <div className="delivery-text">
                            <strong>ঢাকার বাইরে</strong>
                            <span>
                              {isFreeDelivery
                                ? 'ফ্রি ডেলিভারি (০ টাকা)'
                                : formatTaka(DELIVERY_CHARGES.outsideDhaka)}
                            </span>
                          </div>
                        </label>
                      </div>
                      {areaError && (
                        <p className="field-error-hint" role="alert">
                          {areaError}
                        </p>
                      )}
                    </div>

                    <div className="cod-banner-box">
                      <ShieldCheck size={18} />
                      <div>
                        <strong>ক্যাশ অন ডেলিভারি (Cash on Delivery)</strong>
                        <p>পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ করুন</p>
                        <p className="discreet-pack-note">
                          ১০০% গোপনীয় প্যাকেজিং (বাইরে থেকে পণ্যের নাম লেখা থাকবে না)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT SIDE: PRODUCTS & ORDER SUMMARY */}
                <div className="order-col-right">
                  <div className="col-section-title">
                    <span className="step-num">{toBengaliNumber(2)}</span>
                    <h3>পণ্য নির্বাচন করুন</h3>
                  </div>

                  {/* Product Cards in Order Form */}
                  <div className="order-products-stack">
                    {products.map((prod) => {
                      const cartItem = cart.find((item) => item.productId === prod.id)
                      const isSelected = !!cartItem
                      const activeImage =
                        (cartItem?.variant && SITZ_BATH_COLOR_IMAGES[cartItem.variant]) ||
                        prod.image

                      return (
                        <div
                          key={prod.id}
                          className={`checkout-product-card ${isSelected ? 'active' : ''}`}
                          onClick={() => toggleProductInCart(prod.id)}
                        >
                          <div className="card-radio-indicator">
                            <span className={`circle-indicator ${isSelected ? 'checked' : ''}`}>
                              {isSelected && <span className="circle-dot" />}
                            </span>
                          </div>

                          <div className="card-image-box">
                            <Image
                              src={activeImage}
                              alt={prod.shortName}
                              fill
                              sizes="50px"
                              className="object-contain"
                            />
                          </div>

                          <div className="card-meta">
                            <strong className="card-name">{prod.shortName}</strong>

                            {/* Color or Size Selection for products with multiple variants */}
                            {isSelected && prod.variants && prod.variants.length > 1 && (
                              <div
                                className="card-color-picker-wrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="card-color-label">
                                  {prod.variantType === 'size' ? 'সাইজ পছন্দ করুন:' : 'কালার পছন্দ করুন:'}
                                </span>
                                <div className="card-color-options">
                                  {prod.variants.map((v) => (
                                    <button
                                      key={v}
                                      type="button"
                                      className={`card-color-pill ${prod.variantType === 'size' ? 'size-pill' : ''} ${cartItem.variant === v ? 'active' : ''}`}
                                      onClick={() => updateCartVariant(prod.id, v)}
                                    >
                                      {prod.variantType !== 'size' && (
                                        <span className={`variant-dot variant-dot-${getVariantColorKey(v)}`} />
                                      )}
                                      <span>{v}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="card-bottom-row">
                              <div className="card-prices">
                                {prod.compareAt && <del>{formatTaka(prod.compareAt)}</del>}
                                <span className="card-offer-price">{formatTaka(prod.price)}</span>
                              </div>
                              {isSelected && (
                                <div
                                  className="card-qty-stepper"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(prod.id, -1)}
                                    aria-label="কমান"
                                  >
                                    <Minus size={13} />
                                  </button>
                                  <span>{toBengaliNumber(cartItem.quantity)}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(prod.id, 1)}
                                    aria-label="বাড়ান"
                                  >
                                    <Plus size={13} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* ORDER SUMMARY (RIGHT SIDE OF DESKTOP) */}
                  <div className="order-summary-card">
                    <h4 className="summary-card-heading">অর্ডার সামারি</h4>
                    <div className="summary-list">
                      {cart.length === 0 ? (
                        <p className="summary-empty-text">কোনো পণ্য নির্বাচিত নেই</p>
                      ) : (
                        cart.map((line) => {
                          const prod = products.find((p) => p.id === line.productId)
                          if (!prod) return null
                          return (
                            <div key={line.productId} className="summary-item-line">
                              <div className="summary-item-title">
                                <span>{prod.shortName}</span>
                                {line.variant && line.variant !== 'স্ট্যান্ডার্ড' && (
                                  <span className="summary-item-variant">
                                    ({prod.variantType === 'size' ? `সাইজ: ${line.variant}` : line.variant})
                                  </span>
                                )}
                                <small>x {toBengaliNumber(line.quantity)}</small>
                              </div>
                              <strong className="summary-item-price">
                                {formatTaka(prod.price * line.quantity)}
                              </strong>
                            </div>
                          )
                        })
                      )}

                      <div className="summary-calc-row">
                        <span>সাবটোটাল</span>
                        <strong>{formatTaka(rawSubtotal)}</strong>
                      </div>

                      {comboDiscount > 0 && (
                        <div className="summary-calc-row" style={{ color: '#15803d', fontWeight: 700 }}>
                          <span>স্পেশাল কম্বো ছাড়</span>
                          <strong>- {formatTaka(comboDiscount)}</strong>
                        </div>
                      )}

                      <div className="summary-calc-row">
                        <span>ডেলিভারি চার্জ</span>
                        {isFreeDelivery ? (
                          <strong style={{ color: '#16a34a', fontWeight: 800 }}>
                            ফ্রি ডেলিভারি (০ টাকা)
                          </strong>
                        ) : !area ? (
                          <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 600 }}>
                            এলাকা নির্বাচন করুন
                          </span>
                        ) : (
                          <strong>{formatTaka(delivery)}</strong>
                        )}
                      </div>

                      <div className="summary-calc-row summary-grand-total">
                        <span>সর্বমোট প্রদেয় টাকা</span>
                        <strong className="grand-taka">{formatTaka(total)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Status Notice */}
                  {notice && (
                    <div className={`form-notice-box ${notice.type}`} role="alert">
                      <div className="notice-content">
                        {notice.type === 'success' && <Check size={20} className="notice-icon" />}
                        <div>
                          <p className="notice-msg">{notice.text}</p>
                          {orderId && (
                            <p className="notice-id">
                              অর্ডার নম্বর: <strong>{orderId}</strong>
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotice(null)}
                        className="notice-close-btn"
                        aria-label="বন্ধ করুন"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}

                  {/* Big Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting || !cart.length}
                    className="submit-order-button"
                  >
                    {submitting ? (
                      <span>অর্ডার প্রসেস হচ্ছে...</span>
                    ) : (
                      <>
                        <span>
                          {total > 0
                            ? `অর্ডার কনফার্ম করুন — ${formatTaka(total)}`
                            : 'অর্ডার কনফার্ম করতে এখানে ক্লিক করুন'}
                        </span>
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Direct Phone / WhatsApp Ordering Assistance */}
            <div className="direct-assistance-footer">
              <p className="assistance-txt">সরাসরি ফোনে বা WhatsApp-এ কথা বলে অর্ডার করতে চান?</p>
              <div className="assistance-btns">
                <a href="tel:01353647131" className="assist-call-btn">
                  <PhoneCall size={15} />
                  <span>কল: 01353647131</span>
                </a>
                <a
                  href="https://wa.me/8801353647131?text=আমি%20ST%20Surgical%20থেকে%20পণ্য%20অর্ডার%20করতে%20চাই"
                  target="_blank"
                  rel="noreferrer"
                  className="assist-wa-btn"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp-এ মেসেজ</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="page-container footer-content">
          <div className="footer-brand-box">
            <div className="logo-group">
              <div className="logo-img-wrap footer-logo-wrap">
                <Image
                  src="/logo.png"
                  alt="ST Surgical"
                  width={36}
                  height={36}
                  className="brand-logo-img"
                />
              </div>
              <span className="logo-title">ST SURGICAL</span>
            </div>
            <p className="footer-tagline">
              উন্নতমানের স্বাস্থ্যসেবা ও অর্থোপেডিক-সার্জিক্যাল পণ্যে আপনার বিশ্বস্ত প্রতিষ্ঠান।
            </p>
          </div>
          <div className="footer-contact-box">
            <strong>জরুরি যোগাযোগ</strong>
            <p className="footer-contact-inline">
              <a href="tel:01353647131" className="footer-contact-link">
                হটলাইন: 01353647131
              </a>
              <span className="footer-contact-sep"> • </span>
              <a
                href="https://wa.me/8801353647131?text=আমি%20ST%20Surgical%20থেকে%20পণ্য%20অর্ডার%20করতে%20চাই"
                target="_blank"
                rel="noreferrer"
                className="footer-contact-link"
              >
                WhatsApp: 01353647131
              </a>
            </p>
            <p className="footer-delivery-center">সারা বাংলাদেশে হোম ডেলিভারি</p>
          </div>
        </div>
        <div className="footer-bottom-bar">
          <p>© {toBengaliNumber(new Date().getFullYear())} ST Surgical. All rights reserved.</p>
        </div>
      </footer>

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        onOrder={selectSingleProduct}
      />

      {/* Order Success Completion Modal */}
      <OrderSuccessModal
        order={completedOrder}
        onClose={() => setCompletedOrder(null)}
      />

      {/* Subtle Floating Social Proof Toaster (Bottom-Left) */}
      <FloatingSocialProofToaster onOrderClick={selectSingleProduct} />

      {/* Mobile Sticky Bar */}
      {totalItemCount > 0 && (
        <div className="mobile-sticky-checkout-bar">
          <div className="mobile-bar-info">
            <span className="mobile-bar-count">
              {toBengaliNumber(totalItemCount)}টি পণ্য নির্বাচিত
            </span>
            <strong className="mobile-bar-total">{formatTaka(total)}</strong>
          </div>
          <button
            type="button"
            className="mobile-bar-btn"
            disabled={submitting}
            onClick={handleMobileStickyOrder}
          >
            {submitting ? (
              <span>অর্ডার হচ্ছে...</span>
            ) : (
              <>
                <span>অর্ডার করুন</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      )}
    </main>
  )
}
