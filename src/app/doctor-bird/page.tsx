import { permanentRedirect } from "next/navigation";

/**
 * Meet the Doctor Bird now lives on Our story. next.config.ts redirects this
 * URL before it renders; this is the fallback.
 */
export default function DoctorBirdPage() {
  permanentRedirect("/our-story#doctor-bird");
}
