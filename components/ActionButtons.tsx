'use client'

import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { sepolia } from 'viem/chains'
import { useMint, useNFTBalance } from '../hooks/useNFTContract'
import { useState } from 'react'

export function ActionButtons() {
  const { address, isConnected, chainId } = useAccount()
  const { switchChain } = useSwitchChain()
  const { mint, isPending, isSuccess } = useMint()
  const { balance, refetch: refetchBalance } = useNFTBalance()
  const [showBalance, setShowBalance] = useState(false)

  const isOnSepolia = chainId === sepolia.id

  const handleCheckNetwork = () => {
    if (!isConnected) {
      alert('Please connect your wallet first')
      return
    }

    if (isOnSepolia) {
      alert('✅ You are on Sepolia testnet!')
    } else {
      switchChain({ chainId: sepolia.id })
    }
  }

  const handleMint = () => {
    if (!isConnected) {
      alert('Please connect your wallet first')
      return
    }

    if (!isOnSepolia) {
      alert('Please switch to Sepolia testnet first')
      return
    }

    mint()
  }

  const handleCheckBalance = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first')
      return
    }

    await refetchBalance()
    setShowBalance(true)
    setTimeout(() => setShowBalance(false), 3000)
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* 操作按钮 */}
      <div className="flex space-x-4">
        <button
          onClick={handleCheckNetwork}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Check Network
        </button>

        <button
          onClick={handleMint}
          disabled={isPending || !isConnected || !isOnSepolia}
          className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Minting...' : 'Mint'}
        </button>

        <button
          onClick={handleCheckBalance}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Check Balance
        </button>
      </div>

      {/* 状态显示 */}
      {isSuccess && (
        <div className="text-green-600 font-medium">
          ✅ NFT minted successfully!
        </div>
      )}

      {showBalance && (
        <div className="text-blue-600 font-medium">
          Your balance: {balance} NFTs
        </div>
      )}

      {!isConnected && (
        <div className="text-gray-500 text-sm">
          Please connect your wallet to interact with the contract
        </div>
      )}

      {isConnected && !isOnSepolia && (
        <div className="text-orange-600 text-sm">
          ⚠️ Please switch to Sepolia testnet
        </div>
      )}
    </div>
  )
}