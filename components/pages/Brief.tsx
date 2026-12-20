"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { UPWORK, contact } from "@/content/site";
import { ease } from "@/lib/motion";
import { Arrow, Check } from "../Icons";

const DRAFT = "idea"; // sessionStorage: the text survives a look at another page

// how the four cards lie in the hand
const HAND = [
  { "--r": "-7deg", "--y": "8px" },
  { "--r": "-2.5deg", "--y": "0px" },
  { "--r": "2.5deg", "--y": "0px" },
  { "--r": "7deg", "--y": "8px" },
];

const paint = ({ color, ink }: { color: string; ink: string }) => ({ "--c": color, "--ink": ink });

/** Pick a card, then write on it. The button copies the message while its link opens Upwork. `children` is the title. */
export function Brief({ children }: { children: ReactNode }) {
  const note = useRef<HTMLFormElement>(null);
  const idea = useRef<HTMLTextAreaElement>(null);
  const [picked, setPicked] = useState(0);
  const [after, setAfter] = useState<{ button: string; line: string }>();
  const need = contact.needs[picked];

  useEffect(() => {
    try {
      idea.current!.value ||= sessionStorage.getItem(DRAFT) ?? "";
    } catch {
      // storage is blocked: the form works without it
    }
  }, []);

  const save = () => {
    try {
      sessionStorage.setItem(DRAFT, idea.current!.value);
    } catch {
      // same here
    }
  };

  // the big card takes the colour of the picked one and lands again
  const pick = (i: number) => {
    setPicked(i);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    note.current!.animate([{ transform: "translateY(14px) rotate(-2.4deg)" }, { transform: "none" }], {
      duration: 380,
      easing: ease.back,
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.message(need.name, idea.current!.value));
      setAfter(contact.done);
    } catch {
      setAfter(contact.failed);
    }
  };

  return (
    <>
      <div>
        {children}
        <fieldset className="pick">
          <legend>{contact.pick}</legend>
          <div className="opts">
            {contact.needs.map((n, i) => (
              <label key={n.name} style={{ ...paint(n), ...HAND[i] } as CSSProperties}>
                <input type="radio" name="need" value={n.name} checked={i === picked} onChange={() => pick(i)} />
                <span>
                  {n.name}
                  <Check />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="note">
        <form
          ref={note}
          className="panel"
          id="brief"
          data-land=""
          style={paint(need) as CSSProperties}
          onSubmit={(e) => e.preventDefault()}
        >
          <p className="letter">
            {contact.letter[0]}
            <br />
            {contact.letter[1]} {need.name.toLowerCase()}.
          </p>
          <div className="write">
            <label htmlFor="idea">{contact.idea}</label>
            <textarea ref={idea} id="idea" placeholder={contact.placeholder} onChange={save} />
            <p id="sent" role="status">
              {after?.line ?? contact.hint}
            </p>
          </div>
          <a id="send" href={UPWORK} target="_blank" rel="noopener" onClick={copy}>
            <span>{after?.button ?? contact.send}</span>
            <i aria-hidden="true">
              <Arrow />
            </i>
          </a>
        </form>
      </div>
    </>
  );
}
