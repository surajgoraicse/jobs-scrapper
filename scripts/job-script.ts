import type { Browser } from "puppeteer";
import { scrapJobsPagination } from "../service/scrap-jobs-pagination";

export async function run(browser: Browser) {
	const url =
		"https://www.linkedin.com/jobs/search/?distance=25&f_E=1&f_TPR=r86400&geoId=102713980&keywords=hiring%20intern&origin=JOB_SEARCH_PAGE_SEARCH_BUTTON&refresh=true";
    const path = "jobs/hiring-intern";
    

	await scrapJobsPagination(browser, url, path, 100);
}
