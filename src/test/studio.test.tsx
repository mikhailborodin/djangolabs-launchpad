import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import Index from "../pages/Index";

it("cycles through the portfolio and links to each selected product site", () => {
  render(<Index />);
  const previous = screen.getByRole("button", { name: "Предыдущий проект" });
  const next = screen.getByRole("button", { name: "Следующий проект" });
  fireEvent.click(previous);
  expect(screen.getByRole("group", { name: "Демонстрация CodeSnap" })).toBeVisible();
  for (const [name, host] of [
    ["Dicto", "dicto.me"],
    ["CalendLab", "calendlab.ru"],
    ["TidyBar", "tidybar.djangolabs.ru"],
    ["Disk Intelligence", "disk.djangolabs.ru"],
    ["PrivacyBlur", "privacyblur.co"],
    ["SmartType", "smarttype.djangolabs.ru"],
    ["CodeSnap", "codeimg.djangolabs.ru"],
  ]) {
    fireEvent.click(next);
    expect(screen.getByRole("group", { name: "Демонстрация " + name })).toBeVisible();
    const link = screen.getByRole("link", { name: /Открыть сайт/ });
    expect(link).toHaveAccessibleName("Открыть сайт " + name);
    expect(link).toHaveAttribute("href", "https://" + host + "/");
  }
});

it("opens the contact form from the hero", () => {
  render(<Index />);
  fireEvent.click(within(screen.getByRole("main")).getByRole("button", { name: "Обсудить проект" }));
  expect(within(screen.getByRole("dialog")).getByTitle("Обсуждение веб-проекта")).toHaveAttribute(
    "src", expect.stringContaining("https://tally.so/embed/Me5goA"),
  );
});

it("switches the CodeSnap preview to the light theme", () => {
  render(<Index />);
  fireEvent.click(screen.getByRole("button", { name: /CodeSnap/ }));
  const preview = screen.getByRole("group", { name: "Демонстрация CodeSnap" });
  fireEvent.click(within(preview).getByRole("button", { name: "Светлая" }));
  expect(preview.querySelector(".snap")).toHaveAttribute("data-dark", "false");
});
