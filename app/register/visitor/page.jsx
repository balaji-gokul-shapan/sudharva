import RegisterShell from "../RegisterShell";
import VisitorRegistrationFlow from "./VisitorRegistrationFlow";

export const metadata = {
  title: "Visitor Registration - Sudharva Marathon",
  description:
    "Register as a Sudharva Marathon visitor and receive event-day updates and visitor information.",
};

export const instant = false;

export default function VisitorRegistrationPage() {
  return (
    <RegisterShell>
      <VisitorRegistrationFlow />
    </RegisterShell>
  );
}
