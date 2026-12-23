import { notFound } from "next/navigation";

/** Every address that is none of the game's pages, rewritten under a shell language: the 404 page in that shell. */
export default function UnknownPage() {
  notFound();
}
