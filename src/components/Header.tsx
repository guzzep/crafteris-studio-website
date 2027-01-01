"use client";

import { studioEmailLink } from "@/lib/studio-contact";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram } from "./SocialIcons";

import { createClient } from "@/lib/supabase/client";

import styles from "./Header.module.css";

export default function Header() {
  const supabase = useMemo(
    () => createClient(),
    []
  );

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [siteName, setSiteName] =
    useState("Crafteris");

  const [socials, setSocials] = useState({ facebook_url: "https://www.facebook.com/glassxpressionsmalta/", instagram_url: "https://www.instagram.com/glassxpressions/" });

  useEffect(() => {
    let active = true;

    async function loadSiteName() {
      const {
        data,
        error,
      } = await supabase
        .from("site_settings")
        .select("site_name, facebook_url, instagram_url")
        .limit(1)
        .maybeSingle();

      if (!active) {
        return;
      }

      if (error) {
        console.error(
          "Could not load site name:",
          error.message
        );

        return;
      }

      if (data) setSocials({ facebook_url: data.facebook_url || "https://www.facebook.com/glassxpressionsmalta/", instagram_url: data.instagram_url || "https://www.instagram.com/glassxpressions/" });

      if (
        data?.site_name &&
        data.site_name.trim()
      ) {
        setSiteName(
          data.site_name.trim()
        );
      }
    }

    void loadSiteName();

    return () => {
      active = false;
    };
  }, [supabase]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          href="/"
          className={styles.logo}
          onClick={closeMenu}
        >
          <Image className={styles.brandLogo} src="/crafteris-creative-studio-logo.png" width={1983} height={793} sizes="(max-width: 520px) 140px, 185px" alt={siteName} />
          <span className={styles.brandTagline}>Home to GlassXpressions</span>
        </Link>

        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`${styles.nav} ${
            menuOpen
              ? styles.navOpen
              : ""
          }`}
        >
          <Link href="/explore" onClick={closeMenu}>Explore</Link>

          <Link
            href="/workshops"
            onClick={closeMenu}
          >
            Workshops
          </Link>

          <Link
            href="/programmes"
            onClick={closeMenu}
          >
            Courses
          </Link>

          <Link
            href="/membership"
            onClick={closeMenu}
          >
            Membership
          </Link>

          <Link href="/team-building" onClick={closeMenu}>Parties &amp; Groups</Link>

          <Link
            href="/shop"
            onClick={closeMenu}
          >
            Shop
          </Link>

          <Link
            href="/visit"
            onClick={closeMenu}
          >
            Visit
          </Link>
          <Link href="/contact" onClick={closeMenu}>Contact</Link>
          <Link href="/faqs" className={styles.mobileOnly} onClick={closeMenu}>FAQs</Link>
        </nav>

        <div className={styles.headerActions}>
          <div className={styles.socialLinks}>
            {socials.facebook_url && /^https?:\/\//i.test(socials.facebook_url) && <a href={socials.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Crafteris on Facebook"><Facebook size={20} /></a>}
            {socials.instagram_url && /^https?:\/\//i.test(socials.instagram_url) && <a href={socials.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Crafteris on Instagram"><Instagram size={20} /></a>}
          </div>
          <a className={styles.bookNow} href={studioEmailLink("Crafteris Studio opening interest")}>
            Register your interest
          </a>

          <button
            type="button"
            className={styles.menuButton}
            onClick={() =>
              setMenuOpen(
                (current) =>
                  !current
              )
            }
            aria-label="Toggle navigation"
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}