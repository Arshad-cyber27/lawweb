import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountForm } from "@/components/account-form";

const mocks = vi.hoisted(() => ({ signUp: vi.fn(), signIn: vi.fn(), reset: vi.fn(), navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@/components/account-provider", () => ({ useAccount: () => ({ user: null, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signUp: mocks.signUp, signInWithPassword: mocks.signIn, resetPasswordForEmail: mocks.reset } } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: vi.fn() } } }));

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());
function fill() {
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "counsel@example.org" } });
  fireEvent.change(screen.getByLabelText("Password", { exact: true }), { target: { value: "LegalAccess2026!" } });
}
describe("Account access", () => {
  it("keeps unconfirmed email signups signed out", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<AccountForm />);
    fireEvent.click(screen.getByRole("button", { name: /^Sign up$/ })); fill();
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(mocks.signUp).toHaveBeenCalledWith({ email: "counsel@example.org", password: "LegalAccess2026!", options: { emailRedirectTo: window.location.origin } }));
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });
  it("signs in with real email credentials and opens dashboard", async () => {
    mocks.signIn.mockResolvedValue({ data: {}, error: null });
    render(<AccountForm />); fill();
    fireEvent.click(screen.getByRole("button", { name: "Sign in with email" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/dashboard", replace: true }));
    expect(mocks.signIn).toHaveBeenCalledWith({ email: "counsel@example.org", password: "LegalAccess2026!" });
  });
  it("sends password recovery to the public reset page", async () => {
    mocks.reset.mockResolvedValue({ error: null });
    render(<AccountForm />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "counsel@example.org" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => expect(mocks.reset).toHaveBeenCalledWith("counsel@example.org", { redirectTo: `${window.location.origin}/reset-password` }));
  });
});