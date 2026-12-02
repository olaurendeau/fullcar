import { LandingPage, landingMetadata } from "@/components/landing/landing-page";

export const generateMetadata = () => landingMetadata("wedding");

/** `/covoiturage-mariage` (seo-landing-pages): a static page, its words in `Landing.wedding`. */
export default function Page() {
  return <LandingPage usage="wedding" />;
}
