'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { LampContainer } from '@/components/ui/lamp'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowRight, BarChart3, Shield, Zap, Building2, Smartphone, Bot } from 'lucide-react'

const features = [
  { icon: Building2, title: '5 Business Modules', desc: 'Weavetech, Fashion, Donzel Cafe, Kidzee, Laxmi Import — each with tailored data fields.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Super Admin, Accountant, Investor, Business Partner — each sees exactly what they should.' },
  { icon: BarChart3, title: 'Smart Dashboard', desc: 'Real-time red/amber/green status badges, progress bars, and smart alerts on every business.' },
  { icon: Zap, title: 'Auto-Calculations', desc: 'Landed cost, net profit, margin %, return rate — calculated instantly from your inputs.' },
  { icon: Smartphone, title: 'Mobile-First', desc: 'Owner checks live numbers on the phone daily. Works beautifully on any screen size.' },
  { icon: Bot, title: 'n8n Automation Ready', desc: 'WhatsApp data entry, invoice OCR, and monthly digests — automation layer built-in.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <LampContainer className="min-h-[85vh]">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: 'easeInOut' }}
          className="text-center space-y-6"
        >
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-300 bg-cyan-500/10 text-xs px-3 py-1">
            Business Management Suite
          </Badge>
          <h1 className="text-4xl md:text-7xl font-bold bg-gradient-to-br from-slate-100 to-slate-400 bg-clip-text text-transparent leading-tight">
            Laxmi Group
            <br />
            <span className="text-3xl md:text-5xl">Business Suite</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-lg mx-auto">
            One dashboard. Five businesses. Real-time financial tracking with role-based access, smart alerts, and automation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link href="/login">
              <Button size="lg" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold gap-2 px-8">
                Sign In <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800 gap-2 px-8">
                Request Access
              </Button>
            </Link>
          </div>
        </motion.div>
      </LampContainer>

      <section className="bg-slate-900 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Everything you need to run 5 businesses</h2>
            <p className="text-slate-400">Built specifically for the Laxmi Group of companies.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <Card key={f.title} className="bg-slate-800/50 border-slate-700 hover:border-cyan-500/50 transition-colors">
                <CardContent className="pt-6 space-y-3">
                  <div className="h-10 w-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                    <f.icon className="h-5 w-5 text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-white">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border-t border-b border-cyan-500/20 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">Powered by n8n</Badge>
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            &ldquo;A form to fill every month&rdquo; → &ldquo;A system that chases the data for you&rdquo;
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            Connect n8n to enable WhatsApp data entry, invoice OCR via AI, monthly digest reports, and automatic accountant reminders.
          </p>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {['WhatsApp/Telegram', 'Invoice OCR', 'Monthly Digests', 'Auto Reminders', 'Supabase Webhooks'].map(t => (
              <Badge key={t} variant="outline" className="border-cyan-500/40 text-cyan-300">{t}</Badge>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 py-8 px-4 text-center">
        <p className="text-slate-500 text-sm">
          © {new Date().getFullYear()} Laxmi Group — Internal Business Suite. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
