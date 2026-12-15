"use client"
import { useState, useEffect } from "react"
import type React from "react"

import Image from "next/image"
import { Gilda_Display, Figtree } from "next/font/google"
import {
  ChevronRight,
  Download,
  Mail,
  Phone,
  Instagram,
  MapPin,
  Gift,
  Copy,
  Check,
  Navigation,
  MessageCircle,
  History,
  ShoppingBag,
  X,
  Crown,
  Lock,
  BadgeCheck,
  ArrowLeft,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  OPTION B: "LIGHT ATELIER"                                          */
/*  The opposite of Option A. A light, airy, editorial page: a violet  */
/*  header with a summary card floating over it, white cards on a      */
/*  lilac-white ground, fabric swatches for each piece, a membership   */
/*  card for loyalty, tap-to-reveal coupons, and a bottom-sheet for    */
/*  past orders. Left-aligned, Gilda Display + Figtree.                */
/* ------------------------------------------------------------------ */
const display = Gilda_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
})
/* Figtree is a variable font, so no `weight` option: Turbopack rejects a weight array for variable fonts */
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
})
const DISPLAY: React.CSSProperties = { fontFamily: "var(--font-display), Georgia, serif" }

/* ------------------------------------------------------------------ */
/*  BRAND TOKENS (from the logo: violet and gold). Confirm hex values. */
/* ------------------------------------------------------------------ */
const VIOLET = "#3F0A68"
const VIOLET_DEEP = "#27044A"
const INK = "#21112F"
const MUTED = "#6F6280"
const GOLD = "#C79A3B"
const GOLD_SOFT = "#E8CE92"
const LILAC = "#F6F2FA" // receipt ground
const LINE = "#E7DFF0" // card borders
const TINT = "#F1EAF8" // quiet fills
const PAGE_BG = "linear-gradient(180deg,#ECE7F2 0%,#DED7E9 100%)" // visible behind the receipt on desktop
const HEADER_BG = "linear-gradient(165deg,#4B0E7C 0%,#2A0551 100%)"
const GOLD_FOIL = "linear-gradient(135deg,#F1DDA0 0%,#C79A3B 45%,#A87D2C 70%,#E8CE92 100%)"

/* Logo and banners live in public/images. File names are case sensitive on Vercel: tanjoure.png */
const LOGO_SRC = "/images/tanjoure.png"

/* Banner creatives: 1200 x 600 px (2:1). Banners link to Instagram only (the brand has no website). */
const BANNER_W = 1200
const BANNER_H = 600

const STORE = {
  name: "Tanjoure by Season",
  gstin: "07XXXXXXXXXX1Z5", // replace with the store's real GSTIN
  addressLines: ["8 (Upper Ground Floor), Main Road", "Opposite AGCR Enclave, Shanti Vihar", "Delhi - 110092"],
  hours: "Mon, Wed to Sun · 10:30 AM to 8:30 PM · Closed on Tuesdays",
  phone: "", // add the store number (e.g. "+911100000000") to show the Call button
}

const BRAND = {
  handle: "@tanjourebyseason",
  instagram: "https://www.instagram.com/tanjourebyseason/",
  dm: "https://ig.me/m/tanjourebyseason",
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Tanjoure by Season, 8 Main Road, Opposite AGCR Enclave, Shanti Vihar, Delhi 110092",
  )}`,
}

const BANNERS = [
  { src: "/images/banner-1.png", alt: "Wedding season edit: bridal and sangeet outfits" },
  { src: "/images/banner-2.png", alt: "New festive suits and kurti sets" },
  { src: "/images/banner-3.png", alt: "Indo-Western co-ord sets" },
]

/* ------------------------------------------------------------------ */
/*  COUPONS (tap to reveal) and LOYALTY                                */
/* ------------------------------------------------------------------ */
const COUPONS = [
  { code: "TANJOURE500", amount: "₹500", sub: "off", title: "A little something for next time", text: "Off your next bill above ₹5,000", valid: "Valid till 31-01-2027" },
  { code: "FESTIVE10", amount: "10%", sub: "off", title: "Festive suits and kurti sets", text: "Minimum bill ₹3,000", valid: "Valid till 28-02-2027" },
  { code: "BRIDAL1000", amount: "₹1,000", sub: "off", title: "Bridal and sangeet wear", text: "On outfits above ₹15,000", valid: "Valid till 31-03-2027" },
  { code: "SAREEFALL", amount: "Free", sub: "fall & pico", title: "On your next saree", text: "Free fall and pico with any saree", valid: "Valid till 31-01-2027" },
]

const PROGRAM = "Season Circle"
const POINT_RATE = 100 // ₹ spent for 1 point (and 100 points = ₹100 off)
const WELCOME_BONUS = 50
const REWARDS = [
  { at: 200, label: "₹200 off" },
  { at: 500, label: "₹500 off" },
  { at: 1000, label: "₹1,000 off + styling session" },
]
const MAX_POINTS = REWARDS[REWARDS.length - 1].at
const TIERS = [
  { name: "Silver", from: 0 },
  { name: "Gold", from: 500 },
  { name: "Royal", from: 1000 },
]
const pointsFor = (total: number) => Math.floor(total / POINT_RATE)

/* Consent shown under the loyalty form. Wording follows the Levi's form; have the brand confirm it.
   If you remove the Birthday field from the form, also remove "and Date of Birth" here. */
const CONSENT_TEXT = `By proceeding, I confirm that the Name, Email ID, Mobile Number and Date of Birth provided by me are accurate. I consent to ${STORE.name} collecting and processing this information for the purpose of maintaining/updating my customer information and providing my digital receipt.`

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */
const r2 = (n: number) => Math.round(n * 100) / 100
const fmt = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fmt0 = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven",
  "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
]
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]
const two = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""))
const three = (n: number) =>
  (n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " : ""}` : "") + (n % 100 ? two(n % 100) : "")

function inrWords(amount: number) {
  const rupees = Math.floor(amount)
  const paise = Math.round((amount - rupees) * 100)
  const crore = Math.floor(rupees / 10000000)
  const lakh = Math.floor(rupees / 100000) % 100
  const thousand = Math.floor(rupees / 1000) % 100
  const rest = rupees % 1000
  const parts = [
    crore ? `${three(crore)} Crore` : "",
    lakh ? `${two(lakh)} Lakh` : "",
    thousand ? `${two(thousand)} Thousand` : "",
    rest ? three(rest) : "",
  ].filter(Boolean)
  const rupeeText = `${parts.join(" ") || "Zero"} Rupees`
  return paise ? `${rupeeText} and ${two(paise)} Paise Only` : `${rupeeText} Only`
}

/* Store open / closed, in IST. Closed on Tuesdays. weekIdx: 0 = Monday ... 6 = Sunday */
const OPEN_MIN = 10 * 60 + 30
const CLOSE_MIN = 20 * 60 + 30
function getStoreStatus() {
  const ist = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }))
  const day = ist.getDay()
  const weekIdx = (day + 6) % 7
  const mins = ist.getHours() * 60 + ist.getMinutes()
  if (day === 2) return { open: false, weekIdx, text: "Closed today. Opens tomorrow at 10:30 AM" }
  if (mins >= OPEN_MIN && mins < CLOSE_MIN) return { open: true, weekIdx, text: "Open now. Closes at 8:30 PM" }
  if (mins < OPEN_MIN) return { open: false, weekIdx, text: "Opens today at 10:30 AM" }
  return { open: false, weekIdx, text: `Closed now. Opens ${(day + 1) % 7 === 2 ? "Wednesday" : "tomorrow"} at 10:30 AM` }
}
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/* ------------------------------------------------------------------ */
/*  DATA (sample). SKUs and prices are illustrative, not the brand's.  */
/*  GST: 5% up to ₹2,500 per piece, 18% above. Confirm with their CA.  */
/*  swatch = the fabric colour shown as a dot next to each piece.      */
/* ------------------------------------------------------------------ */
type RawItem = {
  id: number
  name: string
  category: string
  colour: string
  swatch: string
  size: string
  sku: string
  hsn: string
  price: number // MRP inclusive of GST
  qty: number
}
type RawReceipt = {
  id: string
  date: string
  time: string
  associate: string
  payment: string
  items: RawItem[]
}
type ReceiptId = "current" | "hist1" | "hist2"
const RECEIPT_IDS: ReceiptId[] = ["current", "hist1", "hist2"]

const RAW_RECEIPTS: Record<ReceiptId, RawReceipt> = {
  current: {
    id: "TBS-261212-0142",
    date: "12-12-2026",
    time: "17:42:08",
    associate: "Kavita",
    payment: "PhonePe · UPI",
    items: [
      { id: 0, name: "Banarasi Silk Saree", category: "Saree", colour: "Wine with gold zari", swatch: "#6E1F3A", size: "Free size", sku: "TBS-SR-0412", hsn: "5007", price: 8990, qty: 1 },
      { id: 1, name: "Chikankari Kurti Set", category: "Kurti set", colour: "Ivory", swatch: "#EFE6D2", size: "M", sku: "TBS-KS-1187", hsn: "6204", price: 3490, qty: 1 },
      { id: 2, name: "Straight Cotton Suit", category: "Suit set", colour: "Mustard", swatch: "#D9A520", size: "L", sku: "TBS-SU-0733", hsn: "6204", price: 2190, qty: 1 },
    ],
  },
  hist1: {
    id: "TBS-261103-0088",
    date: "03-11-2026",
    time: "14:18:55",
    associate: "Kavita",
    payment: "Visa •••• 4532",
    items: [
      { id: 0, name: "Anarkali Festive Suit", category: "Suit set", colour: "Emerald green", swatch: "#1F7A5A", size: "M", sku: "TBS-SU-0801", hsn: "6204", price: 4990, qty: 1 },
      { id: 1, name: "Zari Border Dupatta", category: "Dupatta", colour: "Wine", swatch: "#6E1F3A", size: "Free size", sku: "TBS-DU-0156", hsn: "6214", price: 1290, qty: 1 },
    ],
  },
  hist2: {
    id: "TBS-260918-0031",
    date: "18-09-2026",
    time: "12:05:30",
    associate: "Pooja",
    payment: "Cash",
    items: [
      { id: 0, name: "Block Print Cotton Kurti", category: "Kurti", colour: "Indigo", swatch: "#2F3E86", size: "M", sku: "TBS-KU-0290", hsn: "6206", price: 1490, qty: 1 },
      { id: 1, name: "Mirror Work Co-ord Set", category: "Co-ord set", colour: "Sage", swatch: "#9AAE8C", size: "S", sku: "TBS-CO-0455", hsn: "6204", price: 3290, qty: 1 },
    ],
  },
}

const gstRateFor = (price: number) => (price <= 2500 ? 5 : 18)

function buildReceipt(raw: RawReceipt) {
  const items = raw.items.map((it) => {
    const rate = gstRateFor(it.price)
    const line = it.price * it.qty
    const base = r2(line / (1 + rate / 100))
    return { ...it, rate, line, base, gst: r2(line - base) }
  })
  const total = items.reduce((s, i) => s + i.line, 0)
  const subtotal = r2(items.reduce((s, i) => s + i.base, 0))
  const slabs = Array.from(new Set(items.map((i) => i.rate)))
    .sort((a, b) => a - b)
    .map((rate) => {
      const gst = r2(items.filter((i) => i.rate === rate).reduce((s, i) => s + i.gst, 0))
      const cgst = r2(gst / 2)
      return { rate, cgst, sgst: r2(gst - cgst) }
    })
  return { ...raw, items, total, subtotal, slabs }
}
type Receipt = ReturnType<typeof buildReceipt>

const RECEIPTS: Record<ReceiptId, Receipt> = {
  current: buildReceipt(RAW_RECEIPTS.current),
  hist1: buildReceipt(RAW_RECEIPTS.hist1),
  hist2: buildReceipt(RAW_RECEIPTS.hist2),
}

/* points already earned across the customer's sample orders */
const PAST_POINTS = RECEIPT_IDS.reduce((s, id) => s + pointsFor(RECEIPTS[id].total), 0)

const TERMS = [
  "Prices are inclusive of applicable GST.",
  "Exchange and alterations are as per store policy. Please carry this receipt.",
  "Embroidered, zari and silk pieces are best dry cleaned.",
  "Coupons are valid once, on a single bill, at the store only.",
  `${PROGRAM} points are earned on the amount paid and can be redeemed at the billing counter.`,
]

/* ------------------------------------------------------------------ */
/*  SMALL PIECES                                                       */
/* ------------------------------------------------------------------ */
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`mx-3 rounded-[24px] border bg-white ${className}`} style={{ borderColor: LINE, boxShadow: "0 18px 40px -30px rgba(63,10,104,0.45)" }}>
      {children}
    </section>
  )
}

function CardTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-4">
      <h2 style={DISPLAY} className="text-[26px] leading-tight" >
        <span style={{ color: VIOLET }}>{title}</span>
      </h2>
      {hint && <p className="mt-1 text-[14px] leading-relaxed" style={{ color: MUTED }}>{hint}</p>}
    </div>
  )
}

/* Four-petal flower from the logo medallion, repeated as a quiet pattern */
function PetalPattern({ id }: { id: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={id} width="46" height="46" patternUnits="userSpaceOnUse">
          <g transform="translate(23 23)" fill="none" stroke={GOLD_SOFT} strokeWidth="0.8" opacity="0.5">
            {[0, 45, 90, 135].map((a) => (
              <ellipse key={a} rx="3.2" ry="9" transform={`rotate(${a})`} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity="0.35" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function Home() {
  const customerName = "Riya"

  const [currentId, setCurrentId] = useState<ReceiptId>("current")
  const [showHistory, setShowHistory] = useState(false)
  const [expanded, setExpanded] = useState<number[]>([])
  const [mood, setMood] = useState<number | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [feedbackDone, setFeedbackDone] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [status, setStatus] = useState<ReturnType<typeof getStoreStatus> | null>(null)
  const [revealed, setRevealed] = useState<string[]>([])

  const [member, setMember] = useState({ name: customerName, mobile: "", email: "", dob: "" })
  const [consent, setConsent] = useState(false)
  const [joined, setJoined] = useState(false)

  const receipt = RECEIPTS[currentId]
  const itemCount = receipt.items.reduce((s, i) => s + i.qty, 0)

  /* loyalty maths */
  const earnedHere = pointsFor(receipt.total)
  const balance = PAST_POINTS + (joined ? WELCOME_BONUS : 0)
  const nextReward = REWARDS.find((r) => r.at > balance)
  const tier = [...TIERS].reverse().find((t) => balance >= t.from)?.name ?? "Silver"
  const pct = Math.min(100, (balance / MAX_POINTS) * 100)
  const memberId = `SC-${member.mobile.replace(/\D/g, "").slice(-4)}`

  useEffect(() => {
    setStatus(getStoreStatus())
    const id = setInterval(() => setStatus(getStoreStatus()), 60000)
    return () => clearInterval(id)
  }, [])

  /* collapse opened pieces when switching receipts */
  useEffect(() => {
    setExpanded([])
  }, [currentId])

  /* close the orders sheet with Escape */
  useEffect(() => {
    if (!showHistory) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowHistory(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [showHistory])

  /* auto-height for WordPress / iframe embedding */
  useEffect(() => {
    const postHeight = () => {
      const marker = document.getElementById("height-marker")
      if (marker && window.parent) {
        const rect = marker.getBoundingClientRect()
        window.parent.postMessage({ frameHeight: Math.ceil(rect.top + rect.height + window.scrollY) }, "*")
      }
    }
    postHeight()
    const ro = new ResizeObserver(postHeight)
    ro.observe(document.body)
    window.addEventListener("resize", postHeight)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", postHeight)
    }
  }, [])

  const showToast = (m: string) => {
    setToast(m)
    setTimeout(() => setToast(null), 2400)
  }
  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      showToast(`${code} copied`)
    } catch {
      showToast("Press and hold to copy the code")
    }
  }
  const toggle = (id: number) => setExpanded((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const openLink = (url: string) => window.open(url, "_blank", "noopener,noreferrer")

  const openReceipt = (id: ReceiptId) => {
    setCurrentId(id)
    setShowHistory(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleJoin = () => {
    const mobile = member.mobile.replace(/\D/g, "")
    if (!member.name.trim()) return showToast("Please add your name")
    if (!/^[6-9]\d{9}$/.test(mobile)) return showToast("Enter a valid 10-digit mobile number")
    if (member.email.trim() && !/^\S+@\S+\.\S+$/.test(member.email.trim())) return showToast("Please check your email address")
    if (!consent) return showToast("Please tick the consent box to continue")
    setJoined(true)
  }

  const handleEmail = () =>
    window.open(`mailto:?subject=${encodeURIComponent("Your Tanjoure by Season receipt")}&body=${encodeURIComponent(`Receipt no. ${receipt.id}`)}`)

  const handleDownload = () => {
    const rows = receipt.items
      .map(
        (it) => `<tr>
<td><div class="n">${it.name}</div><div class="m">${it.category} · ${it.colour} · Size ${it.size}<br>SKU ${it.sku} · HSN ${it.hsn}</div></td>
<td class="c">${it.qty}</td><td class="r">${fmt(it.base)}</td><td class="r">${it.rate}%</td><td class="r">${fmt(it.gst)}</td><td class="r"><b>${fmt(it.line)}</b></td></tr>`,
      )
      .join("")
    const taxRows = receipt.slabs
      .map((s) => `<div><span>CGST ${s.rate / 2}%</span><span>${fmt(s.cgst)}</span></div><div><span>SGST ${s.rate / 2}%</span><span>${fmt(s.sgst)}</span></div>`)
      .join("")
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tax Invoice ${receipt.id}</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Gilda+Display&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Figtree',sans-serif;font-size:13px;color:#21112F;width:800px;margin:0 auto;padding:36px;background:#fff}
.top{display:flex;justify-content:space-between;align-items:center;border-top:6px solid #3F0A68;padding:20px 0 18px;margin-bottom:6px}
.top img{height:54px;width:auto;background:#3F0A68;padding:8px 14px;border-radius:10px}
.top h1{font-family:'Gilda Display',serif;font-weight:400;font-size:30px;color:#3F0A68}
.meta{display:flex;justify-content:space-between;line-height:1.8;font-size:12px;margin:14px 0 22px;padding-bottom:16px;border-bottom:1px solid #E7DFF0}.meta .r{text-align:right}
table{width:100%;border-collapse:collapse;margin-bottom:20px}
th{color:#6F6280;font-weight:600;font-size:11px;padding:8px;text-align:left;border-bottom:2px solid #3F0A68}
th.c,td.c{text-align:center}th.r,td.r{text-align:right}
td{padding:13px 8px;border-bottom:1px solid #E7DFF0;vertical-align:top;font-size:12px}
.n{font-weight:600;font-size:13px}.m{font-size:10.5px;color:#6F6280;margin-top:4px;line-height:1.7}
.t{margin-left:auto;width:290px}.t div{display:flex;justify-content:space-between;margin-bottom:7px;font-size:12px;color:#6F6280}
.t .g{font-family:'Gilda Display',serif;font-size:20px;color:#3F0A68;border-top:2px solid #C79A3B;padding-top:10px;margin-top:10px}
.w{margin-top:12px;font-size:11px;color:#6F6280}
.f{margin-top:30px;padding-top:16px;border-top:1px solid #E7DFF0;font-size:11px;color:#6F6280;line-height:1.9}
@media print{body{-webkit-print-color-adjust:exact;width:100%;padding:0}}
</style></head><body>
<div class="top"><img src="${window.location.origin}${LOGO_SRC}" alt="${STORE.name}"><h1>Tax Invoice</h1></div>
<div class="meta">
<div><b>${STORE.name}</b><br>${STORE.addressLines.join(", ")}<br>GSTIN: ${STORE.gstin}<br>Styled by ${receipt.associate}</div>
<div class="r">Receipt no. <b>${receipt.id}</b><br>${receipt.date} · ${receipt.time}<br>Paid via ${receipt.payment}</div></div>
<table><thead><tr><th>Piece</th><th class="c">Qty</th><th class="r">Taxable</th><th class="r">GST</th><th class="r">Tax</th><th class="r">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="t"><div><span>Subtotal (excl. GST)</span><span>${fmt(receipt.subtotal)}</span></div>${taxRows}<div class="g"><span>Total paid</span><span>${fmt(receipt.total)}</span></div></div>
<p class="w">Amount in words: ${inrWords(receipt.total)}</p>
<div class="f"><b>${STORE.name}</b> · ${BRAND.handle}<br>Open Mon, Wed to Sun, 10:30 AM to 8:30 PM · Closed on Tuesdays<br>Powered by RDEP Smart Receipts</div>
</body></html>`
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `Tanjoure_Receipt_${receipt.id}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const historyList = RECEIPT_IDS.map((id) => ({
    id,
    date: RECEIPTS[id].date,
    pieces: RECEIPTS[id].items.reduce((s, i) => s + i.qty, 0),
    amount: RECEIPTS[id].total,
  }))

  const MOODS = [
    { label: "Loved it", value: 5 },
    { label: "Good", value: 4 },
    { label: "Okay", value: 3 },
    { label: "Not great", value: 2 },
  ]
  const happy = mood !== null && mood >= 4
  const feedbackTags = happy
    ? ["Styling help", "Fabric and finish", "Collection", "Trial and fit"]
    : ["Fit and sizing", "Waiting time", "Availability", "Billing"]

  /* 16px inputs stop iPhones from zooming in when a field is tapped */
  const inputCls =
    "mt-1.5 w-full appearance-none rounded-xl border bg-white px-3.5 py-3 text-base outline-none placeholder:text-[#B5AAC3] focus:border-[#3F0A68] focus:ring-1 focus:ring-[#3F0A68]"

  return (
    <div
      className={`${display.variable} ${body.variable} flex min-h-screen justify-center md:items-start md:px-6 md:py-10`}
      style={{ background: PAGE_BG }}
    >
      <div
        id="receipt-root"
        className="relative mx-auto w-full max-w-md overflow-hidden md:rounded-[36px] md:shadow-[0_40px_90px_-30px_rgba(63,10,104,0.55)]"
        style={{ background: LILAC, color: INK, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        <div className="flex flex-col gap-4 pb-8">
          {/* ============ HEADER + SUMMARY ============ */}
          <header className="relative overflow-hidden px-5 pb-20 pt-6" style={{ background: HEADER_BG }}>
            <PetalPattern id="tbsPetalHeader" />
            <div className="relative flex items-center justify-between gap-3">
              <Image src={LOGO_SRC} alt={STORE.name} width={480} height={300} priority className="h-[60px] w-auto" />
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[14px] font-semibold" style={{ borderColor: GOLD, color: GOLD_SOFT, background: "rgba(0,0,0,0.18)" }}>
                <BadgeCheck className="h-4 w-4" /> Paid
              </span>
            </div>
            <p className="relative mt-5 text-[15px] font-light text-white/80">Thank you for shopping with us, {customerName}</p>
          </header>

          <Card className="relative z-10 -mt-[72px] p-5">
            {currentId !== "current" && (
              <button
                type="button"
                onClick={() => setCurrentId("current")}
                className="mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold"
                style={{ background: TINT, color: VIOLET }}
              >
                <ArrowLeft className="h-4 w-4" /> Past order · {receipt.date}. Back to latest
              </button>
            )}

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[14px]" style={{ color: MUTED }}>Amount paid</div>
                <div style={{ ...DISPLAY, color: VIOLET }} className="mt-0.5 text-[56px] leading-none">
                  {fmt0(receipt.total)}
                </div>
                <div className="mt-2 text-[14px]" style={{ color: MUTED }}>
                  Inclusive of GST · {itemCount} {itemCount === 1 ? "piece" : "pieces"}
                </div>
              </div>
              <div className="shrink-0 rounded-xl border bg-white p-1.5" style={{ borderColor: LINE }}>
                <Image src="/images/design-mode/800px-QR_code_for_mobile_English_Wikipedia.svg.png" alt="Receipt QR code" width={64} height={64} />
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-2.5 border-t pt-4 text-[14px]" style={{ borderColor: LINE }}>
              {[
                ["Receipt no.", receipt.id],
                ["Date", `${receipt.date} · ${receipt.time}`],
                ["Styled by", receipt.associate],
                ["Paid via", receipt.payment],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt style={{ color: MUTED }}>{k}</dt>
                  <dd className="truncate text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { label: "Orders", Icon: History, onClick: () => setShowHistory(true), primary: false },
                { label: "Email", Icon: Mail, onClick: handleEmail, primary: false },
                { label: "Invoice", Icon: Download, onClick: handleDownload, primary: true },
              ].map(({ label, Icon, onClick, primary }) => (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  className="flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl border text-[13px] font-semibold transition active:scale-[0.97]"
                  style={primary ? { background: VIOLET, borderColor: VIOLET, color: "#fff" } : { borderColor: LINE, color: VIOLET, background: "#fff" }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {label}
                </button>
              ))}
            </div>
          </Card>

          {/* ============ PIECES ============ */}
          <Card className="p-5">
            <CardTitle title="Your pieces" />
            <div className="divide-y" style={{ borderColor: LINE }}>
              {receipt.items.map((item) => {
                const open = expanded.includes(item.id)
                return (
                  <div key={item.id} className="py-3.5 first:pt-0" style={{ borderColor: LINE }}>
                    <button type="button" onClick={() => toggle(item.id)} aria-expanded={open} className="flex w-full items-center gap-3.5 text-left">
                      <span
                        aria-hidden="true"
                        className="h-12 w-12 shrink-0 rounded-full"
                        style={{ background: item.swatch, boxShadow: `0 0 0 2px #fff, 0 0 0 3.5px ${GOLD}` }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-semibold leading-snug">{item.name}</span>
                        <span className="mt-0.5 block text-[13.5px]" style={{ color: MUTED }}>
                          {item.colour} · Size {item.size}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[16px] font-bold" style={{ color: VIOLET }}>{fmt0(item.line)}</span>
                        {item.qty > 1 && <span className="block text-[12.5px]" style={{ color: MUTED }}>Qty {item.qty}</span>}
                      </span>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`} style={{ color: GOLD }} />
                    </button>
                    {open && (
                      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl p-3.5 text-[13.5px]" style={{ background: TINT }}>
                        {[
                          ["Type", item.category],
                          ["SKU", item.sku],
                          ["HSN", item.hsn],
                          [`Taxable value`, fmt(item.base)],
                          [`GST @ ${item.rate}%`, fmt(item.gst)],
                        ].map(([k, v]) => (
                          <div key={k} className="min-w-0">
                            <div className="text-[12px]" style={{ color: MUTED }}>{k}</div>
                            <div className="mt-0.5 truncate font-semibold">{v}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* totals */}
            <div className="mt-4 space-y-2.5 border-t pt-4 text-[14.5px]" style={{ borderColor: LINE }}>
              {[
                ["Subtotal (excl. GST)", fmt(receipt.subtotal)],
                ...receipt.slabs.flatMap((s) => [
                  [`CGST @ ${s.rate / 2}%`, fmt(s.cgst)],
                  [`SGST @ ${s.rate / 2}%`, fmt(s.sgst)],
                ]),
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <span style={{ color: MUTED }}>{k}</span>
                  <span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-baseline justify-between rounded-2xl px-4 py-3.5" style={{ background: TINT }}>
              <span className="text-[15px] font-semibold" style={{ color: VIOLET }}>Total paid</span>
              <span style={{ ...DISPLAY, color: VIOLET }} className="text-[30px] leading-none">{fmt(receipt.total)}</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed" style={{ color: MUTED }}>{inrWords(receipt.total)}</p>
          </Card>

          {/* ============ FEEDBACK ============ */}
          <Card className="p-5">
            {feedbackDone ? (
              <div className="py-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-full" style={{ background: VIOLET }}>
                  <Check className="h-5 w-5" style={{ color: GOLD_SOFT }} />
                </div>
                <div style={{ ...DISPLAY, color: VIOLET }} className="mt-3 text-[26px] leading-tight">Thank you for telling us</div>
                {happy && (
                  <button
                    type="button"
                    onClick={() => openLink(BRAND.instagram)}
                    className="mt-3 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-semibold"
                    style={{ borderColor: GOLD, color: VIOLET, background: TINT }}
                  >
                    <Instagram className="h-4 w-4" /> Tag us {BRAND.handle}
                  </button>
                )}
              </div>
            ) : (
              <>
                <CardTitle title="How was your visit?" />
                <div className="grid grid-cols-2 gap-2.5">
                  {MOODS.map((m) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => {
                        setMood(m.value)
                        setTags([])
                      }}
                      className="h-12 rounded-2xl border text-[14.5px] font-semibold transition active:scale-[0.98]"
                      style={mood === m.value ? { background: VIOLET, borderColor: VIOLET, color: "#fff" } : { background: "#fff", borderColor: LINE, color: INK }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {mood !== null && (
                  <>
                    <div className="mt-4 text-[14px]" style={{ color: MUTED }}>{happy ? "What did you like most?" : "What could be better?"}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {feedbackTags.map((t) => {
                        const on = tags.includes(t)
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTags((p) => (on ? p.filter((x) => x !== t) : [...p, t]))}
                            className="rounded-full border px-3.5 py-2 text-[13.5px] font-medium transition"
                            style={on ? { background: TINT, borderColor: VIOLET, color: VIOLET } : { background: "#fff", borderColor: LINE, color: MUTED }}
                          >
                            {t}
                          </button>
                        )
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setFeedbackDone(true)}
                      className="mt-4 h-12 w-full rounded-2xl text-[15px] font-semibold text-white transition active:scale-[0.98]"
                      style={{ background: VIOLET }}
                    >
                      Send feedback
                    </button>
                  </>
                )}
              </>
            )}
          </Card>

          {/* ============ COUPONS (tap to reveal) ============ */}
          <Card className="p-5">
            <CardTitle title="Offers for next time" hint="Tap a coupon to reveal its code. Show it at the billing counter." />
            <div className="space-y-3">
              {COUPONS.map((c) => {
                const shown = revealed.includes(c.code)
                return (
                  <div key={c.code} className="flex overflow-hidden rounded-2xl border" style={{ borderColor: LINE }}>
                    <div className="flex w-[27%] shrink-0 flex-col items-center justify-center px-1 py-3 text-center" style={{ background: HEADER_BG }}>
                      <span style={{ ...DISPLAY, color: GOLD_SOFT }} className="text-[26px] leading-none">{c.amount}</span>
                      <span className="mt-1 text-[12px] leading-tight text-white/75">{c.sub}</span>
                    </div>
                    <div className="min-w-0 flex-1 p-3.5">
                      <div className="text-[15px] font-semibold leading-snug">{c.title}</div>
                      <div className="mt-0.5 text-[13.5px]" style={{ color: MUTED }}>{c.text}</div>
                      <div className="mt-0.5 text-[12.5px]" style={{ color: MUTED }}>{c.valid}</div>
                      {shown ? (
                        <button
                          type="button"
                          onClick={() => copyCode(c.code)}
                          className="mt-2.5 inline-flex items-center gap-2 rounded-xl border border-dashed px-3 py-1.5"
                          style={{ borderColor: GOLD, background: TINT }}
                        >
                          <span className="text-[14.5px] font-bold tracking-[0.08em]" style={{ color: VIOLET }}>{c.code}</span>
                          <Copy className="h-4 w-4" style={{ color: GOLD }} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRevealed((p) => [...p, c.code])}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13.5px] font-semibold"
                          style={{ background: VIOLET, color: "#fff" }}
                        >
                          <Gift className="h-4 w-4" /> Reveal code
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* ============ MEMBERSHIP CARD ============ */}
          <section
            className="relative mx-3 overflow-hidden rounded-[26px] p-5 text-white"
            style={{ background: HEADER_BG, boxShadow: "0 24px 44px -26px rgba(39,4,74,0.8)" }}
          >
            <PetalPattern id="tbsPetalCard" />
            <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full blur-3xl" style={{ background: "rgba(199,154,59,0.25)" }} />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[15px] font-semibold" style={{ color: GOLD_SOFT }}>
                  <Crown className="h-[18px] w-[18px]" /> {PROGRAM}
                </div>
                <span className="rounded-full border px-3 py-1 text-[13px] font-semibold" style={{ borderColor: GOLD, color: GOLD_SOFT }}>
                  {joined ? `${tier} member` : "Not activated"}
                </span>
              </div>

              {joined ? (
                <div className="mt-6">
                  <div className="text-[14px] text-white/70">Your points</div>
                  <div className="flex items-end justify-between gap-3">
                    <span style={{ ...DISPLAY, color: GOLD_SOFT }} className="text-[64px] leading-none">{balance}</span>
                    <span className="mb-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold" style={{ background: GOLD_SOFT, color: VIOLET_DEEP }}>
                      +{earnedHere} on this bill
                    </span>
                  </div>
                  <div className="mt-1 text-[14px] text-white/70">Worth {fmt0(balance)} at the store</div>
                </div>
              ) : (
                <div className="mt-6 flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border" style={{ borderColor: "rgba(232,206,146,0.5)" }}>
                    <Lock className="h-5 w-5" style={{ color: GOLD_SOFT }} />
                  </span>
                  <div>
                    <div className="text-[16px] font-semibold leading-snug">
                      <span style={{ ...DISPLAY, color: GOLD_SOFT }} className="text-[34px] font-normal">{earnedHere}</span> points are waiting on this bill
                    </div>
                    <p className="mt-0.5 text-[14px] leading-snug text-white/70">Join below to add them to your balance.</p>
                  </div>
                </div>
              )}

              {/* milestone track */}
              <div className="mt-7 px-1">
                <div className="relative h-1.5 rounded-full bg-white/15">
                  <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundImage: GOLD_FOIL }} />
                  {REWARDS.map((r, i) => {
                    const done = balance >= r.at
                    const last = i === REWARDS.length - 1
                    return (
                      <span
                        key={r.at}
                        className="absolute top-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2"
                        style={{
                          left: `${(r.at / MAX_POINTS) * 100}%`,
                          transform: last ? "translate(-100%,-50%)" : "translate(-50%,-50%)",
                          background: done ? GOLD : VIOLET_DEEP,
                          borderColor: done ? GOLD_SOFT : "rgba(255,255,255,0.35)",
                        }}
                      >
                        {done && <Check className="h-3 w-3" style={{ color: VIOLET_DEEP }} />}
                      </span>
                    )
                  })}
                </div>
                <div className="relative mt-5 h-[52px]">
                  {REWARDS.map((r, i) => {
                    const last = i === REWARDS.length - 1
                    return (
                      <div
                        key={r.at}
                        className={`absolute top-0 w-[110px] text-[12.5px] leading-tight ${last ? "text-right" : "text-center"}`}
                        style={{ left: `${(r.at / MAX_POINTS) * 100}%`, transform: last ? "translateX(-100%)" : "translateX(-50%)" }}
                      >
                        <div className="text-[15px] font-bold" style={{ color: GOLD_SOFT }}>{r.at}</div>
                        <div className="text-white/70">{r.label}</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-1 flex items-end justify-between gap-3 border-t border-white/15 pt-3.5">
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-semibold">{joined ? member.name.trim() : customerName}</div>
                  <div className="text-[13px] text-white/65">
                    {joined ? memberId : nextReward ? `${nextReward.at - balance} points to ${nextReward.label}` : "All rewards unlocked"}
                  </div>
                </div>
                <div className="max-w-[48%] text-right text-[12px] leading-snug text-white/55">
                  1 point per ₹{POINT_RATE} · 100 points = ₹100 off
                </div>
              </div>
            </div>
          </section>

          {/* ============ JOIN FORM ============ */}
          {!joined && (
            <Card className="p-5">
              <CardTitle title="Join the Season Circle" hint={`Earn points on every bill. Join now for ${WELCOME_BONUS} welcome points.`} />
              <div className="space-y-3.5">
                {[
                  { key: "name", label: "Full name", type: "text", ph: "e.g. Riya Sharma", mode: undefined },
                  { key: "mobile", label: "Mobile number", type: "tel", ph: "10-digit mobile number", mode: "numeric" as const },
                  { key: "email", label: "Email (optional)", type: "email", ph: "name@email.com", mode: undefined },
                  { key: "dob", label: "Birthday (optional)", type: "date", ph: "", mode: undefined },
                ].map((f) => (
                  <label key={f.key} className="block">
                    <span className="text-[14px] font-semibold">{f.label}</span>
                    <input
                      type={f.type}
                      inputMode={f.mode}
                      placeholder={f.ph}
                      max={f.key === "dob" ? new Date().toISOString().split("T")[0] : undefined}
                      value={member[f.key as "name" | "mobile" | "email" | "dob"]}
                      onChange={(e) => {
                        const v = f.key === "mobile" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value
                        setMember((p) => ({ ...p, [f.key]: v }))
                      }}
                      className={inputCls}
                      style={{ borderColor: LINE, color: INK }}
                    />
                  </label>
                ))}
              </div>

              <div className="mt-5 rounded-2xl p-3.5" style={{ background: TINT }}>
                <p className="text-[12.5px] leading-relaxed" style={{ color: MUTED }}>{CONSENT_TEXT}</p>
                <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[14px]">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-[1px] h-5 w-5 shrink-0 accent-[#3F0A68]" />
                  <span>I have read and agree to the above.</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleJoin}
                className="mt-4 h-12 w-full rounded-2xl text-[15px] font-semibold transition active:scale-[0.98]"
                style={{ backgroundImage: GOLD_FOIL, color: VIOLET_DEEP }}
              >
                Join and claim my points
              </button>
            </Card>
          )}

          {/* ============ BANNERS (swipe strip) ============ */}
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {BANNERS.map((b, i) => (
              <a
                key={b.src}
                href={BRAND.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-[86%] shrink-0 snap-center overflow-hidden rounded-[22px] border"
                style={{ borderColor: LINE }}
              >
                <Image src={b.src} alt={b.alt} width={BANNER_W} height={BANNER_H} sizes="(max-width: 448px) 86vw, 385px" priority={i === 0} className="h-auto w-full" />
              </a>
            ))}
          </div>

          {/* ============ VISIT US ============ */}
          <Card className="p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: TINT }}>
                <MapPin className="h-5 w-5" style={{ color: VIOLET }} />
              </span>
              <div className="text-[14.5px] leading-relaxed">
                <div style={{ ...DISPLAY, color: VIOLET }} className="text-[24px] leading-tight">{STORE.name}</div>
                <div style={{ color: MUTED }}>
                  {STORE.addressLines.map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[14.5px] font-semibold">
              <span className={`h-2.5 w-2.5 rounded-full ${status ? (status.open ? "bg-[#2E9E5B]" : "bg-[#D2574F]") : "bg-[#CFC6DB]"}`} />
              {status ? status.text : "Open Mon, Wed to Sun"}
            </div>

            {/* week strip: today is highlighted, Tuesday is closed */}
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {WEEK.map((d, i) => {
                const today = status?.weekIdx === i
                const closed = i === 1
                return (
                  <div
                    key={d}
                    className="rounded-xl border px-0 py-2 text-center"
                    style={today ? { background: VIOLET, borderColor: VIOLET, color: "#fff" } : { background: closed ? TINT : "#fff", borderColor: LINE, color: closed ? MUTED : INK }}
                  >
                    <div className="text-[13px] font-semibold">{d}</div>
                    <div className="mt-0.5 text-[11px]" style={{ opacity: 0.8 }}>{closed ? "Off" : "Open"}</div>
                  </div>
                )
              })}
            </div>
            <div className="mt-2 text-[13px]" style={{ color: MUTED }}>10:30 AM to 8:30 PM on open days</div>

            <div className={`mt-4 grid gap-2.5 ${STORE.phone ? "grid-cols-3" : "grid-cols-2"}`}>
              {[
                { label: "Directions", Icon: Navigation, onClick: () => openLink(BRAND.maps), show: true },
                { label: "Message us", Icon: MessageCircle, onClick: () => openLink(BRAND.dm), show: true },
                { label: "Call", Icon: Phone, onClick: () => window.open(`tel:${STORE.phone}`), show: !!STORE.phone },
              ]
                .filter((a) => a.show)
                .map(({ label, Icon, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className="flex h-[52px] items-center justify-center gap-2 rounded-2xl border text-[14px] font-semibold transition active:scale-[0.97]"
                    style={{ borderColor: LINE, color: VIOLET, background: "#fff" }}
                  >
                    <Icon className="h-[18px] w-[18px]" /> {label}
                  </button>
                ))}
            </div>

            <button type="button" onClick={() => setShowTerms(!showTerms)} aria-expanded={showTerms} className="mt-4 flex w-full items-center justify-center gap-1 text-[14px] font-medium" style={{ color: MUTED }}>
              Terms and care <ChevronRight className={`h-4 w-4 transition-transform ${showTerms ? "rotate-90" : ""}`} />
            </button>
            {showTerms && (
              <ul className="mt-2 space-y-1.5 px-1 text-[13px] leading-relaxed" style={{ color: MUTED }}>
                {TERMS.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            )}
          </Card>

          {/* ============ FOOTER ============ */}
          <div className="flex items-center justify-center gap-2 text-[13px]" style={{ color: MUTED }}>
            <span>Powered by</span>
            <Image src="/images/design-mode/RDEP%20cropped.png" alt="RDEP" width={120} height={40} className="h-5 w-auto" />
          </div>

          <div id="height-marker" style={{ height: "1px" }} />
        </div>

        {toast && (
          <div
            className="pointer-events-none fixed bottom-6 left-1/2 z-[10000] -translate-x-1/2 rounded-full px-5 py-3 text-[14px] font-semibold text-white shadow-xl"
            style={{ background: VIOLET_DEEP }}
            role="status"
          >
            {toast}
          </div>
        )}

        {/* ============ ORDERS BOTTOM SHEET ============ */}
        {showHistory && (
          <div className="fixed inset-0 z-[9999] flex items-end justify-center md:items-center md:px-4">
            <div className="absolute inset-0 backdrop-blur-sm" style={{ background: "rgba(25,4,48,0.6)" }} onClick={() => setShowHistory(false)} />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Order history"
              className="relative w-full max-w-md overflow-hidden rounded-t-[30px] bg-white shadow-2xl md:max-w-sm md:rounded-[28px]"
            >
              <div className="mx-auto mt-2.5 h-1.5 w-11 rounded-full md:hidden" style={{ background: LINE }} />
              <div className="flex items-center justify-between px-5 pb-2 pt-4">
                <h3 style={{ ...DISPLAY, color: VIOLET }} className="text-[26px]">Your orders</h3>
                <button type="button" aria-label="Close" onClick={() => setShowHistory(false)} className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: TINT }}>
                  <X className="h-4 w-4" style={{ color: VIOLET }} />
                </button>
              </div>
              <div className="max-h-[60vh] space-y-3 overflow-y-auto px-4 pb-6 pt-2">
                {historyList.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => openReceipt(h.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition"
                    style={currentId === h.id ? { borderColor: VIOLET, background: TINT } : { borderColor: LINE, background: "#fff" }}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: VIOLET }}>
                      <ShoppingBag className="h-[18px] w-[18px]" style={{ color: GOLD_SOFT }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[15.5px] font-semibold">
                        {h.pieces} {h.pieces === 1 ? "piece" : "pieces"}
                        {h.id === "current" && (
                          <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: GOLD_SOFT, color: VIOLET_DEEP }}>
                            Latest
                          </span>
                        )}
                      </span>
                      <span className="block text-[13px]" style={{ color: MUTED }}>{h.date}</span>
                    </span>
                    <span className="text-[15.5px] font-bold" style={{ color: VIOLET }}>{fmt0(h.amount)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
