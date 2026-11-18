import { after } from "next/server";

/** Keeps fire-and-forget work alive after the response is sent (waitUntil on Vercel). */
export function deferServerTask(task: () => Promise<void>) {
  if (process.env.VERCEL) {
    void import("@vercel/functions").then(({ waitUntil }) => {
      waitUntil(task());
    });
    return;
  }
  after(task);
}