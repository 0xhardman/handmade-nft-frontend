export const IPFS_GATEWAYS = [
  'https://ipfs.io/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
  'https://gateway.pinata.cloud/ipfs/',
  'https://dweb.link/ipfs/'
]

export function convertIpfsToHttp(ipfsUrl: string, gatewayIndex: number = 0): string {
  if (!ipfsUrl) return ''
  
  if (ipfsUrl.startsWith('ipfs://')) {
    const hash = ipfsUrl.replace('ipfs://', '')
    return `${IPFS_GATEWAYS[gatewayIndex]}${hash}`
  }
  
  if (ipfsUrl.startsWith('/ipfs/')) {
    return `${IPFS_GATEWAYS[gatewayIndex]}${ipfsUrl.slice(6)}`
  }
  
  return ipfsUrl
}

export async function fetchFromIpfs<T = unknown>(ipfsUrl: string, timeout: number = 10000): Promise<T> {
  if (!ipfsUrl) {
    throw new Error('IPFS URL is required')
  }

  let lastError: Error | null = null

  for (let i = 0; i < IPFS_GATEWAYS.length; i++) {
    const httpUrl = convertIpfsToHttp(ipfsUrl, i)
    
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(httpUrl, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      console.warn(`Failed to fetch from gateway ${i + 1}/${IPFS_GATEWAYS.length}:`, lastError.message)
      
      if (i < IPFS_GATEWAYS.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
  }

  throw new Error(`Failed to fetch from IPFS after trying all gateways: ${lastError?.message}`)
}