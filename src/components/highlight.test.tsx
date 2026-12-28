// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Highlight } from "./highlight";

it("highlights each change, including a change back, but not the first value", () => {
  const { rerender } = render(<Highlight value={8}>8</Highlight>);
  expect(screen.getByText("8")).not.toHaveClass("motion-safe:animate-live-change");

  rerender(<Highlight value={9}>9</Highlight>);
  const nine = screen.getByText("9");
  expect(nine).toHaveClass("motion-safe:animate-live-change");

  rerender(<Highlight value={8}>8</Highlight>);
  expect(screen.getByText("8")).toHaveClass("motion-safe:animate-live-change");
  expect(screen.getByText("8")).not.toBe(nine);
});
