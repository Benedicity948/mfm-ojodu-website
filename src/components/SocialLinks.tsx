import { motion } from "framer-motion";

const socialLinks = [
  {
    name: "TikTok",
    handle: "@mfmojoduregion31",
    href: "https://www.tiktok.com/@mfmojoduregion31",
    icon: (
      <path d="M19.32 5.56a5.12 5.12 0 0 1-3.01-3.01V2h-3.26v13.7a2.44 2.44 0 1 1-1.76-2.34V9.93a5.71 5.71 0 1 0 5.71 5.67V8.62a8.34 8.34 0 0 0 4.93 1.61V6.97a5.12 5.12 0 0 1-2.61-1.41Z" />
    ),
  },
  {
    name: "Instagram",
    handle: "@mfmojoduregion31",
    href: "https://www.instagram.com/mfmojoduregion31/",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.7" r="1.2" />
      </>
    ),
  },
  {
    name: "YouTube",
    handle: "@mfmojodulagosregion31",
    href: "https://www.youtube.com/@mfmojodulagosregion31",
    icon: (
      <>
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8Z" />
        <path d="m9.6 15.6 6.2-3.6-6.2-3.6v7.2Z" fill="#4a1747" />
      </>
    ),
  },
  {
    name: "Facebook",
    handle: "MFM Ojodu Region 31",
    href: "https://www.facebook.com/mfmojoduregion31/live_videos?_rdc=1&_rdr#",
    icon: (
      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
    ),
  },
] as const;

type SocialLinksProps = {
  compact?: boolean;
  className?: string;
};

export function SocialLinks({ compact = false, className = "" }: SocialLinksProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {socialLinks.map((social) => (
        <motion.a
          key={social.name}
          href={social.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${social.name}: ${social.handle} (opens in a new tab)`}
          title={`${social.name} ${social.handle}`}
          initial={false}
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 350, damping: 20 }}
          className={`group inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:border-gold/60 hover:bg-white/15 ${
            compact ? "h-11 w-11 justify-center rounded-full" : "min-h-16 flex-1 px-4 py-3"
          }`}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-plum transition-transform group-hover:rotate-[-8deg]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
              {social.icon}
            </svg>
          </span>
          {!compact && (
            <span className="grid min-w-0 gap-0.5">
              <span className="text-xs font-bold">{social.name}</span>
              <span className="truncate text-[10px] text-white/65">{social.handle}</span>
            </span>
          )}
        </motion.a>
      ))}
    </div>
  );
}
