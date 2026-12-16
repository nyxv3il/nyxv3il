import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faCheck,
  faCopy,
  faDownload,
  faKey,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import "./PgpModal.css";

type PgpModalProps = {
  isOpen: boolean;
  onClose: () => void;
  pgpUrl: string;
};

export default function PgpModal({ isOpen, onClose, pgpUrl }: PgpModalProps) {
  const [pgpKey, setPgpKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen || pgpKey !== null) return;

    const controller = new AbortController();

    fetch(pgpUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load PGP public key");
        return res.text();
      })
      .then((text) => {
        setError(null);
        setPgpKey(text.trim());
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load PGP key");
      });

    return () => controller.abort();
  }, [isOpen, pgpKey, pgpUrl]);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!pgpKey) return;
    try {
      await navigator.clipboard.writeText(pgpKey);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Failed to copy PGP key to clipboard");
    }
  };

  return createPortal(
    <div
      className="pgp-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pgp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pgp-modal">
        <div className="pgp-modal-header">
          <div className="pgp-modal-title">
            <FontAwesomeIcon icon={faKey} className="pgp-title-icon" />
            <h2 id="pgp-modal-title">PGP Public Key</h2>
          </div>
          <button
            type="button"
            className="pgp-close action"
            onClick={onClose}
            title="Close (Esc)"
            aria-label="Close PGP modal"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="pgp-modal-body">
          {error ? (
            <p className="pgp-status pgp-error">{error}</p>
          ) : pgpKey === null ? (
            <p className="pgp-status">Loading PGP key...</p>
          ) : (
            <pre className="pgp-key-block">{pgpKey}</pre>
          )}
        </div>

        <div className="pgp-modal-actions">
          <button
            type="button"
            className="pgp-btn action"
            onClick={handleCopy}
            disabled={!pgpKey}
          >
            <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
            {copied ? "Copied!" : "Copy Key"}
          </button>
          <a
            className="pgp-btn action"
            href={pgpUrl}
            download="nyxv3il.pub"
          >
            <FontAwesomeIcon icon={faDownload} />
            Download .pub
          </a>
          <a
            className="pgp-btn pgp-btn-secondary action"
            href={pgpUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Raw
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
