'use client'

import { useWriteContract, useReadContract, useAccount, useWaitForTransactionReceipt } from 'wagmi'
import { NFT_CONTRACT_ADDRESS, NFT_CONTRACT_ABI } from '../config/contract'
import { useEffect, useState } from 'react'
import { NFTData, NFTMetadata } from '../types/nft'
import { fetchFromIpfs, convertIpfsToHttp } from '../utils/ipfs'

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
  const { currentSupply } = useCurrentSupply()
  const [nfts, setNfts] = useState<NFTData[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!address || balance === 0 || currentSupply === 0) {
      setNfts([])
      return
    }

    setIsLoading(true)
    
    const fetchUserNFTs = async () => {
      try {
        const userNFTs: NFTData[] = []
        
        // 检查每个token ID是否属于用户
        for (let tokenId = 1; tokenId <= currentSupply; tokenId++) {
          try {
            // 使用viem的readContract功能检查owner
            const { readContract } = await import('viem/actions')
            const { createPublicClient, http } = await import('viem')
            const { sepolia } = await import('viem/chains')
            
            const publicClient = createPublicClient({
              chain: sepolia,
              transport: http(),
            })
            
            const owner = await readContract(publicClient, {
              address: NFT_CONTRACT_ADDRESS,
              abi: NFT_CONTRACT_ABI,
              functionName: 'ownerOf',
              args: [BigInt(tokenId)],
            }) as string
            
            if (owner.toLowerCase() === address.toLowerCase()) {
              // 获取tokenURI
              const tokenURI = await readContract(publicClient, {
                address: NFT_CONTRACT_ADDRESS,
                abi: NFT_CONTRACT_ABI,
                functionName: 'tokenURI',
                args: [BigInt(tokenId)],
              }) as string
              
              const nftData: NFTData = {
                tokenId,
                tokenURI,
                isLoading: true
              }
              
              userNFTs.push(nftData)
              setNfts([...userNFTs])
              
              // 异步加载metadata
              loadNFTMetadata(nftData, userNFTs, setNfts)
            }
          } catch (error) {
            console.warn(`Error checking token ${tokenId}:`, error)
          }
        }
        
        if (userNFTs.length === 0) {
          setNfts([])
        }
      } catch (error) {
        console.error('Error fetching user NFTs:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserNFTs()
  }, [address, balance, currentSupply])

  return {
    nfts,
    isLoading,
  }
}

async function loadNFTMetadata(
  nftData: NFTData, 
  allNFTs: NFTData[], 
  setNfts: React.Dispatch<React.SetStateAction<NFTData[]>>
) {
  try {
    const metadata = await fetchFromIpfs<NFTMetadata>(nftData.tokenURI)
    const imageUrl = metadata.image ? convertIpfsToHttp(metadata.image) : undefined
    
    const updatedNFT = {
      ...nftData,
      metadata,
      imageUrl,
      isLoading: false,
      hasError: false
    }
    
    const updatedNFTs = allNFTs.map(nft => 
      nft.tokenId === nftData.tokenId ? updatedNFT : nft
    )
    
    setNfts([...updatedNFTs])
  } catch (error) {
    console.error(`Error loading metadata for token ${nftData.tokenId}:`, error)
    
    const errorNFT = {
      ...nftData,
      isLoading: false,
      hasError: true
    }
    
    const updatedNFTs = allNFTs.map(nft => 
      nft.tokenId === nftData.tokenId ? errorNFT : nft
    )
    
    setNfts([...updatedNFTs])
  }
}