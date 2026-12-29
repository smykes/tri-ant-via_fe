/**
 * @vitest-environment jsdom
 */
import Names from "./Names";
import { act, render, screen, userEvent } from "../../utils/test-utils";
import { Endpoint } from "../../constants";
import { BrowserRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UsersList } from "../../test/mocks/mockData";

describe("Names", () => {
  it("MSW Intercepts call", async () => {
    const response = await fetch(`${Endpoint.BACKEND_API}trivia/users`);
    expect(response.status).toBe(200);
    expect(response.statusText).toBe("OK");
    expect(await response.json()).toEqual(UsersList);
  });
  it("Renders the page with the heading 'Competitors'", async () => {
    render(
      <BrowserRouter>
        <Names />
      </BrowserRouter>
    );
    const header = await screen.findByText("Competitors"); // await screen.findByRole("heading");
    expect(header).toHaveTextContent("Competitors");
  });
  // it("Renders a players name", async () => {
  //   render(
  //     <BrowserRouter>
  //       <Names />
  //     </BrowserRouter>
  //   );
  //   await screen.findByText("@CanaDNA");
  //   expect(screen.getByRole("link", { name: "@CanaDNA" })).toHaveAttribute(
  //     "href",
  //     "/winner/@CanaDNA"
  //   );
  // });
  it("Renders six players name", async () => {
    render(
      <BrowserRouter>
        <Names />
      </BrowserRouter>
    );
    await screen.findAllByTestId("individual_user");
    expect(screen.getAllByRole("list")).toHaveLength(6);
  });

  describe("search", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    async function setup() {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <BrowserRouter>
          <Names />
        </BrowserRouter>
      );
      await screen.findAllByTestId("individual_user");
      const input = screen.getByLabelText("Search competitors");
      return { user, input };
    }

    const advance = () => act(() => vi.advanceTimersByTime(500));
    const count = () => screen.queryAllByTestId("individual_user").length;

    it("filters only after the 500ms debounce", async () => {
      const { user, input } = await setup();
      await user.type(input, "ta");
      expect(count()).toBe(6);
      act(() => vi.advanceTimersByTime(400));
      expect(count()).toBe(6);
      await advance();
      expect(count()).toBe(4);
      expect(screen.getByText("@Tactix47")).toBeInTheDocument();
      expect(screen.getByText("@Tarzan_2319")).toBeInTheDocument();
      expect(screen.getByText("@atalanoa")).toBeInTheDocument();
      expect(screen.getByText("@Celista")).toBeInTheDocument();
    });

    it("narrows as characters are added and widens on deletion", async () => {
      const { user, input } = await setup();
      await user.type(input, "tac");
      await advance();
      expect(count()).toBe(1);
      await user.type(input, "{Backspace}");
      await advance();
      expect(count()).toBe(4);
    });

    it("shows every name again when the search is cleared", async () => {
      const { user, input } = await setup();
      await user.type(input, "tac");
      await advance();
      expect(count()).toBe(1);
      await user.clear(input);
      await advance();
      expect(count()).toBe(6);
    });

    it("ignores case", async () => {
      const { user, input } = await setup();
      await user.type(input, "CANA");
      await advance();
      expect(count()).toBe(1);
      expect(screen.getByText("@CanaDNA")).toBeInTheDocument();
    });

    it("shows a message when nothing matches", async () => {
      const { user, input } = await setup();
      await user.type(input, "zzz");
      await advance();
      expect(count()).toBe(0);
      expect(screen.getByText("No competitors match")).toBeInTheDocument();
    });
  });
});
