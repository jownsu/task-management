/**
 * DOCU: Returns white or dark text color based on background luminance for contrast. <br>
 * Triggered: When rendering tag pills to ensure readability. <br>
 * Last Updated: April 09, 2026
 * @author Jhones
 */
export function getContrastColor(hex: string): string {
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return luminance > 0.5 ? "#1a1a1a" : "#ffffff";
}

/**
 * DOCU: Sorts items by their position in an order array. <br>
 * Triggered: When formatting responses that need ordered items (columns, tasks, subtasks). <br>
 * Last Updated: March 07, 2026
 * @author Jhones
 */
export function sortByIdOrder<T extends { id: string }>(items: T[], order_ids: string[]): T[] {
	const map = new Map(items.map((item) => [item.id, item]));
	return order_ids.reduce<T[]>((sorted, id) => {
		const item = map.get(id);
		if (item) sorted.push(item);
		return sorted;
	}, []);
}

/**
 * DOCU: Re-inserts hidden column ids into a rebuilt order at the index they held in the previous order. <br>
 * Triggered: When saving a board edit, whose form only carries the visible columns. <br>
 * Last Updated: August 10, 2026
 * @author Jhones
 */
export function mergeHiddenIntoOrder(visible_order: string[], previous_order: string[], hidden_ids: string[]): string[] {
	/* A stale edit-board payload can carry a hidden column's id — drop it first so the splice below can't duplicate it. */
	const merged = visible_order.filter((id) => !hidden_ids.includes(id));

	previous_order.forEach((id, index) => {
		if (hidden_ids.includes(id)) {
			merged.splice(index, 0, id);
		}
	});

	return merged;
}
