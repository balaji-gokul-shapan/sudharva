import { createPageMetadata } from "@/app/seo";
import { ContactPage } from "@/components/contact/ContactPage";

export const metadata = createPageMetadata({
  title: "Contact Us — Sudharva Marathon",
  description:
    "Get in touch with the Sudharva Marathon team. Need help with registration, have a question about race day, or want to partner with us? Drop us a line and we'll get back to you shortly.",
  path: "/contact",
});

export default function Contact() {
  return <ContactPage />;
}
