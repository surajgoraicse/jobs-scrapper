import type { Browser } from "puppeteer";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { scrapJobsPagination } from "./service/scrap-jobs-pagination";
import gracefulShutdown from "./utils/gracefulShutdown";
puppeteer.use(StealthPlugin());

let browser: Browser;

async function main() {
	const url =
		"https://www.linkedin.com/jobs/search/?currentJobId=4377129763&distance=25.0&f_TPR=r86400&geoId=102713980&keywords=backend%20intern&origin=JOBS_HOME_KEYWORD_HISTORY";
	const path = "jobs/backend";
	browser = await puppeteer.launch({
		headless: false,
		userDataDir: `./data/profiles/`,
		defaultViewport: {
			width: 1920,
			height: 1080,
		},
	});

	const page = await browser.newPage();
	await scrapJobsPagination(page, url, path, 100);
	await browser.close();
}

// register signal handlers
process.on("SIGINT", () => gracefulShutdown(browser));
process.on("SIGTERM", () => gracefulShutdown(browser));

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
