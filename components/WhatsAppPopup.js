const sellerWhatsAppUrl = 'https://wa.me/2349066049119'

export default function WhatsAppPopup({ title, description, message, onClose }) {
  const whatsappUrl = message
    ? `${sellerWhatsAppUrl}?text=${encodeURIComponent(message)}`
    : sellerWhatsAppUrl

  return (
    <div className="site-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-popup-title"
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="float-right rounded px-2 py-1 text-xl leading-none text-slate-500 hover:bg-slate-100"
        >
          &times;
        </button>
        <h2 id="whatsapp-popup-title" className="mb-3 pt-4 text-lg font-bold text-slate-900">
          {title}
        </h2>
        <p className="mb-4 text-sm text-slate-600">{description}</p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open seller chat on WhatsApp"
          className="inline-flex flex-col items-center gap-2 rounded-lg p-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
        >
          <img src="/images/whatsapp.png" alt="" className="h-14 w-14 object-contain" />
          Chat with us on WhatsApp
        </a>
      </section>
    </div>
  )
}
