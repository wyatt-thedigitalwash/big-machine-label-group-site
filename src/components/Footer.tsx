import Link from "next/link";
import Image from "next/image";
import { artists } from "@/lib/data/artists";
import { labelSocials } from "@/lib/data/social";
import SocialIcon from "@/components/SocialIcon";
import CookieChoicesLink from "@/components/legal/CookieChoicesLink";

const legalLinks = [
  { label: "Terms", href: "/legal/terms" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Copyright (DMCA)", href: "/legal/dmca" },
  { label: "Cybersecurity", href: "/legal/cybersecurity" },
  { label: "TCPA", href: "/legal/tcpa" },
  { label: "Do Not Sell My Personal Information", href: "/legal/privacy#s10-2" },
];

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Roster", href: "/artists" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "News", href: "/news" },
  { label: "Videos", href: "/videos" },
  { label: "Tour", href: "/tour" },
  { label: "Sync", href: "/sync" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
];

const leftArtists = artists.slice(0, 7);
const rightArtists = artists.slice(7, 14);

export default function Footer() {
  return (
    <footer className="w-full" style={{ backgroundColor: "#000000" }}>
      {/* Top rule */}
      <div className="w-full h-px" style={{ backgroundColor: "#CA2125" }} />

      {/* Main footer body */}
      <div
        className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr] gap-12 md:gap-16 px-8 py-12 md:px-20 md:py-16"
      >
        {/* Column 1 -- Navigate */}
        <div>
          <span
            className="block font-[family-name:var(--font-body)] uppercase"
            style={{
              fontSize: 13,
              color: "#717171",
              letterSpacing: "0.2em",
              marginBottom: 20,
            }}
          >
            Navigate
          </span>
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-[family-name:var(--font-body)] text-white no-underline transition-colors duration-200 ease-out hover:text-[#CA2125]"
                style={{ fontSize: 14, lineHeight: 2.2 }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Column 2 -- Artists */}
        <div>
          <span
            className="block font-[family-name:var(--font-body)] uppercase"
            style={{
              fontSize: 13,
              color: "#717171",
              letterSpacing: "0.2em",
              marginBottom: 20,
            }}
          >
            Artists
          </span>
          {/* Desktop: two-column sub-grid */}
          <div className="hidden md:grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 24 }}>
            <div className="flex flex-col">
              {leftArtists.map((artist) => (
                <Link
                  key={artist.slug}
                  href={`/artists/${artist.slug}`}
                  className="font-[family-name:var(--font-body)] text-white no-underline transition-colors duration-200 ease-out hover:text-[#CA2125]"
                  style={{ fontSize: 14, lineHeight: 2.2 }}
                >
                  {artist.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-col">
              {rightArtists.map((artist) => (
                <Link
                  key={artist.slug}
                  href={`/artists/${artist.slug}`}
                  className="font-[family-name:var(--font-body)] text-white no-underline transition-colors duration-200 ease-out hover:text-[#CA2125]"
                  style={{ fontSize: 14, lineHeight: 2.2 }}
                >
                  {artist.name}
                </Link>
              ))}
            </div>
          </div>
          {/* Mobile: single column */}
          <div className="flex flex-col md:hidden">
            {artists.map((artist) => (
              <Link
                key={artist.slug}
                href={`/artists/${artist.slug}`}
                className="font-[family-name:var(--font-body)] text-white no-underline transition-colors duration-200 ease-out hover:text-[#CA2125]"
                style={{ fontSize: 14, lineHeight: 2.2 }}
              >
                {artist.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Column 3 -- Connect */}
        <div>
          <span
            className="block font-[family-name:var(--font-body)] uppercase"
            style={{
              fontSize: 13,
              color: "#717171",
              letterSpacing: "0.2em",
              marginBottom: 20,
            }}
          >
            Connect
          </span>
          <p
            className="font-[family-name:var(--font-body)]"
            style={{ fontSize: 14, color: "#717171", marginBottom: 20 }}
          >
            Nashville, Tennessee
          </p>
          <div className="flex flex-col" style={{ gap: 12 }}>
            {labelSocials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center no-underline group"
                style={{ gap: 10 }}
              >
                <SocialIcon
                  name={social.name}
                  size={18}
                  outlineInstagram
                  className="text-white transition-colors duration-200 ease-out group-hover:text-[#CA2125]"
                />
                <span
                  className="font-[family-name:var(--font-body)] text-white transition-colors duration-200 ease-out group-hover:text-[#CA2125]"
                  style={{ fontSize: 14 }}
                >
                  {social.label}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Logos */}
      <div
        className="flex items-center justify-center gap-4 md:gap-16 px-8 py-10 md:px-20"
        style={{ borderTop: "1px solid #111111" }}
      >
        <Image
          src="/logos/big-machine-records-nav-logo-new.png"
          alt="Big Machine Records"
          width={120}
          height={60}
          className="object-contain w-1/4 max-w-[120px] h-auto"
        />
        <Image
          src="/logos/NashvilleHarbour_Logo.png"
          alt="Nashville Harbour Records"
          width={120}
          height={60}
          className="object-contain w-1/4 max-w-[120px] h-auto"
        />
        <Image
          src="/logos/BEG_Logo.png"
          alt="Borchetta Entertainment Group"
          width={120}
          height={60}
          className="object-contain w-1/4 max-w-[120px] h-auto"
        />
      </div>

      {/* Bottom bar */}
      <div
        className="flex flex-col items-center gap-4 md:flex-row md:justify-between md:items-center px-8 py-5 md:px-20 md:py-6"
        style={{ borderTop: "1px solid #111111" }}
      >
        <span
          className="font-[family-name:var(--font-body)]"
          style={{ fontSize: 13, color: "#717171" }}
        >
          &copy; Borchetta Entertainment Group, LLC d/b/a Big Machine Records.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:justify-end">
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-[family-name:var(--font-body)] no-underline transition-opacity duration-200 ease-out hover:opacity-60"
              style={{ fontSize: 13, color: "#717171" }}
            >
              {link.label}
            </Link>
          ))}
          <CookieChoicesLink
            className="font-[family-name:var(--font-body)] cursor-pointer border-none bg-transparent p-0 text-[13px] text-[#717171] no-underline transition-opacity duration-200 ease-out hover:opacity-60"
          />
        </div>
      </div>
    </footer>
  );
}
