export function ActionButtons() {
  return (
    <div className="flex flex-col items-center space-y-4">
      {/* 操作按钮 */}
      <div className="flex space-x-4">
        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Check Network
        </button>

        <button className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Mint
        </button>

        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Check Balance
        </button>
      </div>

      <div className="text-gray-500 text-sm">
        Please connect your wallet to interact with the contract
      </div>
    </div>
  )
}