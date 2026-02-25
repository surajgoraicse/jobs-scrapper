import type { Page } from "puppeteer";

export interface HumanScrollOptions {
	minDelay?: number;
	maxDelay?: number;
	maxScrollHeight?: number;
	scrollUpProbability?: number;
	stagnationLimit?: number; // stop if height doesn't change N times
	containerSelector?: string; // scroll specific container
}

export async function humanScroll(
	page: Page,
	options: HumanScrollOptions = {}
): Promise<void> {
	const {
		minDelay = 200,
		maxDelay = 800,
		maxScrollHeight = 25000,
		scrollUpProbability = 0.15,
		stagnationLimit = 5,
		containerSelector,
	} = options;

	await page.evaluate(
		async ({
			minDelay,
			maxDelay,
			maxScrollHeight,
			scrollUpProbability,
			stagnationLimit,
			containerSelector,
		}) => {
			function randomBetween(min: number, max: number): number {
				return Math.random() * (max - min) + min;
			}

			function sleep(ms: number): Promise<void> {
				return new Promise((resolve) => setTimeout(resolve, ms));
			}

			const getScrollable = (): HTMLElement | Document => {
				if (containerSelector) {
					const el = document.querySelector(
						containerSelector
					) as HTMLElement | null;
					if (!el) throw new Error("Scroll container not found");
					return el;
				}
				return (document.scrollingElement ||
					document.documentElement) as unknown as Document;
			};

			const scrollable = getScrollable();

			let previousHeight =
				scrollable instanceof Document
					? document.body.scrollHeight
					: scrollable.scrollHeight;

			let stagnationCount = 0;

			while (previousHeight < maxScrollHeight) {
				const viewportHeight =
					scrollable instanceof Document
						? window.innerHeight
						: (scrollable as HTMLElement).clientHeight;

				const scrollDistance = randomBetween(
					viewportHeight * 0.3,
					viewportHeight * 0.9
				);

				if (scrollable instanceof Document) {
					window.scrollBy(0, scrollDistance);
				} else {
					(scrollable as HTMLElement).scrollBy(0, scrollDistance);
				}

				await sleep(randomBetween(minDelay, maxDelay));

				// occasional upward correction
				if (Math.random() < scrollUpProbability) {
					const scrollUpDistance = randomBetween(
						viewportHeight * 0.1,
						viewportHeight * 0.3
					);

					if (scrollable instanceof Document) {
						window.scrollBy(0, -scrollUpDistance);
					} else {
						(scrollable as HTMLElement).scrollBy(
							0,
							-scrollUpDistance
						);
					}

					await sleep(randomBetween(100, 400));
				}

				const newHeight =
					scrollable instanceof Document
						? document.body.scrollHeight
						: (scrollable as HTMLElement).scrollHeight;

				if (newHeight > previousHeight) {
					previousHeight = newHeight;
					stagnationCount = 0;
				} else {
					stagnationCount++;
				}

				if (stagnationCount >= stagnationLimit) {
					break;
				}
			}
		},
		{
			minDelay,
			maxDelay,
			maxScrollHeight,
			scrollUpProbability,
			stagnationLimit,
			containerSelector,
		}
	);
}
