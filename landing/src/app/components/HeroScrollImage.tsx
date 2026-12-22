"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const images = [
  { src: "/images/hero-students.jpg", alt: "African students at school" },
  { src: "/images/about-students.jpg", alt: "Smiling students in school uniform" },
  { src: "/images/cta-students.jpg", alt: "Students gathered in their schoolyard" },
];

export const HeroScrollImage = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 120) setActive(0);
      else if (y < 280) setActive(1);
      else setActive(2);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative aspect-[4/5] sm:aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl">
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          priority={i === 0}
          className={`object-cover transition-opacity duration-700 ease-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-slate-900/5 to-indigo-900/20" />
    </div>
  );
};
