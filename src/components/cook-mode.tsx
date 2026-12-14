"use client";

import { useState } from "react";
import { createId, initialJournal } from "@/lib/app-data";
import type { JournalEntry, Recipe } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function CookMode({ recipe, onClose }: { recipe: Recipe; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [, setJournal] = usePersistentState<JournalEntry[]>("mise-bloom-journal", initialJournal);
  const progress = (step + 1) / recipe.steps.length * 100;

  function finishCooking() {
    setJournal((entries) => [{
      id: createId(),
      title: recipe.name,
      notes: "Finished in Cook Mode",
      cookedAt: new Date().toISOString(),
      rating: 0,
    }, ...entries]);
    onClose();
  }

  return (
    <div
      className="cook-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="cook-mode" role="dialog" aria-modal="true" aria-labelledby="cook-title">
        <div className="cook-header">
          <span>COOK MODE · {recipe.time} MIN</span>
          <button className="close-button" aria-label="Close cook mode" onClick={onClose}>×</button>
        </div>
        <div className="cook-progress"><i style={{ width: `${progress}%` }} /></div>
        <div className="cook-step-count">STEP {step + 1} OF {recipe.steps.length}</div>
        <h2 id="cook-title">{recipe.name}</h2>
        <div className="cook-step-number">{String(step + 1).padStart(2, "0")}</div>
        <p className="cook-instruction">{recipe.steps[step]}</p>
        <div className="cook-ingredients">
          <strong>INGREDIENTS</strong>
          <div>{recipe.ingredients.map((ingredient) => <span key={ingredient}>{ingredient}</span>)}</div>
        </div>
        <div className="cook-controls">
          <button className="outline-button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>← Previous</button>
          {step < recipe.steps.length - 1
            ? <button className="primary-button" onClick={() => setStep((current) => current + 1)}>Next step →</button>
            : <button className="primary-button" onClick={finishCooking}>Finish cooking ✓</button>}
        </div>
      </section>
    </div>
  );
}