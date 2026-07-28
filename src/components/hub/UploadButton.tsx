import { useCallback, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import { uploadRaidioboard, type RaidioboardEntry } from "../../lib/supabase";
import { DivColored } from "../AnimatedBorder";

interface UploadButtonProps {
  isLocked: boolean;
  remainingLabel: string;
  textfields: string[];
  onUploadComplete: (entry: RaidioboardEntry) => void;
}

type UploadStatus = "idle" | "picking" | "uploading" | "error";

export function UploadButton({ isLocked, remainingLabel, textfields, onUploadComplete }: UploadButtonProps) {

  const [status, setStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUploadClick = useCallback(async () => {
    setErrorMessage(null);

    try {
      setStatus("picking");

      const selected = await open({
        multiple: false,
        directory: false,
        title: "Choose Raidioboard",
        filters: [{ name: "Raidioboard", extensions: ["raidioboard"] }],
      });

      // User cancelled the dialog.
      if (!selected || Array.isArray(selected)) {
        setStatus("idle");
        return;
      }

      setStatus("uploading");

      const content = await readFile(selected);
      const fileName = selected.split(/[/\\]/).pop() ?? "board.raidioboard";

      const entry = await uploadRaidioboard(fileName, content);
      onUploadComplete(entry);
      setStatus("idle");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unknown Error Upload.");
      setStatus("error");
    }
  }, [onUploadComplete]);

  const disabled = isLocked || status === "picking" || status === "uploading";

  const label = (() => {
    if (status === "picking") return "Choose File …";
    if (status === "uploading") return "Uploading …";
    if (isLocked) return `Next Upload in ${remainingLabel}`;
    return "UPLOAD";
  })();

  return (
    <div className="upload-button-wrap">
      <button
        type="button"
        className="font-[Arial] font-bold text-[14pt] text-[#000000] bg-gradient-to-b from-amber-400 to-amber-500 flex items-center justify-center hover:brightness-110 active:brightness-90 p-3 rounded-lg disabled:opacity-50 disabled:grayscale transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)] border-l border-amber-600 focus:outline-none disabled:cursor-not-allowed"
        onClick={() => void handleUploadClick()}
        disabled={disabled || textfields[0] === "" || textfields[1] === "" || textfields[2] === ""}
        aria-busy={status === "uploading"}
      >
        {(status === "picking" || status === "uploading") && (
          <span className="spinner" aria-hidden="true" />
        )}
        {label}
      </button>

      {status === "error" && errorMessage && (
        <p className="upload-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
