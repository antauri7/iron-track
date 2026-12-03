import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Check, Timer } from "lucide-react";
import type { CSSProperties } from "react";
import type { Session } from "./model";
import { adjustWarmup, finishWarmup, seconds } from "./engine";
import { Card, useApp } from "./ui";
import SessionRemoval from "./SessionRemoval";

export default function Warmup({ session }: { session: Session }) {
  const { mutate, notify, saveStatus } = useApp();
  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now());
  const [cancel, setCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const warmup = session.warmup!;
  const left = Math.max(0, Math.ceil((warmup.end - now) / 1000));
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (left !== 0) return;
    void mutate((state) => {
      const active = state.sessions.find((s) => s.id === session.id);
      if (active) finishWarmup(active);
    }).then((saved) => {
      if (saved)
        notify(
          "Calentamiento terminado. El tiempo de tu sesión ya está corriendo.",
        );
    });
  }, [left, session.id]);
  async function ready() {
    if (busy) return;
    setBusy(true);
    const saved = await mutate((state) => {
      const active = state.sessions.find((s) => s.id === session.id);
      if (active) finishWarmup(active);
    });
    if (saved) notify("¡Listo! Empieza el tiempo de tu sesión.");
    setBusy(false);
  }
  function adjust(value: number, preset = false) {
    void mutate((state) => {
      const active = state.sessions.find((s) => s.id === session.id);
      if (active) adjustWarmup(active, value, Date.now(), preset);
    });
    setNow(Date.now());
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow accent">ANTES DE EMPEZAR</p>
          <h1>
            Tu calentamiento<span className="accent">.</span>
          </h1>
          <p>{session.routineName}</p>
        </div>
      </div>
      <Card className="warmup-card">
        <Flame className="accent" size={32} />
        <h2>Prepara tu sesión</h2>
        <p>
          El cronómetro del entrenamiento comenzará cuando termine este tiempo o
          pulses «Estoy listo».
        </p>
        <div className="warmup-presets" aria-label="Duración del calentamiento">
          <button onClick={() => adjust(300, true)}>5 minutos</button>
          <button onClick={() => adjust(420, true)}>7 minutos</button>
        </div>
        <div
          className="timer-circle"
          style={
            {
              "--progress": `${Math.min(100, (left / (warmup.target || 1)) * 100)}%`,
            } as CSSProperties
          }
        >
          <div>
            <strong role="timer" aria-label="Tiempo de calentamiento restante">
              {seconds(left)}
            </strong>
            <small>CALENTAMIENTO</small>
          </div>
        </div>
        <div className="actions warmup-controls">
          <button
            aria-label="Quitar 30 segundos de calentamiento"
            onClick={() => adjust(-30)}
          >
            −30 s
          </button>
          <button
            aria-label="Quitar 15 segundos de calentamiento"
            onClick={() => adjust(-15)}
          >
            −15 s
          </button>
          <button
            aria-label="Agregar 15 segundos de calentamiento"
            onClick={() => adjust(15)}
          >
            +15 s
          </button>
          <button
            aria-label="Agregar 30 segundos de calentamiento"
            onClick={() => adjust(30)}
          >
            +30 s
          </button>
        </div>
        <p className="warmup-help">
          <Timer size={16} /> Sesión de entrenamiento: 00:00
        </p>
        <button
          className="primary wide"
          disabled={busy || left === 0}
          onClick={ready}
        >
          <Check size={18} /> Estoy listo
        </button>
        <small data-testid="warmup-save-status" aria-live="polite">
          {saveStatus === "saving"
            ? "Guardando ajuste…"
            : saveStatus === "error"
              ? "No se pudo guardar el ajuste."
              : "Calentamiento guardado"}
        </small>
        <small>
          Se guarda automáticamente. Si sales y vuelves, el tiempo transcurrido
          se conserva.
        </small>
      </Card>
      <button className="subtle wide" onClick={() => setCancel(true)}>
        Cancelar entrenamiento
      </button>
      {cancel && (
        <SessionRemoval
          session={session}
          mode="cancel"
          onClose={() => setCancel(false)}
          onRemoved={() => navigate("/entrenar")}
        />
      )}
    </>
  );
}
