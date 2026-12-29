import { preview } from "vite";
import { chromium } from "playwright-core";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3500);
  p.on("pageerror", console.error);
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("h1");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(300);
    console.log(
      width,
      await p.evaluate(() => [
        document.body.scrollWidth,
        document.querySelectorAll(".recharts-bar-rectangle rect").length,
      ]),
    );
    await p.screenshot({ path: "./" + "check-" + width + ".png" });
  }
  await p.getByText("Profit / loss", { exact: true }).click();
  console.log("negative", await p.locator('rect[fill="#b64550"]').count());
  await p.getByText("Table", { exact: true }).click();
  console.log(await p.locator("tbody").innerText());
  await p.getByText("Leadership", { exact: true }).click();
  await p.locator("#timeline summary").first().click();
  console.log(await p.locator("#timeline pre").first().innerText());
} finally {
  await browser.close();
  server.httpServer.close();
}
