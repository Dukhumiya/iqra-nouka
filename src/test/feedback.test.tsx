import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { correctFeedback, correctFeedbackAudio, gentleFeedback } from "@/lib/feedback";
import { PickRound } from "@/components/game/PickRound";
import { Quiz } from "@/components/game/Quiz";
import { findGame } from "@/games/registry";
import { playNarration } from "@/lib/narration";
import { wordClipId } from "@/lib/word-clips";

vi.mock("@/lib/narration", () => ({
  playNarration: vi.fn(), stopNarration: vi.fn(),
  // A card with Arabic says its clips, then goes on; the clips are not what these tests check.
  playSequence: vi.fn((ids: string[], done: () => void) => done()),
  useNarration: () => ({ playingId: null, play: vi.fn(), stop: vi.fn() }),
}));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("answer-specific teaching audio", () => {
  it("shares the same recording for identical explanations and separates different letters", () => {
    const alif = correctFeedback("এটি আলিফ। একটি সোজা দাগের মতো। কোনো নোকতা নেই।");
    expect(correctFeedback("এটি আলিফ। একটি সোজা দাগের মতো। কোনো নোকতা নেই।").audio).toBe(alif.audio);
    expect(correctFeedback("এটি জীম। পেটের ভেতরে একটি নোকতা।").audio).not.toBe(alif.audio);
  });
  it("never requests a missing explanation recording", () => {
    expect(correctFeedbackAudio("এটি আলিফ।", "play-right", [])).toBe("play-right");
  });
  it("selects the matching explanation only when that recording is available", () => {
    const alif = correctFeedback("এটি আলিফ।").audio;
    const jim = correctFeedback("এটি জীম।").audio;
    expect(correctFeedbackAudio("এটি আলিফ।", "play-right", [alif, jim])).toBe(alif);
    expect(correctFeedbackAudio("এটি জীম।", "quiz-right", [alif, jim])).toBe(jim);
  });
  it("does not praise a wrong letter; a correct letter plays its teaching explanation", () => {
    const round = findGame("letters")?.lessons[0]?.rounds.find((r) => r.type === "pick");
    if (!round || round.type !== "pick") throw new Error("Missing letters round");
    render(<PickRound round={round} isLast={false} onDone={vi.fn()} />);
    const buttons = screen.getAllByTestId("pick-option");
    const wrong = buttons[(round.answerIndex + 1) % buttons.length];
    const right = buttons[round.answerIndex];
    if (!wrong || !right) throw new Error("Missing answer options");
    // A letter card says its own name when checked; the nudge or the praise follows that clip.
    const afterName = () => vi.mocked(playNarration).mock.lastCall?.[1]?.();
    fireEvent.click(wrong);
    expect(playNarration).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    afterName();
    expect(playNarration).toHaveBeenLastCalledWith("pick-retry");
    fireEvent.click(right);
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    afterName();
    expect(playNarration).toHaveBeenLastCalledWith(correctFeedback(round.explain).audio);
  });
  it("keeps quiz corrections gentle instead of playing correct-answer praise", () => {
    const questions = findGame("letters")?.lessons[0]?.quiz;
    const question = questions?.[0];
    if (!questions || !question) throw new Error("Missing letters quiz");
    const wrong = question.options[(question.answerIndex + 1) % question.options.length];
    if (!wrong) throw new Error("Missing wrong option");
    render(<Quiz questions={questions} onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${wrong}$`) }));
    expect(playNarration).toHaveBeenLastCalledWith(wordClipId(wrong), undefined);
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    expect(playNarration).toHaveBeenLastCalledWith("quiz-gentle");
  });
  it("explains a wrong answer in an Arabic-preparation quiz with its own kind recording", () => {
    const questions = findGame("harakat")?.lessons[0]?.quiz;
    const question = questions?.[0];
    if (!questions || !question) throw new Error("Missing harakat quiz");
    const wrong = question.options[(question.answerIndex + 1) % question.options.length];
    if (!wrong) throw new Error("Missing wrong option");
    render(<Quiz questions={questions} onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${wrong}$`) }));
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    expect(playNarration).toHaveBeenLastCalledWith(gentleFeedback(question.explain).audio);
    expect(screen.getByText(`কোনো সমস্যা নেই, চলো জেনে নিই। ${question.explain}`)).toBeTruthy();
  });
});
