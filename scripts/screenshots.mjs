// Capture README screenshots of a running instance using the locally installed Edge.
// Usage: BASE_URL=http://localhost:3000 SLUG=studio-80 node scripts/screenshots.mjs
// Note: the last step makes a real booking; cancel it afterwards from the panel.
import { chromium } from "playwright-core";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const slug = process.env.SLUG ?? "studio-80";
const out = "docs";

const browser = await chromium.launch({ channel: "msedge" });

async function shoot(name, viewport, steps) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2, locale: "en-US" });
  await steps(page);
  await page.screenshot({
    path: `${out}/${name}.png`,
    fullPage: true,
    animations: "disabled",
    style: "nextjs-portal { display: none !important; }",
  });
  await page.close();
}

await shoot("home", { width: 1280, height: 760 }, async (page) => {
  await page.goto(base);
});

await shoot("booking", { width: 1280, height: 900 }, async (page) => {
  await page.goto(`${base}/b/${slug}`);
  await page.getByRole("button", { name: /Haircut \+ beard trim/ }).click();
  await page.getByRole("button", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: /AM$/ }).first().waitFor();
});

await shoot("booking-mobile", { width: 390, height: 844 }, async (page) => {
  await page.goto(`${base}/b/${slug}`);
  await page.getByRole("button", { name: /^Haircut \d/ }).click();
  await page.getByRole("button", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: /PM$/ }).first().click();
  await page.getByLabel("Name").fill("Laura Smith");
  await page.getByLabel("Phone number").fill("300 123 4567");
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await page.getByText("Your appointment is booked!").waitFor();
});

await browser.close();
console.log("Saved screenshots to", out);
