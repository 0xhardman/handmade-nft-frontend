'use client'

import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { sepolia } from 'viem/chains'
import { useMint, useNFTBalance, useCurrentSupply } from '../hooks/useNFTContract'
import { useState, useEffect } from 'react'

export function ActionButtons() {
  const { address, isConnected, chainId } = useAccount()
  const { switchChain } = useSwitchChain()
  const { mint, hash, isPending, isConfirming, isConfirmed, error } = useMint()
  const { balance, refetch: refetchBalance } = useNFTBalance()
  const { refetch: refetchSupply } = useCurrentSupply()
  const [showBalance, setShowBalance] = useState(false)
  
  // 当交易确认后，刷新余额和供应量数据
  useEffect(() => {
    if (isConfirmed) {
      refetchBalance()
      refetchSupply()
    }
  }, [isConfirmed, refetchBalance, refetchSupply])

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
          disabled={isPending || isConfirming || !isConnected || !isOnSepolia}
          className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isPending 
            ? 'Confirm in wallet...' 
            : isConfirming 
            ? 'Confirming...' 
            : 'Mint'}
        </button>

        <button
          onClick={handleCheckBalance}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Check Balance
        </button>
      </div>

      {/* 状态显示 */}
      {isPending && (
        <div className="text-blue-600 font-medium">
          🔄 Please confirm the transaction in your wallet...
        </div>
      )}
      
      {isConfirming && (
        <div className="text-yellow-600 font-medium">
          ⏳ Waiting for transaction confirmation...
          {hash && (
            <div className="text-xs mt-1">
              <a
                href={`https://sepolia.etherscan.io/tx/${hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-yellow-700"
              >
                View on Etherscan
              </a>
            </div>
          )}
        </div>
      )}
      
      {isConfirmed && (
        <div className="text-green-600 font-medium">
          ✅ NFT minted successfully!
          {hash && (
            <div className="text-xs mt-1">
              <a
                href={`https://sepolia.etherscan.io/tx/${hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-green-700"
              >
                View on Etherscan
              </a>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="text-red-600 font-medium">
          ❌ Transaction failed: {error.message}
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