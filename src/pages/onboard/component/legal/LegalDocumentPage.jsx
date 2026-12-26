import OnboardLayout from "../../../../layouts/onboardLayout";
import Seo from "../../../../components/seo/Seo";

const paragraphClass =
  "font-workSans text-[15px] leading-7 text-neutral-600 mb-4 max-w-[68ch]";
const linkClass =
  "text-emerald-700 underline decoration-emerald-700/30 underline-offset-2 hover:decoration-emerald-700 transition-colors";

function renderBlock(block, key) {
  switch (block.type) {
    case "subheading":
      return (
        <h3
          key={key}
          className="font-workSans text-base font-semibold text-neutral-900 mt-6 mb-2"
        >
          {block.text}
        </h3>
      );
    case "list":
      return (
        <ul key={key} className="mb-5 space-y-2.5 max-w-[68ch]">
          {block.items.map((item, index) => (
            <li
              key={index}
              className="font-workSans text-[15px] leading-7 text-neutral-600 pl-5 relative before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-emerald-700/60"
            >
              {item}
            </li>
          ))}
        </ul>
      );
    case "notice":
      return (
        <div
          key={key}
          className="max-w-[68ch] mb-6 rounded-r-lg border-l-4 border-emerald-700 bg-emerald-50 px-4 py-3.5"
        >
          <p className="font-workSans text-[15px] leading-7 text-emerald-950">
            {block.text}
          </p>
        </div>
      );
    case "link":
      return (
        <p key={key} className={paragraphClass}>
          {block.prefix}
          <a
            href={block.href}
            className={linkClass}
            target={block.href?.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            {block.text}
          </a>
        </p>
      );
    default:
      return (
        <p key={key} className={paragraphClass}>
          {block.text}
        </p>
      );
  }
}

const LegalDocumentPage = ({ document, lastUpdated }) => {
  return (
    <OnboardLayout>
      <Seo
        title={document.metaTitle}
        path={document.path}
        description={document.description}
      />

      <div className="bg-white px-5 pt-8 pb-14 md:px-12 md:pt-14 md:pb-24 rounded-lg">
        <header className="max-w-3xl">
          <p className="font-workSans text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Legal
          </p>
          <h1 className="mt-3 font-workSans text-3xl font-semibold tracking-tight text-neutral-900 md:text-4xl">
            {document.title}
          </h1>
          <p className="mt-3 font-workSans text-sm text-neutral-500">
            Last updated: {lastUpdated}
          </p>
          <div className="mt-6 space-y-4">
            {document.intro.map((text, index) => (
              <p
                key={index}
                className="font-workSans text-[15px] leading-7 text-neutral-600 max-w-[68ch]"
              >
                {text}
              </p>
            ))}
          </div>
        </header>

        <div className="mt-10 border-t border-neutral-200 pt-8 md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-x-14">
          <nav
            aria-label="Table of contents"
            className="hidden md:block sticky top-24 self-start max-h-[calc(100vh-8rem)] overflow-y-auto pr-2"
          >
            <p className="font-workSans text-xs font-semibold text-neutral-400 mb-3">
              On this page
            </p>
            <ol className="space-y-2 border-l border-neutral-200">
              {document.sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="group flex gap-2 pl-4 -ml-px border-l border-transparent hover:border-emerald-700 py-0.5 font-workSans text-[13px] leading-5 text-neutral-500 hover:text-emerald-800 transition-colors"
                  >
                    <span className="tabular-nums text-neutral-300 group-hover:text-emerald-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0">
            {document.sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28"
              >
                <h2 className="scroll-mt-28 font-workSans text-[1.375rem] font-semibold tracking-tight text-neutral-900 mt-12 mb-4 pb-3 border-b border-neutral-200 first:mt-0">
                  {index + 1}. {section.title}
                </h2>
                {section.blocks.map(renderBlock)}
              </section>
            ))}
          </article>
        </div>
      </div>
    </OnboardLayout>
  );
};

export default LegalDocumentPage;
