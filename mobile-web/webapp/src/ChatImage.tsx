// An image in the conversation: tap to see it full screen, where a long press saves it.
import { useState } from "react";
import { createPortal } from "react-dom";

export function ChatImage({ src }: { src: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="chat-image block max-w-full" aria-label="open image" onClick={() => setOpen(true)}>
        <img src={src} alt="" className="max-h-80 max-w-full rounded-lg" />
      </button>
      {open &&
        createPortal(
          <div
            id="image-viewer"
            className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center gap-3 p-3"
            onClick={() => setOpen(false)}
          >
            <img src={src} alt="" className="min-h-0 max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            <div className="flex gap-3 text-sm">
              <a
                id="image-save"
                href={src}
                download={`goose-${Date.now()}.${src.slice(11, src.indexOf(";")).replace("jpeg", "jpg")}`}
                className="bg-white text-black rounded-lg px-3 py-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                save
              </a>
              <button type="button" className="text-white px-3 py-1.5">close</button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
