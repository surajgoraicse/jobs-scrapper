import type { Browser } from "puppeteer";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { run } from "./scripts/job-script";
puppeteer.use(StealthPlugin());

let browser: Browser;

async function main() {
	browser = await puppeteer.launch({
		headless: false,
		userDataDir: `./data/profiles/`,
		defaultViewport: {
			width: 1920,
			height: 1080,
		},
	});
	await run(browser);
	// await Bun.sleep(500000);
	await browser.close();
}

main()
	.catch(async (err) => {
		console.error(err);
	})
	.finally(async () => {
		await browser.close();
	});
