import type { Browser } from "puppeteer";

export default async function gracefulShutdown(browser: Browser) {
	console.log("Received termination signal: cleaning up resources.");
	try {
		await browser.close();
		console.log("Browser closed gracefully");
	} catch (error) {
		console.error("Error closing browser", error);
	}
	process.exit(0);
}
