import { LandingPage, landingMetadata } from "@/components/landing/landing-page";

export const generateMetadata = () => landingMetadata("ski");

/** `/covoiturage-week-end-ski` (seo-landing-pages): a static page, its words in `Landing.ski`. */
export default function Page() {
  return <LandingPage usage="ski" />;
}
