import { useState } from 'react'

export function ProductImage({ src, name }: { src: string; name: string }) {
  const [failedSource, setFailedSource] = useState<string | null>(null)

  return (
    <div className="product-image-wrap">
      {src && failedSource !== src ? (
        <img src={src} alt={name} onError={() => setFailedSource(src)} />
      ) : (
        <div className="product-image-placeholder" role="img" aria-label="Изображение недоступно">▧</div>
      )}
    </div>
  )
}
