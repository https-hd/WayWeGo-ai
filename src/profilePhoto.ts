const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_DIMENSION = 512
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

/**
 * Read and resize a profile photo before it enters the persisted user store.
 * The result is a small local data URL, so uploads also work offline.
 */
export function compressProfilePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.has(file.type)) {
      reject(new Error('Choose a JPG, PNG, or WebP image.'))
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      reject(new Error('Choose an image smaller than 5 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read that image. Please try another file.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('This image format could not be opened. Try a JPG, PNG, or WebP file.'))
      image.onload = () => {
        const width = image.naturalWidth
        const height = image.naturalHeight
        if (!width || !height) {
          reject(new Error('This image has no readable dimensions.'))
          return
        }
        const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Your browser could not process this image.'))
          return
        }
        context.fillStyle = '#F8F4F3'
        context.fillRect(0, 0, canvas.width, canvas.height)
        try {
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          resolve(canvas.toDataURL('image/jpeg', 0.86))
        } catch {
          reject(new Error('This image could not be processed. Try another JPG, PNG, or WebP file.'))
        }
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
