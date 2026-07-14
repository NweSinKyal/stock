import { AlertTriangle, Loader2, X } from "lucide-react";

export default function DeleteConfirmationModal({
  isDeleteModalOpen,
  closeDeleteModal,
  isDeleting,
  handleConfirmDelete,
  categoryToDelete,
}) {
  if (!isDeleteModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={closeDeleteModal}
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md p-6 overflow-hidden transition-all transform animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-red-50 border border-red-100 shrink-0">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Delete Category
            </h2>
          </div>
          <button
            onClick={closeDeleteModal}
            className="p-1.5 text-slate-400 cursor-pointer hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            disabled={isDeleting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content for Delete */}
        <div className="mb-6">
          <p className="text-slate-600 text-sm">
            Are you sure you want to delete the category{" "}
            <span className="font-semibold text-slate-900">
              "{categoryToDelete?.name}"
            </span>
            ?
          </p>
          <p className="text-slate-500 text-sm mt-2">
            This action cannot be undone.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={closeDeleteModal}
            className="flex-1 px-4 py-2.5 cursor-pointer border border-slate-200 font-medium text-sm text-slate-600 rounded-xl hover:bg-slate-50 hover:text-slate-800 transition-colors"
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="flex-1 px-4 py-2.5 cursor-pointer bg-red-600 font-medium text-sm text-white rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shadow-sm shadow-red-500/10 disabled:bg-red-400 disabled:cursor-not-allowed"
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isDeleting ? "Deleting..." : "Delete"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
