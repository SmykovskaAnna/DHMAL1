import { useState } from 'react';

function normalize(answer: string) {
  return answer.trim().toLowerCase();
}

export function useAnswer(acceptedAnswers: readonly string[]) {
  const [answer, setAnswer] = useState('');

  function isCorrect() {
    return acceptedAnswers.some((expected) => normalize(expected) === normalize(answer));
  }

  return { answer, setAnswer, isCorrect };
}