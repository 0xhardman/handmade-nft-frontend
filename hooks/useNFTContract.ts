'use client'

import { useWriteContract, useReadContract, useAccount, useWaitForTransactionReceipt } from 'wagmi'
import { NFT_CONTRACT_ADDRESS, NFT_CONTRACT_ABI } from '../config/contract'
import { useEffect, useState } from 'react'

export function useMint() {
  const { writeContract, data: hash, isPending, isSuccess, error } = useWriteContract()
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  const mint = async () => {
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: 'mint',
    })
  }

  return {
    mint,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    isConfirmed,
    error,
  }
}

export function useNFTBalance() {
  const { address } = useAccount()
  
  const { data: balance, isLoading, refetch } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  })

  return {
    balance: balance ? Number(balance) : 0,
    isLoading,
    refetch,
  }
}

export function useCurrentSupply() {
  const { data: currentSupply, isLoading, refetch } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: 'currentTokenId',
  })

  return {
    currentSupply: currentSupply ? Number(currentSupply) : 0,
    isLoading,
    refetch,
  }
}

export function useMaxSupply() {
  const { data: maxSupply, isLoading } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: 'MAX_SUPPLY',
  })

  return {
    maxSupply: maxSupply ? Number(maxSupply) : 0,
    isLoading,
  }
}

export function useUserNFTs() {
  const { address } = useAccount()
  const { balance } = useNFTBalance()
  const [nfts, setNfts] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!address || balance === 0) {
      setNfts([])
      return
    }

    setIsLoading(true)
    // 这里需要遍历所有token来找到用户拥有的NFT
    // 简化实现：假设NFT ID从1开始递增
    const fetchUserNFTs = async () => {
      try {
        const { currentSupply } = useCurrentSupply()
        const userNFTs: number[] = []
        
        // 简化版本：只返回示例数据
        // 实际实现需要调用ownerOf函数来检查每个tokenId的所有者
        for (let i = 0; i < balance; i++) {
          userNFTs.push(i)
        }
        
        setNfts(userNFTs)
      } catch (error) {
        console.error('Error fetching user NFTs:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserNFTs()
  }, [address, balance])

  return {
    nfts,
    isLoading,
  }
}