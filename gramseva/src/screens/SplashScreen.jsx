import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

export default function SplashScreen() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/language')
    }, 2000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gov-primary-700 via-gov-primary-600 to-gov-primary-500 flex items-center justify-center p-4">
      <div className="text-center animate-fade-in">
        {/* Government Emblem Placeholder */}
        <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-full flex items-center justify-center shadow-gov-xl">
          <Icon name="shield" size={48} className="text-gov-primary-600" aria-hidden="true" />
        </div>

        {/* App Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
          GramSeva
        </h1>
        
        {/* Subtitle - Multilingual */}
        <p className="text-lg text-white text-opacity-90 mb-2 font-medium">
          Community Redressal Platform
        </p>
        
        <div className="space-y-1 text-sm text-white text-opacity-80">
          <p className="font-medium">మీ సమస్య, మా బాధ్యత</p>
          <p className="font-medium">आपकी आवाज़, हमारी जिम्मेदारी</p>
        </div>

        {/* Loading Indicator */}
        <div className="mt-12 flex justify-center">
          <div className="spinner border-white border-opacity-30"></div>
        </div>

        {/* Government Footer */}
        <div className="mt-16 text-white text-opacity-70 text-xs">
          <p className="font-semibold mb-1">Government of India</p>
          <p>Ministry of Urban Affairs</p>
          <p className="mt-3">Digital India Initiative</p>
        </div>
      </div>
    </div>
  )
}
