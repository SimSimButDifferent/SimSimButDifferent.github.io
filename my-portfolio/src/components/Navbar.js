"use client";

import React, { useState } from "react";
import Link from "next/link";
import LogoMark from "./LogoMark";
import { services } from "../data/services";

const Navbar = () => {
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <nav
      aria-label="Main"
      className="relative z-50 flex items-center justify-center gap-3 border-b border-line bg-navy px-2 py-3 font-light sm:gap-8 md:justify-end md:px-10"
    >
      <Link
        href="/"
        aria-label="Dream InReality home"
        className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-inverse"
      >
        <LogoMark className="h-10 w-auto" />
      </Link>
      {/* Below md: Home, Services, About, then Insights and Contact centred on a
          second line, with the logo level with the middle of the two. */}
      <ul className="grid grid-cols-6 items-center text-center md:flex md:gap-2">
        <li className="col-span-2">
          <Link className="nav-link" href="/">
            Home
          </Link>
        </li>
        <li
          className="relative col-span-2"
          onMouseEnter={() => setServicesOpen(true)}
          onMouseLeave={() => setServicesOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setServicesOpen(false);
          }}
        >
          <button
            type="button"
            className="nav-link"
            aria-expanded={servicesOpen}
            aria-controls="services-menu"
            onClick={() => setServicesOpen(!servicesOpen)}
          >
            Services
          </button>
          {servicesOpen && (
            <ul
              id="services-menu"
              className="absolute left-1/2 top-full z-50 min-w-max -translate-x-1/2 rounded-lg border border-line bg-surface py-2 text-left md:left-0 md:translate-x-0"
            >
              {services.map(({ slug, title }) => (
                <li key={slug}>
                  <Link
                    href={slug}
                    className="focus-ring block px-4 py-2.5 text-base text-ink-inverse transition-colors duration-150 hover:bg-navy"
                    onClick={() => setServicesOpen(false)}
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
        <li className="col-span-2">
          <Link className="nav-link" href="/about">
            About
          </Link>
        </li>
        <li className="col-span-2 col-start-2 md:col-start-auto">
          <Link className="nav-link" href="/insights">
            Insights
          </Link>
        </li>
        <li className="col-span-2">
          <Link className="nav-link" href="/contact">
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
