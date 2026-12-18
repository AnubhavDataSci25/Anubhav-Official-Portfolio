export type Profile = {
  name: string;
  introduction: string;
  availability: string;
  disciplines: readonly string[];
  tools: readonly string[];
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
  projectWhatsapp: string;
};

export type Skill = { name: string };
export type ProofPoint = { value: string; label: string };
export type Service = { slug: string; title: string; description: string };

export const profile: Profile = {
  name: "Anubhav Yadav",
  introduction: "Transforming complex data into actionable insights. I specialize in identifying patterns and solving real-world problems through data-driven strategies.",
  availability: "Available for freelance work",
  disciplines: ["Data Science", "Technical Writing", "AI Automation"],
  tools: ["Python", "SQL", "Scikit-Learn", "TensorFlow", "FastAPI", "Streamlit", "Power BI", "n8n", "LangChain", "Groq", "Pandas", "Git & GitHub", "Docker"],
  email: "anubhavyadav77ff@gmail.com",
  github: "https://github.com/AnubhavDataSci25",
  linkedin: "https://www.linkedin.com/in/anubhav-yadav-data-science/",
  instagram: "https://www.instagram.com/anubhavv.701/",
  whatsapp: "https://wa.me/919105579003?text=Hi%20Anubhav%2C%20I%20visited%20your%20portfolio.",
  projectWhatsapp: "https://wa.me/919105579003?text=Hi%20Anubhav%2C%20I%20have%20a%20project%20in%20mind.",
};

export const skills: Skill[] = [
  "Python", "Data Analysis", "Visualization", "Machine Learning",
  "Technical Writing", "RAG & LLM Apps", "AI Automation & Chatbots", "SQL & Power BI",
].map((name) => ({ name }));

export const proof: ProofPoint[] = [
  { value: "4+", label: "Hackathons" },
  { value: "1", label: "National GenAI Award" },
  { value: "8+", label: "Projects" },
  { value: "8", label: "Certifications" },
];

export const services: Service[] = [
  {
    slug: "technical-writing", title: "Technical Writing",
    description: "High-quality articles, tutorials, and documentation that rank on Google and engage developers.",
  },
  {
    slug: "data-science-ml", title: "Data Science & ML",
    description: "End-to-end data pipelines, predictive models, and interactive dashboards to drive decisions.",
  },
  {
    slug: "ai-automation", title: "AI Automation",
    description: "Custom chatbots and automated workflows to save time, capture leads, and scale your business.",
  },
];
