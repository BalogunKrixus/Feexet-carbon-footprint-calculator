import Link from "next/link";
import { DeleteShared } from "./DeleteShared";
import { meta } from "@/config/site";
import css from "./privacy.module.css";

export const metadata = meta("/privacy", "What GreenPrint keeps", "What GreenPrint stores, why, who can see it, and how to delete what you shared.", "website");

export default function Privacy() {
  return (
    <main className={css.page}>
      <Link href="/">Back to GreenPrint</Link>
      <h1>What GreenPrint keeps</h1>
      <h2>On your device</h2>
      <p>Your name, answers, result and promises are saved in your browser so you can come back to them. “Start over” clears them.</p>
      <h2>Only if you say yes to sharing</h2>
      <p>We store your first name, your state, the size and type of your home, your answers, the footprint worked out from them, and the promises you pick. If you choose to tell us, we also store your age group, gender, and whether you live in a city, town or village.</p>
      <p>We never ask for your surname or exact location. Sharing is for people aged 18 and over.</p>
      <h2>Your first name</h2>
      <p>We keep it to show that real people took part. A few Feexet admins can see a list of first names, states and the dates people shared. We may show that list to partners who check our numbers. It never shows anyone’s answers beside their name.</p>
      <h2>Your phone number or email</h2>
      <p>This is optional. If you leave one, Feexet or a partner checking our numbers may use it to ask whether you took part, and for nothing else. Only Feexet admins can download it, and it is never beside your answers.</p>
      <h2>What it’s for</h2>
      <p>Feexet combines the answers into totals, such as how many homes in a state cook with firewood. We use these with governments, NGOs, foundations and other partners. In what we give partners, any group of fewer than 10 people is hidden.</p>
      <h2>Counting visits</h2>
      <p>We count how far each visit gets, so we can see where people stop. A visit has a random number that is forgotten when you close the page, and it is never joined to your answers. To stop abuse, we also keep a scrambled form of your internet address for up to two days. If your browser asks not to be tracked, we don’t count your visit.</p>
      <h2>Delete what you shared</h2>
      <p>Do this from the same browser you used. Clearing your browser first removes the key that finds your answers.</p>
      <DeleteShared />
      <h2>Questions</h2>
      <p>Reach us through <a href="https://feexet.com/">feexet.com</a>.</p>
    </main>
  );
}
