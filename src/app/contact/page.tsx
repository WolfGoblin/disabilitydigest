import React from 'react'
import { pageMetadata } from '@/lib/seo'
import { Mail, Phone, MapPin } from 'lucide-react'

const EDITOR_EMAIL = 'editor@disabilitydigest.org'

export function generateMetadata() {
  return pageMetadata({
    title: 'Contact Us',
    description: 'Contact the Disability Digest editorial desk in Harare with news tips, press releases or accessibility feedback.',
    path: '/contact',
  })
}

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="bg-white p-8 rounded-2xl shadow border border-slate-200 space-y-2">
        <h1 className="text-3xl font-black text-slate-900">Contact the Editorial Desk</h1>
        <p className="text-sm text-slate-600">Have a news tip, press release, or accessibility feedback? Get in touch with our editorial team.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-white p-8 rounded-2xl shadow border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Send a Message</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Email us your news tip, press release or feedback. The button opens your email app with a message
            addressed to our editorial desk.
          </p>
          <a
            href={`mailto:${EDITOR_EMAIL}?subject=${encodeURIComponent('Message for Disability Digest')}`}
            className="w-fit px-6 py-3 bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm rounded-lg shadow flex items-center gap-2 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-400"
          >
            <Mail className="w-4 h-4" aria-hidden="true" /> Email the Editorial Desk
          </a>
          <p className="text-sm text-slate-600 leading-relaxed">
            If nothing opens, write to{' '}
            <span className="font-bold text-slate-900 select-all break-all">{EDITOR_EMAIL}</span> from any email account.
          </p>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-amber-400 uppercase tracking-wider">Office Details</h2>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                <span>Disability Digest Bureau, Harare, Zimbabwe</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${EDITOR_EMAIL}`} className="hover:text-amber-400 transition">{EDITOR_EMAIL}</a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <a href="tel:+263772428817" className="hover:text-amber-400 transition">0772 428 817</a>
                  {' / '}
                  <a href="tel:+263712685803" className="hover:text-amber-400 transition">0712 685 803</a>
                </span>
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-4">
            Available Monday – Friday, 8:00am – 5:00pm CAT.
          </div>
        </div>
      </div>
    </div>
  )
}
