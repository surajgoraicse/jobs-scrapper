import path from "path";
import type { Browser, Page } from "puppeteer";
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
	browser: Browser,
	url: string,
	filePath: string,
	count: number
) {
	try {
		let page = await browser.newPage();
		const resultsCount = await getResultsCount(page, url);
		await page.close();
		if (resultsCount == "") {
			console.log("results count is empty");
			return;
		}
		const totalJobs = parseInt(resultsCount);
		if (!totalJobs) {
			console.log("results count is not a number");
			return;
		}
		console.log("total jobs", totalJobs);

		page = await browser.newPage();
		const parsedPath = generateFilePath(filePath);
		const totalPages = Math.ceil(totalJobs / count);

		const parseUrl = new URL(url);
		parseUrl.searchParams.set("count", count.toString());
		let timeoutId: NodeJS.Timeout;
		for (let i = 0; i < totalPages; i++) {
			timeoutId = setTimeout(() => {
				throw new Error("Timeout exceeded");
			}, 20000);
			parseUrl.searchParams.set("start", (i * count).toString());
			await page.goto(parseUrl.toString());
			await Bun.sleep(5000);
			await page.waitForSelector(".jobs-search-results-list__pagination");
			const html = await page.content();
			Bun.write(path.join(parsedPath, i + ".html"), html);
			console.log("success ", i+1);
			await Bun.sleep(Math.random() * 4000 + 1000);
			clearTimeout(timeoutId);
		}
	} catch (error) {
		console.error("Error scraping jobs pagination", error);
	}
}
