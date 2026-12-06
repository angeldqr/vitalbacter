import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function PageHeading({ title, description, back, action }: {
  title: string; description?: string; back?: { href: string; label: string }; action?: React.ReactNode;
}) {
  return <div className="mb-7 space-y-3">
    {back && <Link href={back.href} className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium text-lago underline-offset-4 hover:underline">
      <ChevronLeft className="size-4" aria-hidden="true" />{back.label}
    </Link>}
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><h1 className="font-heading tracking-tight font-semibold text-3xl leading-tight text-marino sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-[70ch] text-base text-muted-foreground">{description}</p>}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  </div>;
}
