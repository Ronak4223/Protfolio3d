// Real details only. Fill the nulls with your own links; anything null is shown as "coming soon" instead of invented.
export const site = {
  name: "Ronak Singh",
  contact: {
    email: "bb256483@gmail.com",
    github: "https://github.com/Ronak4223",        // derived from your project repo links
    linkedin: "https://www.linkedin.com/in/ronak-singh-559541322",
    portfolio: null,
    resume: null,                                  // e.g. "/resume.pdf" (put the file in /public)
    formEndpoint: null,                            // e.g. a Formspree URL. Without it the form never claims to send.
  },
};
// Cards are image-driven. `image` is looked up in /public/projects; if the file is missing the card falls back to a plain themed frame with just the title.
// The 10 supplied project screenshots, in the order supplied: 1-5 = upper row, 6-10 = lower row. Cards show the image only (no title);
// `name` is used for the image alt text. `pos` = which part of the screenshot stays visible in the 2:1 preview frame.
export const projects = [
  { name: "LegalConnect", live: "https://legalconnect-nu.vercel.app/", git: "https://github.com/Ronak4223/legalconnect", image: "/projects/legalconnect.webp", theme: "from-[#1b2a6b] to-[#6b5bd6]", pos: "50% 0%" },
  { name: "Smart Ride", live: "https://smart-ride-chi.vercel.app/", git: "https://github.com/Ronak4223/smart-ride", image: "/projects/smart-ride.webp", theme: "from-[#c98a00] to-[#ffd23f]", pos: "50% 0%" },
  { name: "Tirthayana", image: "/projects/tirthayana.webp", theme: "from-[#3a1f5c] to-[#f08a76]", pos: "50% 0%" },
  { name: "CodeQuotient School of Technology", image: "/projects/codequotient-sot.webp", theme: "from-[#120708] to-[#b3121f]", pos: "50% 0%" },
  { name: "Anime streaming site", image: "/projects/anime-streaming.webp", theme: "from-[#050b2a] to-[#1f4fe0]", pos: "50% 0%" },
  { name: "CodeQuotient AI Program", image: "/projects/codequotient-ai.webp", theme: "from-[#ff8a1f] to-[#ffd2a1]", pos: "50% 0%" },
  { name: "Timelines", image: "/projects/timelines.webp", theme: "from-[#0b1230] to-[#c0508f]", pos: "50% 12%" },
  { name: "Lahori Zeera", image: "/projects/lahori-zeera.webp", theme: "from-[#0a0a08] to-[#b8860b]", pos: "50% 14%" },
  { name: "Ronak Singh portfolio", image: "/projects/portfolio.webp", theme: "from-[#1a1a6e] to-[#7a3fd1]", pos: "50% 0%" },
  { name: "MiniDora AI", image: "/projects/minidora-ai.webp", theme: "from-[#7f8ff0] to-[#b9c4ff]", pos: "50% 20%" },
];
// The 20 technologies shown on the cable, in your grouping. `line` is a 2–3 word caption. icon: "custom:" = inline logos, "brand:" = simple-icons marks, "lucide:" = generic icons.
export const techs = [
  { name: "JavaScript", line: "Interactive logic", icon: "custom:js" },
  { name: "C", line: "Core fundamentals", icon: "brand:c" },
  { name: "C++", line: "Object-oriented basics", icon: "brand:cplusplus" },
  { name: "HTML5", line: "Structure the web", icon: "brand:html5" },
  { name: "CSS3", line: "Style with elegance", icon: "brand:css3" },
  { name: "React.js", line: "Build interactively", icon: "custom:react" },
  { name: "Tailwind CSS", line: "Utility-first styling", icon: "brand:tailwindcss" },
  { name: "Node.js", line: "Server-side JavaScript", icon: "brand:nodedotjs" },
  { name: "Express.js", line: "Backend routing", icon: "brand:express" },
  { name: "REST APIs", line: "Data endpoints", icon: "lucide:Webhook", color: "#e0705f" },
  { name: "MongoDB", line: "NoSQL database", icon: "brand:mongodb" },
  { name: "Figma", line: "Design with purpose", icon: "custom:figma" },
  { name: "Canva", line: "Quick visuals", icon: "brand:canva" },
  { name: "Wireframing", line: "Layout planning", icon: "lucide:LayoutTemplate", color: "#6b5bd6" },
  { name: "Prototyping", line: "Clickable ideas", icon: "lucide:MousePointerClick", color: "#3b82d6" },
  { name: "GSAP", line: "Smooth animation", icon: "brand:greensock" },
  { name: "Lenis", line: "Smooth scrolling", icon: "lucide:MoveVertical", color: "#5a63d8" },
  { name: "Git", line: "Version control", icon: "brand:git" },
  { name: "GitHub", line: "Code hosting", icon: "brand:github" },
  { name: "VS Code", line: "Code editor", icon: "lucide:Code2", color: "#2b7fd4" },
];
export const journey = [
  { title: "About Me", body: "I'm Ronak — a BCA Artificial Intelligence student exploring web design and frontend development. I enjoy turning ideas into thoughtful, interactive digital experiences." },
  { title: "The Journey", lead: "Engineer by degree,\ndesigner by obsession.", body: "Learning, experimenting, and building my way toward creating digital experiences that feel as good as they look." },
  { title: "What I Create", body: "I combine frontend development, visual design, and motion to transform ideas into engaging websites with thoughtful interfaces and meaningful interactions." },
];
