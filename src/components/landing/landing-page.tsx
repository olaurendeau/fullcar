import type { Metadata } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { breadcrumbList, jsonLd, publicPageMetadata } from "@/app/site";
import { ContactFooter } from "@/components/contact/contact-footer";
import { Button } from "@/components/ui/button";
import { UsageLinks } from "./usage-links";
import { STEPS, USAGES, type Usage } from "./usages";

/** The path of a page by use. */
const pathOf = (usage: Usage) => USAGES.find(({ key }) => key === usage)!.path;

/** A page by use's metadata: its title and description, `Landing.<usage>`, and its own canonical URL. */
export async function landingMetadata(usage: Usage): Promise<Metadata> {
  const t = await getTranslations("Landing");
  return {
    title: t(`${usage}.title`),
    description: t(`${usage}.description`),
    ...publicPageMetadata(pathOf(usage)),
  };
}

const h2 = "mt-2 text-lg font-semibold";

/**
 * A page by use (seo-landing-pages, A1 to A5): a `max-w-md` column as the home page is, from
 * the breadcrumb to the common footer, in the order of the design. A stateless server
 * component: the same HTML for every visitor, readable without JavaScript, nothing asked of
 * another host and no cookie set. Its words are `Landing.<usage>.*` and `Landing.*`.
 */
export function LandingPage({ usage }: { usage: Usage }) {
  const t = useTranslations("Landing");

  const create = (
    <Button asChild className="h-11">
      <Link href="/nouveau">{t("create")}</Link>
    </Button>
  );
  const breadcrumb = breadcrumbList([
    { name: t("home"), path: "/" },
    { name: t(`${usage}.crumb`), path: pathOf(usage) },
  ]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4">
      <nav aria-label={t("breadcrumb")}>
        <ol role="list" className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            {/* Not prefetched, as everywhere else: no page asks for the home page before a tap on it
                (contact-footer.tsx). The links to the pages by use are, being the way in to them. */}
            <Link
              href="/"
              prefetch={false}
              className="flex min-h-11 items-center rounded-lg text-primary underline underline-offset-4 focus-visible:focus-ring"
            >
              {t("home")}
            </Link>
            <span aria-hidden="true">›</span>
          </li>
          <li aria-current="page">{t(`${usage}.crumb`)}</li>
        </ol>
      </nav>
      <h1 className="text-2xl font-bold">{t(`${usage}.heading`)}</h1>
      <p>{t(`${usage}.lede`)}</p>
      {create}
      <p className="text-sm text-muted-foreground">{t("createNote")}</p>
      <h2 className={h2}>{t("problemTitle")}</h2>
      <p>{t(`${usage}.problem`)}</p>
      <h2 className={h2}>{t("howTitle")}</h2>
      {/* `role="list"`: without its bullets, Safari would no longer expose the list as one. */}
      <ol role="list" className="flex flex-col gap-4">
        {STEPS.map((step, index) => (
          <li key={step} className="grid grid-cols-[1.75rem_1fr] gap-x-3 gap-y-0.5">
            {/* The list already gives each item its rank to a screen reader. */}
            <span
              aria-hidden="true"
              className="row-span-2 grid size-7 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-primary"
            >
              {index + 1}
            </span>
            <h3 className="font-semibold leading-7">{t(`${usage}.steps.${step}.title`)}</h3>
            <p className="text-muted-foreground">{t(`${usage}.steps.${step}.text`)}</p>
          </li>
        ))}
      </ol>
      <h2 className={h2}>{t("notDone.title")}</h2>
      <p>{t("notDone.text")}</p>
      {create}
      <p className="text-muted-foreground">{t("deleted")}</p>
      <h2 className={h2}>{t("othersTitle")}</h2>
      <UsageLinks except={usage} />
      <ContactFooter />
      {/* Only words of messages/*.json and URLs of the site: `jsonLd` leaves no `<` to close the script. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
    </main>
  );
}
