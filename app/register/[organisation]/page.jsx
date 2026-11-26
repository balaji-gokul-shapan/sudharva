import RegisterShell from "../RegisterShell";
import OrganisationFlowClient from "./[..organisationId]/OrganisationFlowClient";

export const metadata = {
  title: "Organisation Registration - Sudharva Marathon",
  description:
    "Register your company or team for the Sudharva Marathon organisation program.",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function OrganisationRegisterPage() {
  return (
    <RegisterShell>
      <OrganisationFlowClient />
    </RegisterShell>
  );
}
