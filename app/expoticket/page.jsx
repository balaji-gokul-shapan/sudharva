import RegisterShell from "../register/RegisterShell";
import ExpoTicketShowcase from "./ExpoTicketShowcase";

export const metadata = {
  title: "Expo Ticket - Sudharva Marathon",
  description: "View and print your Sudharva Marathon Expo entry pass.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ExpoTicketPage() {
  return (
    <RegisterShell>
      <ExpoTicketShowcase />
    </RegisterShell>
  );
}
