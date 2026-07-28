import { useState, useEffect } from "react";
import type { RaidioboardEntry } from "../../lib/supabase";
import { ExportManager } from "../../lib/ExportManager";
import { Box, Download } from "lucide-react";
import { ModularButton } from "../AnimatedBorder";

interface GalleryCardProps {
  entry: RaidioboardEntry;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatSize(bytes: number | null): string {
  if (bytes === null) return "unbekannte Größe";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

/** Strips the leading "<timestamp>_" prefix added at upload time for display. */
function displayName(name: string): string {
  return name.replace(/^\d+_/, "");
}

export function GalleryCard({ entry }: GalleryCardProps) {

  const [profilePic, setProfilePic] = useState<string | null>(null);

  useEffect(() => {
    const pics = ['/img/user/Apollo.png', '/img/user/Celeste.png', '/img/user/Lance.png', '/img/user/Shani.png', '/img/user/TianWen.png'];
    setProfilePic(pics[Math.floor(Math.random() * pics.length)]);
  }, []);

  const handleLoadToBoard = async () => {
    try {
      const response = await fetch(entry.publicUrl);
      const arrayBuffer = await response.arrayBuffer();
      const file = new File(
        [arrayBuffer],
        displayName(entry.name),
        { type: "application/octet-stream" }
      );
      await ExportManager.importBoard(file);
      alert("Board erfolgreich geladen!");
    } catch (error) {
      console.error("Fehler beim Laden ins Board:", error);
      alert("Fehler beim Laden ins Board: " + (error instanceof Error ? error.message : "Unbekannter Fehler"));
    }
  };

  return (
    <div className="flex flex-col bg-[#f9eedf] rounded-lg mt-4 mb-4  border-2 border-black">

      <div className="flex flex-row w-full p-2 gap-1">

          <div className="flex flex-col">

            <div className="flex gap-0.5">
              <div className="flex bg-[#777777] rounded-sm p-1 items-center justify-center">
                <Box size={18} />
              </div>
              <div className="flex font-[Arial] text-[10pt] bg-[#777777] rounded-sm p-1 pl-2 pr-2 items-center justify-center">
                {formatTimestamp(entry.createdAt)} · {formatSize(entry.size)}
              </div>
            </div>

            <div className="flex grow" />

          </div>

          <div className="flex grow" />

          <div className="flex">
            <div className="flex w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-neutral-600 justify-end">
                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>

      </div>

      <div className="flex font-[Arial] text-[#090c19] text-[14pt] font-bold pl-2 pr-2">
        TITEL
      </div>

      <div className="flex font-[Arial] text-[#444444] text-[8pt] pl-3 pr-2 -translate-y-2">
        {displayName(entry.name)}
      </div>

      {/* <div className="flex p-2">
        <div className="px-2 py-2 rounded-full bg-black/60 border border-white/10">
            <p className="text-[11px] font-medium text-slate-100 tracking-tight flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                Release is Live
            </p>
        </div>        
      </div> */}

      <div className="flex font-[Arial] text-[#777777] p-2">
        {/* The Equipment Banch blabla lorem ipsum Description Text from Hell. */}
      </div>

      <div className="flex items-center justify-between pl-2 pr-2 pb-2 pt-2">

        <ModularButton
          roundedValue='rounded-full'
        >
          <a
            className="flex"
            href={entry.publicUrl}
            download={displayName(entry.name)}
            target="_blank"
            rel="noreferrer"
          >
            <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold text-[#f9eedf] bg-[#000000]`}>
                <Download size={16} />
            </div>
            <div className={`flex items-center pl-2 font-[Arial] font-bold text-[#000000]`}>
              DOWNLOAD
            </div>
          </a>
        </ModularButton>

        <ModularButton
          onClick={handleLoadToBoard}
          roundedValue='rounded-full'
        >
          <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold text-[#f9eedf] bg-[#000000]`}>
              <Download size={16} />
          </div>
          <div className={`flex items-center pl-2 font-[Arial] font-bold text-[#000000]`}>
            IMPORT
          </div>
        </ModularButton>

      </div>

    </div>


    // <section className="border-gradient bg-[#050713]/90 rounded-lg p-4 mb-4">
    //     <div className="flex flex-col gap-4">
    //         <div className="rounded-[10px] overflow-hidden relative border border-slate-800/80">
    //             <img src={card.image} className="w-full h-40 object-cover" alt={card.name} />
    //             <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 border border-white/10">
    //                 <p className="text-[11px] font-medium text-slate-100 tracking-tight flex items-center gap-1.5">
    //                     <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
    //                     Release is Live
    //                 </p>
    //             </div>
    //         </div>
    //         <div className="flex justify-between items-start gap-3 pb-3 border-b border-slate-800/70">
    //             <div className="space-y-1">
    //                 <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-slate-50">
    //                     {card.name}
    //                 </h2>
    //                 <p className="text-[13px] text-slate-400">
    //                     {card.description}
    //                 </p>
    //                 <p className="text-[12px] text-slate-500">
    //                     released at • {card.date}
    //                 </p>
    //             </div>
    //         </div>
    //     </div>
    // </section>
  );
}
