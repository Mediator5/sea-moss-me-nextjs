import { permanentRedirect } from "next/navigation";

/**
 * About us now lives on Our story. next.config.ts redirects this URL before it
 * renders; this is the fallback.
 */
export default function AboutPage() {
  permanentRedirect("/our-story");
}
