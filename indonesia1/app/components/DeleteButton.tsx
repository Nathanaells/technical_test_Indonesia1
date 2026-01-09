"use client";

import { deleteApplicationAction } from "@/app/actions/applications";
import { useState } from "react";

export default function DeleteButton({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteApplicationAction(id);

    if (result.success) {
      alert("Application deleted successfully!");
      window.location.reload();
    } else {
      alert(result.message);
      setIsDeleting(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-600 hover:text-red-900 disabled:opacity-50"
    >
      {isDeleting ? "Deleting..." : "Delete"}
    </button>
  );
}
