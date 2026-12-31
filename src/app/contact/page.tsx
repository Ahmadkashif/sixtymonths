import type { Metadata } from "next";
import { ContactForm } from "@/client/contact";
import { Gate } from "@/site/frame";
export const metadata: Metadata = { title: "Contact", description: "Write to Sixty Months." };
export default function Page() { return <Gate title="Write to us"><p>A question, a figure that looks wrong, or a state you need. Please leave out the private details of a family.</p><ContactForm /></Gate>; }
