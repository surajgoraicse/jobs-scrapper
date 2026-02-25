import type { Page } from "puppeteer";
import { generateFilePath } from "../utils/generateFilePath";

async function getResultsCount(page: Page, url: string): Promise<string> {
	const selector = ".jobs-search-results-list__title-heading small span";
	try {
		let text = "";
		await page.goto(url);
		await page.waitForSelector(selector, {
			visible: true,
		});

		text = await page.$eval(selector, (element) => {
			return element?.textContent || "";
		});
		if (text == "") {
			return "";
		}
		const n = text.trim().split(" ")[0]?.split(",").join("");
		if (!n) {
			return "";
		}
		if (n[n.length - 1] == "+") {
			return n.substring(0, n.length - 1);
		}
		return n;
	} catch (error) {
		console.error("Error getting results count", error);
		return "";
	}
}

/*
 * scrapes a job pagination page and saves the HTML to a file.
 * @param page The Puppeteer page object.
 * @param url The URL of the page to scrape.
 * @param path The path to save the HTML to. eg /jobs/backend
 * @param count The number of jobs per page.
 */
export async function scrapJobsPagination(
	page: Page,
	url: string,
	path: string,
	count: number
) {
	const resultsCount = await getResultsCount(page, url);
	console.log("results count ", resultsCount);
	if (resultsCount == "") {
		console.log("results count is empty");
		return;
	}
	const totalJobs = parseInt(resultsCount);
	if (!totalJobs) {
		console.log("results count is not a number");
		return;
	}
	const parsedPath = generateFilePath(path);
	const totalPages = Math.ceil(totalJobs / count);

	const parseUrl = new URL(url);
	parseUrl.searchParams.set("count", count.toString());

	for (let i = 0; i < totalPages; i++) {
		parseUrl.searchParams.set("start", (i * count).toString());
		await page.goto(parseUrl.toString());
		await Bun.sleep(5000);
		await page.waitForSelector(".jobs-search-results-list__pagination", {
			visible: true,
		});

		const html = await page.content();
		Bun.write(parsedPath + i + ".html", html);
		await Bun.sleep(1000);
	}
	return;
}
