'use client'

import React, { useState, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  RiDribbbleLine,
  RiPinterestLine,
  RiAwardLine,
  RiBehanceLine,
  RiGlobalLine,
  RiMagicLine,
} from 'react-icons/ri'
import {
  HiOutlineDesktopComputer,
  HiOutlineDeviceTablet,
  HiOutlineDeviceMobile,
  HiOutlineCode,
  HiOutlineColorSwatch,
  HiOutlineTemplate,
  HiOutlineEye,
  HiOutlineRefresh,
  HiOutlineChevronLeft,
  HiOutlineClock,
  HiOutlineX,
  HiOutlineDownload,
  HiOutlineZoomIn,
  HiOutlineZoomOut,
  HiOutlineArrowLeft,
  HiOutlineClipboard,
  HiOutlineCheck,
  HiOutlineExclamationCircle,
  HiOutlineSparkles,
  HiOutlineLightningBolt,
  HiOutlineAdjustments,
  HiOutlinePhotograph,
} from 'react-icons/hi'

// ============================================================
// Types
// ============================================================

interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
}

interface Typography {
  heading_font: string
  body_font: string
  heading_sizes: string
  body_size: string
}

interface DesignResearch {
  platform_analyzed: string
  color_palette: ColorPalette
  typography: Typography
  layout_patterns: string[]
  component_patterns: string[]
  design_summary: string
}

interface WebsiteSection {
  name: string
  html: string
  description: string
}

interface WebsiteLayout {
  website_title: string
  html_structure: string
  css_styles: string
  sections: WebsiteSection[]
  component_list: string[]
  layout_summary: string
}

interface BuilderResponse {
  recommended_platform: string
  design_research: DesignResearch
  website_layout: WebsiteLayout
  generation_status: string
}

interface FigmaColorStyle {
  name: string
  value: string
}

interface FigmaTextStyle {
  name: string
  font_family: string
  font_size: string
  font_weight: string
  line_height: string
}

interface FigmaFrame {
  name: string
  type: string
  width: string
  height: string
  children: string[]
}

interface FigmaComponent {
  name: string
  description: string
  properties: string[]
}

interface FigmaExportResponse {
  figma_specification: {
    page_name: string
    canvas_width: string
    canvas_height: string
    background_color: string
  }
  design_tokens: {
    color_styles: FigmaColorStyle[]
    text_styles: FigmaTextStyle[]
  }
  frame_hierarchy: FigmaFrame[]
  components: FigmaComponent[]
  export_instructions: string
  export_status: string
}

interface HistoryItem {
  id: string
  prompt: string
  platform: string
  timestamp: string
  response: BuilderResponse
}

// ============================================================
// Constants
// ============================================================

const BUILDER_AGENT_ID = '699e9e10457a9f9387c655ca'
const FIGMA_AGENT_ID = '699e9e1055140cb9a8fc89f6'

const PLATFORMS = [
  { id: 'dribbble', label: 'Dribbble', icon: RiDribbbleLine },
  { id: 'pinterest', label: 'Pinterest', icon: RiPinterestLine },
  { id: 'awwwards', label: 'Awwwards', icon: RiAwardLine },
  { id: 'behance', label: 'Behance', icon: RiBehanceLine },
  { id: 'webflow', label: 'Webflow', icon: RiGlobalLine },
  { id: 'auto', label: 'Auto-Recommend', icon: RiMagicLine },
]

const DEVICE_PRESETS = [
  { id: 'desktop', label: 'Desktop', width: 1440, icon: HiOutlineDesktopComputer },
  { id: 'tablet', label: 'Tablet', width: 768, icon: HiOutlineDeviceTablet },
  { id: 'mobile', label: 'Mobile', width: 375, icon: HiOutlineDeviceMobile },
]

const SAMPLE_RESPONSE: BuilderResponse = {
  recommended_platform: 'Awwwards',
  design_research: {
    platform_analyzed: 'Awwwards',
    color_palette: {
      primary: '#1A1A2E',
      secondary: '#16213E',
      accent: '#E94560',
      background: '#0F0F23',
      text: '#EAEAEA',
    },
    typography: {
      heading_font: 'Playfair Display',
      body_font: 'Inter',
      heading_sizes: '48px / 36px / 24px',
      body_size: '16px',
    },
    layout_patterns: [
      'Full-width hero with parallax scrolling',
      'Asymmetric grid for portfolio showcase',
      'Sticky navigation with scroll-reveal',
      'Card-based project gallery with hover effects',
    ],
    component_patterns: [
      'Animated cursor follower',
      'Smooth page transitions',
      'Horizontal scroll sections',
      'Interactive 3D elements',
      'Micro-interactions on hover',
    ],
    design_summary:
      'A sophisticated dark-themed portfolio with bold typography, striking red accents, and immersive scroll-driven animations. The design leverages negative space and asymmetric layouts to create a memorable visual experience.',
  },
  website_layout: {
    website_title: 'Meridian Studio',
    html_structure:
      '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Meridian Studio</title></head><body><nav class="nav"><div class="nav-inner"><span class="logo">MERIDIAN</span><div class="nav-links"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></div></div></nav><section class="hero"><div class="hero-content"><h1>We craft digital<br/>experiences that<br/><span class="accent">inspire</span></h1><p class="hero-sub">Award-winning design studio specializing in brand identity, web design, and digital products.</p><a href="#work" class="cta-btn">View Our Work</a></div></section><section id="work" class="projects"><h2 class="section-title">Selected Projects</h2><div class="project-grid"><div class="project-card"><div class="project-img" style="background:#16213E"></div><h3>Luminary Brand</h3><p>Brand Identity / Web Design</p></div><div class="project-card"><div class="project-img" style="background:#1A1A2E"></div><h3>Apex Dashboard</h3><p>UI/UX Design / Development</p></div><div class="project-card"><div class="project-img" style="background:#E94560"></div><h3>Zenith App</h3><p>Mobile Design / Prototyping</p></div></div></section><section id="about" class="about"><div class="about-inner"><h2 class="section-title">About Us</h2><p>Meridian is a multidisciplinary design studio founded in 2020. We partner with forward-thinking brands to create digital experiences that leave lasting impressions.</p><div class="stats"><div class="stat"><span class="stat-num">50+</span><span class="stat-label">Projects</span></div><div class="stat"><span class="stat-num">12</span><span class="stat-label">Awards</span></div><div class="stat"><span class="stat-num">30+</span><span class="stat-label">Clients</span></div></div></div></section><footer id="contact" class="footer"><h2 class="section-title">Get in Touch</h2><p>hello@meridianstudio.com</p><div class="social-links"><a href="#">Twitter</a><a href="#">Dribbble</a><a href="#">LinkedIn</a></div><p class="copyright">2024 Meridian Studio. All rights reserved.</p></footer></body></html>',
    css_styles:
      '*{margin:0;padding:0;box-sizing:border-box}body{font-family:Inter,sans-serif;background:#0F0F23;color:#EAEAEA;overflow-x:hidden}.nav{position:fixed;top:0;width:100%;padding:24px 48px;z-index:100;background:rgba(15,15,35,0.9);backdrop-filter:blur(10px)}.nav-inner{display:flex;justify-content:space-between;align-items:center;max-width:1400px;margin:0 auto}.logo{font-family:"Playfair Display",serif;font-size:24px;letter-spacing:4px;color:#EAEAEA}.nav-links a{color:#EAEAEA;text-decoration:none;margin-left:40px;font-size:14px;letter-spacing:2px;text-transform:uppercase;opacity:0.7;transition:opacity 0.3s}.nav-links a:hover{opacity:1}.hero{min-height:100vh;display:flex;align-items:center;padding:0 48px}.hero-content{max-width:900px;margin:0 auto}h1{font-family:"Playfair Display",serif;font-size:72px;line-height:1.1;letter-spacing:-1px;margin-bottom:32px}.accent{color:#E94560}.hero-sub{font-size:18px;opacity:0.7;max-width:500px;line-height:1.8;margin-bottom:40px}.cta-btn{display:inline-block;padding:16px 40px;border:1px solid #E94560;color:#E94560;text-decoration:none;font-size:14px;letter-spacing:2px;text-transform:uppercase;transition:all 0.3s}.cta-btn:hover{background:#E94560;color:#0F0F23}.projects{padding:120px 48px}.section-title{font-family:"Playfair Display",serif;font-size:48px;margin-bottom:60px;text-align:center}.project-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:32px;max-width:1400px;margin:0 auto}.project-card{background:#1A1A2E;overflow:hidden;transition:transform 0.3s}.project-card:hover{transform:translateY(-8px)}.project-img{height:300px}.project-card h3{padding:24px 24px 8px;font-family:"Playfair Display",serif;font-size:24px}.project-card p{padding:0 24px 24px;font-size:14px;opacity:0.6}.about{padding:120px 48px;background:#1A1A2E}.about-inner{max-width:800px;margin:0 auto;text-align:center}.about p{font-size:18px;line-height:1.8;opacity:0.8;margin-bottom:60px}.stats{display:flex;justify-content:center;gap:80px}.stat{display:flex;flex-direction:column;align-items:center}.stat-num{font-family:"Playfair Display",serif;font-size:48px;color:#E94560}.stat-label{font-size:14px;opacity:0.6;margin-top:8px;text-transform:uppercase;letter-spacing:2px}.footer{padding:120px 48px;text-align:center}.footer .section-title{margin-bottom:24px}.footer p{font-size:18px;opacity:0.7;margin-bottom:24px}.social-links{display:flex;justify-content:center;gap:32px;margin-bottom:60px}.social-links a{color:#EAEAEA;text-decoration:none;font-size:14px;opacity:0.6;transition:opacity 0.3s}.social-links a:hover{opacity:1}.copyright{font-size:12px;opacity:0.4}@media(max-width:768px){h1{font-size:40px}.project-grid{grid-template-columns:1fr}.stats{flex-direction:column;gap:32px}.nav{padding:16px 24px}.hero,.projects,.about,.footer{padding:80px 24px}}',
    sections: [
      {
        name: 'Navigation',
        html: '<nav class="nav">...</nav>',
        description: 'Fixed top navigation with logo and links, frosted glass background effect',
      },
      {
        name: 'Hero',
        html: '<section class="hero">...</section>',
        description: 'Full-viewport hero with large serif headline and CTA button',
      },
      {
        name: 'Projects',
        html: '<section class="projects">...</section>',
        description: 'Three-column grid showcasing selected projects with hover effects',
      },
      {
        name: 'About',
        html: '<section class="about">...</section>',
        description: 'Company overview with statistics counter section',
      },
      {
        name: 'Footer',
        html: '<footer class="footer">...</footer>',
        description: 'Contact section with social links and copyright',
      },
    ],
    component_list: [
      'Navigation Bar',
      'Hero Section',
      'Project Card',
      'Statistics Counter',
      'CTA Button',
      'Social Links',
      'Footer',
    ],
    layout_summary:
      'A single-page portfolio website with five distinct sections. The design uses a dark color scheme with red accents, serif typography for headings, and a clean three-column grid for project showcase. Responsive breakpoints ensure proper display on mobile devices.',
  },
  generation_status: 'completed',
}

const SAMPLE_FIGMA: FigmaExportResponse = {
  figma_specification: {
    page_name: 'Meridian Studio - Web Design',
    canvas_width: '1440',
    canvas_height: '5200',
    background_color: '#0F0F23',
  },
  design_tokens: {
    color_styles: [
      { name: 'Primary/Dark', value: '#1A1A2E' },
      { name: 'Primary/Darker', value: '#0F0F23' },
      { name: 'Accent/Red', value: '#E94560' },
      { name: 'Text/Light', value: '#EAEAEA' },
    ],
    text_styles: [
      { name: 'Heading/H1', font_family: 'Playfair Display', font_size: '72px', font_weight: '700', line_height: '1.1' },
      { name: 'Heading/H2', font_family: 'Playfair Display', font_size: '48px', font_weight: '600', line_height: '1.2' },
      { name: 'Body/Regular', font_family: 'Inter', font_size: '16px', font_weight: '400', line_height: '1.8' },
    ],
  },
  frame_hierarchy: [
    { name: 'Navigation', type: 'Frame', width: '1440', height: '80', children: ['Logo', 'Nav Links'] },
    { name: 'Hero Section', type: 'Frame', width: '1440', height: '900', children: ['Headline', 'Subtitle', 'CTA Button'] },
    { name: 'Projects Grid', type: 'Frame', width: '1440', height: '600', children: ['Project Card 1', 'Project Card 2', 'Project Card 3'] },
  ],
  components: [
    { name: 'ProjectCard', description: 'Reusable project showcase card', properties: ['image', 'title', 'category'] },
    { name: 'CTAButton', description: 'Call to action button with border style', properties: ['label', 'variant'] },
  ],
  export_instructions:
    'Import design tokens as Figma styles. Create frames according to the hierarchy. Apply Auto Layout to navigation and project grid. Set up components for reusable elements like ProjectCard and CTAButton.',
  export_status: 'completed',
}

// ============================================================
// Helpers
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-medium text-sm mt-3 mb-1 tracking-widest uppercase text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-medium text-base mt-3 mb-1 tracking-widest text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-medium text-lg mt-4 mb-2 tracking-widest text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm font-light leading-relaxed text-muted-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm font-light leading-relaxed text-muted-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm font-light leading-relaxed text-muted-foreground">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-medium text-foreground">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function generateId() {
  return Math.random().toString(36).substring(2, 10)
}

// ============================================================
// ErrorBoundary
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-medium mb-2 tracking-widest">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm font-light">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-6 py-3 bg-primary text-primary-foreground text-sm tracking-widest uppercase font-light"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Sub-components
// ============================================================

function ColorSwatch({ color, label }: { color: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    if (typeof navigator !== 'undefined' && color) {
      navigator.clipboard.writeText(color).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }, [color])

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleCopy}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div
              className="w-10 h-10 border border-border transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
              style={{ backgroundColor: color || '#333' }}
            />
            <span className="text-[10px] tracking-widest uppercase text-muted-foreground font-light">
              {label}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">
              {copied ? 'Copied' : (color || '---')}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">Click to copy</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center gap-3 mb-6">
        <HiOutlineSparkles className="w-5 h-5 text-primary animate-pulse" />
        <span className="text-sm tracking-widest uppercase font-light text-muted-foreground animate-pulse">
          Analyzing designs and generating website...
        </span>
      </div>
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="grid grid-cols-3 gap-4 mt-8">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-4 w-2/3 mt-4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  )
}

function EmptyPreview() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-12">
      <HiOutlineTemplate className="w-16 h-16 text-muted-foreground/30 mb-6" />
      <h3 className="font-serif text-xl tracking-widest mb-3 text-foreground font-medium">
        No website generated yet
      </h3>
      <p className="text-sm text-muted-foreground font-light leading-relaxed max-w-md">
        Select a reference platform, describe your website in the prompt area above, then click Generate Website to begin.
      </p>
    </div>
  )
}

function AgentStatusPanel({
  activeAgentId,
  isGenerating,
  isExporting,
}: {
  activeAgentId: string | null
  isGenerating: boolean
  isExporting: boolean
}) {
  const agents = [
    {
      id: BUILDER_AGENT_ID,
      name: 'Website Builder Coordinator',
      purpose: 'Analyzes design platforms and generates complete website layouts',
      type: 'Manager',
    },
    {
      id: FIGMA_AGENT_ID,
      name: 'Figma Export Agent',
      purpose: 'Converts website layouts to Figma-ready specifications',
      type: 'Independent',
    },
  ]

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3 pt-4 px-5">
        <CardTitle className="text-xs tracking-widest uppercase font-light text-muted-foreground flex items-center gap-2">
          <HiOutlineLightningBolt className="w-3.5 h-3.5 text-primary" />
          AI Agents
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-4 space-y-2">
        {agents.map((agent) => {
          const isActive = activeAgentId === agent.id
          return (
            <div
              key={agent.id}
              className={cn(
                'flex items-center gap-3 py-2 px-3 transition-all duration-300 border border-transparent',
                isActive && 'border-primary/30 bg-primary/5'
              )}
            >
              <div
                className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0 transition-all duration-300',
                  isActive ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-light text-foreground truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground font-light truncate">{agent.purpose}</p>
              </div>
              <Badge
                variant="outline"
                className="text-[9px] tracking-wider uppercase font-light border-border flex-shrink-0"
              >
                {agent.type}
              </Badge>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

// ============================================================
// Main Page
// ============================================================

export default function Page() {
  // --- State ---
  const [prompt, setPrompt] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState('auto')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [builderResponse, setBuilderResponse] = useState<BuilderResponse | null>(null)
  const [figmaResponse, setFigmaResponse] = useState<FigmaExportResponse | null>(null)
  const [devicePreset, setDevicePreset] = useState('desktop')
  const [rightPanelOpen, setRightPanelOpen] = useState(true)
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false)
  const [previewZoom, setPreviewZoom] = useState(100)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [exportStatus, setExportStatus] = useState('')
  const [showSampleData, setShowSampleData] = useState(false)
  const [figmaTab, setFigmaTab] = useState('spec')
  const [copiedHtml, setCopiedHtml] = useState(false)
  const [copiedCss, setCopiedCss] = useState(false)

  const iframeRef = useRef<HTMLIFrameElement>(null)

  // --- Derived ---
  const currentResponse = showSampleData && !builderResponse ? SAMPLE_RESPONSE : builderResponse
  const currentFigma = showSampleData && !figmaResponse ? SAMPLE_FIGMA : figmaResponse

  const currentDeviceWidth = useMemo(() => {
    const preset = DEVICE_PRESETS.find((d) => d.id === devicePreset)
    return preset?.width ?? 1440
  }, [devicePreset])

  const iframeSrcDoc = useMemo(() => {
    if (!currentResponse?.website_layout) return ''
    const layout = currentResponse.website_layout
    const html = layout.html_structure ?? ''
    const css = layout.css_styles ?? ''
    if (!html) return ''
    // If the html already includes a full document, inject the CSS into the head
    if (html.includes('<head>')) {
      return html.replace('<head>', `<head><style>${css}</style>`)
    }
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>${css}</style></head><body>${html}</body></html>`
  }, [currentResponse])

  // --- Handlers ---
  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return
    setIsGenerating(true)
    setErrorMessage('')
    setStatusMessage('Initializing website generation...')
    setActiveAgentId(BUILDER_AGENT_ID)
    setFigmaResponse(null)
    setExportStatus('')

    const platformLabel = PLATFORMS.find((p) => p.id === selectedPlatform)?.label ?? 'Auto-Recommend'
    const message = `Website prompt: ${prompt.trim()}. Reference platform: ${platformLabel}. Reference URL: ${referenceUrl.trim() || 'none'}.`

    try {
      setStatusMessage('Analyzing design patterns and generating website...')
      const result = await callAIAgent(message, BUILDER_AGENT_ID)

      if (result.success && result?.response?.result) {
        const data = result.response.result as unknown as BuilderResponse
        setBuilderResponse(data)
        setStatusMessage('Website generated successfully')

        const newItem: HistoryItem = {
          id: generateId(),
          prompt: prompt.trim(),
          platform: platformLabel,
          timestamp: new Date().toISOString(),
          response: data,
        }
        setHistory((prev) => [newItem, ...prev].slice(0, 10))
      } else {
        setErrorMessage(result?.error ?? 'Failed to generate website. Please try again.')
        setStatusMessage('')
      }
    } catch (err) {
      setErrorMessage('An unexpected error occurred. Please try again.')
      setStatusMessage('')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [prompt, selectedPlatform, referenceUrl])

  const handleExportFigma = useCallback(async () => {
    if (!currentResponse?.website_layout) return
    setIsExporting(true)
    setExportStatus('Preparing Figma export...')
    setActiveAgentId(FIGMA_AGENT_ID)

    const message = `Export the following website layout to Figma: ${JSON.stringify(currentResponse.website_layout)}`

    try {
      setExportStatus('Converting layout to Figma specification...')
      const result = await callAIAgent(message, FIGMA_AGENT_ID)

      if (result.success && result?.response?.result) {
        const data = result.response.result as unknown as FigmaExportResponse
        setFigmaResponse(data)
        setExportStatus('Export completed successfully')
      } else {
        setExportStatus(result?.error ?? 'Export failed. Please try again.')
      }
    } catch (err) {
      setExportStatus('An unexpected error occurred during export.')
    } finally {
      setIsExporting(false)
      setActiveAgentId(null)
    }
  }, [currentResponse])

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setBuilderResponse(item.response)
    setPrompt(item.prompt)
    const p = PLATFORMS.find((pl) => pl.label === item.platform)
    if (p) setSelectedPlatform(p.id)
    setStatusMessage(`Loaded: ${item.prompt.slice(0, 50)}...`)
    setFigmaResponse(null)
    setExportStatus('')
  }, [])

  const handleCopyCode = useCallback((code: string, type: 'html' | 'css') => {
    if (typeof navigator !== 'undefined' && code) {
      navigator.clipboard.writeText(code).catch(() => {})
      if (type === 'html') {
        setCopiedHtml(true)
        setTimeout(() => setCopiedHtml(false), 2000)
      } else {
        setCopiedCss(true)
        setTimeout(() => setCopiedCss(false), 2000)
      }
    }
  }, [])

  const handleRegenerate = useCallback(() => {
    if (prompt.trim()) {
      handleGenerate()
    }
  }, [prompt, handleGenerate])

  // --- Design research from current response ---
  const designResearch = currentResponse?.design_research
  const websiteLayout = currentResponse?.website_layout
  const colorPalette = designResearch?.color_palette
  const typography = designResearch?.typography

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* ===== TOP HEADER ===== */}
        <header className="flex-shrink-0 border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <h1 className="font-serif text-lg tracking-widest text-foreground font-medium">
                WEBSITE BUILDER STUDIO
              </h1>
              <Separator orientation="vertical" className="h-5" />
              <span className="text-xs tracking-widest uppercase text-muted-foreground font-light">
                AI-Powered Design
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs tracking-widest uppercase text-muted-foreground font-light cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
              {currentResponse && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs tracking-widest uppercase font-light border-border hover:border-primary/50 hover:text-primary transition-all duration-300"
                  onClick={() => setFullPreviewOpen(true)}
                >
                  <HiOutlineEye className="w-3.5 h-3.5 mr-2" />
                  Full Preview
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* ===== MAIN CONTENT ===== */}
        <div className="flex-1 flex overflow-hidden">
          {/* ===== LEFT SIDEBAR ===== */}
          <aside className="w-64 flex-shrink-0 border-r border-border bg-card/30 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1">
              <div className="p-5 space-y-6">
                {/* Platform Selector */}
                <div>
                  <h3 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3 flex items-center gap-2">
                    <HiOutlineColorSwatch className="w-3.5 h-3.5" />
                    Reference Platform
                  </h3>
                  <div className="space-y-1">
                    {PLATFORMS.map((platform) => {
                      const Icon = platform.icon
                      const isSelected = selectedPlatform === platform.id
                      return (
                        <button
                          key={platform.id}
                          onClick={() => setSelectedPlatform(platform.id)}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all duration-300 border',
                            isSelected
                              ? 'border-primary/50 bg-primary/10 text-foreground'
                              : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <Icon className={cn('w-4 h-4 flex-shrink-0', isSelected && 'text-primary')} />
                          <span className="text-xs tracking-wider font-light">{platform.label}</span>
                          {platform.id === 'auto' && isSelected && (
                            <Badge variant="outline" className="ml-auto text-[8px] tracking-wider font-light border-primary/30 text-primary px-1.5 py-0">
                              AI
                            </Badge>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Auto-Recommend Badge */}
                {selectedPlatform === 'auto' && (
                  <div className="px-3 py-3 bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 mb-1.5">
                      <RiMagicLine className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[10px] tracking-widest uppercase text-primary font-light">Auto-Recommend</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-light leading-relaxed">
                      AI will analyze your prompt and select the most appropriate design platform.
                    </p>
                  </div>
                )}

                {/* URL Input - only when specific platform is selected */}
                {selectedPlatform !== 'auto' && (
                  <div>
                    <Label className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-2 block">
                      Reference URL (Optional)
                    </Label>
                    <Input
                      type="url"
                      placeholder="https://example.com"
                      value={referenceUrl}
                      onChange={(e) => setReferenceUrl(e.target.value)}
                      className="text-xs font-light bg-secondary/30 border-border placeholder:text-muted-foreground/40"
                    />
                  </div>
                )}

                <Separator className="bg-border" />

                {/* Iteration History */}
                <div>
                  <h3 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3 flex items-center gap-2">
                    <HiOutlineClock className="w-3.5 h-3.5" />
                    History
                  </h3>
                  {history.length === 0 ? (
                    <p className="text-[10px] text-muted-foreground/50 font-light italic">
                      No generations yet
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {history.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleHistorySelect(item)}
                          className="w-full text-left p-2.5 bg-secondary/20 border border-border hover:border-primary/30 transition-all duration-300 group"
                        >
                          <p className="text-[10px] text-foreground font-light truncate group-hover:text-primary transition-colors">
                            {item.prompt}
                          </p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[9px] text-muted-foreground/50 font-light">{item.platform}</span>
                            <span className="text-[9px] text-muted-foreground/50 font-light">
                              {item?.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>

            {/* Agent Status at bottom of sidebar */}
            <div className="flex-shrink-0 border-t border-border p-3">
              <AgentStatusPanel
                activeAgentId={activeAgentId}
                isGenerating={isGenerating}
                isExporting={isExporting}
              />
            </div>
          </aside>

          {/* ===== CENTER CONTENT ===== */}
          <main className="flex-1 flex flex-col overflow-hidden min-w-0">
            {/* Prompt Input Section */}
            <div className="flex-shrink-0 border-b border-border p-6 bg-card/20">
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Label className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-2 block">
                    Describe Your Website
                  </Label>
                  <Textarea
                    placeholder="A modern portfolio website for a creative agency with dark theme, animated hero section, project showcase grid..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={3}
                    className="text-sm font-light bg-secondary/20 border-border placeholder:text-muted-foreground/30 resize-none leading-relaxed"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-muted-foreground/40 font-light">
                      {prompt.length} characters
                    </span>
                    {statusMessage && !errorMessage && (
                      <span className="text-[10px] text-primary font-light tracking-wider flex items-center gap-1.5">
                        <HiOutlineSparkles className="w-3 h-3" />
                        {statusMessage}
                      </span>
                    )}
                    {errorMessage && (
                      <span className="text-[10px] text-destructive font-light tracking-wider flex items-center gap-1.5">
                        <HiOutlineExclamationCircle className="w-3 h-3" />
                        {errorMessage}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs font-light px-8 py-5 transition-all duration-300 disabled:opacity-30"
                  >
                    {isGenerating ? (
                      <>
                        <HiOutlineRefresh className="w-3.5 h-3.5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <HiOutlineSparkles className="w-3.5 h-3.5 mr-2" />
                        Generate
                      </>
                    )}
                  </Button>
                  {currentResponse && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRegenerate}
                      disabled={isGenerating}
                      className="text-[10px] tracking-widest uppercase font-light border-border hover:border-primary/30"
                    >
                      <HiOutlineRefresh className="w-3 h-3 mr-1.5" />
                      Regenerate
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Preview Toolbar */}
              {currentResponse && (
                <div className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-border bg-card/10">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mr-3">
                      Preview
                    </span>
                    {DEVICE_PRESETS.map((device) => {
                      const Icon = device.icon
                      return (
                        <Button
                          key={device.id}
                          variant={devicePreset === device.id ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setDevicePreset(device.id)}
                          className={cn(
                            'text-[10px] tracking-wider font-light px-3 py-1.5 transition-all duration-300',
                            devicePreset === device.id
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:text-foreground'
                          )}
                        >
                          <Icon className="w-3.5 h-3.5 mr-1.5" />
                          {device.label}
                        </Button>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    {websiteLayout?.website_title && (
                      <span className="text-[10px] tracking-wider text-muted-foreground font-light mr-2">
                        {websiteLayout.website_title}
                      </span>
                    )}
                    <Separator orientation="vertical" className="h-4" />
                    <div className="flex items-center gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewZoom((prev) => Math.max(25, prev - 25))}
                        className="text-muted-foreground hover:text-foreground p-1 h-auto"
                      >
                        <HiOutlineZoomOut className="w-3.5 h-3.5" />
                      </Button>
                      <span className="text-[10px] text-muted-foreground font-light w-8 text-center">
                        {previewZoom}%
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewZoom((prev) => Math.min(200, prev + 25))}
                        className="text-muted-foreground hover:text-foreground p-1 h-auto"
                      >
                        <HiOutlineZoomIn className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Preview Content */}
              <div className="flex-1 overflow-auto bg-background p-6">
                {isGenerating ? (
                  <LoadingSkeleton />
                ) : currentResponse ? (
                  <div className="flex justify-center">
                    <div
                      className="border border-border bg-white shadow-lg transition-all duration-500"
                      style={{
                        width: `${currentDeviceWidth}px`,
                        maxWidth: '100%',
                        transform: `scale(${previewZoom / 100})`,
                        transformOrigin: 'top center',
                      }}
                    >
                      {iframeSrcDoc ? (
                        <iframe
                          ref={iframeRef}
                          srcDoc={iframeSrcDoc}
                          className="w-full border-0"
                          style={{ minHeight: '600px', height: '80vh' }}
                          title="Website Preview"
                          sandbox="allow-scripts"
                        />
                      ) : (
                        <div className="p-12 text-center text-muted-foreground">
                          <HiOutlineCode className="w-10 h-10 mx-auto mb-4 opacity-30" />
                          <p className="text-sm font-light">No HTML structure available for preview</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <EmptyPreview />
                )}
              </div>

              {/* Code Export Bar */}
              {currentResponse?.website_layout && (
                <div className="flex-shrink-0 border-t border-border bg-card/20">
                  <Tabs defaultValue="html" className="w-full">
                    <div className="flex items-center justify-between px-6 py-2 border-b border-border">
                      <TabsList className="bg-secondary/30 border border-border">
                        <TabsTrigger value="html" className="text-[10px] tracking-widest uppercase font-light data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                          HTML
                        </TabsTrigger>
                        <TabsTrigger value="css" className="text-[10px] tracking-widest uppercase font-light data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                          CSS
                        </TabsTrigger>
                        <TabsTrigger value="sections" className="text-[10px] tracking-widest uppercase font-light data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                          Sections
                        </TabsTrigger>
                      </TabsList>
                      <div className="flex items-center gap-2">
                        {currentResponse?.generation_status && (
                          <Badge variant="outline" className="text-[9px] tracking-wider uppercase font-light border-primary/30 text-primary">
                            {currentResponse.generation_status}
                          </Badge>
                        )}
                        {currentResponse?.recommended_platform && (
                          <Badge variant="outline" className="text-[9px] tracking-wider uppercase font-light border-border">
                            {currentResponse.recommended_platform}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <TabsContent value="html" className="m-0">
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyCode(websiteLayout?.html_structure ?? '', 'html')}
                          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground z-10"
                        >
                          {copiedHtml ? <HiOutlineCheck className="w-3.5 h-3.5" /> : <HiOutlineClipboard className="w-3.5 h-3.5" />}
                        </Button>
                        <ScrollArea className="h-40">
                          <pre className="p-4 text-[11px] font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {websiteLayout?.html_structure ?? 'No HTML available'}
                          </pre>
                        </ScrollArea>
                      </div>
                    </TabsContent>
                    <TabsContent value="css" className="m-0">
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyCode(websiteLayout?.css_styles ?? '', 'css')}
                          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground z-10"
                        >
                          {copiedCss ? <HiOutlineCheck className="w-3.5 h-3.5" /> : <HiOutlineClipboard className="w-3.5 h-3.5" />}
                        </Button>
                        <ScrollArea className="h-40">
                          <pre className="p-4 text-[11px] font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {websiteLayout?.css_styles ?? 'No CSS available'}
                          </pre>
                        </ScrollArea>
                      </div>
                    </TabsContent>
                    <TabsContent value="sections" className="m-0">
                      <ScrollArea className="h-40">
                        <div className="p-4 space-y-3">
                          {Array.isArray(websiteLayout?.sections) && websiteLayout.sections.length > 0 ? (
                            websiteLayout.sections.map((section, idx) => (
                              <div key={idx} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                                <span className="text-[10px] text-primary font-mono flex-shrink-0 mt-0.5">{String(idx + 1).padStart(2, '0')}</span>
                                <div>
                                  <p className="text-xs font-light text-foreground tracking-wider">{section?.name ?? 'Unnamed Section'}</p>
                                  <p className="text-[10px] text-muted-foreground font-light mt-0.5">{section?.description ?? ''}</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-muted-foreground/50 font-light">No sections available</p>
                          )}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          </main>

          {/* ===== RIGHT PANEL (Design Intelligence) ===== */}
          {rightPanelOpen && currentResponse && (
            <aside className="w-72 flex-shrink-0 border-l border-border bg-card/20 flex flex-col overflow-hidden">
              <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-border">
                <h3 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light flex items-center gap-2">
                  <HiOutlineAdjustments className="w-3.5 h-3.5" />
                  Design Intelligence
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRightPanelOpen(false)}
                  className="text-muted-foreground hover:text-foreground p-1 h-auto"
                >
                  <HiOutlineX className="w-3.5 h-3.5" />
                </Button>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-5 space-y-6">
                  {/* Design Summary */}
                  {designResearch?.design_summary && (
                    <div>
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-2">
                        Summary
                      </h4>
                      {renderMarkdown(designResearch.design_summary)}
                    </div>
                  )}

                  {/* Color Palette */}
                  {colorPalette && (
                    <div>
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3">
                        Color Palette
                      </h4>
                      <div className="grid grid-cols-5 gap-2">
                        <ColorSwatch color={colorPalette?.primary ?? ''} label="Primary" />
                        <ColorSwatch color={colorPalette?.secondary ?? ''} label="Secondary" />
                        <ColorSwatch color={colorPalette?.accent ?? ''} label="Accent" />
                        <ColorSwatch color={colorPalette?.background ?? ''} label="BG" />
                        <ColorSwatch color={colorPalette?.text ?? ''} label="Text" />
                      </div>
                    </div>
                  )}

                  <Separator className="bg-border" />

                  {/* Typography */}
                  {typography && (
                    <div>
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3">
                        Typography
                      </h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-secondary/20 border border-border">
                          <span className="text-[9px] tracking-widest uppercase text-primary font-light">Heading</span>
                          <p className="font-serif text-base mt-1 text-foreground">{typography?.heading_font ?? 'Default'}</p>
                          <p className="text-[10px] text-muted-foreground font-light mt-1">{typography?.heading_sizes ?? ''}</p>
                        </div>
                        <div className="p-3 bg-secondary/20 border border-border">
                          <span className="text-[9px] tracking-widest uppercase text-primary font-light">Body</span>
                          <p className="font-sans text-sm mt-1 font-light text-foreground">{typography?.body_font ?? 'Default'}</p>
                          <p className="text-[10px] text-muted-foreground font-light mt-1">Size: {typography?.body_size ?? ''}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="bg-border" />

                  {/* Layout Patterns */}
                  {Array.isArray(designResearch?.layout_patterns) && designResearch.layout_patterns.length > 0 && (
                    <div>
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3">
                        Layout Patterns
                      </h4>
                      <div className="space-y-1.5">
                        {designResearch.layout_patterns.map((pattern, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-primary text-[10px] mt-0.5 flex-shrink-0">--</span>
                            <span className="text-[11px] font-light text-muted-foreground leading-relaxed">{pattern}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Component Patterns */}
                  {Array.isArray(designResearch?.component_patterns) && designResearch.component_patterns.length > 0 && (
                    <div>
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3">
                        Component Patterns
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {designResearch.component_patterns.map((comp, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-[9px] tracking-wider font-light border-border text-muted-foreground"
                          >
                            {comp}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Component List */}
                  {Array.isArray(websiteLayout?.component_list) && websiteLayout.component_list.length > 0 && (
                    <>
                      <Separator className="bg-border" />
                      <div>
                        <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-3">
                          Components Used
                        </h4>
                        <div className="space-y-1.5">
                          {websiteLayout.component_list.map((comp, idx) => (
                            <div key={idx} className="flex items-center gap-2 py-1">
                              <div className="w-1.5 h-1.5 bg-primary/50 flex-shrink-0" />
                              <span className="text-[11px] font-light text-muted-foreground">{comp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Layout Summary */}
                  {websiteLayout?.layout_summary && (
                    <>
                      <Separator className="bg-border" />
                      <div>
                        <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light mb-2">
                          Layout Summary
                        </h4>
                        {renderMarkdown(websiteLayout.layout_summary)}
                      </div>
                    </>
                  )}

                  {/* Platform Analyzed */}
                  {designResearch?.platform_analyzed && (
                    <div className="pt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] tracking-widest uppercase text-muted-foreground font-light">Analyzed:</span>
                        <Badge variant="outline" className="text-[9px] tracking-wider font-light border-primary/30 text-primary">
                          {designResearch.platform_analyzed}
                        </Badge>
                      </div>
                    </div>
                  )}

                  <Separator className="bg-border" />

                  {/* Export to Figma */}
                  <div>
                    <Button
                      onClick={handleExportFigma}
                      disabled={isExporting || !currentResponse?.website_layout}
                      className="w-full bg-secondary text-foreground hover:bg-secondary/80 tracking-widest uppercase text-[10px] font-light py-5 border border-border transition-all duration-300"
                    >
                      {isExporting ? (
                        <>
                          <HiOutlineRefresh className="w-3.5 h-3.5 mr-2 animate-spin" />
                          Exporting...
                        </>
                      ) : (
                        <>
                          <HiOutlineDownload className="w-3.5 h-3.5 mr-2" />
                          Export to Figma
                        </>
                      )}
                    </Button>
                    {exportStatus && (
                      <p className={cn(
                        'text-[10px] font-light mt-2 tracking-wider text-center',
                        exportStatus.includes('failed') || exportStatus.includes('error') ? 'text-destructive' : 'text-primary'
                      )}>
                        {exportStatus}
                      </p>
                    )}
                  </div>

                  {/* Figma Export Data */}
                  {currentFigma && (
                    <div className="space-y-4">
                      <Separator className="bg-border" />
                      <h4 className="text-[10px] tracking-widest uppercase text-muted-foreground font-light flex items-center gap-2">
                        <HiOutlinePhotograph className="w-3.5 h-3.5" />
                        Figma Export Data
                      </h4>

                      <Tabs value={figmaTab} onValueChange={setFigmaTab}>
                        <TabsList className="bg-secondary/30 border border-border w-full">
                          <TabsTrigger value="spec" className="text-[9px] tracking-widest uppercase font-light flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            Spec
                          </TabsTrigger>
                          <TabsTrigger value="tokens" className="text-[9px] tracking-widest uppercase font-light flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            Tokens
                          </TabsTrigger>
                          <TabsTrigger value="frames" className="text-[9px] tracking-widest uppercase font-light flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            Frames
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value="spec" className="mt-3 space-y-3">
                          {currentFigma?.figma_specification && (
                            <div className="space-y-2">
                              <div className="flex justify-between py-1">
                                <span className="text-[10px] text-muted-foreground font-light">Page</span>
                                <span className="text-[10px] text-foreground font-light">{currentFigma.figma_specification?.page_name ?? ''}</span>
                              </div>
                              <div className="flex justify-between py-1">
                                <span className="text-[10px] text-muted-foreground font-light">Canvas</span>
                                <span className="text-[10px] text-foreground font-light">
                                  {currentFigma.figma_specification?.canvas_width ?? ''}x{currentFigma.figma_specification?.canvas_height ?? ''}
                                </span>
                              </div>
                              <div className="flex justify-between py-1 items-center">
                                <span className="text-[10px] text-muted-foreground font-light">Background</span>
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-4 h-4 border border-border"
                                    style={{ backgroundColor: currentFigma.figma_specification?.background_color ?? '#000' }}
                                  />
                                  <span className="text-[10px] text-foreground font-mono">{currentFigma.figma_specification?.background_color ?? ''}</span>
                                </div>
                              </div>
                            </div>
                          )}
                          {currentFigma?.export_status && (
                            <Badge variant="outline" className="text-[9px] tracking-wider font-light border-primary/30 text-primary">
                              {currentFigma.export_status}
                            </Badge>
                          )}
                          {/* Components */}
                          {Array.isArray(currentFigma?.components) && currentFigma.components.length > 0 && (
                            <div className="mt-3">
                              <h5 className="text-[9px] tracking-widest uppercase text-muted-foreground font-light mb-2">Components</h5>
                              {currentFigma.components.map((comp, idx) => (
                                <div key={idx} className="py-2 border-b border-border/50 last:border-0">
                                  <p className="text-[10px] text-foreground font-light">{comp?.name ?? ''}</p>
                                  <p className="text-[9px] text-muted-foreground font-light mt-0.5">{comp?.description ?? ''}</p>
                                  {Array.isArray(comp?.properties) && comp.properties.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {comp.properties.map((prop, pidx) => (
                                        <span key={pidx} className="text-[8px] px-1.5 py-0.5 bg-secondary/30 border border-border text-muted-foreground">{prop}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </TabsContent>

                        <TabsContent value="tokens" className="mt-3 space-y-3">
                          {/* Color Styles */}
                          {Array.isArray(currentFigma?.design_tokens?.color_styles) && currentFigma.design_tokens.color_styles.length > 0 && (
                            <div>
                              <h5 className="text-[9px] tracking-widest uppercase text-muted-foreground font-light mb-2">Colors</h5>
                              <div className="space-y-1.5">
                                {currentFigma.design_tokens.color_styles.map((cs, idx) => (
                                  <div key={idx} className="flex items-center justify-between py-1">
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 border border-border" style={{ backgroundColor: cs?.value ?? '#000' }} />
                                      <span className="text-[10px] text-foreground font-light">{cs?.name ?? ''}</span>
                                    </div>
                                    <span className="text-[9px] text-muted-foreground font-mono">{cs?.value ?? ''}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {/* Text Styles */}
                          {Array.isArray(currentFigma?.design_tokens?.text_styles) && currentFigma.design_tokens.text_styles.length > 0 && (
                            <div>
                              <h5 className="text-[9px] tracking-widest uppercase text-muted-foreground font-light mb-2">Text Styles</h5>
                              <div className="space-y-2">
                                {currentFigma.design_tokens.text_styles.map((ts, idx) => (
                                  <div key={idx} className="p-2 bg-secondary/20 border border-border">
                                    <p className="text-[10px] text-foreground font-light">{ts?.name ?? ''}</p>
                                    <p className="text-[9px] text-muted-foreground font-light mt-0.5">
                                      {ts?.font_family ?? ''} / {ts?.font_size ?? ''} / {ts?.font_weight ?? ''} / lh: {ts?.line_height ?? ''}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </TabsContent>

                        <TabsContent value="frames" className="mt-3 space-y-2">
                          {Array.isArray(currentFigma?.frame_hierarchy) && currentFigma.frame_hierarchy.length > 0 ? (
                            currentFigma.frame_hierarchy.map((frame, idx) => (
                              <div key={idx} className="p-2.5 bg-secondary/20 border border-border">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-foreground font-light">{frame?.name ?? ''}</span>
                                  <span className="text-[9px] text-muted-foreground font-mono">{frame?.width ?? ''}x{frame?.height ?? ''}</span>
                                </div>
                                <span className="text-[9px] text-primary/70 font-light">{frame?.type ?? ''}</span>
                                {Array.isArray(frame?.children) && frame.children.length > 0 && (
                                  <div className="mt-1.5 flex flex-wrap gap-1">
                                    {frame.children.map((child, cidx) => (
                                      <span key={cidx} className="text-[8px] px-1.5 py-0.5 bg-secondary/40 text-muted-foreground">{child}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-muted-foreground/50 font-light">No frame hierarchy available</p>
                          )}
                        </TabsContent>
                      </Tabs>

                      {/* Export Instructions */}
                      {currentFigma?.export_instructions && (
                        <div className="mt-3">
                          <h5 className="text-[9px] tracking-widest uppercase text-muted-foreground font-light mb-2">Instructions</h5>
                          {renderMarkdown(currentFigma.export_instructions)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </aside>
          )}

          {/* Right Panel Toggle (when closed) */}
          {!rightPanelOpen && currentResponse && (
            <button
              onClick={() => setRightPanelOpen(true)}
              className="flex-shrink-0 w-8 border-l border-border bg-card/20 flex items-center justify-center hover:bg-secondary/30 transition-all duration-300 group"
            >
              <HiOutlineChevronLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          )}
        </div>

        {/* ===== FULL PREVIEW MODAL ===== */}
        <Dialog open={fullPreviewOpen} onOpenChange={setFullPreviewOpen}>
          <DialogContent className="max-w-[95vw] w-full h-[90vh] flex flex-col p-0 bg-background border-border gap-0">
            <DialogHeader className="flex-shrink-0 px-6 py-4 border-b border-border">
              <div className="flex items-center justify-between">
                <DialogTitle className="font-serif text-sm tracking-widest text-foreground font-medium">
                  {websiteLayout?.website_title ?? 'Website Preview'}
                </DialogTitle>
                <div className="flex items-center gap-3">
                  {DEVICE_PRESETS.map((device) => {
                    const Icon = device.icon
                    return (
                      <Button
                        key={device.id}
                        variant={devicePreset === device.id ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setDevicePreset(device.id)}
                        className={cn(
                          'text-[10px] tracking-wider font-light px-3 py-1.5',
                          devicePreset === device.id
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Icon className="w-3.5 h-3.5 mr-1.5" />
                        {device.label}
                      </Button>
                    )
                  })}
                  <Separator orientation="vertical" className="h-5" />
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewZoom((prev) => Math.max(25, prev - 25))}
                      className="text-muted-foreground hover:text-foreground p-1 h-auto"
                    >
                      <HiOutlineZoomOut className="w-3.5 h-3.5" />
                    </Button>
                    <span className="text-[10px] text-muted-foreground font-light w-8 text-center">{previewZoom}%</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewZoom((prev) => Math.min(200, prev + 25))}
                      className="text-muted-foreground hover:text-foreground p-1 h-auto"
                    >
                      <HiOutlineZoomIn className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <Separator orientation="vertical" className="h-5" />
                  <Button
                    onClick={handleExportFigma}
                    disabled={isExporting || !currentResponse?.website_layout}
                    variant="outline"
                    size="sm"
                    className="text-[10px] tracking-widest uppercase font-light border-border hover:border-primary/30"
                  >
                    {isExporting ? (
                      <HiOutlineRefresh className="w-3 h-3 mr-1.5 animate-spin" />
                    ) : (
                      <HiOutlineDownload className="w-3 h-3 mr-1.5" />
                    )}
                    Figma
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFullPreviewOpen(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <HiOutlineArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                    <span className="text-[10px] tracking-widest uppercase font-light">Back</span>
                  </Button>
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-auto bg-background p-6 flex justify-center">
              <div
                className="border border-border bg-white shadow-lg transition-all duration-500"
                style={{
                  width: `${currentDeviceWidth}px`,
                  maxWidth: '100%',
                  transform: `scale(${previewZoom / 100})`,
                  transformOrigin: 'top center',
                }}
              >
                {iframeSrcDoc ? (
                  <iframe
                    srcDoc={iframeSrcDoc}
                    className="w-full border-0"
                    style={{ minHeight: '600px', height: '85vh' }}
                    title="Full Website Preview"
                    sandbox="allow-scripts"
                  />
                ) : (
                  <div className="p-12 text-center text-muted-foreground">
                    <p className="text-sm font-light">No preview available</p>
                  </div>
                )}
              </div>
            </div>
            {exportStatus && (
              <div className="flex-shrink-0 px-6 py-3 border-t border-border bg-card/20">
                <p className={cn(
                  'text-[10px] font-light tracking-wider text-center',
                  exportStatus.includes('failed') || exportStatus.includes('error') ? 'text-destructive' : 'text-primary'
                )}>
                  {exportStatus}
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  )
}
