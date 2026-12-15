"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Rudra Collection (Rishikesh, Uttarakhand)
   7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand 249201
   Ethnic & Readymade Clothing Store · Established 2022 · Phone: +91 82181 65470
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "rudra_collection_rishikesh_01",
  businessName: "Rudra Collection",
  subHeading: "Suits · Sarees · Lehengas · Anarkalis · Indo-Western",
  tagline: "ETHNIC & READYMADE CLOTHING STORE IN RISHIKESH, UTTARAKHAND",
  description:
    "Established in early 2022 at 7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand 249201, Rudra Collection is an ethnic and readymade clothing store offering unstitched and readymade suits, sarees, lehengas, Anarkalis, Farshi suits, party gowns, Indo-Western dresses, co-ord sets, short kurti-plazzo sets, leggings and readymade blouses across cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi fabrics.",
  city: "Rishikesh, Uttarakhand",
  fullAddress:
    "7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand 249201",
  phone: "+918218165470",
  cleanPhone: "918218165470",
  logoUrl: "/logo.png", // /public/logo.png (na ho to monogram dikhega)
  logoInitials: "RC",
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJF0JRlGsXCTkRUPV1i4fuKI0",
  mapsDirectionUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Rudra+Collection+Railway+Station+Rd+Rishikesh&destination_place_id=ChIJF0JRlGsXCTkRUPV1i4fuKI0",
  // 8 Quick Actions (4 upar: Call, WhatsApp, Save Contact, Directions | niche active social links)
  instagramUrl: "https://www.instagram.com/rudra_collectionrishikesh?bqrl=MXJ4YXdmM2Y1bDAyZQ==",
  facebookUrl: "",
  websiteUrl: "",
  googlePageUrl:
    "https://www.google.com/maps/place/?q=place_id:ChIJF0JRlGsXCTkRUPV1i4fuKI0",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic shopper in Rishikesh, Uttarakhand writing an unscripted Google Maps review for Rudra Collection at 7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh. Write like a real human speaking straight from the heart about their unstitched & readymade suits, sarees, lehengas, Anarkalis, Farshi suits, party gowns, Indo-Western dresses, co-ord sets, short kurti-plazzo sets, leggings, readymade blouses and fabrics like cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi. Never claim Cash on Delivery or Free Returns. Never use robotic or repetitive openings.",
  // NOTE: chips ke labels rudra-collection-rishikesh/app/api/reviews/route.js ke CHIPS se bilkul exact same hain
  chips: [
    {
      label: "All",
      context:
        "overall ethnic wear and readymade clothing shopping experience at Rudra Collection Rishikesh",
    },
    {
      label: "Suits (Stitched & Unstitched)",
      context:
        "fresh collection of unstitched and readymade suits in cotton, muslin, crepe, cambric and chanderi",
    },
    {
      label: "Sarees & Lehengas",
      context:
        "festive organza and tissue sarees alongside graceful wedding and party lehengas",
    },
    {
      label: "Anarkalis & Farshi Suits",
      context:
        "stylish flared Anarkalis and trendy Farshi suits for festive and family occasions",
    },
    {
      label: "Gowns & Indo-Western",
      context:
        "chic party wear gowns and stylish Indo-Western dresses for receptions and celebrations",
    },
    {
      label: "Co-ord & Kurti-Plazzo Sets",
      context:
        "breezy co-ord sets and comfortable short kurti-plazzo sets in cotton, rayon and cambric",
    },
    {
      label: "Leggings & Blouses",
      context:
        "well-stitched readymade blouses in festive shades and comfortable everyday leggings",
    },
    {
      label: "Premium Fabrics",
      context:
        "rich variety of fabrics including cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi",
    },
    {
      label: "Latest Festive Designs",
      context:
        "fresh, trendy festive arrivals and modern colour combinations with neat finishing",
    },
    {
      label: "Polite Staff & Fair Rates",
      context:
        "polite, patient staff behaviour and fair, reasonable pricing for the quality offered",
    },
    {
      label: "Railway Station Rd Rishikesh",
      context:
        "easy-to-reach ethnic clothing store at 7, Railway Station Road, Swarnim, Manvendera Nagar, Rishikesh",
    },
  ],
};

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Rudra Collection, 7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand 249201"
)}&t=&z=16&ie=UTF8&iwloc=B&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   ROYAL SILK BOUTIQUE CHIME (Web Audio API)
   Delicate sitar-harp harmonic arpeggio (E5 -> G#5 -> B5 -> E6)
   ===================================================================== */
function playBoutiqueWelcomeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.4, now);
    master.connect(ctx.destination);

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.08;
      osc.type = idx === 3 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.15, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.52);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.56);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
    return played;
  } catch {
    return false;
  }
}

export default function RudraCollectionRishikeshPage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introUnveiled, setIntroUnveiled] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.1-Second Royal Peacock-Teal & Silk Couture Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playBoutiqueWelcomeChime();
      if (ok) soundPlayedRef.current = true;
    };

    const unveilTimer = window.setTimeout(() => {
      setIntroUnveiled(true);
      triggerSoundOnce();
    }, 240);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1780);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2180);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playBoutiqueWelcomeChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(unveilTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        recentLengthsRef.current = [
          ...recentLengthsRef.current,
          data.meta,
        ].slice(-6);
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        setError(err.message || "Unable to generate a draft.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  // Single-Keyword Selection Only
  function handleChipChange(chipObj) {
    if (selectedLabels.length === 1 && selectedLabels[0] === chipObj.label) {
      generateAIReview([chipObj.label], language);
      return;
    }

    setSelectedLabels([chipObj.label]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    try {
      const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${CLIENT_CONFIG.businessName} Rishikesh
ORG:${CLIENT_CONFIG.businessName}
TEL;TYPE=CELL:${CLIENT_CONFIG.phone}
ADR;TYPE=WORK:;;${CLIENT_CONFIG.fullAddress};;;;
NOTE:${CLIENT_CONFIG.subHeading}
END:VCARD`;

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Rudra_Collection_Rishikesh.vcf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches the dark Royal Maroon intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #591120 0%, #360812 58%, #1c0308 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.1-SECOND ROYAL MAROON & CHAMPAGNE GOLD COUTURE INTRO
          Deep Velvet Maroon + Champagne Gold Arch + Flared Anarkali / Ethnic Silhouette
          ========================================= */}
      {showIntro && (
        <div
          className={`rudra-intro-overlay ${introUnveiled ? "unveiled" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroUnveiled(true);
            playBoutiqueWelcomeChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="rudra-intro-glow" aria-hidden="true"></div>

          <div className="rudra-intro-card">
            <div className="rudra-3d-stage" aria-hidden="true">
              <span className="rudra-halo ring-1"></span>
              <span className="rudra-halo ring-2"></span>

              {/* 3D Royal Ethnic Arch + Flared Silk Anarkali / Lehenga Drape */}
              <div className="rudra-svg-model">
                <svg viewBox="0 0 248 180" width="230" height="168" fill="none">
                  <defs>
                    <linearGradient
                      id="rudraGold3d"
                      x1="36"
                      y1="16"
                      x2="212"
                      y2="162"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff7e0" />
                      <stop offset="48%" stopColor="#e3bd72" />
                      <stop offset="100%" stopColor="#9e7428" />
                    </linearGradient>
                    <linearGradient
                      id="silkMaroon3d"
                      x1="82"
                      y1="52"
                      x2="166"
                      y2="156"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#a82840" />
                      <stop offset="52%" stopColor="#7a1c2e" />
                      <stop offset="100%" stopColor="#420a14" />
                    </linearGradient>
                    <linearGradient
                      id="dupattaChampagne"
                      x1="84"
                      y1="56"
                      x2="168"
                      y2="122"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff5d6" />
                      <stop offset="55%" stopColor="#e5be73" />
                      <stop offset="100%" stopColor="#b08230" />
                    </linearGradient>
                  </defs>

                  <ellipse
                    cx="124"
                    cy="164"
                    rx="82"
                    ry="8.5"
                    fill="#140206"
                    opacity="0.68"
                  />

                  {/* Royal Scalloped Boutique Arch */}
                  <path
                    d="M48 158V78C48 44 80 22 124 18C168 22 200 44 200 78V158"
                    stroke="url(#rudraGold3d)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M60 158V82C60 53 88 34 124 30C160 34 188 53 188 82V158"
                    stroke="#f3d9a2"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                    opacity="0.68"
                  />

                  {/* Hanging Royal Medallion */}
                  <circle cx="124" cy="18" r="4" fill="#fff3cf" />

                  {/* Couture Ethnic Bodice */}
                  <path
                    d="M111 54H137L133 78H115L111 54Z"
                    fill="url(#silkMaroon3d)"
                    stroke="url(#rudraGold3d)"
                    strokeWidth="1.4"
                  />
                  {/* Flowing Silk Dupatta Drape */}
                  <path
                    className="silk-thread-draw"
                    d="M110 56C96 72 90 92 86 112"
                    stroke="url(#dupattaChampagne)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    className="silk-thread-draw"
                    d="M138 56C152 72 158 92 162 112"
                    stroke="url(#dupattaChampagne)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />

                  {/* Flared Anarkali / Lehenga Skirt */}
                  <path
                    d="M113 80H135L168 152C140 160 108 160 80 152L113 80Z"
                    fill="url(#silkMaroon3d)"
                    stroke="url(#rudraGold3d)"
                    strokeWidth="1.8"
                  />
                  {/* Chanderi / Zari Kali Lines */}
                  <path
                    className="silk-thread-draw"
                    d="M119 81L104 154M124 81V156M129 81L144 154"
                    stroke="#ebd094"
                    strokeWidth="1.15"
                    opacity="0.72"
                  />
                  {/* Embroidered Zari Border */}
                  <path
                    d="M85 142C110 149 138 149 163 142"
                    stroke="url(#dupattaChampagne)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M90 132C112 138 136 138 158 132"
                    stroke="#f7dfa9"
                    strokeWidth="1.2"
                    strokeDasharray="3 4"
                    opacity="0.88"
                  />

                  {/* Twinkling Sparkles */}
                  <path
                    className="rudra-sparkle"
                    d="M192 42L194 48L200 50L194 52L192 58L190 52L184 50L190 48L192 42Z"
                    fill="#fff3cf"
                  />
                  <path
                    className="rudra-sparkle sp-2"
                    d="M56 58L57.6 62.4L62 64L57.6 65.6L56 70L54.4 65.6L50 64L54.4 62.4L56 58Z"
                    fill="#e3bd72"
                  />
                </svg>
              </div>
            </div>

            <div className="rudra-intro-meta">
              <p className="rudra-intro-brand">{CLIENT_CONFIG.businessName}</p>
              <div className="rudra-intro-pill">
                <span className="rudra-pill-dot"></span>
                <span>ETHNIC COUTURE • RISHIKESH</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          PREMIUM ANIMATED BACKGROUND (100% Scroll-Safe GPU Transform Only)
          Drifting Champagne-Gold & Rose-Maroon Silk Auras + Sweeping Silk Sheen + Rotating Zari Rosettes
          ========================================= */}
      <div className="bg-ambient-layer" aria-hidden="true">
        <span className="bg-silk-sheen"></span>
        <span className="bg-orb bg-orb-gold"></span>
        <span className="bg-orb bg-orb-maroon"></span>
        <span className="bg-orb bg-orb-blush"></span>

        {/* Gently Rotating Zari Filigree Rosettes (Pure CSS Transform = Zero Repaint Glitch) */}
        <svg className="bg-rosette bg-rosette-top" viewBox="0 0 200 200" fill="none">
          <circle
            cx="100"
            cy="100"
            r="84"
            stroke="#c9993f"
            strokeWidth="1.15"
            strokeDasharray="8 10"
          />
          <circle cx="100" cy="100" r="58" stroke="#7a1c2e" strokeWidth="0.95" />
          <circle
            cx="100"
            cy="100"
            r="32"
            stroke="#c9993f"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
        </svg>

        <svg className="bg-rosette bg-rosette-bottom" viewBox="0 0 220 220" fill="none">
          <circle
            cx="110"
            cy="110"
            r="92"
            stroke="#7a1c2e"
            strokeWidth="1"
            strokeDasharray="10 12"
          />
          <circle cx="110" cy="110" r="64" stroke="#c9993f" strokeWidth="1.1" />
        </svg>

        {/* Floating Golden Shimmer Motes */}
        <span className="bg-mote mote-1"></span>
        <span className="bg-mote mote-2"></span>
        <span className="bg-mote mote-3"></span>
        <span className="bg-mote mote-4"></span>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Silk & Zari Diamond Crest Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        <p className="experience-tracker-title">SHARE YOUR EXPERIENCE</p>

        {/* Filter Chips (Single-Keyword Selection Only · 100% Scroll-Safe) */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {active && (
                  <span className="pill-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (4 DEFAULT TOP + SOCIAL BOTTOM)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Rudra Collection ethnic wear gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              RUDRA COLLECTION • RISHIKESH
            </span>

            <h2 className="gallery-title">Explore Our Ethnic Collection</h2>

            <p className="gallery-subtitle">
              Suits, sarees, lehengas, Anarkalis, Farshi suits & Indo-Western
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.googlePageUrl || CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • Railway Station Rd, Manvendera Nagar, Rishikesh</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           RUDRA COLLECTION — RISHIKESH, UTTARAKHAND
           WARM CHAMPAGNE-CREAM (#f8f1ea) + ROYAL MAROON (#7a1c2e) + ANTIQUE GOLD (#c9993f)
           ========================================= */

        :root {
          --brand: #7a1c2e;
          --brand-mid: #96263b;
          --brand-dark: #4a0f1a;
          --brand-light: #fcf5ec;
          --gold: #b8882e;
          --gold-soft: #dec084;
          --ink: #341d21;
          --muted: #765f62;
          --border: rgba(212, 184, 146, 0.56);
          --line: #ebd8c0;
          --surface: #fffdfb;
          --shadow: 0 12px 32px rgba(90, 16, 32, 0.09);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #f8f1ea !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           PREMIUM GPU-SAFE ANIMATED BACKGROUND
           (Pure transform/opacity animations — Zero button vanish on mobile scroll!)
           ========================================= */

        .bg-ambient-layer {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          height: 100lvh;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-silk-sheen {
          position: absolute;
          top: -35%;
          left: -45%;
          width: 190%;
          height: 170%;
          background: linear-gradient(
            115deg,
            transparent 35%,
            rgba(255, 252, 245, 0.72) 48%,
            rgba(227, 191, 120, 0.24) 52%,
            transparent 66%
          );
          animation: silkDrift 14s ease-in-out infinite alternate;
        }

        @keyframes silkDrift {
          0% {
            transform: translate3d(-10%, -3%, 0) rotate(-3deg);
          }
          100% {
            transform: translate3d(10%, 3%, 0) rotate(3deg);
          }
        }

        .bg-orb {
          position: absolute;
          border-radius: 50%;
          animation: orbFloat 10s ease-in-out infinite alternate;
        }

        .bg-orb-gold {
          width: 360px;
          height: 360px;
          top: -135px;
          left: -110px;
          background: radial-gradient(
            circle,
            rgba(224, 184, 110, 0.42) 0%,
            rgba(224, 184, 110, 0.14) 48%,
            transparent 72%
          );
        }

        .bg-orb-maroon {
          width: 350px;
          height: 350px;
          top: 32%;
          right: -150px;
          background: radial-gradient(
            circle,
            rgba(150, 38, 59, 0.14) 0%,
            rgba(150, 38, 59, 0.05) 50%,
            transparent 72%
          );
          animation-duration: 12s;
          animation-delay: -4s;
        }

        .bg-orb-blush {
          width: 380px;
          height: 380px;
          bottom: -110px;
          left: -130px;
          background: radial-gradient(
            circle,
            rgba(232, 196, 134, 0.36) 0%,
            rgba(232, 196, 134, 0.1) 50%,
            transparent 72%
          );
          animation-duration: 13s;
          animation-delay: -7s;
        }

        @keyframes orbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(20px, 24px, 0) scale(1.08);
          }
        }

        .bg-rosette {
          position: absolute;
          opacity: 0.22;
        }

        .bg-rosette-top {
          width: 190px;
          height: 190px;
          top: 44px;
          left: -74px;
          animation: rosetteSpin 36s linear infinite;
        }

        .bg-rosette-bottom {
          width: 220px;
          height: 220px;
          bottom: 58px;
          right: -84px;
          animation: rosetteSpinReverse 42s linear infinite;
        }

        @keyframes rosetteSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rosetteSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        .bg-mote {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle, #e8c374 0%, rgba(201, 153, 63, 0) 70%);
          animation: moteFloat 8s ease-in-out infinite alternate;
        }

        .mote-1 {
          width: 8px;
          height: 8px;
          top: 16%;
          right: 14%;
        }

        .mote-2 {
          width: 6px;
          height: 6px;
          top: 42%;
          left: 10%;
          animation-duration: 9.5s;
          animation-delay: -2s;
        }

        .mote-3 {
          width: 7px;
          height: 7px;
          bottom: 28%;
          right: 11%;
          animation-duration: 10.5s;
          animation-delay: -4s;
        }

        .mote-4 {
          width: 6px;
          height: 6px;
          bottom: 14%;
          left: 18%;
          animation-duration: 8.5s;
          animation-delay: -6s;
        }

        @keyframes moteFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(0.8);
            opacity: 0.3;
          }
          100% {
            transform: translate3d(8px, -18px, 0) scale(1.25);
            opacity: 0.85;
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.1-SECOND ROYAL MAROON & CHAMPAGNE GOLD COUTURE INTRO
           ========================================= */

        .rudra-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #591120 0%,
            #360812 58%,
            #1c0308 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .rudra-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(227, 189, 114, 0.13) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .rudra-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .rudra-intro-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(227, 189, 114, 0.34) 0%,
            rgba(150, 38, 59, 0.24) 52%,
            transparent 74%
          );
          transform: scale(0.88);
          transition: transform 0.72s ease;
        }

        .rudra-intro-overlay.unveiled .rudra-intro-glow {
          transform: scale(1.38);
        }

        .rudra-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .rudra-3d-stage {
          position: relative;
          width: 244px;
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .rudra-halo {
          position: absolute;
          left: 50%;
          top: 52%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 88px;
          height: 88px;
          border: 2px solid rgba(227, 189, 114, 0.84);
        }

        .ring-2 {
          width: 68px;
          height: 68px;
          border: 1.5px solid rgba(255, 243, 220, 0.72);
        }

        .rudra-intro-overlay.unveiled .ring-1 {
          animation: rudraHaloPulse 1.05s ease-out forwards;
        }

        .rudra-intro-overlay.unveiled .ring-2 {
          animation: rudraHaloPulse 0.9s ease-out 0.14s forwards;
        }

        @keyframes rudraHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .rudra-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(18px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.6));
          transition:
            transform 0.6s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .rudra-intro-overlay.unveiled .rudra-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .silk-thread-draw {
          stroke-dasharray: 220;
          stroke-dashoffset: 220;
        }

        .rudra-intro-overlay.unveiled .silk-thread-draw {
          animation: silkDraw 1.05s ease-out forwards;
        }

        @keyframes silkDraw {
          to {
            stroke-dashoffset: 0;
          }
        }

        .rudra-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
        }

        .rudra-intro-overlay.unveiled .rudra-sparkle {
          animation: rudraTwinkle 1.15s ease-in-out infinite alternate;
        }

        .rudra-intro-overlay.unveiled .sp-2 {
          animation-delay: 0.25s;
        }

        @keyframes rudraTwinkle {
          0% {
            opacity: 0.25;
            transform: scale(0.72) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: scale(1.18) rotate(22deg);
          }
        }

        .rudra-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .rudra-intro-brand {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 25px;
          font-weight: 800;
          color: #fffdf8;
          margin: 0;
          letter-spacing: 0.2px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.52);
        }

        .rudra-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(227, 189, 114, 0.46);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.4px;
          color: #f8e7be;
        }

        .rudra-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #e3bd72;
          box-shadow: 0 0 10px #e3bd72;
        }

        /* =========================================
           MAIN LAYOUT + WARM CHAMPAGNE-CREAM BACKGROUND
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 12% 6%, #f4e6d0 0%, transparent 48%),
            radial-gradient(ellipse at 90% 30%, #f6e2e6 0%, transparent 46%),
            radial-gradient(rgba(122, 28, 46, 0.045) 1px, transparent 1px),
            linear-gradient(170deg, #faf4ec 0%, #fcf8f3 50%, #f5ebe1 100%);
          background-size: 100% 100%, 100% 100%, 26px 26px, 100% 100%;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 94px;
          height: 94px;
          border-radius: 50%;
          background: linear-gradient(145deg, #96263b, #7a1c2e 55%, #4a0f1a);
          overflow: hidden;
          display: grid;
          place-items: center;
          margin: 8px 0 16px;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #e3bd72;
          box-shadow:
            0 0 0 5px #ffffff,
            0 0 0 6.5px #d4b06a,
            0 12px 26px rgba(90, 16, 32, 0.2),
            inset 0 2px 4px rgba(255, 250, 236, 0.34);
          transition: transform 0.2s ease;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #fff5db;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        .brand-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 25px;
          line-height: 1.18;
          font-weight: 800;
          color: var(--brand-dark);
          margin: 0 0 3px;
          letter-spacing: 0.1px;
        }

        .brand-serif-subtitle {
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 12px;
          font-weight: 600;
          color: var(--gold);
          margin: 0 0 3px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 2px auto 3px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #d9b56c, transparent);
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--gold);
          animation: crestPulse 3s ease-in-out infinite;
        }

        @keyframes crestPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #c9993f;
          font-size: 13.5px;
          line-height: 1;
          margin: 0 0 3px;
          filter: drop-shadow(0 2px 3px rgba(184, 136, 46, 0.28));
        }

        .experience-tracker-title {
          display: inline-block;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.9px;
          color: var(--muted);
          text-transform: uppercase;
          margin: 0 auto 6px;
          padding: 0 10px 3px;
          border-bottom: 1px solid rgba(201, 153, 63, 0.42);
        }

        /* =========================================
           PREMIUM 3D KEYWORD PILLS (Screenshot Warm Cream + Royal Maroon Active)
           ========================================= */

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 6px 6.5px;
          margin: 0 auto 7px;
          padding: 0 2px;
          box-sizing: border-box;
          width: 100%;
        }

        .embossed-pill {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3.5px;
          border-radius: 999px;
          padding: 4.5px 10.5px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 600;
          line-height: 1.25;
          letter-spacing: 0.1px;

          background: linear-gradient(
            180deg,
            #fffdf9 0%,
            #fbf5ea 52%,
            #f3e8d6 100%
          );
          color: #4a1c24;
          border: 1px solid #e6d5bc;

          cursor: pointer;

          box-shadow:
            0 2px 0 #dfd0b8,
            0 4px 8px rgba(90, 16, 32, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 1);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease,
            background 0.16s ease,
            color 0.16s ease,
            border-color 0.16s ease;
        }

        .embossed-pill:hover {
          transform: translateY(-1px);
          color: #4a0f1a;
          border-color: #c9993f;
          box-shadow:
            0 3px 0 #d5bd92,
            0 6px 12px rgba(90, 16, 32, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .embossed-pill:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #d5c4a8,
            0 1px 3px rgba(90, 16, 32, 0.1);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #96263b 0%,
            #7a1c2e 50%,
            #5a1020 100%
          );
          color: #ffffff;
          font-weight: 600;
          border: 1px solid #4a0c18;
          box-shadow:
            0 2px 0 #3d0913,
            0 5px 12px rgba(122, 28, 46, 0.32),
            inset 0 1px 0 rgba(255, 245, 236, 0.26);
        }

        .pill-check {
          color: #f3d79e;
          font-weight: 700;
          font-size: 10px;
          line-height: 1;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #3d0913,
            0 2px 4px rgba(122, 28, 46, 0.26);
        }

        /* =========================================
           LANGUAGE SELECTOR (White Capsule + Royal Maroon Active)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(180deg, #ffffff 0%, #f5ede2 100%);
          border-radius: 999px;
          padding: 3.5px;
          gap: 3px;
          margin: 0 auto 9px;
          border: 1px solid #e6d5bc;
          box-shadow:
            0 4px 10px rgba(90, 16, 32, 0.08),
            inset 0 1px 1px rgba(255, 255, 255, 0.98);
        }

        .capsule-lang-btn {
          appearance: none;
          -webkit-appearance: none;
          padding: 5.5px 16px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          color: var(--muted);
          cursor: pointer;

          transition:
            transform 0.14s ease,
            background 0.18s ease,
            box-shadow 0.18s ease,
            color 0.18s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #96263b 0%,
            #7a1c2e 50%,
            #5a1020 100%
          );
          color: #ffffff;
          border-color: #4a0c18;
          box-shadow:
            0 2px 0 #3d0913,
            0 4px 9px rgba(122, 28, 46, 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.26);
        }

        .capsule-lang-btn:active {
          transform: translateY(1px);
        }

        /* =========================================
           SECTION BOXES (Warm White Cards + Iconic 50/50 Maroon|Gold Top Bar)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.6s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3.5px;
          background: linear-gradient(
            90deg,
            #7a1c2e 0%,
            #7a1c2e 50%,
            #c9993f 50%,
            #c9993f 100%
          );
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          box-shadow: 0 0 0 3px #f8efda;
        }

        .top-rewrite-btn {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;

          padding: 6px 13px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #fffdf9 0%,
            #faf2e4 58%,
            #f2e3cc 100%
          );
          border: 1px solid #e3cfa8;
          color: var(--brand);

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 2px 0 #dec8a2,
            0 4px 8px rgba(90, 16, 32, 0.09),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 3px 0 #d5bc90,
            0 6px 11px rgba(90, 16, 32, 0.13),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 14px;
          background: #fffcf8;
          border: 1px solid #eedec8;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(122, 28, 46, 0.08) 0%,
            rgba(201, 153, 63, 0.36) 48%,
            rgba(122, 28, 46, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(122, 28, 46, 0.26));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid var(--line);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.66;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #9e8a84;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #b42318;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--gold);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--gold-soft);
          font-size: 7px;
          margin: 6px 0 9px;
        }

        /* =========================================
           MAIN COPY BUTTON (Royal Maroon Rounded Pill 3D)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #96263b 0%,
            #7a1c2e 52%,
            #5a1020 100%
          );
          border: 1px solid #4a0c18;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(40, 5, 12, 0.4);

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          cursor: pointer;

          box-shadow:
            0 9px 18px rgba(122, 28, 46, 0.3),
            0 3px 6px rgba(74, 15, 26, 0.16),
            inset 0 1.5px 1.5px rgba(255, 245, 236, 0.34),
            inset 0 -2.5px 4px rgba(40, 5, 12, 0.36);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 12px;
          right: 12px;
          height: 45%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.24),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 242, 212, 0.32),
            transparent
          );
          animation: btnShine 3.8s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 12px 22px rgba(122, 28, 46, 0.36),
            0 4px 8px rgba(74, 15, 26, 0.18),
            inset 0 1.5px 1.5px rgba(255, 245, 236, 0.4);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(122, 28, 46, 0.24),
            inset 0 3px 6px rgba(40, 5, 12, 0.34);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #deb054 0%,
            #c9993f 52%,
            #9c7120 100%
          );
          border-color: #855e16;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D WARM CREAM & ROYAL MAROON BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: var(--brand);

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #dec283;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #fbf4e8 52%,
            #f0dfc6 100%
          );
          color: #7a1c2e;

          display: grid;
          place-items: center;

          border: 1px solid #e3cfa8;

          box-shadow:
            0 8px 15px rgba(90, 16, 32, 0.12),
            0 2.5px 5px rgba(90, 16, 32, 0.07),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(184, 136, 46, 0.16);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          transition: transform 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #96263b 0%,
            #7a1c2e 55%,
            #5a1020 100%
          );
          border-color: #4a0c18;
          color: #fff6e0;
          box-shadow:
            0 11px 20px rgba(122, 28, 46, 0.28),
            0 4px 7px rgba(74, 15, 26, 0.15),
            inset 0 2px 3px rgba(255, 250, 236, 0.32);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.24),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 600;
          color: var(--ink);
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Playfair Display", Georgia, serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 800;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 11.5px;
          line-height: 1.45;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f7efe4;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #fbf4e8, #ffffff);

          border: 1px solid var(--border);
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #dec084;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #ebd8c0;

          box-shadow: 0 6px 11px rgba(90, 16, 32, 0.08);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #8f777a;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #f8efe2 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(90, 16, 32, 0.14),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: var(--brand);
          color: #fff6e0;
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #e3cfa8;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #c49a45;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Playfair Display", Georgia, serif;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: var(--brand);
          background: linear-gradient(180deg, #ffffff 0%, #f8efe2 100%);
          border: 1px solid #e3cfa8;
          border-radius: 12px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(90, 16, 32, 0.08),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(90, 16, 32, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
        }

        .address-highlight-box {
          background: #faf3e8;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
          border: 1px solid #ebd8c0;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid var(--border);
          border-radius: 999px;
          background: #ffffff;

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--gold);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }

          .action-row-upper,
          .action-row-lower {
            gap: 4px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #dec283;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
