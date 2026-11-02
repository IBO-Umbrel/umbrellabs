export const heroPhrases = [
  'AI-assisted workflows, guided by human expertise.',
  'Web and mobile applications built around your product.',
  'Telegram bots, mini apps, and custom integrations.',
] as const;

export interface TypingState {
  phrase: number;
  length: number;
  phase: 'typing' | 'holding' | 'deleting' | 'waiting';
}

export const initialTypingState: TypingState = { phrase: 0, length: 0, phase: 'typing' };

export function advanceTyping(state: TypingState, phrases: readonly string[]): TypingState {
  const text = phrases[state.phrase];
  switch (state.phase) {
    case 'typing': {
      const length = Math.min(state.length + 1, text.length);
      return { ...state, length, phase: length === text.length ? 'holding' : 'typing' };
    }
    case 'holding': return { ...state, phase: 'deleting' };
    case 'deleting': {
      const length = Math.max(0, state.length - 1);
      return { ...state, length, phase: length === 0 ? 'waiting' : 'deleting' };
    }
    case 'waiting': return { phrase: (state.phrase + 1) % phrases.length, length: 0, phase: 'typing' };
  }
}

export function typingDelay(phase: TypingState['phase']): number {
  return { typing: 45, holding: 2200, deleting: 22, waiting: 400 }[phase];
}

/** Own exactly one timer; callers cancel it before restarting or unmounting. */
export function startTypewriter(onText: (text: string) => void, reducedMotion: boolean): () => void {
  if (reducedMotion) {
    onText(heroPhrases[0]);
    return () => {};
  }
  let state = initialTypingState;
  let active = true;
  let timer: ReturnType<typeof setTimeout>;
  function tick() {
    if (!active) return;
    state = advanceTyping(state, heroPhrases);
    onText(heroPhrases[state.phrase].slice(0, state.length));
    timer = setTimeout(tick, typingDelay(state.phase));
  }
  onText('');
  timer = setTimeout(tick, 400);
  return () => {
    active = false;
    clearTimeout(timer);
  };
}
