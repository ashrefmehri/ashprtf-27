import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { load } from "@/lib/loading";
import { swallowTap } from "@/lib/tap";
import { clock, focusTitle, pageOf, play, travel, type Show } from "@/lib/travel";

/** `go("/websites")` travels there with the right sequence. Give it to `onNavigate` of a link. */
export const TravelContext = createContext<(path: string) => void>(() => {});

/** For a <Link>: a plain click travels. Ctrl+click and the middle button stay with the browser. */
export function useTravelLink(path: string) {
  const go = useContext(TravelContext);
  return (e: { preventDefault: () => void }) => {
    e.preventDefault();
    go(path);
  };
}

export function useTravel(show: Omit<Show, "push">) {
  const pathname = usePathname();
  const router = useRouter();
  const here = useRef(pathname);
  const wanted = useRef<string | null>(null);
  const arrived = useRef<(() => void) | null>(null);
  const latest = useRef(show);

  useLayoutEffect(() => {
    latest.current = show;
  });

  // the new page is in #sheet, and nothing is painted yet
  useLayoutEffect(() => {
    if (here.current === pathname) return;
    here.current = pathname;
    arrived.current?.();
    arrived.current = null;
    // back and forward buttons: no animation, but the title still gets the focus
    if (!travel.busy) focusTitle();
  }, [pathname]);

  useEffect(() => {
    // a click, Enter, Space or Escape jumps to the end
    const hurry = () => travel.busy && clock.hurry();
    const press = () => {
      if (document.body.classList.contains("load")) swallowTap(); // only skips: the cards arrive under the finger
      hurry();
    };
    const key = (e: KeyboardEvent) => ["Escape", "Enter", " "].includes(e.key) && hurry();
    // the back button wins over a running sequence
    const back = () => {
      if (!travel.busy) return;
      wanted.current = null;
      arrived.current?.();
      arrived.current = null;
      hurry();
    };
    addEventListener("pointerdown", press, true);
    addEventListener("keydown", key, true);
    addEventListener("popstate", back);
    return () => {
      removeEventListener("pointerdown", press, true);
      removeEventListener("keydown", key, true);
      removeEventListener("popstate", back);
    };
  }, []);

  const go = useCallback(
    async (path: string) => {
      wanted.current = path;
      if (travel.busy) return; // the loop below goes there next
      while (wanted.current && wanted.current !== here.current) {
        const to = wanted.current;
        const push = (path: string) =>
          new Promise<void>((done) => {
            if (!wanted.current) return done(); // the back button was pressed
            arrived.current = done;
            router.push(path, { scroll: false });
          });
        await play(pageOf(to), pageOf(here.current), { ...latest.current, push });
      }
      wanted.current = null;
    },
    [router],
  );

  // opened on the home page: the cards are dealt first. Before the paint, or the fan shows for a moment
  useLayoutEffect(() => {
    if (!document.body.classList.contains("load")) return latest.current.deck.hint(1300);
    load(latest.current.deck).then((played) => {
      if (!played) return;
      [900, 6000].forEach(latest.current.deck.hint);
      if (wanted.current) go(wanted.current); // a link used during the loading
    });
  }, [go]);

  return go;
}
