import Link from "next/link";
import { useTranslations } from "next-intl";
import { USAGES, type Usage } from "./usages";

/**
 * The links to the pages by use, by the words of `Landing.<usage>.link`, in the order of
 * `USAGES` (seo-landing-pages, A5): all four on the home page (#1042), the three others on a
 * page by use. Each link is 44 px tall at least (A8).
 */
export function UsageLinks({ except }: { except?: Usage }) {
  const t = useTranslations("Landing");

  return (
    // `role="list"`: without its bullets, Safari would no longer expose the list as one.
    <ul role="list" className="flex flex-col">
      {USAGES.filter(({ key }) => key !== except).map(({ key, path }) => (
        <li key={key}>
          <Link
            href={path}
            className="flex min-h-11 items-center rounded-lg text-primary underline underline-offset-4 focus-visible:focus-ring"
          >
            {t(`${key}.link`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
