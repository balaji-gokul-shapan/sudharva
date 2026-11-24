import RegisterShell from "../RegisterShell";
import ExpoFlowClient from "./ExpoFlowClient";

export const metadata = {
  title: "Expo Registration - Sudharva Marathon",
  description:
    "Register your company or team for the Sudharva Marathon Expo program.",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function OrganisationRegisterPage() {
  return (
    <RegisterShell>
      <ExpoFlowClient layout="stepper" />
    </RegisterShell>
  );
}
