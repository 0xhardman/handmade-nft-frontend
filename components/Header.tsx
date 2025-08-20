'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'

export function Header() {
  return (
    <header className="flex justify-between items-center p-6 border-b border-gray-200">
      <h1 className="text-2xl font-bold text-gray-900">HandMade NFT</h1>
      <ConnectButton />
    </header>
  )
}