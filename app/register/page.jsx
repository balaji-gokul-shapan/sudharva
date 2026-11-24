import RegisterShell from "./RegisterShell";
import Index from "./pages";

export const metadata = {
  title: "Register - Sudharva Marathon",
  description:
    "Register for the Sudharva Marathon - run 5K or 10K, or join as a volunteer, for health, the environment, and education.",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function RegisterPage() {
  return (
    <RegisterShell>
      <Index />
    </RegisterShell>
  );
}
