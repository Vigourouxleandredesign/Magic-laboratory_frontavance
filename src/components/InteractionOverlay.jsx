import { useEffect } from "react";

export default function InteractionOverlay({
  nearby,
  active,
  onOpen,
  onClose,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return;

      if (active) {
        if (
          event.key === "Escape" ||
          event.key === "f" ||
          event.key === "F" ||
          event.code === "Space"
        ) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if ((event.key === "f" || event.key === "F") && nearby) {
        event.preventDefault();
        onOpen(nearby);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nearby, active, onOpen, onClose]);

  return (
    <>
      {nearby && !active && (
        <div className="interact-prompt" role="status">
          <kbd>F</kbd>
          <span>{nearby.label.replace(/^Appuyer sur F /i, "")}</span>
        </div>
      )}

      {active && (
        <div
          className="interact-backdrop"
          onClick={onClose}
          role="presentation"
        >
          <article
            className="interact-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="interact-title"
          >
            <header className="interact-panel__header">
              <h2 id="interact-title">{active.title}</h2>
              <button
                type="button"
                className="interact-panel__close"
                onClick={onClose}
                aria-label="Fermer"
              >
                ×
              </button>
            </header>

            <div className="interact-panel__body">
              {active.body.map((section, index) => (
                <section key={section.heading ?? index}>
                  {section.heading && <h3>{section.heading}</h3>}
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              ))}
            </div>

            <footer className="interact-panel__footer">
              <span>
                <kbd>Échap</kbd> ou <kbd>F</kbd> pour fermer
              </span>
            </footer>
          </article>
        </div>
      )}
    </>
  );
}
