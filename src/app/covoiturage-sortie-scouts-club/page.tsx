import { LandingPage, landingMetadata } from "@/components/landing/landing-page";

export const generateMetadata = () => landingMetadata("club");

/** `/covoiturage-sortie-scouts-club` (seo-landing-pages): a static page, its words in `Landing.club`. */
export default function Page() {
  return <LandingPage usage="club" />;
}
