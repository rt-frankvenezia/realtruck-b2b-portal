import { FileText } from 'lucide-react'

const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'
const PANEL_HEADER = 'bg-[#1E1E1E] px-4 py-3'

type Resource = { title: string; note?: string }

const SECTIONS: { heading: string; items: Resource[] }[] = [
  {
    heading: 'Double Warranty Program',
    items: [
      { title: 'Double Warranty Value Proposition', note: 'PDF' },
      { title: 'Double Warranty Chart', note: 'PDF' },
    ],
  },
  {
    heading: 'Dealer Program',
    items: [
      { title: 'Dealer Program Overview', note: 'PDF' },
      { title: 'Pricing & Discount Guide', note: 'PDF' },
      { title: 'Product Catalog Reference', note: 'PDF' },
    ],
  },
]

export default function AdminResourcesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Resources</h1>
        <p className="text-muted-foreground">Program materials and reference guides for the RealTruck dealer program.</p>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.heading} className={PANEL}>
          <div className={PANEL_HEADER}>
            <h2 className="font-semibold text-white">{section.heading}</h2>
          </div>
          <div className="divide-y divide-[#d5d5d5]">
            {section.items.map((item) => (
              <div key={item.title} className="flex items-center gap-4 px-4 py-3">
                <FileText size={18} className="shrink-0 text-muted-foreground" />
                <div className="flex-1">
                  <span className="text-sm font-medium">{item.title}</span>
                  {item.note && (
                    <span className="ml-2 text-xs text-muted-foreground">({item.note})</span>
                  )}
                </div>
                <a
                  href="#"
                  className="rounded border border-[#d5d5d5] px-3 py-1 text-xs font-medium hover:bg-[#f5f5f5]"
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
