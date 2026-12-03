"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import CartButton from "@/components/shop/CartButton";
import { SOCIALS } from "@/components/headerSocials";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Music", href: "/music" },
  { label: "About", href: "/about" },
  { label: "Shows", href: "/shows" },
  { label: "Shop", href: "/shop" },
  { label: "Booking", href: "/booking" },
];

const HERO_PAGES = ["/", "/about"];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const hasHero = HERO_PAGES.includes(pathname);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Escape key closes menu
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeMenu();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Focus trap in mobile menu
  useEffect(() => {
    if (!menuOpen || !menuRef.current) return;
    const menu = menuRef.current;
    const focusable = menu.querySelectorAll<HTMLElement>(
      'a[href], button, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first.focus();

    function trapFocus(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    menu.addEventListener("keydown", trapFocus);
    return () => menu.removeEventListener("keydown", trapFocus);
  }, [menuOpen, menuVisible]);

  const openMenu = useCallback(() => {
    setMenuOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setMenuVisible(true);
      });
    });
  }, []);

  const closeMenu = useCallback(() => {
    setMenuVisible(false);
    setTimeout(() => {
      setMenuOpen(false);
      hamburgerRef.current?.focus();
    }, 500);
  }, []);

  const handleNavClick = useCallback(() => {
    closeMenu();
  }, [closeMenu]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-300 ${
          scrolled ? "bg-black/90" : "bg-transparent"
        }`}
      >
        <nav
          className="flex items-center justify-between px-8 md:px-12 py-4"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            aria-label="Hunter Flynn - Home"
            className={`transition-opacity duration-300 ${
              hasHero && !scrolled && !menuOpen ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <Image
              src="/logos/HunterFlynn_LogoName_White.png"
              alt="Hunter Flynn"
              width={160}
              height={40}
              className="h-[40px] w-auto"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-din text-sm tracking-widest uppercase text-white hover:opacity-70 transition-opacity"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <CartButton />
            </li>
          </ul>

          {/* Mobile: cart + hamburger */}
          <div className="md:hidden flex items-center gap-1">
            <CartButton />
            <button
              ref={hamburgerRef}
              className="flex flex-col justify-center gap-[5px] w-11 h-11 items-center"
              onClick={openMenu}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
              <span className="block w-6 h-[2px] bg-white" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className={`fixed inset-0 z-[60] bg-black flex flex-col transition-opacity duration-500 ${
            menuVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Top bar — logo + close */}
          <div className="flex items-center justify-between px-8 py-4">
            <Link
              href="/"
              onClick={handleNavClick}
              aria-label="Hunter Flynn - Home"
              className={`transition-opacity duration-500 ${
                menuVisible ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src="/logos/HunterFlynn_LogoName_White.png"
                alt="Hunter Flynn"
                width={160}
                height={40}
                className="h-[40px] w-auto"
              />
            </Link>
            <button
              className="flex flex-col justify-center gap-[5px] w-11 h-11 items-center"
              onClick={closeMenu}
              aria-label="Close menu"
            >
              <span className="block w-6 h-[2px] bg-white origin-center rotate-45 translate-y-[3.5px]" aria-hidden="true" />
              <span className="block w-6 h-[2px] bg-white origin-center -rotate-45 -translate-y-[3.5px]" aria-hidden="true" />
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex-1 flex flex-col items-center justify-center" aria-label="Mobile navigation">
            <ul className="flex flex-col items-center gap-8">
              {NAV_LINKS.map((link, i) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={handleNavClick}
                    className={`font-din text-3xl tracking-widest uppercase text-white hover:opacity-70 transition-all duration-500 ${
                      menuVisible
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-4"
                    }`}
                    style={{ transitionDelay: menuVisible ? `${i * 80}ms` : "0ms" }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social links */}
          <div
            className={`flex items-center justify-center gap-6 pb-10 transition-opacity duration-500 ${
              menuVisible ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: menuVisible ? "400ms" : "0ms" }}
          >
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="hover:opacity-70 transition-opacity p-2"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
