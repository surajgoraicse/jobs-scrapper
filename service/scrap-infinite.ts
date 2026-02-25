import type { Page } from "puppeteer";
import { humanScroll } from "../utils/scroll";

/**
 * Scrapes an infinite scroll page and saves the HTML to a file.
 * @param url The URL of the page to scrape.
 * @param page The Puppeteer page object.
 * @param outputFilePath The path to save the HTML to.
 * @param maxHeight The maximum height to scroll to.
 */
export default async function scrap(
	url: string,
	page: Page,
	outputFilePath: string,
	maxHeight?: number
) {
	await page.goto(url);
	await Bun.sleep(5000);

	if (!maxHeight) {
		await humanScroll(page);
	} else {
		await humanScroll(page, { maxScrollHeight: maxHeight });
	}

	const html = await page.content();
	Bun.write(outputFilePath+"index.html", html);
}
