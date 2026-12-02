import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { SocialLinks } from "./components/SocialLinks";
import logo from "./assets/mfm-ojodu-region-31-logo.png";
import galleryVideoFiles from "./gallery-videos.json";
import choir from "./assets/gallery/mfm-gallery-feature-choir.jpg";
import choirLarge from "./assets/gallery/mfm-gallery-feature-prayer.jpg";
import preacher from "./assets/gallery/mfm-gallery-photo-bzuo-8821.jpg";
import minister from "./assets/gallery/mfm-gallery-photo-exqj-1681.jpg";
import worshipOne from "./assets/gallery/mfm-gallery-feature-community-worship.jpg";
import worshipTwo from "./assets/gallery/mfm-gallery-feature-hero-worship.jpg";

type HeroSlide = {
  image: string;
  alt: string;
  note: string;
};

const heroSlides: HeroSlide[] = [
  {
    image: worshipTwo,
    alt: "A member of the congregation worshipping with her hands raised",
    note: "A place to worship together",
  },
  {
    image: choir,
    alt: "The church choir singing together",
    note: "A place to lift your voice",
  },
  {
    image: worshipOne,
    alt: "A member of the church family worshipping with an open heart",
    note: "A place to encounter God",
  },
];

const navItems = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#ministries", label: "Ministries" },
  { href: "#sermons", label: "Sermons" },
  { href: "#events", label: "Events" },
  { href: "#pastor", label: "Pastor" },
  { href: "/gallery.html", label: "Gallery" },
];

function siteHref(href: string, galleryPage: boolean) {
  return galleryPage && href.startsWith("#") ? `/index.html${href}` : href;
}

const ministryCards = [
  {
    number: "01",
    title: "Prayer & worship",
    copy: "A place to pause, pray, praise, and encounter the presence of God.",
    icon: "✳",
    color: "bg-peach text-coral",
  },
  {
    number: "02",
    title: "Growing in the Word",
    copy: "Encouragement and biblical teaching to help your faith flourish.",
    icon: "✦",
    color: "bg-lilac text-plum-soft",
  },
  {
    number: "03",
    title: "Life in community",
    copy: "Real people, genuine care, and room to belong just as you are.",
    icon: "♡",
    color: "bg-[#fff1d2] text-[#c28211]",
  },
];

type PhotoCategory = "Worship" | "Choir" | "Community" | "Word";
type GalleryPhoto = {
  image: string;
  alt: string;
  category: PhotoCategory;
  featured?: boolean;
};

const galleryImages = import.meta.glob<string>(
  "./assets/gallery/mfm-gallery-*.jpg",
  { eager: true, import: "default" },
);

const galleryPhotoDetails: Record<
  string,
  Pick<GalleryPhoto, "alt" | "category" | "featured">
> = {
  "mfm-gallery-feature-hero-worship.jpg": {
    alt: "Worship during a church service",
    category: "Worship",
    featured: true,
  },
  "mfm-gallery-feature-prayer.jpg": {
    alt: "A congregation member praying",
    category: "Worship",
  },
  "mfm-gallery-feature-choir.jpg": {
    alt: "The church choir singing",
    category: "Choir",
  },
  "mfm-gallery-feature-community-worship.jpg": {
    alt: "A woman worshipping with the congregation",
    category: "Worship",
  },
  "mfm-gallery-photo-bzuo-8821.jpg": {
    alt: "A minister sharing the message",
    category: "Word",
  },
  "mfm-gallery-photo-caqh-3394.jpg": {
    alt: "The church gathered for worship",
    category: "Community",
  },
  "mfm-gallery-photo-chiv-1290.jpg": {
    alt: "Church members praying together",
    category: "Community",
  },
  "mfm-gallery-photo-exqj-1681.jpg": {
    alt: "A speaker sharing a message from the pulpit",
    category: "Word",
  },
};

const duplicateGalleryPhotos = new Set([
  "mfm-gallery-2026-10-04-090529.jpg",
  "mfm-gallery-2026-10-04-090914.jpg",
  "mfm-gallery-2026-11-01-184717.jpg",
]);

function galleryPhotoAlt(filename: string) {
  const dateParts = filename.match(
    /^mfm-gallery-(\d{4})-(\d{2})-(\d{2})-\d{6}\.jpg$/,
  );
  if (!dateParts) {
    return "A moment of worship and fellowship at MFM Ojodu Region 31";
  }

  const [, year, month, day] = dateParts;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return `Church family gathered at MFM Ojodu Region 31 on ${date.toLocaleDateString(
    "en-GB",
    { day: "numeric", month: "long", year: "numeric" },
  )}`;
}

const galleryPhotos: GalleryPhoto[] = Object.entries(galleryImages)
  .filter(([path]) => !duplicateGalleryPhotos.has(path.split("/").pop() ?? path))
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([path, image]) => {
    const filename = path.split("/").pop() ?? path;
    return {
      image,
      ...(galleryPhotoDetails[filename] ?? {
        alt: galleryPhotoAlt(filename),
        category: "Community" as const,
      }),
    };
  });

type GalleryVideo = {
  url: string;
  title: string;
};

function galleryVideoTitle(filename: string) {
  const dateParts = filename.match(
    /^mfm-video-(\d{4})-(\d{2})-(\d{2})-(\d{6})\.mp4$/,
  );
  if (!dateParts) {
    const label = filename
      .replace(/^mfm-video-/, "")
      .replace(/\.mp4$/i, "")
      .replace(/[-_]/g, " ");
    return `Church video · ${label}`;
  }

  const [, year, month, day, time] = dateParts;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return `Church moments · ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })} at ${time.slice(0, 2)}:${time.slice(2, 4)}`;
}

const galleryVideos: GalleryVideo[] = [...galleryVideoFiles]
  .sort((left, right) => left.localeCompare(right))
  .map((filename) => ({
    url: `/videos/${encodeURIComponent(filename)}`,
    title: galleryVideoTitle(filename),
  }));

const galleryFilters: Array<"All moments" | PhotoCategory> = [
  "All moments",
  "Worship",
  "Choir",
  "Community",
  "Word",
];

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4.25 10h11.5M10 4.25 15.75 10 10 15.75" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
  light = false,
  centered = false,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  light?: boolean;
  centered?: boolean;
}) {
  return (
    <div className={`${centered ? "mx-auto text-center" : ""} max-w-3xl`}>
      <p className={`mb-4 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.2em] ${light ? "text-gold" : "text-plum-soft"}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-coral" />
        {eyebrow}
      </p>
      <h2 className={`font-display text-4xl font-medium leading-[1.08] tracking-[-.04em] sm:text-5xl lg:text-6xl ${light ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-5 max-w-xl text-sm leading-7 ${centered ? "mx-auto" : ""} ${light ? "text-white/70" : "text-ink/65"}`}>
          {description}
        </p>
      )}
    </div>
  );
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 0.7, 0.25, 1] }}
    >
      {children}
    </motion.div>
  );
}

function LoadingScreen() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-plum text-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.65, ease: "easeInOut" } }}
      aria-label="Loading Mountain of Fire and Miracles Ministries"
      role="status"
    >
      <div
        className="absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(217,67,140,.42), transparent 32%), radial-gradient(circle at 18% 80%, rgba(241,189,79,.17), transparent 28%)",
        }}
      />
      <motion.div
        className="relative flex flex-col items-center px-6 text-center"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="relative mb-7 grid h-28 w-28 place-items-center rounded-full bg-white p-2 shadow-[0_0_70px_rgba(241,189,79,.28)] sm:h-32 sm:w-32">
          <motion.span
            className="absolute -inset-2 rounded-full border border-gold/60"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, ease: "linear", repeat: Infinity }}
          />
          <img src={logo} alt="" className="h-full w-full rounded-full object-contain" />
        </div>
        <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.32em] text-gold">Welcome home</p>
        <p className="font-display text-3xl leading-tight sm:text-4xl">Mountain of Fire</p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[.17em] text-white/75">&amp; Miracles Ministries</p>
        <span className="mt-3 text-[10px] font-bold uppercase tracking-[.24em] text-rose-200">Ojodu Region 31</span>
        <div className="relative mt-9 h-1 w-48 overflow-hidden rounded-full bg-white/15">
          <span className="loader-shine absolute inset-y-0 left-0 w-1/2 rounded-full bg-gold" />
        </div>
        <p className="mt-3 text-[10px] tracking-wide text-white/55">Preparing a place for you...</p>
      </motion.div>
      <motion.span
        className="absolute left-[12%] top-[20%] text-2xl text-gold/70"
        animate={{ y: [0, -7, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 3.8, repeat: Infinity }}
      >
        ✦
      </motion.span>
      <motion.span
        className="absolute bottom-[19%] right-[14%] text-xl text-rose-200/70"
        animate={{ y: [0, 7, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 4.4, repeat: Infinity }}
      >
        ✧
      </motion.span>
    </motion.div>
  );
}

function Header({ galleryPage = false }: { galleryPage?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-plum/10 bg-cream/90 shadow-[0_8px_30px_rgba(61,24,64,.04)] backdrop-blur-xl">
      <div className="flex min-h-[76px] items-center justify-between gap-5 px-5 sm:px-8 lg:mx-auto lg:max-w-7xl lg:px-10">
        <a href={siteHref("#home", galleryPage)} aria-label="Mountain of Fire and Miracles Ministries home" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-sm ring-1 ring-plum/10">
            <img src={logo} alt="" className="h-11 w-11 rounded-full object-contain" />
          </span>
          <span className="grid leading-tight">
            <span className="font-display text-[15px] font-bold text-plum sm:text-lg">Mountain of Fire</span>
            <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[.15em] text-ink/60 sm:text-[9px]">&amp; Miracles Ministries</span>
          </span>
        </a>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item.href} href={siteHref(item.href, galleryPage)} className="group relative py-3 text-[11px] font-semibold text-ink/70 transition-colors hover:text-plum">
              {item.label}
              <span className="absolute inset-x-0 bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-rose transition-transform group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <SocialLinks compact className="gap-1.5 [&_a]:border-plum/10 [&_a]:bg-plum/[.04] [&_a]:text-plum [&_a_span]:bg-white" />
          <a href={siteHref("#giving", galleryPage)} className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 text-xs font-bold text-white shadow-lg shadow-plum/15 transition hover:-translate-y-0.5 hover:bg-plum-soft">
            Give <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-plum/15 bg-white text-plum lg:hidden"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="grid gap-[5px]">
            <motion.span animate={menuOpen ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }} className="block h-[1.5px] w-4 rounded-full bg-current" />
            <motion.span animate={menuOpen ? { rotate: -45, y: -3 } : { rotate: 0, y: 0 }} className="block h-[1.5px] w-4 rounded-full bg-current" />
          </span>
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-plum/10 bg-cream px-6 pb-5 lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="mx-auto grid max-w-xl">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={siteHref(item.href, galleryPage)}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-plum/10 py-3 text-sm font-semibold text-plum"
                >
                  {item.label}
                </a>
              ))}
              <a href={siteHref("#giving", galleryPage)} onClick={() => setMenuOpen(false)} className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-plum py-3 text-sm font-bold text-white">
                Giving information <Arrow className="h-4 w-4" />
              </a>
              <SocialLinks compact className="mt-4 justify-center [&_a]:border-plum/10 [&_a]:bg-white [&_a]:text-plum" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const slide = heroSlides[slideIndex];

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const showSlide = (direction: number) => {
    setSlideIndex((current) => (current + direction + heroSlides.length) % heroSlides.length);
  };

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[680px] items-center overflow-hidden bg-plum-dark text-white sm:min-h-[740px] lg:min-h-[calc(100svh-76px)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      aria-label="Welcome to Mountain of Fire and Miracles Ministries"
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={slide.image}
          src={slide.image}
          alt={slide.alt}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          style={{ objectPosition: slideIndex === 2 ? "center 40%" : "center 35%" }}
          initial={{ opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.2 }, scale: { duration: 7, ease: "linear" } }}
          fetchPriority="high"
        />
      </AnimatePresence>
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(38,18,45,.92) 0%, rgba(50,20,50,.78) 44%, rgba(40,18,45,.28) 100%), linear-gradient(0deg, rgba(31,17,38,.50), transparent 55%)",
        }}
      />
      <div className="paper-grain absolute inset-0 -z-10 opacity-[.14]" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-28 pt-24 sm:px-10 lg:grid-cols-[1.2fr_.8fr] lg:px-14 lg:pb-32 lg:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.15 }}
          className="max-w-3xl"
        >
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-[9px] font-extrabold uppercase tracking-[.2em] text-gold backdrop-blur-sm sm:text-[10px]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
            MFM Ojodu Region 31
          </p>
          <h1 className="font-display text-[clamp(3.35rem,8vw,7.15rem)] font-medium leading-[.99] tracking-[-.055em]">
            A home for
            <br />
            <span className="relative inline-block text-gold">
              faith &amp; fire.
              <motion.span
                className="absolute -right-7 -top-2 text-2xl text-rose sm:-right-9 sm:text-3xl"
                animate={{ rotate: [0, 18, 0], scale: [1, 1.12, 1] }}
                transition={{ duration: 4.5, repeat: Infinity }}
                aria-hidden="true"
              >
                ✦
              </motion.span>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
            A community rooted in prayer, lifted by worship, and committed to seeing lives transformed through Christ.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#visit" className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-gold px-6 py-3 text-xs font-extrabold text-plum-dark shadow-xl shadow-black/15 transition hover:-translate-y-1 hover:bg-[#ffd16b]">
              Plan your visit
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="https://www.youtube.com/@mfmojodulagosregion31" target="_blank" rel="noreferrer" className="inline-flex min-h-13 items-center gap-3 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-rose text-white">▶</span>
              Watch on YouTube
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, rotate: 3 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="relative hidden min-h-[350px] items-center justify-center lg:flex"
        >
          <motion.div
            className="float-gentle absolute right-[4%] top-[3%] z-10 rounded-[1.6rem] border border-white/30 bg-white/90 p-3 text-plum shadow-2xl shadow-black/20 backdrop-blur-xl"
            style={{ width: "min(255px, 72%)" }}
          >
            <div className="rounded-[1.1rem] bg-gradient-to-br from-lilac via-white to-peach px-5 py-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-plum text-xl text-gold">✦</span>
                <span className="rounded-full bg-gold/25 px-3 py-1 text-[8px] font-extrabold uppercase tracking-[.16em] text-plum">You belong</span>
              </div>
              <p className="font-display text-2xl leading-tight">There’s a seat<br />with your name.</p>
              <p className="mt-2 text-[10px] leading-5 text-ink/60">Come as you are. Find faith, family, and a fresh beginning.</p>
            </div>
          </motion.div>
          <motion.div
            className="absolute bottom-[1%] left-[0%] z-20 flex items-center gap-3 rounded-2xl border border-white/20 bg-plum-dark/85 px-4 py-3 text-white shadow-xl backdrop-blur-md"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-rose text-lg text-white">♡</span>
            <span className="grid gap-1">
              <span className="text-[11px] font-extrabold">You’re welcome here</span>
              <span className="text-[9px] text-white/65">Come worship with us</span>
            </span>
          </motion.div>
          <motion.div
            className="absolute bottom-[9%] right-[3%] z-10 grid h-28 w-28 place-items-center rounded-full border border-gold/50 bg-gold/95 p-3 text-center text-plum shadow-xl"
            animate={{ rotate: [5, -5, 5], y: [0, -4, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="font-display text-2xl leading-none">✝</span>
            <span className="text-[8px] font-extrabold uppercase leading-4 tracking-[.12em]">Faith<br />Hope<br />Love</span>
          </motion.div>
          <div className="absolute left-[14%] top-[9%] h-56 w-56 rounded-full border border-gold/35" />
          <div className="absolute left-[19%] top-[14%] h-44 w-44 rounded-full border border-white/25" />
          <span className="absolute left-[11%] top-[12%] text-3xl text-gold">✧</span>
        </motion.div>
      </div>

      <div className="absolute bottom-7 left-6 right-6 flex items-end justify-between sm:left-10 sm:right-10 lg:left-[max(calc((100vw-1280px)/2+56px),56px)] lg:right-[max(calc((100vw-1280px)/2+56px),56px)]">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-gold" />
          <span className="max-w-[195px] text-[9px] font-bold uppercase tracking-[.14em] text-white/75 sm:max-w-none">{slide.note}</span>
        </div>
        <div className="flex items-center gap-2" aria-label="Choose hero image">
          <button type="button" onClick={() => showSlide(-1)} aria-label="Previous hero image" className="grid h-9 w-9 place-items-center rounded-full border border-white/35 text-white transition hover:bg-white/20">
            <span aria-hidden="true">←</span>
          </button>
          {heroSlides.map((item, index) => (
            <button
              key={item.image}
              type="button"
              onClick={() => setSlideIndex(index)}
              aria-label={`Show image ${index + 1} of ${heroSlides.length}`}
              aria-current={index === slideIndex ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all ${index === slideIndex ? "w-7 bg-gold" : "w-1.5 bg-white/50 hover:bg-white"}`}
            />
          ))}
          <button type="button" onClick={() => showSlide(1)} aria-label="Next hero image" className="grid h-9 w-9 place-items-center rounded-full border border-white/35 text-white transition hover:bg-white/20">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function Welcome() {
  return (
    <section className="relative overflow-hidden bg-white px-6 py-14 sm:px-10 lg:py-[4.5rem]">
      <div className="absolute -right-14 -top-16 h-56 w-56 rounded-full bg-lilac/70 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[1fr_auto] lg:grid-cols-[1.1fr_1fr_auto] lg:gap-14">
        <Reveal>
          <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[.2em] text-rose">A church family for every season</p>
          <h2 className="font-display text-3xl leading-tight tracking-[-.04em] text-ink sm:text-4xl">Come as you are.<br /><span className="text-plum-soft">Grow into all God has for you.</span></h2>
        </Reveal>
        <Reveal delay={0.1} className="max-w-lg text-sm leading-7 text-ink/65">
          Whether this is your first Sunday or you’ve been walking with God for years, you’ll find a warm welcome, meaningful worship, and a place to grow here.
        </Reveal>
        <motion.a
          href="#about"
          whileHover={{ rotate: 45, scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="hidden h-14 w-14 place-items-center rounded-full border border-plum/20 bg-cream text-plum md:grid"
          aria-label="Discover our church"
        >
          <Arrow className="h-5 w-5" />
        </motion.a>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="overflow-hidden bg-cream px-6 py-20 sm:px-10 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative mx-auto w-full max-w-xl">
          <div className="absolute -left-5 -top-5 h-32 w-32 rounded-tl-[3rem] border-l border-t border-gold sm:-left-7 sm:-top-7" />
          <div className="absolute -bottom-5 -right-4 h-40 w-40 rounded-br-[3rem] border-b border-r border-rose/60 sm:-bottom-7 sm:-right-6" />
          <img src={choirLarge} alt="A member of the congregation praying during worship" loading="lazy" className="relative z-10 aspect-[4/4.5] w-full rounded-[2rem] object-cover object-[center_45%] shadow-2xl shadow-plum/15" />
          <div className="absolute -bottom-4 right-3 z-20 rounded-2xl bg-white px-5 py-3 shadow-xl sm:right-7 sm:px-6 sm:py-4">
            <span className="font-display text-lg text-plum">Mountain of Fire</span>
            <span className="mt-0.5 block text-[8px] font-extrabold uppercase tracking-[.17em] text-rose">Ojodu Region 31</span>
          </div>
          <span className="absolute -left-3 top-1/3 z-20 grid h-12 w-12 place-items-center rounded-full bg-gold text-xl text-plum shadow-lg sm:-left-6">✦</span>
        </Reveal>
        <Reveal delay={0.12}>
          <SectionTitle
            eyebrow="A little about us"
            title={<>Faith that moves.<br /><em className="text-rose">Love that welcomes.</em></>}
            description="At Mountain of Fire and Miracles Ministries, we believe in the life-changing power of prayer and the hope found in Jesus. We gather to worship, learn from God’s word, encourage each other, and share that hope with our community."
          />
          <p className="mt-4 max-w-xl text-sm leading-7 text-ink/65">No matter your story or where you are on your faith journey, there’s room for you to feel at home and grow in faith.</p>
          <a href="#ministries" className="group mt-7 inline-flex items-center gap-3 rounded-full border border-plum/15 bg-white px-5 py-3 text-xs font-bold text-plum shadow-sm transition hover:border-plum/30 hover:shadow-md">
            Discover our church
            <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <div className="mt-9 flex max-w-xl items-start gap-4 rounded-2xl border-l-2 border-gold bg-white/75 px-5 py-4">
            <span className="font-display text-4xl leading-none text-rose/70">“</span>
            <div>
              <p className="font-display text-lg italic leading-snug text-plum">O taste and see that the Lord is good.</p>
              <span className="mt-2 block text-[9px] font-extrabold tracking-[.2em] text-ink/45">PSALM 34:8</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Ministries() {
  return (
    <section id="ministries" className="relative overflow-hidden bg-lilac/60 px-6 py-20 sm:px-10 lg:py-24">
      <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-rose/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionTitle eyebrow="Find your place" title={<>Many gifts.<br /><em className="text-rose">One church family.</em></>} />
          </Reveal>
          <Reveal delay={0.12} className="max-w-md text-sm leading-7 text-ink/65">
            Find encouragement, discover your gifts, and grow alongside people who are glad you’re here.
          </Reveal>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {ministryCards.map((item, index) => (
            <Reveal key={item.number} delay={index * 0.09}>
              <motion.article
                whileHover={{ y: -8, rotate: index === 1 ? 0.3 : -0.3 }}
                transition={{ type: "spring", stiffness: 280, damping: 20 }}
                className="group h-full rounded-[1.7rem] border border-white/90 bg-white p-6 shadow-[0_14px_45px_rgba(74,23,71,.06)] sm:p-8"
              >
                <div className="mb-10 flex items-start justify-between">
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl text-2xl transition-transform group-hover:rotate-[-7deg] group-hover:scale-110 ${item.color}`}>{item.icon}</span>
                  <span className="font-display text-lg text-plum/35">{item.number}</span>
                </div>
                <h3 className="font-display text-2xl text-ink">{item.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-ink/60">{item.copy}</p>
                <a href="#visit" className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-plum">
                  Find out more <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sermons() {
  return (
    <section id="sermons" className="overflow-hidden bg-white px-6 py-20 sm:px-10 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <Reveal>
          <SectionTitle
            eyebrow="Faith for the everyday"
            title={<>A word to lift<br /><em className="text-rose">your spirit.</em></>}
            description="Make space for truth, hope, and a fresh perspective. Find our latest services and messages on YouTube."
          />
          <a href="https://www.youtube.com/@mfmojodulagosregion31" target="_blank" rel="noreferrer" className="group mt-7 inline-flex items-center gap-3 rounded-full bg-plum px-6 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-plum/15 transition hover:-translate-y-1 hover:bg-plum-soft">
            Visit our YouTube channel
            <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <p className="mt-4 text-[10px] text-ink/45">New messages and live services are shared on the church channel.</p>
        </Reveal>
        <Reveal delay={0.12} className="relative">
          <a
            href="https://www.youtube.com/@mfmojodulagosregion31"
            target="_blank"
            rel="noreferrer"
            className="group relative block overflow-hidden rounded-[2rem] bg-plum-dark shadow-2xl shadow-plum/20"
            aria-label="Visit the MFM Ojodu Lagos Region 31 YouTube channel"
          >
            <img src={preacher} alt="A minister sharing a message with the congregation" loading="lazy" className="aspect-[1.35/1] w-full object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-plum-dark/90 via-plum-dark/10 to-transparent" />
            <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-[9px] font-extrabold uppercase tracking-[.18em] text-white backdrop-blur-md">Messages &amp; live services</span>
            <span className="absolute inset-0 grid place-items-center">
              <motion.span whileHover={{ scale: 1.1 }} className="grid h-[74px] w-[74px] place-items-center rounded-full bg-rose text-white shadow-xl shadow-rose/35">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor"><path d="m8 5 12 7-12 7V5Z" /></svg>
              </motion.span>
            </span>
            <span className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <span>
                <span className="block font-display text-2xl sm:text-3xl">Worship. Word. Wonder.</span>
                <span className="mt-1 block text-[10px] text-white/70">MFM Ojodu Lagos Region 31</span>
              </span>
              <Arrow className="mb-1 h-5 w-5 shrink-0" />
            </span>
          </a>
          <span className="absolute -right-6 -top-6 -z-0 hidden h-24 w-24 rounded-full bg-gold/30 blur-2xl sm:block" />
        </Reveal>
      </div>
    </section>
  );
}

function Gallery() {
  const [filter, setFilter] = useState<(typeof galleryFilters)[number]>("All moments");
  const [mediaType, setMediaType] = useState<"Photos" | "Videos">("Photos");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const visiblePhotos = galleryPhotos
    .map((photo, originalIndex) => ({ ...photo, originalIndex }))
    .filter((photo) => filter === "All moments" || photo.category === filter);
  const selectedPhoto = selectedIndex === null ? null : galleryPhotos[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowRight") setSelectedIndex((current) => (current === null ? 0 : (current + 1) % galleryPhotos.length));
      if (event.key === "ArrowLeft") setSelectedIndex((current) => (current === null ? 0 : (current - 1 + galleryPhotos.length) % galleryPhotos.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex]);

  return (
    <section id="gallery" className="relative overflow-hidden bg-cream px-6 py-20 sm:px-10 lg:py-28">
      <div className="absolute right-0 top-14 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <Reveal>
            <SectionTitle
              eyebrow="The moments we share"
              title={<>A little glimpse<br /><em className="text-rose">of life together.</em></>}
              description="Browse photos and videos from worship, friendship, and life together at MFM Ojodu Region 31."
            />
          </Reveal>
          <Reveal delay={0.12} className="flex flex-col items-start gap-3 md:items-end">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Gallery media type">
              {(["Photos", "Videos"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setMediaType(type);
                    setSelectedIndex(null);
                  }}
                  aria-pressed={mediaType === type}
                  className={`rounded-full px-4 py-2.5 text-[10px] font-extrabold transition ${
                    mediaType === type
                      ? "bg-plum text-white shadow-lg shadow-plum/15"
                      : "border border-plum/10 bg-white text-plum/70 hover:border-plum/30 hover:bg-lilac"
                  }`}
                >
                  {type} <span className="ml-1 opacity-70">({type === "Photos" ? galleryPhotos.length : galleryVideos.length})</span>
                </button>
              ))}
            </div>
            {mediaType === "Photos" && (
              <div className="flex flex-wrap gap-2">
                {galleryFilters.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setFilter(category);
                      setSelectedIndex(null);
                    }}
                    aria-pressed={filter === category}
                    className={`rounded-full px-4 py-2.5 text-[10px] font-extrabold transition ${
                      filter === category
                        ? "bg-plum text-white shadow-lg shadow-plum/15"
                        : "border border-plum/10 bg-white text-plum/70 hover:border-plum/30 hover:bg-lilac"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </Reveal>
        </div>

        {mediaType === "Photos" ? (
          <motion.div layout className="mt-10 grid auto-rows-[145px] grid-cols-2 gap-3 sm:auto-rows-[175px] sm:gap-4 lg:auto-rows-[205px] lg:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {visiblePhotos.map((photo, index) => {
                const featured = filter === "All moments" && photo.featured;
                return (
                  <motion.button
                    key={photo.originalIndex}
                    type="button"
                    layout
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.015 }}
                    onClick={() => setSelectedIndex(photo.originalIndex)}
                    aria-label={`Open photo: ${photo.alt}`}
                    className={`group relative min-h-0 overflow-hidden rounded-2xl bg-lilac text-left shadow-md shadow-plum/5 sm:rounded-[1.4rem] ${
                      featured ? "col-span-2 row-span-2" : index === 5 && filter === "All moments" ? "col-span-2 sm:col-span-1" : ""
                    }`}
                  >
                    <img src={photo.image} alt={photo.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-plum-dark/75 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                    <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                      <span>
                        <span className="block font-display text-base text-white sm:text-lg">{photo.category}</span>
                        <span className="mt-0.5 block text-[9px] text-white/75">{photo.alt}</span>
                      </span>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/55 bg-white/15 text-white backdrop-blur-sm transition group-hover:bg-gold group-hover:text-plum">
                        <span aria-hidden="true">↗</span>
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {galleryVideos.map((video, index) => (
                <motion.article
                  key={video.url}
                  layout
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.015 }}
                  className="overflow-hidden rounded-2xl border border-plum/10 bg-white shadow-md shadow-plum/5 sm:rounded-[1.4rem]"
                >
                  <video
                    src={video.url}
                    controls
                    playsInline
                    preload="none"
                    poster={logo}
                    aria-label={`Play video: ${video.title}`}
                    className="aspect-video w-full bg-plum-dark object-contain"
                  >
                    Your browser does not support video playback.
                  </video>
                  <div className="px-4 py-4">
                    <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-rose">MFM Ojodu Region 31</p>
                    <h3 className="mt-1 font-display text-base text-plum">{video.title}</h3>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedPhoto && selectedIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[90] grid place-items-center bg-plum-dark/90 p-4 backdrop-blur-lg sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setSelectedIndex(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="relative w-full max-w-5xl overflow-hidden rounded-[1.5rem] bg-white p-2 shadow-2xl sm:rounded-[2rem] sm:p-3"
            >
              <img src={selectedPhoto.image} alt={selectedPhoto.alt} className="max-h-[76vh] min-h-52 w-full rounded-[1.2rem] object-contain sm:rounded-[1.5rem]" />
              <div className="flex items-center justify-between gap-4 px-3 py-3 sm:px-5">
                <div>
                  <p className="font-display text-lg text-plum">{selectedPhoto.category}</p>
                  <p className="text-xs text-ink/60">{selectedPhoto.alt}</p>
                </div>
                <span className="text-xs font-bold text-plum/55">{selectedIndex + 1} / {galleryPhotos.length}</span>
              </div>
              <button type="button" onClick={() => setSelectedIndex(null)} aria-label="Close photo" className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-plum text-xl text-white shadow-lg">×</button>
              <button type="button" onClick={() => setSelectedIndex((selectedIndex - 1 + galleryPhotos.length) % galleryPhotos.length)} aria-label="Previous photo" className="absolute left-5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-plum/90 text-white shadow-lg">←</button>
              <button type="button" onClick={() => setSelectedIndex((selectedIndex + 1) % galleryPhotos.length)} aria-label="Next photo" className="absolute right-5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-plum/90 text-white shadow-lg">→</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Events() {
  const gatherings = [
    { title: "Worship together", copy: "Come and share a meaningful moment of praise and fellowship.", icon: "✦", color: "bg-[#fff0e7]" },
    { title: "Grow in the Word", copy: "Make time for truth, encouragement, and a stronger walk with God.", icon: "✝", color: "bg-[#f1e4f2]" },
    { title: "Find your people", copy: "Meet a welcoming church family and make space for new friendships.", icon: "♡", color: "bg-[#fff4d8]" },
  ];

  return (
    <section id="events" className="bg-white px-6 py-20 sm:px-10 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:gap-20">
        <Reveal>
          <SectionTitle
            eyebrow="Life at MFM Ojodu"
            title={<>Good things happen<br /><em className="text-rose">when we gather.</em></>}
            description="Church is more than a place—it’s people finding faith and friendship, side by side. Keep an eye on our socials for gathering times and updates."
          />
          <a href="#connect" className="group mt-7 inline-flex items-center gap-3 rounded-full border border-plum/15 bg-cream px-5 py-3 text-xs font-extrabold text-plum transition hover:border-plum/30 hover:bg-lilac">
            Stay in the loop <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-3">
          {gatherings.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08}>
              <motion.article whileHover={{ y: -6 }} className="h-full rounded-[1.5rem] border border-plum/[.07] bg-cream/75 p-5 sm:p-6">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl text-xl text-plum ${item.color}`}>{item.icon}</span>
                <h3 className="mt-6 font-display text-xl text-plum">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-ink/60">{item.copy}</p>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PastorWelcome() {
  return (
    <section id="pastor" className="relative overflow-hidden bg-plum-dark px-6 py-20 text-white sm:px-10 lg:py-24">
      <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-rose/20 blur-[90px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-3 rounded-[2rem] border border-gold/35" />
          <img src={minister} alt="A minister sharing a message during a church service" loading="lazy" className="relative aspect-[4/4.2] w-full rounded-[1.7rem] object-cover object-[center_30%]" />
          <span className="absolute -bottom-4 right-4 rounded-full bg-gold px-5 py-3 text-[9px] font-extrabold uppercase tracking-[.17em] text-plum-dark shadow-xl">MFM Ojodu Region 31</span>
          <span className="absolute -left-5 top-8 grid h-12 w-12 place-items-center rounded-full bg-rose text-xl text-white shadow-lg">✦</span>
        </Reveal>
        <Reveal delay={0.12}>
          <SectionTitle
            eyebrow="A pastoral welcome"
            light
            title={<>You’re not just visiting.<br /><em className="text-gold">You belong.</em></>}
            description="Our prayer is that every person who joins us finds a welcoming church family, grows in faith, and encounters the hope and love of Jesus."
          />
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">We’d be delighted to welcome you, pray with you, and walk with you as you discover all God has for your life.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#visit" className="group inline-flex items-center gap-3 rounded-full bg-gold px-5 py-3 text-xs font-extrabold text-plum-dark transition hover:-translate-y-0.5 hover:bg-[#ffd16b]">
              Come say hello <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="/gallery.html" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10">Meet our church family</a>
          </div>
          <p className="mt-7 font-display text-lg italic text-rose-200">With love and blessings</p>
        </Reveal>
      </div>
    </section>
  );
}

function Connect() {
  return (
    <section id="connect" className="relative overflow-hidden bg-plum-dark px-6 py-20 text-white sm:px-10 lg:py-24">
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-rose/25 blur-[100px]" />
      <div className="absolute -bottom-28 right-[10%] h-80 w-80 rounded-full bg-gold/15 blur-[110px]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <Reveal>
          <SectionTitle
            eyebrow="Stay close"
            light
            title={<>Follow the joy.<br /><em className="text-gold">Share the hope.</em></>}
            description="Find us on social media for messages, live services, church moments, and the latest updates from our community."
          />
        </Reveal>
        <Reveal delay={0.12}>
          <SocialLinks className="gap-3" />
          <p className="mt-5 text-[10px] leading-5 text-white/45">Follow MFM Ojodu Region 31 and stay connected wherever you are.</p>
        </Reveal>
      </div>
    </section>
  );
}

function VisitAndGiving() {
  return (
    <section id="visit" className="overflow-hidden bg-[#fff4dc] px-6 py-16 sm:px-10 lg:py-20">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose via-[#9e337f] to-plum shadow-[0_25px_80px_rgba(74,23,71,.22)] lg:grid-cols-[1.15fr_.85fr]">
        <div className="relative p-7 text-white sm:p-12 lg:p-16">
          <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/15" />
          <div className="absolute -right-2 -top-6 h-36 w-36 rounded-full border border-gold/30" />
          <div className="relative">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[9px] font-extrabold uppercase tracking-[.2em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Your next step
            </p>
            <h2 className="font-display text-4xl leading-[1.05] tracking-[-.04em] sm:text-5xl">We’d love to<br /><em className="text-gold">welcome you.</em></h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/75">Planning a visit, looking for prayer, or hoping to learn more? Connect with the church and we’ll help you find your next step.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#visit-form" className="group inline-flex items-center gap-3 rounded-full bg-gold px-5 py-3 text-xs font-extrabold text-plum-dark transition hover:-translate-y-0.5 hover:bg-[#ffd16b]">
                Get connected <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#giving" className="inline-flex items-center rounded-full border border-white/35 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10">Giving information</a>
            </div>
          </div>
        </div>
        <div id="giving" className="relative flex min-h-[290px] flex-col justify-between overflow-hidden bg-plum-dark p-7 text-white sm:p-10 lg:min-h-[360px]">
          <img src={worshipOne} alt="A member of the church worshipping" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-br from-plum/90 via-plum-dark/75 to-plum-dark/90" />
          <div className="relative">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-gold text-xl text-plum">♡</span>
            <p className="mt-6 text-[9px] font-extrabold uppercase tracking-[.2em] text-gold">Giving with purpose</p>
            <h3 className="mt-2 font-display text-3xl">Your generosity<br />makes a difference.</h3>
          </div>
          <p className="relative max-w-sm text-xs leading-6 text-white/70">For current giving details, please reach out through the church’s official social pages.</p>
        </div>
      </div>
    </section>
  );
}

function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData)),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "We couldn't send your message. Please try again.");
      }

      form.reset();
      setStatus("success");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "We couldn't send your message. Please try again.",
      );
      setStatus("error");
    }
  }

  return (
    <section id="visit-form" className="bg-white px-6 py-20 sm:px-10 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="mb-4 text-[9px] font-extrabold uppercase tracking-[.2em] text-rose">Plan a visit</p>
          <h2 className="font-display text-4xl leading-tight tracking-[-.04em] text-plum sm:text-5xl">
            We’d love to<br /><em className="text-rose">hear from you.</em>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-ink/65">
            Let us know you’re coming or send a question. Someone from our church family will be in touch.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-5 rounded-3xl bg-cream p-6 sm:grid-cols-2 sm:p-8">
          <label className="grid gap-2 text-xs font-bold text-plum">
            Your name
            <input name="name" autoComplete="name" required maxLength={100} className="min-h-12 rounded-xl border border-plum/15 bg-white px-4 font-normal outline-none transition focus:border-rose" />
          </label>
          <label className="grid gap-2 text-xs font-bold text-plum">
            Email address
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="min-h-12 rounded-xl border border-plum/15 bg-white px-4 font-normal outline-none transition focus:border-rose" />
          </label>
          <label className="grid gap-2 text-xs font-bold text-plum">
            Phone number <span className="font-normal text-ink/50">(optional)</span>
            <input name="phone" type="tel" autoComplete="tel" maxLength={40} className="min-h-12 rounded-xl border border-plum/15 bg-white px-4 font-normal outline-none transition focus:border-rose" />
          </label>
          <label className="grid gap-2 text-xs font-bold text-plum">
            When are you hoping to visit? <span className="font-normal text-ink/50">(optional)</span>
            <input name="visitDate" type="date" className="min-h-12 rounded-xl border border-plum/15 bg-white px-4 font-normal outline-none transition focus:border-rose" />
          </label>
          <label className="grid gap-2 text-xs font-bold text-plum sm:col-span-2">
            Message
            <textarea name="message" required maxLength={2000} rows={4} className="rounded-xl border border-plum/15 bg-white px-4 py-3 font-normal outline-none transition focus:border-rose" />
          </label>
          <p className="text-[11px] leading-5 text-ink/55 sm:col-span-2">
            Your details will be used by the church to respond to your message. Please don’t include sensitive personal information.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <button type="submit" disabled={status === "submitting"} className="rounded-full bg-plum px-6 py-3 text-xs font-extrabold text-white transition hover:bg-plum-soft disabled:cursor-wait disabled:opacity-60">
              {status === "submitting" ? "Sending…" : "Send message"}
            </button>
            <p aria-live="polite" className="text-xs text-plum">
              {status === "success" && "Thanks for reaching out. Your message has been received."}
              {status === "error" && errorMessage}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

function Footer({ galleryPage = false }: { galleryPage?: boolean }) {
  return (
    <footer className="bg-[#1e1222] px-6 pb-6 pt-12 text-white sm:px-10 sm:pt-16">
      <div className="mx-auto grid max-w-7xl gap-10 pb-10 md:grid-cols-[1.4fr_.8fr_.8fr]">
        <div>
          <a href={siteHref("#home", galleryPage)} className="inline-flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white p-1 shadow-lg">
              <img src={logo} alt="" className="h-full w-full rounded-full object-contain" />
            </span>
            <span>
              <span className="block font-display text-xl">Mountain of Fire</span>
              <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[.16em] text-white/55">&amp; Miracles Ministries</span>
            </span>
          </a>
          <p className="mt-4 max-w-sm text-xs leading-6 text-white/55">MFM Ojodu Region 31 — a community of faith, prayer, and hope in Jesus.</p>
          <SocialLinks compact className="mt-5" />
        </div>
        <div>
          <p className="mb-4 text-[9px] font-extrabold uppercase tracking-[.2em] text-gold">Explore</p>
          <div className="grid gap-3 text-xs text-white/65">
            <a className="transition hover:text-gold" href={siteHref("#about", galleryPage)}>Our church</a>
            <a className="transition hover:text-gold" href={siteHref("#ministries", galleryPage)}>Ministries</a>
            <a className="transition hover:text-gold" href={siteHref("#sermons", galleryPage)}>Messages &amp; services</a>
            <a className="transition hover:text-gold" href={siteHref("#pastor", galleryPage)}>Pastor</a>
            <a className="transition hover:text-gold" href="/gallery.html">Photo gallery</a>
          </div>
        </div>
        <div>
          <p className="mb-4 text-[9px] font-extrabold uppercase tracking-[.2em] text-gold">Connect</p>
          <div className="grid gap-3 text-xs text-white/65">
            <a className="transition hover:text-gold" href={siteHref("#visit", galleryPage)}>Plan a visit</a>
            <a className="transition hover:text-gold" href={siteHref("#giving", galleryPage)}>Giving information</a>
            <a className="transition hover:text-gold" href={siteHref("#connect", galleryPage)}>Follow our socials</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[9px] text-white/40 sm:flex-row">
        <span>© {new Date().getFullYear()} Mountain of Fire &amp; Miracles Ministries, Ojodu Region 31</span>
        <a href={galleryPage ? "#gallery" : "#home"} className="transition hover:text-gold">Back to top ↑</a>
      </div>
    </footer>
  );
}

function AnnouncementBar() {
  return (
    <div className="bg-plum px-4 py-2 text-center text-[9px] font-semibold tracking-wide text-white sm:text-[10px]">
      A home for faith, prayer, and a fresh beginning <span className="mx-1.5 text-gold">✦</span> Ojodu Region 31
    </div>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), reduceMotion ? 250 : 1250);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <>
      <AnimatePresence>{isLoading && <LoadingScreen key="loader" />}</AnimatePresence>
      <div className="min-h-screen overflow-hidden bg-cream text-ink">
        <AnnouncementBar />
        <Header />
        <main>
          <Hero />
          <Welcome />
          <About />
          <Ministries />
          <Sermons />
          <Events />
          <PastorWelcome />
          <Connect />
          <VisitAndGiving />
          <ContactForm />
        </main>
        <Footer />
      </div>
    </>
  );
}

export function GalleryPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-cream text-ink">
      <AnnouncementBar />
      <Header galleryPage />
      <main>
        <Gallery />
      </main>
      <Footer galleryPage />
    </div>
  );
}
