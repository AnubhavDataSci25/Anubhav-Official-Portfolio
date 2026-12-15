"use client";

import { useState } from "react";
import Link from "next/link";

type Question = { name: string; title: string; options: { value: string; label: string }[] };

const recommendations = {
  "data-science": { title: "Data Science & Machine Learning", description: "You have datasets ready for predictive models, feature analysis, and data-driven intelligence." },
  "technical-writing": { title: "Technical Writing & Documentation", description: "You need clear, developer-focused technical guides and SEO-optimized documentation that rank and educate." },
  "ai-automation": { title: "AI Automation & Chatbots", description: "Your workflow needs custom automation and intelligent AI bots to streamline repetitive tasks and save valuable hours." },
};

export function ServiceQuiz({ questions }: { questions: Question[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const match = answers.goal === "data" || answers.assets === "raw-data" ? "data-science" :
    answers.goal === "writing" || answers.assets === "docs" ? "technical-writing" : "ai-automation";
  const result = questions.every(({ name }) => answers[name]) ? recommendations[match] : undefined;

  return <section className="restored-section">
    <h2>Which service is right for you?</h2>
    <div className="quiz-grid">
      {questions.map((question) => (
        <fieldset key={question.name} className="bento-card">
          <legend>{question.title}</legend>
          {question.options.map((item) => <label key={item.value}>
            <input type="radio" name={question.name} value={item.value} checked={answers[question.name] === item.value}
              onChange={() => setAnswers((current) => ({ ...current, [question.name]: item.value }))} /> {item.label}
          </label>)}
        </fieldset>
      ))}
    </div>
    <div aria-live="polite">
      {result && <div className="quiz-result"><h3>{result.title}</h3><p>{result.description}</p>
        <Link className="text-link" href={`/contact/?service=${match}`}>Discuss this service ↗</Link></div>}
    </div>
  </section>;
}
