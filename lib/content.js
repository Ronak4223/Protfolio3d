// Box text comes from the existing portfolio copy in data/site.js (`journey`). `at` = scroll progress (0-1) at which the box is fully visible. `side` = left | right.
import { journey } from "@/data/site";
const AT = [0.25, 0.5, 0.75], SIDE = ["left", "right", "left"];
export const BOXES = journey.map((j, i) => ({ at: AT[i], side: SIDE[i], title: j.title, lead: j.lead, body: j.body }));
