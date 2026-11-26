export const TICKETS = [
  {
    id: "day-pass",
    shortLabel: "Day pass",
    title: "Expo Day Pass",
    description: "Explore every public expo zone for one full day.",
    price: 299,
    access: "1 visitor · 1 selected day",
    zone: "Public Expo Floor",
    benefits: [
      "All category zones",
      "Product demos",
      "Health awareness sessions",
    ],
  },
  {
    id: "weekend-pass",
    shortLabel: "Weekend pass",
    title: "Expo Weekend Pass",
    description: "Two days of exhibits, demos, and expert sessions.",
    price: 499,
    access: "1 visitor · both expo days",
    zone: "Public Expo Floor + Sessions",
    benefits: [
      "Both expo days",
      "Priority session seating",
      "Reusable event wristband",
    ],
    popular: true,
  },
  {
    id: "family-pack",
    shortLabel: "Family pack",
    title: "Family Expo Pack",
    description: "A shared weekend experience for your household.",
    price: 1199,
    access: "4 visitors · both expo days",
    zone: "All public zones",
    benefits: [
      "Four weekend entries",
      "Kids discovery trail",
      "Family photo point",
    ],
  },
];

export const getTicketById = (ticketId) =>
  TICKETS.find((ticket) => ticket.id === String(ticketId || "").trim());

export const formatTicketMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
