import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    let gPressed = false;
    let timeout: number;

    const handler = (e: KeyboardEvent) => {
      // Don't trigger in inputs or textareas
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "g") {
        gPressed = true;
        clearTimeout(timeout);
        timeout = window.setTimeout(() => {
          gPressed = false;
        }, 1000);
        return;
      }

      if (gPressed) {
        gPressed = false;
        clearTimeout(timeout);
        switch (e.key) {
          case "h":
            navigate("/home");
            break;
          case "s":
            navigate("/students");
            break;
          case "c":
            navigate("/cron");
            break;
          case "t":
            navigate("/tasks");
            break;
          case "b":
            navigate("/brain-dump");
            break;
          case "p":
            navigate("/projects");
            break;
          case "a":
            navigate("/agents");
            break;
        }
      }

      // Future: Cmd+K or / for search
      if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
        // TODO: focus search
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      clearTimeout(timeout);
    };
  }, [navigate]);
}
