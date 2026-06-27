/* PLUGINS */
import { useQuery } from "@tanstack/react-query";

/* ACTIONS */
import { getHabitLogsForBoard } from "@/actions/habit-log.actions";

/* CONSTANTS */
import { CACHE_KEY_HABIT_LOGS } from "@/constants/query-keys";
import { STALE_TIME } from "@/constants";

/**
 * DOCU: Reads the board's full habit-log history. One board-scoped cache feeds the calendar (filtered to the visible month), the streak/rate stats, and the today-toggle so they never desync. <br>
 * Triggered: From the habit-tracker board orchestrator on render. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
export const useGetHabitLogs = (board_id?: string) => {
	const { data: logs, ...rest } = useQuery({
		queryKey: [...CACHE_KEY_HABIT_LOGS, board_id],
		queryFn: () => getHabitLogsForBoard(board_id!),
		staleTime: STALE_TIME,
		enabled: !!board_id
	});

	return { logs: logs ?? [], ...rest };
};
