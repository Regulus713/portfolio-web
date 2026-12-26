export type State = {
  letter: "closed" | "opening" | "open";
  focusedId: string | null;
  playingId: string | null;
  /** the expanded card, with the size it had in the grid */
  expanded: { id: string; width: number; height: number } | null;
};

export type Action =
  | { type: "open" | "opened" | "skip" | "close" | "dismiss" | "collapse" }
  | { type: "focus" | "blur" | "play"; id: string }
  | { type: "expand"; id: string; width: number; height: number };

export const initialState: State = { letter: "closed", focusedId: null, playingId: null, expanded: null };

export const activeId = (state: State) => state.playingId ?? state.focusedId;

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open":
      return state.letter === "closed" ? { ...state, letter: "opening" } : state;
    case "opened":
      return state.letter === "opening" ? { ...state, letter: "open" } : state;
    case "skip":
      return { ...state, letter: "open" };
    case "close":
      return initialState;
  }

  if (state.letter !== "open") return state;

  switch (action.type) {
    case "dismiss":
      return { ...state, focusedId: null, playingId: null };
    case "focus":
      return state.focusedId === action.id ? state : { ...state, focusedId: action.id };
    case "blur":
      return state.focusedId === action.id ? { ...state, focusedId: null } : state;
    case "play":
      return { ...state, focusedId: action.id, playingId: action.id };
    case "expand": {
      const { id, width, height } = action;
      return { ...state, focusedId: null, playingId: null, expanded: { id, width, height } };
    }
    case "collapse":
      return { ...state, expanded: null };
    default:
      return state;
  }
}
