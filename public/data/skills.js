// ─────────────────────────────────────────────────────────────
// SKILLS — edit this file to add, remove or move skills.
//
// Each group becomes a card in the Skills section, and every
// skill also scrolls past in the logo strip above the cards.
//
// FIELDS
//   name   What visitors read
//   logo   File in public/assets/skills/ (without ".svg"), or
//   glyph  A built-in drawing when there is no logo:
//          "sql", "gemini", "prompt", "responsive"
//   core   true = part of your main stack (gets a glowing ring)
// ─────────────────────────────────────────────────────────────
const SKILL_GROUPS = [
  {
    title: "Languages",
    note: "What I write applications in.",
    skills: [
      { name: "PHP", logo: "php", core: true },
      { name: "JavaScript", logo: "javascript", core: true },
      { name: "Python", logo: "python" },
      { name: "C#", logo: "csharp" },
      { name: "Java", logo: "java" },
      { name: "SQL", glyph: "sql", core: true },
      { name: "HTML", logo: "html" },
      { name: "CSS", logo: "css" },
    ],
  },
  {
    title: "Web & Frameworks",
    note: "How I build the backend and the interface.",
    skills: [
      { name: "Laravel", logo: "laravel", core: true },
      { name: "Blade", logo: "laravel" },
      { name: "React", logo: "react" },
      { name: "Bootstrap", logo: "bootstrap" },
      { name: "Flask", logo: "flask" },
      { name: ".NET", logo: "dotnet" },
      { name: "Responsive design", glyph: "responsive" },
    ],
  },
  {
    title: "AI & Data",
    note: "Adding AI features and working with data.",
    skills: [
      { name: "Google Gemini API", glyph: "gemini", core: true },
      { name: "Prompt engineering", glyph: "prompt" },
      { name: "NumPy", logo: "numpy" },
      { name: "Pandas", logo: "pandas" },
      { name: "Matplotlib", logo: "matplotlib" },
    ],
  },
  {
    title: "Databases & Tools",
    note: "Where data lives and how I ship.",
    skills: [
      { name: "MySQL", logo: "mysql", core: true },
      { name: "SQLite", logo: "sqlite" },
      { name: "Git", logo: "git", core: true },
      { name: "GitHub", logo: "github" },
      { name: "Linux", logo: "linux" },
      { name: "Ubuntu", logo: "ubuntu" },
      { name: "Composer", logo: "composer" },
      { name: "npm", logo: "npm" },
      { name: "VS Code", logo: "vscode" },
      { name: "Figma", logo: "figma" },
      { name: "Canva", logo: "canva" },
    ],
  },
];
