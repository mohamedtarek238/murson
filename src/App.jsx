import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Check,
  CircleHelp,
  Clock3,
  Eye,
  LockKeyhole,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { productConfig } from "./config/productConfig.js";
import { translations, getLanguage } from "./i18n/translations.js";
import { submitOrder } from "./services/googleSheetsApi.js";
import { formatPrice, getPricing } from "./utils/pricing.js";
import { normalizePhone, validateOrder } from "./utils/validation.js";

const emptyForm = {
  fullName: "",
  phone: "",
  alternativePhone: "",
  governorate: "",
  city: "",
  address: "",
  notes: "",
  website: "",
};

function localizedNumber(value, language) {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-EG").format(value);
}

function formatUnitPrice(amount, language) {
  return formatPrice(amount, language, Number.isInteger(amount) ? 0 : 2);
}

function scrollToOrder() {
  document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" });
}

function Header({ t, language, onToggleLanguage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="Merson Gel">
        <span className="brand-mark">M</span>
        <span>
          <strong>MERSON</strong>
          <small>{t.brandCategory}</small>
        </span>
      </a>
      <button
        className="menu-toggle icon-button"
        type="button"
        aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={menuOpen ? "navigation is-open" : "navigation"}>
        <a href="#details" onClick={() => setMenuOpen(false)}>{t.nav.product}</a>
        <a href="#how-to-use" onClick={() => setMenuOpen(false)}>{t.nav.use}</a>
        <a href="#offers" onClick={() => setMenuOpen(false)}>{t.nav.offers}</a>
        <a href="#faq" onClick={() => setMenuOpen(false)}>{t.nav.faq}</a>
        <button
          className="language-toggle"
          type="button"
          onClick={() => {
            onToggleLanguage();
            setMenuOpen(false);
          }}
          aria-label={t.nav.languageLabel}
        >
          <span className={language === "en" ? "language-active" : ""}>EN</span>
          <i>/</i>
          <span className={language === "ar" ? "language-active" : ""}>عربي</span>
        </button>
        <button className="button button-small" type="button" onClick={scrollToOrder}>
          {t.nav.order} <ArrowRight size={15} />
        </button>
      </nav>
    </header>
  );
}

function Hero({ t }) {
  return (
    <section className="hero section-wrap" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> {t.hero.eyebrow}</div>
        <h1>{t.hero.titleTop}<br /><span>{t.hero.titleBottom}</span></h1>
        <p className="hero-description">{t.hero.description}</p>
        <div className="hero-actions">
          <button className="button" type="button" onClick={scrollToOrder}>
            {t.hero.offers} <ArrowRight size={17} />
          </button>
          <a className="text-link" href="#details">{t.hero.discover} <ArrowDown size={15} /></a>
        </div>
        <div className="hero-proof">
          <span><LockKeyhole size={15} /> {t.hero.discreet}</span>
          <span><PackageCheck size={16} /> {t.hero.delivery}</span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-image-frame">
          <img
            src={productConfig.imagePath}
            alt={t.hero.imageAlt}
            loading="eager"
          />
          <div className="image-label"><span className="status-dot" /> {t.hero.photoCaption}</div>
        </div>
        <div className="image-caption">
          <span>{t.hero.index}</span>
          <span>{productConfig.name}</span>
        </div>
      </div>
    </section>
  );
}

function ProductDetails({ t }) {
  return (
    <section className="details-section section-pad" id="details">
      <div className="section-wrap">
        <div className="section-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> {t.details.eyebrow}</div>
          <h2>{t.details.titleTop}<br /><span>{t.details.titleBottom}</span></h2>
        </div>
        <div className="details-grid">
          <div className="details-intro">
            <span className="detail-index">01 — {t.details.overview}</span>
            <h3>{productConfig.name}</h3>
            <p>{t.details.description}</p>
            <span className="detail-pending"><Clock3 size={15} /> {t.details.pending}</span>
          </div>
          <div className="detail-card">
            <div className="detail-icon"><BadgeCheck size={19} /></div>
            <span className="detail-index">{t.details.contentsLabel}</span>
            <h3>{t.details.contentsTitle}</h3>
            <p>{t.details.contentsDescription}</p>
          </div>
          <div className="detail-card">
            <div className="detail-icon"><ShieldCheck size={19} /></div>
            <span className="detail-index">{t.details.commitmentLabel}</span>
            <h3>{t.details.commitmentTitle}</h3>
            <p>{t.details.commitmentDescription}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowToUse({ t }) {
  return (
    <section className="how-section section-pad" id="how-to-use">
      <div className="section-wrap how-layout">
        <div className="how-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> {t.use.eyebrow}</div>
          <h2>{t.use.titleTop}<br /><span>{t.use.titleBottom}</span></h2>
          <p>{t.use.intro}</p>
        </div>
        <div className="instruction-card">
          <div className="instruction-top"><span className="detail-index">{t.use.label}</span><CircleHelp size={18} /></div>
          <div className="instruction-placeholder">
            <span className="instruction-number">01</span>
            <div><h3>{t.use.heading}</h3><p>{t.use.description}</p></div>
          </div>
          <div className="instruction-footer"><Eye size={16} /><span>{t.use.footnote}</span></div>
        </div>
      </div>
    </section>
  );
}

function PricingCard({ quantity, selected, onSelect, t, language }) {
  const pricing = getPricing(quantity);
  const isPopular = quantity === productConfig.popularQuantity;
  const label = t.offers.names[quantity - 1];
  const quantityText = localizedNumber(quantity, language);

  return (
    <button
      className={`offer-card${selected ? " is-selected" : ""}${isPopular ? " is-popular" : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(quantity)}
    >
      {isPopular && <span className="popular-badge">{t.offers.popular}</span>}
      <span className="offer-quantity">{quantityText} <small>{quantity === 1 ? t.offers.unit : t.offers.units}</small></span>
      <span className="offer-label">{label}</span>
      <span className="offer-prices">
        <strong>{formatPrice(pricing.finalTotal, language)}</strong>
        {pricing.discountPercent > 0 && <del>{formatPrice(pricing.originalTotal, language)}</del>}
      </span>
      <span className="offer-metrics">
        <span><b>{localizedNumber(pricing.discountPercent, language)}{t.offers.percentSign}</b> {t.offers.off}</span>
        <span>{formatUnitPrice(pricing.unitAfterDiscount, language)} / {t.offers.perUnit}</span>
      </span>
      <span className={`offer-saving${pricing.discountPercent === 0 ? " saving-none" : ""}`}>
        {pricing.discountAmount > 0
          ? `${t.offers.save} ${formatPrice(pricing.discountAmount, language)}`
          : t.offers.standard}
      </span>
      <span className="offer-selector">{selected ? <Check size={15} /> : <Plus size={15} />}</span>
    </button>
  );
}

function PricingSection({ quantity, onSelect, t, language }) {
  return (
    <section className="offers-section section-pad" id="offers">
      <div className="section-wrap">
        <div className="offers-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {t.offers.eyebrow}</div>
            <h2>{t.offers.titleTop}<br /><span>{t.offers.titleBottom}</span></h2>
          </div>
          <div className="offers-aside">
            <span className="detail-index">{t.offers.label}</span>
            <p>{t.offers.intro}</p>
          </div>
        </div>
        <div className="offer-grid">
          {productConfig.offers.map((offer) => (
            <PricingCard
              key={offer.quantity}
              quantity={offer.quantity}
              selected={quantity === offer.quantity}
              onSelect={onSelect}
              t={t}
              language={language}
            />
          ))}
        </div>
        <div className="pricing-footnote"><span className="status-dot" /> {t.offers.configure}</div>
        <OrderForm quantity={quantity} t={t} language={language} />
      </div>
    </section>
  );
}

function FormField({ id, label, required, error, children, className = "" }) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="required-mark"> *</span>}</label>
      {children}
      {error && <span className="field-error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

function getSubmissionError(error, t, language) {
  if (error.message === "endpoint_missing") return t.offers.endpointMissing;
  if (error.message === "request_timeout") return t.offers.timeout;
  if (error.message === "invalid_response") return t.offers.invalidResponse;
  if (error.message === "order_failed") return t.offers.error;
  return language === "ar" ? t.offers.error : error.message;
}

function OrderForm({ quantity, t, language }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);
  const [success, setSuccess] = useState(null);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const pricing = useMemo(() => getPricing(quantity), [quantity]);

  useEffect(() => {
    if (notice) {
      const timer = window.setTimeout(() => setNotice(null), 6000);
      return () => window.clearTimeout(timer);
    }
  }, [notice]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateOrder(values, language);
    setErrors(nextErrors);
    setNotice(null);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    if (values.website) return;

    setSubmitting(true);
    const orderId = pendingOrderId || window.crypto?.randomUUID?.() ||
      `MG-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setPendingOrderId(orderId);
    const payload = {
      orderId,
      customerName: values.fullName.trim(),
      phone: normalizePhone(values.phone),
      alternativePhone: values.alternativePhone.trim()
        ? normalizePhone(values.alternativePhone)
        : "",
      governorate: values.governorate,
      city: values.city.trim(),
      address: values.address.trim(),
      quantity,
      originalPrice: pricing.originalTotal,
      discountPercent: pricing.discountPercent,
      discountAmount: pricing.discountAmount,
      finalPrice: pricing.finalTotal,
      paymentMethod: "Cash on Delivery",
      notes: values.notes.trim(),
      website: values.website,
    };

    try {
      const result = await submitOrder(payload);
      setSuccess({ orderId: result.orderId || orderId, quantity });
      setValues(emptyForm);
      setPendingOrderId(null);
    } catch (error) {
      setNotice({ type: "error", text: getSubmissionError(error, t, language) });
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    const successQuantity = localizedNumber(success.quantity, language);
    return (
      <div className="success-panel" role="status" aria-live="polite">
        <span className="success-icon"><Check size={23} /></span>
        <div className="success-copy">
          <span className="detail-index">{t.offers.successEyebrow}</span>
          <h3>{t.offers.successTitle}</h3>
          <p>{t.offers.successOrder} <strong>{success.orderId}</strong> {t.offers.successFor} {successQuantity} {t.offers.units} {t.offers.successRecorded}</p>
          <button className="text-link" type="button" onClick={() => setSuccess(null)}>{t.offers.another} <ArrowRight size={15} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-layout" id="order-form">
      <div className="order-form-panel">
        <div className="form-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> {t.offers.formEyebrow}</div>
          <h3>{t.offers.formTitle}</h3>
          <p>{t.offers.formIntro}</p>
        </div>
        {notice && <div className="form-notice" role="alert">{notice.text}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <FormField id="fullName" label={t.offers.name} required error={errors.fullName}>
              <input id="fullName" name="fullName" autoComplete="name" value={values.fullName} onChange={updateField} aria-invalid={Boolean(errors.fullName)} />
            </FormField>
            <FormField id="phone" label={t.offers.phone} required error={errors.phone}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={t.offers.phonePlaceholder} value={values.phone} onChange={updateField} aria-invalid={Boolean(errors.phone)} />
            </FormField>
            <FormField id="alternativePhone" label={t.offers.alternativePhone} error={errors.alternativePhone}>
              <input id="alternativePhone" name="alternativePhone" type="tel" inputMode="tel" autoComplete="tel" placeholder={t.offers.optional} value={values.alternativePhone} onChange={updateField} aria-invalid={Boolean(errors.alternativePhone)} />
            </FormField>
            <FormField id="governorate" label={t.offers.governorate} required error={errors.governorate}>
              <select id="governorate" name="governorate" autoComplete="address-level1" value={values.governorate} onChange={updateField} aria-invalid={Boolean(errors.governorate)}>
                <option value="">{t.offers.selectGovernorate}</option>
                {t.offers.governors.map((governorate) => <option key={governorate} value={governorate}>{governorate}</option>)}
              </select>
            </FormField>
            <FormField id="city" label={t.offers.city} required error={errors.city}>
              <input id="city" name="city" autoComplete="address-level2" value={values.city} onChange={updateField} aria-invalid={Boolean(errors.city)} />
            </FormField>
            <FormField id="address" label={t.offers.address} required error={errors.address} className="field-wide">
              <textarea id="address" name="address" autoComplete="street-address" rows="3" placeholder={t.offers.addressPlaceholder} value={values.address} onChange={updateField} aria-invalid={Boolean(errors.address)} />
            </FormField>
            <FormField id="notes" label={t.offers.notes} error={errors.notes} className="field-wide">
              <textarea id="notes" name="notes" rows="2" placeholder={t.offers.optional} value={values.notes} onChange={updateField} aria-invalid={Boolean(errors.notes)} />
            </FormField>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex="-1" autoComplete="off" value={values.website} onChange={updateField} />
            </div>
          </div>
          <div className="privacy-note"><LockKeyhole size={15} /><p>{t.offers.privacy}</p></div>
          <button className="button button-confirm" type="submit" disabled={submitting}>
            {submitting ? <><span className="spinner" /> {t.offers.submitting}</> : <>{t.offers.confirm} <ArrowRight size={17} /></>}
          </button>
          <div className="secure-caption"><ShieldCheck size={14} /> {t.offers.secure}</div>
        </form>
      </div>

      <aside className="summary-card" aria-live="polite">
        <div className="summary-top"><span className="detail-index">{t.offers.order}</span><ShoppingBag size={18} /></div>
        <div className="summary-product">
          <span className="summary-product-icon"><span>M</span></span>
          <div><strong>{productConfig.name}</strong><span>{t.offers.product} · {localizedNumber(quantity, language)} {quantity === 1 ? t.offers.unit : t.offers.units}</span></div>
          <strong>{formatPrice(pricing.originalTotal, language)}</strong>
        </div>
        <div className="quantity-control">
          <span>{t.offers.quantity}</span><strong>{localizedNumber(quantity, language)} {quantity === 1 ? t.offers.unit : t.offers.units}</strong>
        </div>
        <div className="summary-lines">
          <div><span>{t.offers.original}</span><span>{formatPrice(pricing.originalTotal, language)}</span></div>
          <div><span>{t.offers.discount}</span><span className="discount-value">−{localizedNumber(pricing.discountPercent, language)}{t.offers.percentSign}</span></div>
          <div><span>{t.offers.savings}</span><span className="discount-value">−{formatPrice(pricing.discountAmount, language)}</span></div>
        </div>
        <div className="summary-total"><span>{t.offers.total}</span><strong>{formatPrice(pricing.finalTotal, language)}</strong></div>
        <div className="payment-row"><span>{t.offers.payment}</span><span><span className="payment-dot" /> {t.offers.cod}</span></div>
        <div className="summary-disclaimer"><LockKeyhole size={14} /> {t.offers.discreet}</div>
        <div className="demo-price-note">{t.offers.currencyNote}</div>
      </aside>
    </div>
  );
}

function FAQ({ t }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="faq-section section-pad" id="faq">
      <div className="section-wrap faq-layout">
        <div className="faq-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> {t.faq.eyebrow}</div>
          <h2>{t.faq.titleTop}<br /><span>{t.faq.titleBottom}</span></h2>
          <p>{t.faq.intro}</p>
        </div>
        <div className="faq-list">
          {t.faq.items.map((item, index) => (
            <div className={`faq-item${open === index ? " is-open" : ""}`} key={item.question}>
              <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>
                <span>{item.question}</span>{open === index ? <Minus size={17} /> : <Plus size={17} />}
              </button>
              {open === index && <p>{item.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Reviews({ t }) {
  return (
    <section className="reviews-section">
      <div className="section-wrap reviews-inner">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> {t.reviews.eyebrow}</div>
          <h2>{t.reviews.titleTop}<br /><span>{t.reviews.titleBottom}</span></h2>
        </div>
        <div className="reviews-empty">
          <span className="review-stars" aria-label={t.reviews.eyebrow}>— — — — —</span>
          <p>{t.reviews.empty}</p>
        </div>
      </div>
    </section>
  );
}

function Footer({ showTop, t, language, quantity }) {
  const whatsappUrl = productConfig.whatsappNumber
    ? `https://wa.me/${productConfig.whatsappNumber}`
    : null;
  const year = localizedNumber(new Date().getFullYear(), language);
  const total = getPricing(quantity).finalTotal;
  return (
    <>
      <footer className="site-footer">
        <div className="section-wrap footer-main">
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark">M</span>
            <span><strong>MERSON</strong><small>{t.brandCategory}</small></span>
          </a>
          <p>{t.footer.tagline}<br />{t.footer.service}</p>
          <div className="footer-links">
            <a href="#details">{t.footer.product}</a>
            <a href="#offers">{t.footer.offers}</a>
            <a href="#faq">{t.footer.faq}</a>
            {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer">{t.footer.whatsapp}</a>}
          </div>
        </div>
        <div className="section-wrap footer-bottom">
          <span>© {year} Merson. {t.footer.rights}</span>
          <span>{t.footer.disclaimer}</span>
          <a href="#home">{t.footer.top} <ArrowUp size={14} /></a>
        </div>
      </footer>
      {whatsappUrl && <a className="whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label={t.footer.whatsapp}>WA</a>}
      {showTop && <button className="scroll-top" type="button" aria-label={t.footer.top} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><ArrowUp size={18} /></button>}
      <div className="mobile-order-bar">
        <div><span>{t.offers.selectedTotal}</span><strong>{formatPrice(total, language)}</strong></div>
        <button className="button" type="button" onClick={scrollToOrder}>{t.offers.choose} <ArrowRight size={16} /></button>
      </div>
    </>
  );
}

export default function App() {
  const [quantity, setQuantity] = useState(3);
  const [language, setLanguage] = useState(getLanguage);
  const [showTop, setShowTop] = useState(false);
  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.title = t.seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.seo.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", t.seo.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", t.seo.description);
    try {
      window.localStorage.setItem("merson-language", language);
    } catch {
      // The page still works when browser storage is disabled.
    }
  }, [language, t]);

  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 560);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Header t={t} language={language} onToggleLanguage={() => setLanguage(language === "en" ? "ar" : "en")} />
      <main>
        <Hero t={t} />
        <ProductDetails t={t} />
        <HowToUse t={t} />
        <PricingSection quantity={quantity} onSelect={setQuantity} t={t} language={language} />
        <Reviews t={t} />
        <FAQ t={t} />
      </main>
      <Footer showTop={showTop} t={t} language={language} quantity={quantity} />
    </>
  );
}
