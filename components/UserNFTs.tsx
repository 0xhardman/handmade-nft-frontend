'use client'

import { useAccount } from 'wagmi'
import { useUserNFTs } from '../hooks/useNFTContract'
import { useState } from 'react'
import { NFTData } from '../types/nft'
import Image from 'next/image'

export function UserNFTs() {
  const { isConnected } = useAccount()
  const { nfts, isLoading } = useUserNFTs()

  if (!isConnected) {
    return null
  }

  return (
    <div className="w-full max-w-4xl">
      <h2 className="text-xl font-bold text-gray-900 mb-4">My NFTs ({nfts.length})</h2>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-pulse text-gray-500">Loading your NFTs...</div>
        </div>
      ) : nfts.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          You don&apos;t own any NFTs yet. Mint your first one!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.map((nft) => (
            <NFTCard key={nft.tokenId} nft={nft} />
          ))}
        </div>
      )}
    </div>
  )
}

function NFTCard({ nft }: { nft: NFTData }) {
  const [imageLoading, setImageLoading] = useState(true)
  const [imageError, setImageError] = useState(false)

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
      {/* NFT Image */}
      <div className="aspect-square bg-gray-100 relative">
        {nft.isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : nft.hasError || !nft.imageUrl ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
            <div className="text-center">
              <div className="text-4xl mb-2">🖼️</div>
              <div className="text-xs text-gray-500">Image not available</div>
            </div>
          </div>
        ) : (
          <>
            {imageLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Loading image...</div>
              </div>
            )}
            {!imageError && (
              <Image
                src={nft.imageUrl}
                alt={nft.metadata?.name || `NFT #${nft.tokenId}`}
                fill
                className={`object-cover ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                onLoad={() => setImageLoading(false)}
                onError={() => {
                  setImageError(true)
                  setImageLoading(false)
                }}
                unoptimized
              />
            )}
            {imageError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                <div className="text-center">
                  <div className="text-4xl mb-2">❌</div>
                  <div className="text-xs text-gray-500">Failed to load</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* NFT Info */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg truncate">
            {nft.metadata?.name || `NFT #${nft.tokenId}`}
          </h3>
          <span className="text-sm text-gray-500 ml-2">#{nft.tokenId}</span>
        </div>

        {nft.metadata?.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {nft.metadata.description}
          </p>
        )}

        {nft.metadata?.attributes && nft.metadata.attributes.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-700">Attributes:</h4>
            <div className="flex flex-wrap gap-1">
              {nft.metadata.attributes.slice(0, 4).map((attr, index) => (
                <div
                  key={index}
                  className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                >
                  {attr.trait_type}: {attr.value}
                </div>
              ))}
              {nft.metadata.attributes.length > 4 && (
                <div className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                  +{nft.metadata.attributes.length - 4} more
                </div>
              )}
            </div>
          </div>
        )}

        {nft.isLoading && (
          <div className="mt-3 text-xs text-gray-500 animate-pulse">
            Loading metadata...
          </div>
        )}
      </div>
    </div>
  )
}