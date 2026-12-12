"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/autobuddy-logo.png"
            alt="AutoBuddy"
            width={34}
            height={34}
            className="size-8 rounded-lg object-contain"
          />
          <span className="font-heading text-base font-bold tracking-tight">
            AutoBuddy
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a
            href="#features"
            className="transition-colors hover:text-foreground"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-foreground"
          >
            How it Works
          </a>
          <a href="#pricing" className="transition-colors hover:text-foreground">
            Pricing
          </a>
          <a href="#faq" className="transition-colors hover:text-foreground">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/dashboard" />}
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="hidden gap-1.5 bg-emerald-600 text-white hover:bg-emerald-600/90 sm:inline-flex"
            nativeButton={false}
            render={<Link href="/dashboard" />}
          >
            Open Workspace
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
