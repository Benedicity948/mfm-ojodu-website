import { motion } from "framer-motion";
import facebookLogo from "../assets/socials/facebook.svg";
import instagramLogo from "../assets/socials/instagram.svg";
import tiktokLogo from "../assets/socials/tiktok.svg";
import youtubeLogo from "../assets/socials/youtube.svg";

const socialLinks = [
  {
    name: "TikTok",
    handle: "@mfmojoduregion31",
    href: "https://www.tiktok.com/@mfmojoduregion31",
    icon: tiktokLogo,
    badgeClass: "bg-white",
    iconStyle: {
      filter:
        "drop-shadow(-1.5px -1px 0 #25F4EE) drop-shadow(1.5px 1px 0 #FE2C55)",
    },
  },
  {
    name: "Instagram",
    handle: "@mfmojoduregion31",
    href: "https://www.instagram.com/mfmojoduregion31/",
    icon: instagramLogo,
    badgeClass: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5]",
  },
  {
    name: "YouTube",
    handle: "@mfmojodulagosregion31",
    href: "https://www.youtube.com/@mfmojodulagosregion31",
    icon: youtubeLogo,
    badgeClass: "bg-[#FF0000]",
  },
  {
    name: "Facebook",
    handle: "MFM Ojodu Region 31",
    href: "https://www.facebook.com/mfmojoduregion31/live_videos?_rdc=1&_rdr#",
    icon: facebookLogo,
    badgeClass: "bg-[#0866FF]",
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
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform group-hover:rotate-[-8deg] ${social.badgeClass}`}>
            <img
              src={social.icon}
              alt=""
              aria-hidden="true"
              className="h-5 w-5 object-contain"
              style={"iconStyle" in social ? social.iconStyle : undefined}
            />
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
