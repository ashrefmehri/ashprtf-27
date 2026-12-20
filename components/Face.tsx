import { pages } from "@/lib/travel";
import { Arrow } from "./Icons";

/** The words of a card. Contact has no number: it is not in the fan, only in the transitions. */
export function Face({ index }: { index: number }) {
  const { face, fact, key } = pages[index];
  return (
    <>
      <span className="ttl">
        {face[0]}
        <br />
        {face[1]}
      </span>
      {key !== "contact" && (
        <span className="num">
          <span>{`0${index + 1}`}</span>
          <Arrow />
        </span>
      )}
      <span className="fact">{fact}</span>
    </>
  );
}

/** Covers the screen between two pages. lib/travel.ts moves it. */
export function Veil({ index }: { index: number }) {
  return (
    <div id="veil" aria-hidden="true">
      <i />
      <div id="vc">
        <div id="vi">{index >= 0 && <Face index={index} />}</div>
      </div>
    </div>
  );
}
