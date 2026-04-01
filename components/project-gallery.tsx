import Image from 'next/image'

interface ProjectGalleryItem {
  id: string
  src: string
  alt: string
  caption: string | null
  order: number
}

interface ProjectGalleryProps {
  images: ProjectGalleryItem[]
}

/**
 * ProjectGallery component for displaying project images
 * Renders a responsive grid of images with captions
 * Server Component - uses next/image for optimized loading
 */
export function ProjectGallery({ images }: ProjectGalleryProps) {
  if (!images || images.length === 0) {
    return null
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {images.map((item) => (
        <div key={item.id} className="space-y-2">
          <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-900 border border-gray-800">
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {item.caption && (
            <p className="text-sm text-gray-400 text-center">{item.caption}</p>
          )}
        </div>
      ))}
    </div>
  )
}
