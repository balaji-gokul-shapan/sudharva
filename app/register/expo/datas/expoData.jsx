import { FlashIcon, ShoppingBag01Icon } from "@animateicons/react/huge";
import { Lightning, Monitor, Package } from "@phosphor-icons/react";

export const STEPS = [
  { title: "Tell us about you", short: "Details" },
  { title: "Choose a space", short: "Space" },
  { title: "Build your setup", short: "Setup" },
  { title: "Review request", short: "Review" },
];

export const BOOTHS = [
  { id: "A-04", zone: "Performance", size: "13 x 13 ft", price: 18000, position: "Entrance cluster", color: "var(--primary)" },
  { id: "A-07", zone: "Wellness", size: "13 x 13 ft", price: 18000, position: "Main aisle", color: "var(--accent)" },
  { id: "B-02", zone: "Nutrition", size: "13 x 13 ft", price: 22000, position: "High footfall", color: "var(--brand-success)" },
  { id: "B-11", zone: "Apparel", size: "20 x 15 ft", price: 30000, position: "Corner visibility", color: "var(--brand-education)" },
  { id: "C-03", zone: "Performance", size: "13 x 13 ft", price: 20000, position: "Runner services", color: "var(--primary)" },
  { id: "C-08", zone: "Wellness", size: "20 x 15 ft", price: 32000, position: "Premium corner", color: "var(--accent)" },
];

export const ADD_ONS = [
  { id: "power", name: "Power connection", detail: "15A socket for demo equipment", price: 2500, Icon: FlashIcon },
  { id: "screen", name: "Brand screen", detail: "43-inch digital display", price: 5000, Icon: Monitor },
  { id: "counter", name: "Display counter", detail: "Branded reception counter", price: 1800, Icon: ShoppingBag01Icon },
  { id: "sample", name: "Sampling kit", detail: "Disposable cups and bin station", price: 1200, Icon: Package },
];

export const CATEGORIES = ["Performance", "Nutrition", "Wellness", "Apparel"];

export const initialForm = {
  company: "Stride Labs",
  category: "Performance",
  contactName: "Arjun Kumar",
  email: "arjun@stridelabs.example",
  phone: "+91 98765 43210",
  website: "stridelabs.example",
  notes: "We would like to demonstrate our gait-analysis platform.",
}

export const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);