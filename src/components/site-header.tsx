"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchWithAuthRetry } from "@/lib/auth-client";
import { useBasketStore } from "@/store/basket-store";

interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export function SiteHeader() {
  const itemCount = useBasketStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let isActive = true;

    const loadSession = async () => {
      try {
        const response = await fetchWithAuthRetry("/api/auth/me");

        if (!response.ok) {
          if (isActive) {
            setUser(null);
          }
          return;
        }

        const data = (await response.json()) as { user: SessionUser };

        if (isActive) {
          setUser(data.user);
        }
      } catch {
        if (isActive) {
          setUser(null);
        }
      }
    };

    void loadSession();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-white/50 bg-[#fffaf4]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-6 sm:px-8 sm:py-4">
        <Link href="/" className="flex items-center gap-2 sm:gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold uppercase tracking-[0.32em] text-amber-200">
            MA
          </span>
          <span>
            <span className="hidden text-xs font-semibold uppercase tracking-[0.3em] text-amber-700 sm:block">
              Retail demo
            </span>
            <span className="block whitespace-nowrap text-xl text-stone-900">Mug Atelier</span>
          </span>
        </Link>
        <nav className="flex items-center text-sm font-semibold text-stone-700 sm:gap-3">
          <Link
            href="/"
            className="hidden rounded-full px-4 py-2 transition hover:bg-white hover:text-stone-900 sm:block"
          >
            Products
          </Link>
          <Link
            href="/basket"
            className="rounded-full border border-stone-300 whitespace-nowrap bg-white px-4 py-3 text-stone-900 transition hover:border-stone-500 sm:py-2"
          >
            Basket
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
              {itemCount}
              <span className="sr-only"> items</span>
            </span>
          </Link>
          <Link
            href={user ? "/account" : "/login"}
            className="rounded-full px-3 py-3 transition hover:bg-white hover:text-stone-900 sm:px-4 sm:py-2"
          >
            {user ? "Account" : "Login"}
          </Link>
        </nav>
      </div>
    </header>
  );
}