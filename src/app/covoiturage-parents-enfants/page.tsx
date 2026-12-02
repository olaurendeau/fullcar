import { LandingPage, landingMetadata } from "@/components/landing/landing-page";

export const generateMetadata = () => landingMetadata("parents");

/** `/covoiturage-parents-enfants` (seo-landing-pages): a static page, its words in `Landing.parents`. */
export default function Page() {
  return <LandingPage usage="parents" />;
}
