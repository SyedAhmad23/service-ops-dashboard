// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { TEST_ACCOUNTS } from "@/server/test-accounts";
import { postRequest, resetServer } from "@/test/api";
import { SignInForm } from "./sign-in-form";

const [admin] = TEST_ACCOUNTS;
if (!admin) throw new Error("Missing admin test account");
const onSignedIn = vi.fn();
const fetchMock = vi.fn(async (path: string, init: { body: string }) =>
  loginRoute(postRequest(path, { body: init.body })),
);

async function submit(email: string, password: string) {
  if (email) await userEvent.type(screen.getByLabelText("Email"), email);
  if (password) await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

beforeEach(() => {
  resetServer();
  onSignedIn.mockReset();
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
  render(
    <SignInForm returnTo="/?status=pending" testAccounts={TEST_ACCOUNTS} onSignedIn={onSignedIn} />,
  );
});
afterEach(() => vi.unstubAllGlobals());

it("goes to the return path after a correct sign-in", async () => {
  await submit(admin.user.email, admin.password);
  await vi.waitFor(() => expect(onSignedIn).toHaveBeenCalledWith("/?status=pending"));
});

it("shows the server error and allows another try", async () => {
  await submit(admin.user.email, "wrong");
  expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect.");
  expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  expect(onSignedIn).not.toHaveBeenCalled();

  await userEvent.clear(screen.getByLabelText("Password"));
  await userEvent.type(screen.getByLabelText("Password"), `${admin.password}{Enter}`);
  await vi.waitFor(() => expect(onSignedIn).toHaveBeenCalledOnce());
});

it("explains each invalid field without calling the server", async () => {
  await submit("not-an-email", "");
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Enter a valid email address");
  expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password");
  expect(screen.getByLabelText("Email")).toHaveFocus();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("says when the server cannot be reached", async () => {
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  await submit(admin.user.email, admin.password);
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't reach the server.");
});

it("fills in a test account, ready to sign in", async () => {
  await userEvent.click(screen.getByRole("button", { name: `Fill in ${admin.user.name}` }));
  expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onSignedIn).toHaveBeenCalledWith("/?status=pending"));
});

it("shows and hides the password", async () => {
  const password = screen.getByLabelText("Password");
  expect(password).toHaveAttribute("type", "password");
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  await userEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(password).toHaveAttribute("type", "password");
});
