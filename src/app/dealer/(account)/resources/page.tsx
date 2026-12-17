import { FileText } from 'lucide-react'

const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'
const PANEL_HEADER = 'bg-[#1E1E1E] px-4 py-3'

const SECTIONS = [
  {
    title: 'Double Warranty Program',
    items: [
      { label: 'Double Warranty Value Proposition', note: 'PDF' },
      { label: 'Double Warranty Chart', note: 'PDF' },
    ],
  },
  {
    title: 'Dealer Program',
    items: [
      { label: 'Dealer Program Overview', note: 'PDF' },
      { label: 'Pricing & Discount Guide', note: 'PDF' },
      { label: 'Product Catalog Reference', note: 'PDF' },
    ],
  },
]

export default function ResourcesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Resources</h1>
        <p className="text-muted-foreground">Program materials and reference guides for the RealTruck dealer program.</p>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.title} className={PANEL}>
          <div className={PANEL_HEADER}>
            <h2 className="font-semibold text-white">{section.title}</h2>
          </div>
          <div className="divide-y divide-[#d5d5d5]">
            {section.items.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3">
                  <FileText size={18} className="shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.note}</p>
                  </div>
                </div>
                <a
                  href="#"
                  className="rounded border border-[#d5d5d5] px-3 py-1.5 text-xs font-medium hover:bg-[#f5f5f5]"
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
