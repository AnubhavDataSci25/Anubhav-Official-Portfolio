import Link from "next/link";
import { Arrow, PageHeading } from "@/components/portfolio";

export default function NotFound() {
  return (
    <div className="container subpage">
      <PageHeading title="Page not found" label="404"><p>Find your way back to the homepage or browse the portfolio.</p></PageHeading>
      <div className="actions">
        <Link href="/" className="button button-primary">Home <Arrow /></Link>
        <Link href="/projects/" className="button button-outline">Projects <Arrow /></Link>
      </div>
    </div>
  );
}
