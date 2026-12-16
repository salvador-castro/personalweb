import { notFound } from "next/navigation";

// Any URL that matches no page: render the localized 404 inside the layout
export default function CatchAll() {
  notFound();
}
