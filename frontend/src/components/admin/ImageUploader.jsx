import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { uploadToCloudinary } from '../../services/uploadService'

/**
 * Reusable image field: shows a preview (or an upload dropzone), uploads
 * straight to Cloudinary via a signed request, and reports the resulting
 * secure_url back through onChange.
 */
export default function ImageUploader({ value, onChange, folder, label }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')
    try {
      const url = await uploadToCloudinary(file, folder)
      onChange(url)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      {label && <label className="mb-2 block text-sm font-medium text-foreground">{label}</label>}

      {value ? (
        <div className="relative w-fit">
          <img
            src={value}
            alt="Uploaded"
            className="h-32 w-32 rounded-lg border border-border object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute -right-2 -top-2 rounded-full bg-border p-1 text-foreground hover:bg-rose-600 hover:text-foreground"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-muted transition hover:border-accent hover:text-accent disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <ImagePlus className="h-5 w-5" />
              <span className="text-xs">Upload</span>
            </>
          )}
        </button>
      )}

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  )
}
