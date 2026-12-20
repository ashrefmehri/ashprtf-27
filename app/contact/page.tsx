import type { Metadata } from "next";
import { Title } from "@/components/Page";
import { Brief } from "@/components/pages/Brief";
import { contact, contactCard, site } from "@/content/site";

export const metadata: Metadata = { title: contactCard.nav, description: contact.text };

export default function Contact() {
  return (
    <section className="page" id="p-contact">
      <Brief>
        <Title lines={contactCard.lines} />
        <p>{contact.text}</p>
      </Brief>
      <p className="by">{site.credit.contact}</p>
    </section>
  );
}
