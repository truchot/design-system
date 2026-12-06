"use client"

import * as React from "react"
import { CheckCircle2, Loader2, Upload } from '../icons'

import { cn } from "../utils"
import { Callout } from "../feedback/callout"
import { Progress } from "./progress"

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 o"
  const k = 1024
  const sizes = ["o", "Ko", "Mo", "Go"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

/** What a parent can ask of the dropzone: open the file picker, as a click on the zone does. */
export interface FileDropzoneHandle {
  browse: () => void
}

export interface FileDropzoneProps {
  /** Accepted MIME types, e.g. `['application/pdf']`. */
  accept?: string[]
  maxSizeMB?: number
  multiple?: boolean
  onUpload: (file: File) => Promise<void> | void
  /** Controlled upload progress (0-100). Omit for an indeterminate spinner. */
  progress?: number
  label?: React.ReactNode
  description?: React.ReactNode
  /** Custom content rendered under each selected file. */
  renderPreview?: (file: File) => React.ReactNode
  disabled?: boolean
  className?: string
  /**
   * Message shown when `onUpload` throws, from what it threw. Defaults to a
   * generic message; pass it when the upload reports a reason worth reading
   * (a refused file type, a size limit checked server-side), with links if it
   * points somewhere.
   */
  errorMessage?: (error: unknown) => React.ReactNode
  /**
   * A larger element that accepts the drop too (the card around the dropzone),
   * which must contain the dropzone. While a file is dragged over it, the
   * dropzone shows itself active; a file let go anywhere on it is uploaded.
   */
  dropTarget?: React.RefObject<HTMLElement | null>
  /**
   * Hide the dashed zone until a file is dragged over `dropTarget`: for a file
   * that is already set and that a drop replaces. The zone then covers the
   * whole target, a little inset (the target must be positioned, `relative`), to show that all of
   * it accepts the file. The upload progress, success and error stay shown.
   */
  revealOnDrag?: boolean
  /** Lets another control (the current file's preview) open the file picker. */
  ref?: React.Ref<FileDropzoneHandle>
}

const carriesFiles = (event: DragEvent): boolean =>
  Array.from(event.dataTransfer?.types ?? []).includes("Files")

const defaultErrorMessage = () => "Erreur lors de l'envoi du fichier"

/**
 * FileDropzone — a drag-and-drop / click-to-browse file upload primitive.
 *
 * Owns type/size validation, the selected-file list, progress and success/error
 * states. Replaces the hand-rolled `FileUploadComponent` and its near-dups.
 */
export function FileDropzone({
  accept,
  maxSizeMB,
  multiple = false,
  onUpload,
  progress,
  label = "Glissez un fichier ici ou cliquez pour parcourir",
  description,
  renderPreview,
  disabled = false,
  className,
  errorMessage = defaultErrorMessage,
  dropTarget,
  revealOnDrag = false,
  ref,
}: FileDropzoneProps) {
  const [files, setFiles] = React.useState<File[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState<React.ReactNode>(null)
  const [dragActive, setDragActive] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const validate = (file: File): string | null => {
    if (accept && accept.length > 0 && !accept.includes(file.type)) {
      return `Type de fichier non supporté. Types acceptés : ${accept.join(", ")}`
    }
    if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
      return `Fichier trop volumineux. Taille maximum : ${maxSizeMB} Mo`
    }
    return null
  }

  const process = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const picked = multiple ? Array.from(fileList) : [fileList[0]]
    for (const f of picked) {
      const err = validate(f)
      if (err) {
        setError(err)
        return
      }
    }
    setFiles(picked)
    setError(null)
    setSuccess(false)
    setUploading(true)
    try {
      await Promise.all(picked.map((f) => onUpload(f)))
      setSuccess(true)
    } catch (e) {
      setError(errorMessage(e))
      console.error("FileDropzone upload error:", e)
    } finally {
      setUploading(false)
    }
  }

  // The drop target listens natively: the latest `process` is read from a ref,
  // so the listeners are bound once per target.
  const processRef = React.useRef(process)
  processRef.current = process
  React.useEffect(() => {
    const target = dropTarget?.current
    if (!target || disabled) return
    // dragenter/dragleave fire for every child crossed: count them, so the
    // zone stays active until the file really leaves the target.
    let depth = 0
    const onEnter = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      depth += 1
      setDragActive(true)
    }
    const onOver = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy"
    }
    const onLeave = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragActive(false)
    }
    const onDrop = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      depth = 0
      setDragActive(false)
      void processRef.current(event.dataTransfer?.files ?? null)
    }
    target.addEventListener("dragenter", onEnter)
    target.addEventListener("dragover", onOver)
    target.addEventListener("dragleave", onLeave)
    target.addEventListener("drop", onDrop)
    return () => {
      target.removeEventListener("dragenter", onEnter)
      target.removeEventListener("dragover", onOver)
      target.removeEventListener("dragleave", onLeave)
      target.removeEventListener("drop", onDrop)
    }
  }, [dropTarget, disabled])

  // With a drop target, the target handles the drag events of the zone too.
  const zoneDragHandlers = dropTarget
    ? {}
    : {
        onDragOver: (e: React.DragEvent) => {
          e.preventDefault()
          if (!disabled) setDragActive(true)
        },
        onDragLeave: () => setDragActive(false),
        onDrop: (e: React.DragEvent) => {
          e.preventDefault()
          setDragActive(false)
          if (!disabled) process(e.dataTransfer.files)
        },
      }

  const openPicker = () => {
    if (!disabled) inputRef.current?.click()
  }
  React.useImperativeHandle(ref, () => ({ browse: openPicker }))

  return (
    <div className={cn("space-y-4", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            openPicker()
          }
        }}
        {...zoneDragHandlers}
        hidden={revealOnDrag && !dragActive}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          dragActive ? "border-primary bg-primary/5" : "border-border",
          !disabled && !dragActive && "hover:border-primary/60",
          revealOnDrag &&
            "bg-card absolute inset-2 z-10 rounded-lg shadow-[0_0_0_0.5rem_var(--color-card)]"
        )}
      >
        <Upload className="text-muted-foreground size-6" aria-hidden="true" />
        <p className="text-sm font-medium">{label}</p>
        {(description || (accept && accept.length > 0) || maxSizeMB) && (
          <div className="text-muted-foreground text-xs">
            {description && <p>{description}</p>}
            {accept && accept.length > 0 && (
              <p>Types acceptés : {accept.join(", ")}</p>
            )}
            {maxSizeMB && <p>Taille maximum : {maxSizeMB} Mo</p>}
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept?.join(",")}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => process(e.target.files)}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, i) => (
            <div key={`${file.name}-${i}`} className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 flex-1 truncate font-medium">
                  {file.name}
                </span>
                <span className="text-muted-foreground shrink-0 text-sm">
                  {formatFileSize(file.size)}
                </span>
              </div>
              {renderPreview?.(file)}
            </div>
          ))}

          {uploading &&
            (progress !== undefined ? (
              <div className="space-y-1">
                <div className="text-muted-foreground flex justify-between text-sm">
                  <span>Envoi en cours…</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            ) : (
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <Loader2 className="size-4 animate-spin" />
                Envoi en cours…
              </div>
            ))}

          {success && !uploading && (
            <div className="text-success flex items-center gap-2 text-sm">
              <CheckCircle2 className="size-4" />
              Fichier envoyé avec succès
            </div>
          )}
        </div>
      )}

      {error && <Callout tone="danger">{error}</Callout>}
    </div>
  )
}
