"use client";

import Link from "next/link";
import { useTravelLink } from "@/components/useTravel";
import { Arrow } from "@/components/Icons";
import { missing } from "@/content/site";

export function Back() {
  return (
    <Link className="go" href="/" onNavigate={useTravelLink("/")}>
      {missing.back}
      <i>
        <Arrow />
      </i>
    </Link>
  );
}
