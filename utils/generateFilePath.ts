import path from "path";

/*
file path should be like
- ./data/html/february/25/feed/fullstack
- ./data/html/february/25/feed/backend	
- ./data/html/february/25/jobs/fullstack
- ./data/html/february/25/jobs/backend
*/

const months = [
	"january",
	"february",
	"march",
	"april",
	"may",
	"june",
	"july",
	"august",
	"september",
	"october",
	"november",
	"december",
];

/**
 * dir is the name of the directory, eg feed, job/backend etc
 */
export function generateFilePath(dir: string): string {
	const date = new Date();
	const month = months[date.getMonth()] || "";
	const day = date.getDate().toString();
	return path.join(`./data/html`, month, day, dir);
}
