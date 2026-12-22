"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { artists } from "@/lib/data/artists";
import { labelSocials } from "@/lib/data/social";
import SocialIcon from "@/components/SocialIcon";
import CartButton from "@/components/shop/CartButton";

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

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const [navFading, setNavFading] = useState(false);
  const [hoveredArtist, setHoveredArtist] = useState<string | null>(null);
  const [pastHero, setPastHero] = useState(false);

  const pathname = usePathname();
  const isHome = pathname === "/";
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const closeNav = useCallback(() => {
    setNavOpen(false);
    setNavFading(false);
    setTimeout(() => openButtonRef.current?.focus(), 100);
  }, []);

  // Fade nav content out before navigating
  const handleNavLinkClick = useCallback(() => {
    setNavFading(true);
    // After fade, close nav -- the page transition handles the rest
    setTimeout(() => {
      setNavOpen(false);
      setNavFading(false);
    }, 400);
  }, []);

  // Close nav when pathname changes (navigation completed)
  useEffect(() => {
    setNavOpen(false);
    setNavFading(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setPastHero(window.scrollY >= window.innerHeight);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!navOpen) return;

    setTimeout(() => closeButtonRef.current?.focus(), 100);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNav();

      if (e.key === "Tab" && navRef.current) {
        const focusable = navRef.current.querySelectorAll<HTMLElement>(
          'a[href], button, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [navOpen, closeNav]);

  // Giveaway campaign pages are standalone landing pages with no site nav.
  if (pathname?.startsWith("/giveaways")) return null;

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50">
        <div
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{
            height: 140,
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between px-6 py-4 md:px-10 md:py-5">
          <Link
            href="/"
            aria-label="Big Machine Records home"
            className="transition-opacity duration-300 ease-out"
            style={{
              opacity: isHome && !pastHero ? 0 : 1,
              pointerEvents: isHome && !pastHero ? "none" : "auto",
            }}
          >
            <Image
              src="/logos/big-machine-records-nav-logo-new.png"
              alt="Big Machine Records"
              width={166}
              height={50}
              className="h-10 w-auto md:h-12"
              priority
            />
          </Link>
          <div className="flex items-center gap-2 md:gap-4">
            <CartButton />
            <button
              ref={openButtonRef}
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              aria-expanded={navOpen}
              className="relative flex flex-col justify-center items-center gap-[6px] w-11 h-11 bg-transparent border-none cursor-pointer z-50"
            >
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {navOpen && (
        <nav
          ref={navRef}
          role="dialog"
          aria-modal="true"
          aria-label="Main navigation"
          className="fixed inset-0 z-[100] flex flex-col"
          style={{
            backgroundColor: "#000000",
            animation: navFading ? undefined : "fadeIn 300ms ease-out forwards",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeNav();
          }}
        >
          {/* Nav content fades out when a link is clicked */}
          <div
            style={{
              opacity: navFading ? 0 : 1,
              transition: "opacity 350ms ease-in",
              display: "flex",
              flexDirection: "column",
              flex: 1,
            }}
          >
            <div className="flex justify-end px-6 py-4 md:px-10 md:py-5">
              <button
                ref={closeButtonRef}
                onClick={closeNav}
                aria-label="Close navigation"
                className="relative w-11 h-11 bg-transparent border-none cursor-pointer flex items-center justify-center"
              >
                <span
                  className="absolute block w-8 h-[2px] bg-white"
                  style={{ transform: "rotate(45deg)" }}
                  aria-hidden="true"
                />
                <span
                  className="absolute block w-8 h-[2px] bg-white"
                  style={{ transform: "rotate(-45deg)" }}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex-1 flex flex-col md:flex-row px-6 md:px-10 overflow-y-auto">
              <div className="md:w-[60%] flex flex-col justify-center py-8">
                <ul className="list-none p-0 m-0 space-y-1">
                  {artists.map((artist, i) => (
                    <li
                      key={artist.slug}
                      style={{
                        animation: navFading
                          ? undefined
                          : `slideInLeft 400ms ease-out ${i * 40}ms forwards`,
                        opacity: navFading ? undefined : 0,
                      }}
                    >
                      <Link
                        href={`/artists/${artist.slug}`}
                        className="block font-[family-name:var(--font-display)] text-[40px] md:text-[48px] leading-none uppercase text-white no-underline transition-colors duration-300 ease-out hover:text-[#CA2125]"
                        onClick={handleNavLinkClick}
                        onMouseEnter={() => setHoveredArtist(artist.slug)}
                        onMouseLeave={() => setHoveredArtist(null)}
                      >
                        {artist.name}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-x-6 gap-y-3 mt-10">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="font-[family-name:var(--font-body)] text-[14px] font-semibold uppercase text-white no-underline transition-colors duration-300 ease-out hover:text-[#CA2125]"
                      onClick={handleNavLinkClick}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                {/* Social links -- mobile only */}
                <div className="flex flex-wrap gap-6 mt-8 md:hidden">
                  {labelSocials.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="text-white transition-opacity duration-200 ease-out hover:opacity-60"
                    >
                      <SocialIcon name={social.name} size={24} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="hidden md:block md:w-[40%] relative" aria-hidden="true">
                {artists.map((artist) =>
                  artist.rosterImage ? (
                    <div
                      key={artist.slug}
                      className="absolute inset-0 transition-opacity duration-200 ease-out"
                      style={{
                        opacity: hoveredArtist === artist.slug ? 1 : 0,
                      }}
                    >
                      <Image
                        src={artist.rosterImage}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="40vw"
                      />
                    </div>
                  ) : null
                )}
                {!hoveredArtist && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-[family-name:var(--font-body)] text-[14px] text-[#717171] uppercase">
                      Hover an artist
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
