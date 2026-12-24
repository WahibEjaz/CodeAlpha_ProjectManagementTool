import { useEffect, useId, useRef } from 'react'
import { X } from '@phosphor-icons/react'

export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose() }}
      onMouseDown={event => { if (event.target === ref.current) onClose() }}
      className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl border border-gray-600 bg-gray-800 p-0 shadow-2xl">
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={id} className="pt-2 text-lg font-semibold wrap-anywhere">{title}</h2>
          <button type="button" className="btn-icon -mr-2" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
