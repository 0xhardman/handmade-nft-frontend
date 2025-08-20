import { Header } from '../components/Header'
import { NFTDisplay } from '../components/NFTDisplay'
import { ActionButtons } from '../components/ActionButtons'
import { UserNFTs } from '../components/UserNFTs'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col items-center space-y-12">
          {/* NFT展示区域 */}
          <NFTDisplay />
          
          {/* 操作按钮区域 */}
          <ActionButtons />
          
          {/* 用户NFT列表 */}
          <UserNFTs />
        </div>
      </main>
    </div>
  )
}
