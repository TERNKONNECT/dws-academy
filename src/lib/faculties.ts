import { ClipboardList, Mic2, Palette, Radio, TrendingUp, Video } from "lucide-react";

export interface FacultyArea {
  slug: string;
  icon: typeof ClipboardList;
  title: string;
  desc: string;
  available: boolean;
  /** Faculty lead, matched by first name to the faculty records in the admin for the photo and bio. */
  lead?: string;
  /** The lead's photo when they are not in the core team (a photo set in the admin still wins). */
  leadPhoto?: string;
  /** Programme modules taught in this faculty. */
  modules: number[];
}

/**
 * The faculties. Leads (Esther, 17 and 25 December 2026): the founder leads Planning &
 * Production and Business & Leadership; John Durodola leads Media & Content Creation.
 * Which modules sit in which faculty is our proposal, to confirm with Esther.
 */
export const FACULTIES: FacultyArea[] = [
  {
    slug: "planning-and-production",
    icon: ClipboardList,
    title: "Planning & Production",
    desc: "Learn event planning, logistics, operations and execution.",
    available: true,
    lead: "Adesuwa Olanrewaju-Dada",
    modules: [1, 2, 3, 4],
  },
  {
    slug: "business-and-leadership",
    icon: TrendingUp,
    title: "Business & Leadership",
    desc: "Marketing, pricing, finance, leadership, systems and growth.",
    available: true,
    lead: "Adesuwa Olanrewaju-Dada",
    modules: [5, 6, 7, 8, 9, 10],
  },
  {
    slug: "event-design-and-decor",
    icon: Palette,
    title: "Event Design & Décor",
    desc: "Composition, materials and atmosphere for unforgettable spaces.",
    available: false,
    modules: [],
  },
  {
    slug: "media-and-content-creation",
    icon: Video,
    title: "Media & Content Creation",
    desc: "Documenting, marketing and storytelling for the modern event brand.",
    available: true,
    lead: "John Durodola",
    leadPhoto: "/profiles/john.jpg",
    modules: [11],
  },
  {
    slug: "technical-production",
    icon: Radio,
    title: "Technical Production",
    desc: "Lighting, sound and stage systems for live experiences.",
    available: false,
    modules: [],
  },
  {
    slug: "entertainment",
    icon: Mic2,
    title: "Entertainment",
    desc: "MCs, DJs and live experience professionals shaping the room.",
    available: false,
    modules: [],
  },
];
