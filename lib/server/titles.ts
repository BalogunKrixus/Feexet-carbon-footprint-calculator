import { ACTIONS } from "@/content/actions";

/** A promise's title. A few titles depend on the person's answers, so those fall back to the id in words. */
export const promiseTitle = (id: string) => { const t = ACTIONS.find((a) => a.id === id)?.title; return typeof t === "string" ? t : id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()); };
