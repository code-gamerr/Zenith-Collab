"use client";

import { useState } from "react";
import { Archive, ArchiveRestore } from "lucide-react";
import { useRouter } from "next/navigation";

interface ArchiveButtonProps {
  documentId: string;
  isOwner: boolean;
  isArchived: boolean;
}

export default function ArchiveButton({ documentId, isOwner, isArchived }: ArchiveButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  if (!isOwner) return null;

  const handleToggleArchive = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/documents/${documentId}/archive`, {
        method: "PATCH",
      });

      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Failed to toggle archive:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleArchive}
      disabled={isLoading}
      className="px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--surface-2)] dark:hover:bg-[var(--surface-3)] text-[var(--muted)] hover:text-[var(--foreground)] flex items-center gap-2"
      title={isArchived ? "Unarchive document" : "Archive document"}
    >
      {isArchived ? (
        <>
          <ArchiveRestore size={16} />
          <span className="hidden sm:inline">Unarchive</span>
        </>
      ) : (
        <>
          <Archive size={16} />
          <span className="hidden sm:inline">Archive</span>
        </>
      )}
    </button>
  );
}
