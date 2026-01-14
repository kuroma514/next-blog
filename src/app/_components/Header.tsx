"use client";
import { twMerge } from "tailwind-merge";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFish } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div
        className={twMerge(
          "mx-4 max-w-4xl md:mx-auto",
          "flex h-16 items-center justify-between",
          "px-4",
        )}
      >
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center text-xl font-bold text-slate-800 transition-colors hover:text-blue-600"
          >
            <FontAwesomeIcon icon={faFish} className="mr-2 text-blue-500" />
            NextBlogApp
          </Link>
        </div>
        <nav>
          <Link
            href="/about"
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
