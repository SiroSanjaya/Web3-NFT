'use client'

import { useState, useEffect } from 'react'
import { useNetwork, useSwitchNetwork } from 'wagmi'
import { motion } from 'framer-motion'
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

// Custom Polygon Amoy Testnet configuration
const polygonAmoy = {
  id: 80002,
  name: 'Polygon Amoy Testnet',
  network: 'polygon-amoy',
  nativeCurrency: {
    decimals: 18,
    name: 'MATIC',
    symbol: 'MATIC',
  },
  rpcUrls: {
    public: { http: ['https://rpc-amoy.polygon.technology'] },
    default: { http: ['https://rpc-amoy.polygon.technology'] },
  },
  blockExplorers: {
    etherscan: { name: 'PolygonScan', url: 'https://amoy.polygonscan.com' },
    default: { name: 'PolygonScan', url: 'https://amoy.polygonscan.com' },
  },
  testnet: true,
}

// Localhost chain (Hardhat)
const localhost = {
  id: 1337,
  name: 'Localhost 8545',
  network: 'localhost',
  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    public: { http: ['http://127.0.0.1:8545'] },
    default: { http: ['http://127.0.0.1:8545'] },
  },
  testnet: true,
}

export default function NetworkSwitcher() {
  const { chain } = useNetwork()
  const { switchNetwork, isLoading, pendingChainId } = useSwitchNetwork()
  const [showInstructions, setShowInstructions] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const supportedNetworkIds = [polygonAmoy.id, localhost.id]
  const isSupportedNetwork = supportedNetworkIds.includes(chain?.id ?? -1)

  const addPolygonAmoyToMetaMask = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        await (window as any).ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x13882', // 80002 in hex
              chainName: 'Polygon Amoy Testnet',
              nativeCurrency: {
                name: 'MATIC',
                symbol: 'MATIC',
                decimals: 18,
              },
              rpcUrls: ['https://rpc-amoy.polygon.technology'],
              blockExplorerUrls: ['https://amoy.polygonscan.com'],
            },
          ],
        })
      } catch (error) {
        console.error('Error adding network:', error)
      }
    }
  }

  const addLocalhostToMetaMask = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        await (window as any).ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x539', // 1337
              chainName: 'Localhost 8545',
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['http://127.0.0.1:8545'],
              blockExplorerUrls: [],
            },
          ],
        })
      } catch (error) {
        console.error('Error adding localhost network:', error)
      }
    }
  }

  // Don't render anything until client-side
  if (!mounted) {
    return (
      <div className="flex items-center space-x-2 text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
        <div className="h-5 w-5 bg-gray-300 rounded animate-pulse"></div>
        <span className="text-sm font-medium">Loading network status...</span>
      </div>
    )
  }

  if (isSupportedNetwork) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg"
      >
        <CheckCircleIcon className="h-5 w-5" />
        <span className="text-sm font-medium">Connected to {chain?.name || 'Unknown network'}</span>
      </motion.div>
    )
  }

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-lg"
      >
        <ExclamationTriangleIcon className="h-5 w-5" />
        <span className="text-sm font-medium">Please switch to Polygon Amoy or Localhost</span>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-2">
        {switchNetwork && (
          <button
            onClick={() => switchNetwork(polygonAmoy.id)}
            disabled={isLoading}
            className="btn-primary flex items-center justify-center space-x-2"
          >
            {isLoading && pendingChainId === polygonAmoy.id ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : null}
            <span>Switch to Polygon Amoy</span>
          </button>
        )}

        {switchNetwork && (
          <button
            onClick={() => switchNetwork(localhost.id)}
            disabled={isLoading}
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            {isLoading && pendingChainId === localhost.id ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : null}
            <span>Switch to Localhost</span>
          </button>
        )}

        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="btn-secondary"
        >
          Manual Instructions
        </button>

        <button
          onClick={addPolygonAmoyToMetaMask}
          className="btn-secondary"
        >
          Add to MetaMask
        </button>

        <button
          onClick={addLocalhostToMetaMask}
          className="btn-secondary"
        >
          Add Localhost
        </button>
      </div>

      {showInstructions && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-gray-50 p-4 rounded-lg space-y-2"
        >
          <h4 className="font-semibold text-gray-900">Manual Network Addition:</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Open MetaMask</li>
            <li>Click on the network dropdown (top of the extension)</li>
            <li>Click &quot;Add Network&quot;</li>
            <li>Fill in the following details:</li>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li><strong>Network Name:</strong> Polygon Amoy Testnet</li>
              <li><strong>New RPC URL:</strong> https://rpc-amoy.polygon.technology</li>
              <li><strong>Chain ID:</strong> 80002</li>
              <li><strong>Currency Symbol:</strong> MATIC</li>
              <li><strong>Block Explorer URL:</strong> https://amoy.polygonscan.com</li>
            </ul>
            <li>Click &quot;Save&quot;</li>
          </ol>

          <div className="mt-4">
            <h5 className="font-semibold text-gray-900">Localhost (Hardhat)</h5>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm text-gray-700">
              <li><strong>Network Name:</strong> Localhost 8545</li>
              <li><strong>New RPC URL:</strong> http://127.0.0.1:8545</li>
              <li><strong>Chain ID:</strong> 1337</li>
              <li><strong>Currency Symbol:</strong> ETH</li>
            </ul>
          </div>
        </motion.div>
      )}
    </div>
  )
}
