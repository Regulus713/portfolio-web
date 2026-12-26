import { describe, expect, it } from "vitest";
import { activeId, type Action, initialState, reducer } from "./experienceReducer";

const run = (...actions: Action[]) => actions.reduce(reducer, initialState);
const opened: Action[] = [{ type: "open" }, { type: "opened" }];

describe("letter", () => {
  it("opens in two steps", () => {
    expect(run({ type: "open" }).letter).toBe("opening");
    expect(run(...opened).letter).toBe("open");
  });

  it("can skip straight to open", () => {
    expect(run({ type: "skip" }).letter).toBe("open");
  });

  it("ignores a late 'opened' once closed again", () => {
    expect(run({ type: "open" }, { type: "close" }, { type: "opened" }).letter).toBe("closed");
  });

  it("clears card state on close", () => {
    expect(run(...opened, { type: "play", id: "a" }, { type: "close" })).toEqual(initialState);
  });
});

describe("cards", () => {
  it("ignores card actions until the letter is open", () => {
    expect(run({ type: "focus", id: "a" })).toEqual(initialState);
    expect(activeId(run({ type: "open" }, { type: "play", id: "a" }))).toBeNull();
  });

  it("focuses and blurs only the matching card", () => {
    const focused = run(...opened, { type: "focus", id: "a" });
    expect(activeId(focused)).toBe("a");
    expect(activeId(reducer(focused, { type: "blur", id: "b" }))).toBe("a");
    expect(activeId(reducer(focused, { type: "blur", id: "a" }))).toBeNull();
  });

  it("keeps a playing card spotlighted when the pointer leaves or visits another card", () => {
    const state = run(...opened, { type: "play", id: "a" }, { type: "blur", id: "a" }, { type: "focus", id: "b" });
    expect(activeId(state)).toBe("a");
    expect(state.playingId).toBe("a");
  });

  it("moves playback to the newly played card", () => {
    expect(run(...opened, { type: "play", id: "a" }, { type: "play", id: "b" }).playingId).toBe("b");
  });

  it("resets everything on dismiss", () => {
    const state = run(...opened, { type: "play", id: "a" }, { type: "dismiss" });
    expect(state).toEqual({ letter: "open", focusedId: null, playingId: null, expanded: null });
  });
});

describe("expanded card", () => {
  const expand: Action = { type: "expand", id: "b", width: 350, height: 400 };

  it("expands one card, remembering its size, and stops any preview", () => {
    const state = run(...opened, { type: "play", id: "a" }, expand);
    expect(state).toMatchObject({ expanded: { id: "b", width: 350, height: 400 }, playingId: null, focusedId: null });
  });

  it("cannot expand until the letter is open", () => {
    expect(run(expand)).toEqual(initialState);
  });

  it("collapses", () => {
    expect(run(...opened, expand, { type: "collapse" }).expanded).toBeNull();
  });
});