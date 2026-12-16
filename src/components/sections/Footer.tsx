import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Props } from "../../App";
import { faGithub, faDiscord } from "@fortawesome/free-brands-svg-icons";
import { faKey, faShield } from "@fortawesome/free-solid-svg-icons";
import PgpModal from "../PgpModal";
import "./Footer.css";

const DEFAULT_BADGE_WIDTH = 400;
const DEFAULT_BADGE_HEIGHT = 172;
const IGNORED_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META"]);

function TryHackMeBadge() {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [naturalSize, setNaturalSize] = useState({
    width: DEFAULT_BADGE_WIDTH,
    height: DEFAULT_BADGE_HEIGHT,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const nextWidth = entry
        ? Math.floor(entry.contentRect.width)
        : container.clientWidth;
      setContainerWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <base target="_blank" />
          <style>
            html,
            body {
              margin: 0;
              padding: 0;
              background: transparent;
              overflow: hidden;
            }
            body {
              display: flex;
              justify-content: center;
              align-items: center;
            }
          </style>
        </head>
        <body>
          <script src="https://tryhackme.com/badge/t/e2466585161ab10e294f4919758ef53c9995a7bdb4d06e8f5b33e9c6e1a60534c0b6442ab2020760ebbbd8a97caf6636?theme=dark"></script>
        </body>
      </html>
    `);
    doc.close();

    const measureBadge = () => {
      const body = doc.body;
      if (!body) return;

      const children = Array.from(body.children).filter(
        (el) => !IGNORED_TAGS.has(el.tagName),
      );
      if (children.length === 0) return;

      let minLeft = Infinity;
      let maxRight = -Infinity;
      let minTop = Infinity;
      let maxBottom = -Infinity;

      for (const el of children) {
        const rect = el.getBoundingClientRect();
        const width = Math.max(rect.width, el.scrollWidth);
        const height = Math.max(rect.height, el.scrollHeight);
        if (width <= 0 || height <= 0) continue;

        minLeft = Math.min(minLeft, rect.left);
        maxRight = Math.max(maxRight, rect.left + width);
        minTop = Math.min(minTop, rect.top);
        maxBottom = Math.max(maxBottom, rect.top + height);
      }

      if (!Number.isFinite(minLeft) || !Number.isFinite(minTop)) return;

      const measuredWidth = Math.ceil(maxRight - minLeft);
      const measuredHeight = Math.ceil(maxBottom - minTop);

      if (measuredWidth < 100 || measuredHeight < 50) return;

      setNaturalSize((prev) =>
        prev.width === measuredWidth && prev.height === measuredHeight
          ? prev
          : { width: measuredWidth, height: measuredHeight },
      );
    };

    const observedElements = new WeakSet<Element>();
    const resizeObserver = new ResizeObserver(() => {
      measureBadge();
    });

    if (doc.body) {
      resizeObserver.observe(doc.body);
      observedElements.add(doc.body);
    }

    const mutationObserver = new MutationObserver(() => {
      if (doc.body) {
        for (const el of Array.from(doc.body.children)) {
          if (!observedElements.has(el) && !IGNORED_TAGS.has(el.tagName)) {
            resizeObserver.observe(el);
            observedElements.add(el);
          }
        }
      }
      measureBadge();
    });

    if (doc.body) {
      mutationObserver.observe(doc.body, {
        childList: true,
        subtree: true,
      });
    }

    const frameId = requestAnimationFrame(measureBadge);
    iframe.addEventListener("load", measureBadge);

    return () => {
      cancelAnimationFrame(frameId);
      iframe.removeEventListener("load", measureBadge);
      mutationObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  const scale =
    containerWidth !== null && containerWidth > 0
      ? Math.min(1, containerWidth / naturalSize.width)
      : 1;
  const scaledWidth = Math.round(naturalSize.width * scale * 100) / 100;
  const scaledHeight = Math.round(naturalSize.height * scale * 100) / 100;

  return (
    <div ref={containerRef} className="thmBadgeContainer">
      <div
        className="thmBadgeFrame"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <iframe
          ref={iframeRef}
          title="TryHackMe Badge"
          className="thmBadge"
          style={{
            width: `${naturalSize.width}px`,
            height: `${naturalSize.height}px`,
            transform: `scale(${scale})`,
          }}
        />
      </div>
    </div>
  );
}

export default function Footer({ data }: Props) {
  const [pgpOpen, setPgpOpen] = useState(false);
  const pgpUrl = `${import.meta.env.BASE_URL}nyxv3il.pub`;

  return (
    <footer>
      <div className="socials">
        <div
          className="socialTag action"
          onClick={() => {
            open(data.userData?.html_url);
          }}
        >
          <FontAwesomeIcon icon={faGithub} /> GitHub
        </div>
        <div
          className="socialTag action"
          onClick={() => {
            open("https://tryhackme.com/p/nyxv3il");
          }}
        >
          <FontAwesomeIcon icon={faShield} /> TryHackMe
        </div>
        <div
          className="socialTag action"
          onClick={() => {
            if (data.siteData?.discord) {
              navigator.clipboard.writeText(data.siteData.discord);
              alert("Discord username copied to clipboard");
            } else alert("Something went wrong fetching discord username");
          }}
        >
          <FontAwesomeIcon icon={faDiscord} />
          Discord
        </div>
        <button
          type="button"
          className="socialTag action"
          onClick={() => setPgpOpen(true)}
        >
          <FontAwesomeIcon icon={faKey} /> PGP Key
        </button>
      </div>
      <hr />
      <TryHackMeBadge />
      <hr />
      <p>2026 &copy; {data.userData?.login.toUpperCase()}</p>
      <PgpModal
        isOpen={pgpOpen}
        onClose={() => setPgpOpen(false)}
        pgpUrl={pgpUrl}
      />
    </footer>
  );
}
