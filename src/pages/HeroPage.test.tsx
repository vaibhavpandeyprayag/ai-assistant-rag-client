import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HeroPage } from "./HeroPage";

function renderHero() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HeroPage />} />
        <Route path="/upload" element={<div>upload view</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("HeroPage", () => {
  it("renders the hero title, intro, feature highlights, and Continue button", () => {
    renderHero();
    expect(screen.getByText("RAG Assistant")).toBeInTheDocument();
    expect(screen.getByText(/A private assistant for your own documents/)).toBeInTheDocument();
    expect(screen.getByText("Upload documents")).toBeInTheDocument();
    expect(screen.getByText("Search your files")).toBeInTheDocument();
    expect(screen.getByText("Ask questions")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue/i })).toBeInTheDocument();
  });

  it("opens the app when Continue is clicked", async () => {
    renderHero();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText("upload view")).toBeInTheDocument();
  });
});