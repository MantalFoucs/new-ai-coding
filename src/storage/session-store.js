const sessionStore = new Map();

export function getSession(sessionId) {
  if (!sessionStore.has(sessionId)) {
    sessionStore.set(sessionId, {
      turns: [],
      lastIntent: "unknown",
      dissatisfactionSignals: [],
    });
  }
  return sessionStore.get(sessionId);
}

export function appendTurn(sessionId, turn) {
  const session = getSession(sessionId);
  session.turns.push(turn);
  if (session.turns.length > 20) {
    session.turns = session.turns.slice(-20);
  }
  return session;
}

export function pushDissatisfactionSignal(sessionId, signal) {
  const session = getSession(sessionId);
  session.dissatisfactionSignals.push(signal);
  if (session.dissatisfactionSignals.length > 10) {
    session.dissatisfactionSignals = session.dissatisfactionSignals.slice(-10);
  }
  return session;
}
