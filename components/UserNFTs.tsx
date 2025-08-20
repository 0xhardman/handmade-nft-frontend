'use client'

import { useAccount } from 'wagmi'
import { useUserNFTs, useNFTBalance } from '../hooks/useNFTContract'

export function UserNFTs() {
  const { isConnected } = useAccount()
  const { balance } = useNFTBalance()
  const { nfts, isLoading } = useUserNFTs()

  if (!isConnected) {
    return null
  }

  return (
    <div className="w-full max-w-2xl">
      <h2 className="text-xl font-bold text-gray-900 mb-4">My NFT</h2>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-pulse text-gray-500">Loading your NFTs...</div>
        </div>
      ) : balance === 0 ? (
        <div className="text-center py-8 text-gray-500">
          You don&apos;t own any NFTs yet. Mint your first one!
        </div>
      ) : (
        <div className="flex space-x-4">
          {Array.from({ length: Math.min(balance, 3) }, (_, index) => (
            <div
              key={index}
              className="w-24 h-24 border-2 border-gray-300 rounded-lg flex items-center justify-center bg-gray-50"
            >
              <div className="text-xs text-gray-600 font-medium">
                #{index}
              </div>
            </div>
          ))}

          {balance > 3 && (
            <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
              <div className="text-xs text-gray-500">
                +{balance - 3}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}