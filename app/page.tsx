import { ClientWrapper } from "@/components/ClientWrapper";
import { About } from "@/components/site/About";
import { HOME, meta } from "@/config/site";

export const metadata = meta("/", HOME.title, HOME.description, "website");

export default function Home() {
  return <><ClientWrapper /><About /></>;
}
