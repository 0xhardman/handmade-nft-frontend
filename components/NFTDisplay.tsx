export function NFTDisplay() {
  return (
    <div className="flex flex-col items-center space-y-6">
      {/* NFT预览图 */}
      <div className="w-80 h-80 border-2 border-gray-300 rounded-xl flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-lg">NFT Preview</div>
      </div>
      
      {/* 供应量信息 */}
      <div className="text-center">
        <div className="text-sm text-gray-600 mb-1">Current Supply</div>
        <div className="text-2xl font-bold text-gray-900">
          0 / 100
        </div>
      </div>
    </div>
  )
}