"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { eye } from "@/content/site";
import { nth } from "../Page";

// the circle is never wider than this
const SIZES = "(min-width: 900px) 50vw, 440px";

/** The drawing and the heat map on top of it. The line follows the pointer, a hidden slider does the same for the keyboard. */
export function Eye() {
  const [x, setX] = useState(50); // how much of the heat map shows, in percent from the right

  const look = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setX(Math.max(0, Math.min(100, 100 - ((e.clientX - b.left) / b.width) * 100)));
  };

  return (
    <div
      className="eye d"
      id="eye"
      data-land=""
      style={{ ...nth(0), background: "var(--c)", "--x": `${x}%` } as CSSProperties}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        look(e);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.buttons) look(e);
      }}
    >
      <Image src={eye.photo.src} alt={eye.photo.alt} fill sizes={SIZES} loading="eager" draggable={false} />
      <Image className="heat" src={eye.heat.src} alt={eye.heat.alt} fill sizes={SIZES} loading="eager" draggable={false} />
      <i aria-hidden="true">
        <span>{eye.labels[0]}</span>
        <span>{eye.labels[1]}</span>
      </i>
      <input
        type="range"
        id="wipe"
        min={0}
        max={100}
        value={Math.round(x)}
        onChange={(e) => setX(+e.target.value)}
        aria-label={eye.slider}
      />
    </div>
  );
}
