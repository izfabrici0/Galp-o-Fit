'use client'

import { useState, useCallback, useRef } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'motion/react'
import {
  Upload,
  X,
  Check,
  ImagePlus,
  Loader2,
  Sparkles,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CLOTHING_CATEGORIES,
  CLOTHING_STYLES,
  CLOTHING_SEASONS,
} from '@/types'
import * as clothesService from '@/services/clothes'
import type { Clothing } from '@/types'

interface ClothingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clothing?: Clothing | null
  ownerId: string
  onSuccess?: (clothing: Clothing) => void
}

export function ClothingForm({
  open,
  onOpenChange,
  clothing,
  ownerId,
  onSuccess,
}: ClothingFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(clothing?.name ?? '')
  const [category, setCategory] = useState(clothing?.category ?? '')
  const [color, setColor] = useState(clothing?.color ?? '#3B82F6')
  const [brand, setBrand] = useState(clothing?.brand ?? '')
  const [description, setDescription] = useState(clothing?.description ?? '')
  
  // Premium Fields
  const [style, setStyle] = useState(clothing?.style ?? '')
  const [formality, setFormality] = useState(clothing?.formality ?? 5)
  const [season, setSeason] = useState(clothing?.season ?? 'Todas')
  const [confidence, setConfidence] = useState(clothing?.confidence ?? 0)

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(clothing?.image_url ?? null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  // Web search states
  const [imageSource, setImageSource] = useState<'upload' | 'web'>(
    clothing?.image_url?.startsWith('http') && !clothing.image_url.includes('supabase') ? 'web' : 'upload'
  )
  const [webImageUrl, setWebImageUrl] = useState<string | null>(
    clothing?.image_url?.startsWith('http') && !clothing.image_url.includes('supabase') ? clothing.image_url : null
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{ id: string; url: string; thumb: string; alt: string; photographer: string }[]>([])
  const [searching, setSearching] = useState(false)

  const handleWebSearch = async () => {
    const query = searchQuery.trim() || name || category || 'clothing'
    setSearching(true)
    try {
      const res = await fetch(`/api/search-images?query=${encodeURIComponent(query)}`)
      if (!res.ok) throw new Error('Search failed')
      const data = await res.json()
      if (data.photos) {
        setSearchResults(data.photos)
        if (data.warning) {
          toast(data.warning)
        }
      } else {
        toast.error('Nenhuma imagem encontrada.')
      }
    } catch (error) {
      console.error(error)
      toast.error('Erro ao buscar imagens.')
    } finally {
      setSearching(false)
    }
  }

  const isEditing = !!clothing

  const resetForm = useCallback(() => {
    setName('')
    setCategory('')
    setColor('#3B82F6')
    setBrand('')
    setDescription('')
    setStyle('')
    setFormality(5)
    setSeason('Todas')
    setConfidence(0)
    setFile(null)
    setPreview(null)
    setSuccess(false)

    // Reset web search states
    setImageSource('upload')
    setWebImageUrl(null)
    setSearchQuery('')
    setSearchResults([])
  }, [])

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) return
    setFile(selectedFile)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(selectedFile)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !category) return

    setLoading(true)
    try {
      let imageUrl = clothing?.image_url ?? null

      // Set imageUrl based on selected source
      if (imageSource === 'upload' && file) {
        imageUrl = await clothesService.uploadClothingImage(file)
      } else if (imageSource === 'web' && webImageUrl) {
        imageUrl = webImageUrl
      } else if (!preview) {
        imageUrl = null
      }

      let result: Clothing

      if (isEditing && clothing) {
        result = await clothesService.updateClothing(clothing.id, {
          name: name.trim(),
          category,
          color,
          brand: brand.trim() || null,
          description: description.trim() || null,
          image_url: imageUrl,
          style: style || null,
          formality,
          season,
          confidence,
        })
      } else {
        result = await clothesService.addClothing({
          name: name.trim(),
          category,
          color,
          brand: brand.trim() || null,
          description: description.trim() || null,
          image_url: imageUrl,
          model_3d_url: null,
          owner_id: ownerId,
          style: style || null,
          formality,
          season,
          confidence,
        })
      }

      setSuccess(true)
      onSuccess?.(result)

      setTimeout(() => {
        onOpenChange(false)
        resetForm()
      }, 1200)
    } catch (err) {
      console.error('Error saving clothing:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value)
        if (!value) resetForm()
      }}
    >
      <DialogContent className="glass max-h-[90vh] overflow-y-auto border-glass-border bg-graphite sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-ice-white">
            {isEditing ? 'Editar roupa' : 'Adicionar roupa'}
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center justify-center py-12"
            >
              <motion.div
                className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
              >
                <Check className="h-8 w-8 text-green-500" />
              </motion.div>
              <motion.p
                className="mt-4 text-sm text-ice-muted"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {isEditing ? 'Roupa atualizada!' : 'Roupa adicionada!'}
              </motion.p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              className="space-y-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Image Section */}
              <div className="space-y-3">
                <Label className="block text-xs text-ice-muted">
                  Imagem da Roupa
                </Label>

                {preview ? (
                  // Image Preview State
                  <div className="relative h-[220px] w-full overflow-hidden rounded-xl border border-glass-border bg-graphite-light">
                    <Image
                      src={preview}
                      alt="Preview da roupa"
                      fill
                      className="object-cover"
                      unoptimized={preview.startsWith('http')}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null)
                        setPreview(null)
                        setWebImageUrl(null)
                      }}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 shadow-lg"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    {imageSource === 'web' && (
                      <div className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur-sm">
                        Imagem da Web
                      </div>
                    )}
                  </div>
                ) : (
                  // Selector & Selection Input State
                  <div className="space-y-3">
                    {/* Tab Selector */}
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-graphite-light p-1 border border-glass-border">
                      <button
                        type="button"
                        onClick={() => setImageSource('upload')}
                        className={`py-2 text-xs font-medium rounded-lg transition-all ${
                          imageSource === 'upload'
                            ? 'bg-electric-blue text-white shadow-sm'
                            : 'text-ice-muted hover:text-ice-white'
                        }`}
                      >
                        Upload de Arquivo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageSource('web')
                          // Automatically trigger a search with name/category if search results are empty
                          if (searchResults.length === 0) {
                            setTimeout(() => handleWebSearch(), 50)
                          }
                        }}
                        className={`py-2 text-xs font-medium rounded-lg transition-all ${
                          imageSource === 'web'
                            ? 'bg-electric-blue text-white shadow-sm'
                            : 'text-ice-muted hover:text-ice-white'
                        }`}
                      >
                        Pesquisar na Web
                      </button>
                    </div>

                    {/* Tab Contents */}
                    {imageSource === 'upload' ? (
                      // Drag & Drop Upload Tab
                      <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative flex min-h-[180px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
                          dragActive
                            ? 'border-electric-blue bg-electric-blue/5'
                            : 'border-glass-border hover:border-glass-border-hover'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2 py-6 text-center">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-graphite-light">
                            <ImagePlus className="h-5 w-5 text-ice-muted" />
                          </div>
                          <div>
                            <p className="text-xs text-ice-muted">
                              Arraste uma imagem ou{' '}
                              <span className="text-electric-blue font-medium">selecione do dispositivo</span>
                            </p>
                            <p className="mt-1 text-[10px] text-ice-muted/50">
                              PNG, JPG ou WEBP
                            </p>
                          </div>
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleFileSelect(e.target.files[0])
                          }}
                        />
                      </div>
                    ) : (
                      // Web Image Search Tab
                      <div className="space-y-3">
                        {/* Search Input Bar - Responsive Layout */}
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ice-muted" />
                            <Input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Buscar modelo, ex: camisa polo preta..."
                              className="pl-9 border-glass-border bg-graphite-light text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue/50 text-xs h-9"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleWebSearch()
                                }
                              }}
                            />
                          </div>
                          <Button
                            type="button"
                            onClick={() => handleWebSearch()}
                            disabled={searching}
                            className="bg-electric-blue hover:bg-electric-dim text-white text-xs px-4 h-9"
                          >
                            {searching ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Buscar'}
                          </Button>
                        </div>

                        {/* Search Results Grid - Responsive Grid */}
                        {searching ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 py-6">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                              <div key={i} className="aspect-square rounded-lg bg-graphite-light animate-pulse border border-glass-border" />
                            ))}
                          </div>
                        ) : searchResults.length > 0 ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                            {searchResults.map((photo) => (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => {
                                  setWebImageUrl(photo.url)
                                  setPreview(photo.url)
                                }}
                                className="relative aspect-square rounded-lg overflow-hidden border border-glass-border bg-graphite hover:border-electric-blue transition-all group"
                              >
                                <Image
                                  src={photo.thumb}
                                  alt={photo.alt}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                                  sizes="80px"
                                  unoptimized
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1 justify-center">
                                  <span className="text-[8px] text-white/90 truncate max-w-full">
                                    by {photo.photographer}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 rounded-lg bg-graphite-light/20 border border-dashed border-glass-border">
                            <p className="text-xs text-ice-muted">Busque por roupas acima para ver resultados.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* AI Analysis Section */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="space-y-1"
              >
                <Button
                  type="button"
                  variant="secondary"
                  disabled={analyzing || loading || !preview}
                  onClick={async () => {
                    if (!preview) {
                      toast.error('Adicione uma foto primeiro para a IA analisar.')
                      return
                    }

                    setAnalyzing(true)
                    try {
                      let res;
                      if (file) {
                        const formData = new FormData()
                        formData.append('image', file)

                        res = await fetch('/api/analyze-clothing', {
                          method: 'POST',
                          body: formData,
                        })
                      } else if (webImageUrl) {
                        res = await fetch('/api/analyze-clothing', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ imageUrl: webImageUrl }),
                        })
                      } else {
                        // Fallback if editing an existing photo from the DB
                        res = await fetch('/api/analyze-clothing', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ imageUrl: preview }),
                        })
                      }

                      const data = await res.json()

                      if (!res.ok) {
                        throw new Error(data.error || 'Erro na análise')
                      }

                      if (data.name) setName(data.name)
                      if (data.category) setCategory(data.category)
                      if (data.color) setColor(data.color)
                      if (data.description) setDescription(data.description)
                      if (data.style) setStyle(data.style)
                      if (data.formality) setFormality(data.formality)
                      if (data.season) setSeason(data.season)
                      if (data.confidence) setConfidence(data.confidence)

                      toast.success('Campos preenchidos pela IA!')
                    } catch (err) {
                      toast.error(
                        err instanceof Error ? err.message : 'Erro ao analisar com IA.'
                      )
                    } finally {
                      setAnalyzing(false)
                    }
                  }}
                  className="w-full gap-2 border border-electric-blue/20 bg-electric-blue/5 text-electric-blue hover:bg-electric-blue/10 hover:text-electric-blue disabled:opacity-40"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analisando com IA...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analisar com IA
                    </>
                  )}
                </Button>
                {!preview && (
                  <p className="text-center text-[10px] text-ice-muted/50">
                    Selecione ou envie uma imagem primeiro para ativar a análise
                  </p>
                )}
              </motion.div>

              {/* Name */}
              <div>
                <Label htmlFor="name" className="mb-2 block text-xs text-ice-muted">
                  Nome *
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Camiseta Preta Básica"
                  required
                  className="border-glass-border bg-graphite-light text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue/50"
                />
              </div>

              {/* Category */}
              <div>
                <Label className="mb-2 block text-xs text-ice-muted">
                  Categoria *
                </Label>
                <Select value={category} onValueChange={(val) => setCategory(val || '')} required>
                  <SelectTrigger className="border-glass-border bg-graphite-light text-ice-white">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent className="border-glass-border bg-graphite">
                    {CLOTHING_CATEGORIES.map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="text-ice-white focus:bg-graphite-light focus:text-ice-white"
                      >
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Color */}
              <div>
                <Label htmlFor="color" className="mb-2 block text-xs text-ice-muted">
                  Cor
                </Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 w-10 cursor-pointer rounded-lg border border-glass-border bg-transparent"
                  />
                  <Input
                    id="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="#3B82F6"
                    className="flex-1 border-glass-border bg-graphite-light text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Style */}
                <div>
                  <Label className="mb-2 block text-xs text-ice-muted">
                    Estilo
                  </Label>
                  <Select value={style} onValueChange={(val) => setStyle(val || '')}>
                    <SelectTrigger className="border-glass-border bg-graphite-light text-ice-white">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent className="border-glass-border bg-graphite">
                      {CLOTHING_STYLES.map((st) => (
                        <SelectItem
                          key={st}
                          value={st}
                          className="text-ice-white focus:bg-graphite-light focus:text-ice-white"
                        >
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Season */}
                <div>
                  <Label className="mb-2 block text-xs text-ice-muted">
                    Estação
                  </Label>
                  <Select value={season} onValueChange={(val) => setSeason(val || '')}>
                    <SelectTrigger className="border-glass-border bg-graphite-light text-ice-white">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent className="border-glass-border bg-graphite">
                      {CLOTHING_SEASONS.map((s) => (
                        <SelectItem
                          key={s}
                          value={s}
                          className="text-ice-white focus:bg-graphite-light focus:text-ice-white"
                        >
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Formality */}
                <div>
                  <Label className="mb-2 flex items-center justify-between text-xs text-ice-muted">
                    <span>Formalidade (1 a 10)</span>
                    <span className="text-electric-blue">{formality}</span>
                  </Label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formality}
                    onChange={(e) => setFormality(parseInt(e.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-graphite-light accent-electric-blue"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-ice-muted/50">
                    <span>Casual</span>
                    <span>Social</span>
                  </div>
                </div>

                {/* Confidence (Read only) */}
                {confidence > 0 && (
                  <div>
                    <Label className="mb-2 block text-xs text-ice-muted">
                      Certeza da IA
                    </Label>
                    <div className="flex h-10 w-full items-center justify-between rounded-md border border-glass-border bg-graphite-light px-3 text-sm text-ice-white">
                      <div className="h-2 w-full flex-1 overflow-hidden rounded-full bg-graphite">
                        <div 
                          className="h-full bg-green-500 transition-all" 
                          style={{ width: `${confidence}%` }}
                        />
                      </div>
                      <span className="ml-3 font-mono text-xs">{confidence}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Brand */}
              <div>
                <Label htmlFor="brand" className="mb-2 block text-xs text-ice-muted">
                  Marca (opcional)
                </Label>
                <Input
                  id="brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ex: Nike"
                  className="border-glass-border bg-graphite-light text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue/50"
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" className="mb-2 block text-xs text-ice-muted">
                  Descrição (opcional)
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detalhes adicionais..."
                  rows={3}
                  className="border-glass-border bg-graphite-light text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue/50"
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading || !name.trim() || !category}
                className="w-full gap-2 bg-electric-blue font-medium text-white hover:bg-electric-dim disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {file ? 'Enviando imagem...' : 'Salvando...'}
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    {isEditing ? 'Salvar alterações' : 'Adicionar roupa'}
                  </>
                )}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}
