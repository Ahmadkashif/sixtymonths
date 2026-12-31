import Link from "next/link";
import { Gate } from "@/site/frame";
export default function NotFound() { return <Gate title="We can't find that page"><p>The link may be old.</p><p><Link href="/">Go to the home page</Link></p></Gate>; }
