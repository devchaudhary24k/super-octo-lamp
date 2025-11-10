"use client";

import Logo from "./logo";
import { PropsWithChildren } from "react";
import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const PageTransition = ({ children }: PropsWithChildren) => {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const logoOverlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const blocksRef = useRef<HTMLDivElement[]>([]);

  const isTransitioning = useRef(false);

  useEffect(() => {
    const createBlocks = () => {
      if (!overlayRef.current) return;
      // No more 'never' type error
      overlayRef.current.innerHTML = "";
      blocksRef.current = [];

      for (let i = 0; i < 20; i++) {
        const block = document.createElement("div");
        block.className = "block";
        // No more 'never' type error
        overlayRef.current.appendChild(block);
        blocksRef.current.push(block);
      }
    };

    createBlocks();

    gsap.set(blocksRef.current, { scaleX: 0, transformOrigin: "left" });

      if (logoRef.current) {
          const paths = logoRef.current.querySelectorAll("path");

          paths.forEach((p) => {
              const length = p.getTotalLength();
              const strokeColor = p.getAttribute("fill") || "#000";

              gsap.set(p, {
                  stroke: strokeColor,
                  strokeWidth: 1,
                  fill: "transparent",
                  strokeDasharray: length,
                  strokeDashoffset: length,
                  vectorEffect: "non-scaling-stroke",
              });
          });
      }



    revealPage();

    const handleRouteChange = (url: string) => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;
      coverPage(url);
    };

    const links = document.querySelectorAll('a[href^="/"]');

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      const target = e.currentTarget as HTMLAnchorElement;
      const href = target.href;
      const url = new URL(href).pathname;
      if (url !== pathname) {
        handleRouteChange(url);
      }
    };

    links.forEach((link) => {
      link.addEventListener("click", handleClick as EventListener);
    });

    return () => {
      links.forEach((link) => {
        link.removeEventListener("click", handleClick as EventListener);
      });
    };
  }, [router, pathname]);

    const coverPage = (url: string) => {
        const paths = logoRef.current?.querySelectorAll("path");

        const tl = gsap.timeline({
            onComplete: () => router.push(url),
        });

        tl.to(blocksRef.current, {
            scaleX: 1,
            duration: 0.4,
            stagger: 0.02,
            ease: "power2.out",
            transformOrigin: "left",
        });

        if (paths && paths.length > 0) {
            tl.to(logoOverlayRef.current, { opacity: 1, duration: 0.25 }, "-=0.2");

            tl.to(
                paths,
                {
                    strokeDashoffset: 0,
                    duration: 1.3,
                    ease: "power2.inOut",
                    stagger: 0.12,
                },
                "-=0.05"
            );

            tl.to(
                paths,
                {
                    fill: (i, el) => el.getAttribute("fill"),
                    duration: 0.5,
                    ease: "power2.out",
                    stagger: 0.08,
                },
                "-=0.7"
            );

            tl.to(logoOverlayRef.current, {
                opacity: 0,
                duration: 0.25,
                ease: "power2.out",
            });
        }
    };



    const revealPage = () => {
        const paths = logoRef.current?.querySelectorAll("path");

        if (paths && paths.length > 0) {
            paths.forEach((p) => {
                const length = p.getTotalLength();
                gsap.set(p, {
                    fill: "transparent",
                    strokeDashoffset: length,
                });
            });
        }

        gsap.set(blocksRef.current, { scaleX: 1, transformOrigin: "right" });

        gsap.to(blocksRef.current, {
            scaleX: 0,
            duration: 0.4,
            stagger: 0.02,
            ease: "power2.out",
            transformOrigin: "right",
            onComplete: () => {
                isTransitioning.current = false;
            },
        });
    };



    return (
    <>
      <div ref={overlayRef} className="transition-overlay"></div>
      <div ref={logoOverlayRef} className="logo-overlay">
        <div className="logo-container">
          <Logo ref={logoRef} />
        </div>
      </div>
      {children}
    </>
  );
};

export default PageTransition;
