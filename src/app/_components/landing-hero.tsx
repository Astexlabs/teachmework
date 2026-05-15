"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

const slides = [
  {
    line: "Kemi O. Cohort lead in Lagos",
    src: "https://plus.unsplash.com/premium_vector-1737640089908-33aad5c07de2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGdlbiUyMHolMjBibGFjayUyMHN0dWRlbnRzfGVufDB8fDB8fHww",
    alt: "Illustration of students learning",
  },
  {
    line: "Tunde M. Switched careers in 8 months",
    src: "https://plus.unsplash.com/premium_vector-1724472682288-159a82ca89d5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8Z2VuJTIweiUyMGJsYWNrJTIwc3R1ZGVudHN8ZW58MHx8MHx8fDA%3D",
    alt: "Illustration of Gen Z students",
  },
  {
    line: "Chioma A. Built her first shipped project here",
    src: "https://plus.unsplash.com/premium_vector-1733545153197-e664de84eed1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDI0fHx8ZW58MHx8fHx8",
    alt: "Illustration related to learning and growth",
  },
  {
    line: "Ibrahim S. Remote-ready from Kano",
    src: "https://plus.unsplash.com/premium_vector-1728471231080-d3d3dc2dc819?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDI5fHx8ZW58MHx8fHx8",
    alt: "Illustration of study and collaboration",
  },
  {
    line: "Your cohort next — start today",
    src: "https://images.unsplash.com/vector-1764619477795-1bead98365d5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzJ8fGdlbiUyMHolMjBibGFjayUyMHN0dWRlbnRzfGVufDB8fDB8fHww",
    alt: "Illustration of Black students and learning",
  },
];

function useIsMd() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 768px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => false,
  );
}

export default function LandingHero() {
  const isMd = useIsMd();
  const [api, setApi] = useState<CarouselApi>();
  const orientation = isMd ? "vertical" : "horizontal";

  useEffect(() => {
    if (!api) return;
    const id = setInterval(() => api.scrollNext(), 4200);
    return () => clearInterval(id);
  }, [api]);

  const emblaOpts = { loop: true, align: "start" as const, watchDrag: false };

  return (
    <section className="bg-lime-400 w-full">
      <div className="max-w-6xl  mx-auto flex flex-col justify-center md:min-h-0 md:flex-none md:justify-start ">
        <div className="grid gap-8 md:gap-14 md:grid-cols-2 md:items-center">
          <div className="text-center md:text-left p-6 pt-44 md:pt-10">
            <h1 className="[font-family:var(--font-swanky)] text-[clamp(3rem,5.5vw,3.25rem)] font-extrabold md:font-extrabold leading-[1.1]">
              Calm exam prep and <br />{" "}
              <span className="text-white ">guided learning</span>
            </h1>
            <p className="mt-4 text-sm md:text-lg text-[#1e3932]/75 max-w-md mx-auto md:mx-0 leading-relaxed">
              Build your routine with structured lessons, timed practice, and a study dashboard that feels easy to trust.
            </p>
            <div className="mt-8 flex flex-col sm:items-center gap-3 max-w-lg mx-auto md:mx-0 md:max-w-md w-full">
              <Link
                href="/dashboard"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#1e3932] px-6 py-4 md:py-6 text-sm font-bold text-white hover:bg-[#2d4a42] shrink-0"
              >
                Start free
              </Link>
              <Link
                href="/dashboard/tests"
                className="inline-flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-4 md:py-6 text-sm font-bold text-white hover:bg-blue-500 shrink-0"
              >
                Explore timed tests
              </Link>
            </div>
          </div>

          <div className="relative w-[100dvw] md:w-full mx-auto md:max-w-lg md:justify-self-end md:h-[100dvh] h-[60dvh] flex items-center justify-center">
            <Carousel
              key={orientation}
              orientation={orientation}
              opts={emblaOpts}
              setApi={setApi}
              className="w-full touch-none"
            >
              <CarouselContent
                className={
                  isMd
                    ? "h-[100dvh] -mt-0"
                    : "h-[50dvh] md:h-[100dvh] -ml-3 md:-ml-0"
                }
              >
                {slides.map((s, i) => (
                  <CarouselItem
                    key={s.src}
                    className={
                      isMd
                        ? "pt-0 md:pt-2 basis-10/12 h-[72dvh]"
                        : "pl-3 basis-10/12 shrink-0"
                    }
                  >
                    <div
                      className={`relative overflow-hidden rounded-[3rem] shadow-sm bg-zinc-200 aspect-square ${
                        isMd ? "h-full w-full" : "h-[50dvh] w-full"
                      }`}
                    >
                      <Image
                        src={s.src}
                        alt={s.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 767px) 48vw, 42vw"
                        priority={i === 0}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>
        </div>
      </div>
    </section>
  );
}
