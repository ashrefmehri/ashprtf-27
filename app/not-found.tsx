import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Page, Title, nth } from "@/components/Page";
import { Back } from "@/components/pages/Back";
import { missing } from "@/content/site";

export const metadata: Metadata = { title: missing.nav, description: missing.text, alternates: { canonical: null } };

/** Laid out like "Meet the dealer", so it needs no CSS of its own. */
export default function NotFound() {
  return (
    <Page id="p-about" card={missing}>
      <div className="head">
        <Title lines={missing.lines} />
        <p>{missing.text}</p>
        <Back />
      </div>
      <div className="port d" style={nth(0)}>
        <div className="me" data-land="">
          <Logo />
        </div>
      </div>
    </Page>
  );
}
