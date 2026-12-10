"use client";

import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";

interface BookLinkProps {
  roomId: string;
  roomName: string;
  className?: string;
}

/** "Book" button that opens the booking modal on the schedule page for this room. */
export function BookLink({ roomId, roomName, className }: BookLinkProps) {
  const t = useTranslations("Resources");

  return (
    <Link
      href={{ pathname: ROUTES.schedule, query: { book: roomId } }}
      // Every card has the same visible text, so the name tells the links apart for screen readers
      aria-label={t("bookRoom", { name: roomName })}
      className={buttonVariants({ className })}
    >
      {t("book")}
    </Link>
  );
}
