"use client";

import { useState } from "react";
import { BookIcon, CheckIcon, TargetIcon } from "@/components/icons";

export function StudyDemo() {
  const [step, setStep] = useState<"lesson" | "question" | "progress">("lesson");
  const [answer, setAnswer] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const options = ["Faz dois anos que ela estuda.", "Fazem dois anos que ela estuda.", "Faz dois anos que ela estudam."];
  return <section className="study-demo" aria-labelledby="study-demo-title">
    <header className="study-demo__header"><div><span className="study-demo__badge">Ambiente de demonstração</span><h2 id="study-demo-title">Experimente uma sessão de estudo.</h2><p>Conteúdo e progresso ilustrativos. Nada é salvo na sua conta.</p></div><button type="button" className="btn-secondary" onClick={() => { setStep("lesson"); setAnswer(null); setCompleted(false); }}>Recomeçar</button></header>
    <div className="study-demo__navigation" role="group" aria-label="Etapa da demonstração">{([['lesson', 'Aula'], ['question', 'Questão'], ['progress', 'Progresso']] as const).map(([id, label]) => <button type="button" key={id} aria-pressed={step === id} className={step === id ? "subject-tab active" : "subject-tab"} onClick={() => setStep(id)}>{label}</button>)}</div>
    <div className="study-demo__body">
      {step === "lesson" && <article><div className="study-demo__eyebrow"><BookIcon size={18} /> Português · exemplo de aula</div><h3>O verbo fazer na indicação de tempo</h3><p>Quando indica tempo decorrido, o verbo fazer é impessoal e permanece no singular.</p><blockquote>“Faz dois anos que ela estuda.”</blockquote><p>O plural em “dois anos” não modifica o verbo. Observe esse detalhe antes de escolher sua resposta.</p><button type="button" className="btn-primary" onClick={() => { setCompleted(true); setStep("question"); }}>Concluir exemplo e praticar →</button></article>}
      {step === "question" && <article><div className="study-demo__eyebrow"><TargetIcon size={18} /> Questão ilustrativa · 3 alternativas</div><h3>Qual frase está de acordo com a norma-padrão?</h3><p>Este exemplo foi reduzido para demonstrar a interação; as questões dos preparatórios seguem o formato do respectivo curso.</p><div className="study-demo__options">{options.map((option, index) => <button type="button" key={option} disabled={answer !== null} aria-pressed={answer === index} className={`study-demo__option${answer === index ? " selected" : ""}`} onClick={() => setAnswer(index)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>{answer !== null && <div className="study-demo__feedback" role="status"><strong>{answer === 0 ? "Resposta correta." : "A alternativa correta é A."}</strong><p>“Fazer” indica tempo decorrido e fica no singular. O verbo “estuda” concorda com “ela”.</p><button type="button" className="btn-primary" onClick={() => setStep("progress")}>Ver meu progresso de exemplo →</button></div>}</article>}
      {step === "progress" && <article><div className="study-demo__eyebrow"><CheckIcon size={18} /> Resultado desta demonstração</div><h3>Veja o resultado do que você praticou.</h3><div className="study-demo__stats"><div><strong>{completed ? "1/1" : "0/1"}</strong><span>aula de exemplo concluída</span></div><div><strong>{answer === null ? "0/1" : "1/1"}</strong><span>questão de exemplo respondida</span></div><div><strong>{answer === null ? "—" : answer === 0 ? "100%" : "0%"}</strong><span>aproveitamento do exemplo</span></div></div><p>Na sua conta, as aulas e respostas alimentam o acompanhamento do módulo. Aqui os números representam apenas as ações realizadas nesta demonstração.</p><button type="button" className="btn-secondary" onClick={() => setStep(answer === null ? "question" : "lesson")}>{answer === null ? "Praticar a questão" : "Revisar a aula"}</button></article>}
    </div>
  </section>;
}
