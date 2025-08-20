export interface NFTAttribute {
  trait_type: string
  value: string
}

export interface NFTMetadata {
  name: string
  description: string
  image: string
  attributes?: NFTAttribute[]
}

export interface NFTData {
  tokenId: number
  tokenURI: string
  metadata?: NFTMetadata
  imageUrl?: string
  isLoading?: boolean
  hasError?: boolean
}