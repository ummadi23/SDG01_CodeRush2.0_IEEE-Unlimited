/**
 * API Manager - Coordinates between real APIs and fallback data
 * Implements graceful degradation: real data → cached data → demo data
 */

import { open311Client } from './open311.js'
import { osmClient } from './osm.js'

class APIManager {
  constructor() {
    this.mode = 'auto' // 'auto', 'real', 'demo'
    this.dataSource = 'pending' // 'real', 'cached', 'demo'
    this.listeners = new Set()
  }

  /**
   * Set data mode
   * @param {'auto'|'real'|'demo'} mode
   */
  setMode(mode) {
    this.mode = mode
    this.notifyListeners({ type: 'mode_change', mode })
  }

  /**
   * Get current data source status
   */
  getStatus() {
    return {
      mode: this.mode,
      dataSource: this.dataSource,
      open311: {
        endpoint: open311Client.baseURL,
        jurisdiction: open311Client.jurisdiction,
      },
    }
  }

  /**
   * Fetch complaints from all available sources
   * @param {Object} options - Filter options
   * @returns {Promise<Array>}
   */
  async getComplaints(options = {}) {
    try {
      // Try real API first
      if (this.mode === 'auto' || this.mode === 'real') {
        this.notifyListeners({ type: 'fetch_start', source: 'open311' })
        
        const realData = await open311Client.getServiceRequests({
          page: options.page || 1,
          per_page: options.limit || 50,
          status: options.status,
        })

        if (realData && realData.length > 0) {
          this.dataSource = 'real'
          this.notifyListeners({ 
            type: 'fetch_success', 
            source: 'open311',
            count: realData.length,
          })
          return realData
        }
      }

      // Fallback to demo data
      this.dataSource = 'demo'
      this.notifyListeners({ type: 'fetch_fallback', source: 'demo' })
      
      return this.getDemoComplaints()

    } catch (error) {
      console.error('API Manager error:', error)
      this.dataSource = 'demo'
      this.notifyListeners({ type: 'fetch_error', error: error.message })
      return this.getDemoComplaints()
    }
  }

  /**
   * Get ward boundaries
   * @param {string} city
   * @returns {Promise<Array>}
   */
  async getWards(city = 'Hyderabad') {
    try {
      if (this.mode === 'auto' || this.mode === 'real') {
        const wards = await osmClient.getWardBoundaries(city)
        if (wards && wards.length > 0 && !wards[0]._fallback) {
          this.notifyListeners({ 
            type: 'wards_loaded', 
            source: 'osm',
            count: wards.length,
          })
          return wards
        }
      }

      // Fallback
      this.notifyListeners({ type: 'wards_fallback' })
      return this.getDemoWards()

    } catch (error) {
      console.error('Ward fetch error:', error)
      return this.getDemoWards()
    }
  }

  /**
   * Geocode address
   * @param {string} address
   * @returns {Promise<Object>}
   */
  async geocode(address) {
    try {
      if (this.mode !== 'demo') {
        const result = await osmClient.geocode(address)
        if (result) return result
      }
      
      // Fallback - return approximate coordinates
      return {
        lat: 17.385 + (Math.random() - 0.5) * 0.1,
        lng: 78.486 + (Math.random() - 0.5) * 0.1,
        display_name: address,
        _fallback: true,
      }
    } catch (error) {
      console.error('Geocode error:', error)
      return null
    }
  }

  /**
   * Reverse geocode coordinates
   * @param {number} lat
   * @param {number} lng
   * @returns {Promise<Object>}
   */
  async reverseGeocode(lat, lng) {
    try {
      if (this.mode !== 'demo') {
        const result = await osmClient.reverseGeocode(lat, lng)
        if (result) return result
      }
      
      return {
        display_name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        ward: 'Ward ' + Math.floor(Math.random() * 5 + 1),
        _fallback: true,
      }
    } catch (error) {
      console.error('Reverse geocode error:', error)
      return null
    }
  }

  /**
   * Demo data for fallback (minimal seed)
   */
  getDemoComplaints() {
    const now = Date.now()
    const h = (n) => now - n * 3600000

    return [
      {
        id: 'demo-001',
        ticket_no: 'GS-D001',
        category: 'water',
        sub_category: 'No water supply',
        priority: 'critical',
        status: 'submitted',
        description: 'No water supply for 3 days in our area',
        lat: 17.385,
        lng: 78.486,
        address: 'Madhapur, Hyderabad',
        ward: 'Ward 1',
        zone_id: 'zone1',
        created_at: h(2),
        updated_at: h(2),
        dept_id: 'dept-water',
        channel: 'web',
        _source: 'demo',
      },
      {
        id: 'demo-002',
        ticket_no: 'GS-D002',
        category: 'sewage',
        sub_category: 'Overflow',
        priority: 'high',
        status: 'in_progress',
        description: 'Sewage overflow on main road',
        lat: 17.450,
        lng: 78.380,
        address: 'Banjara Hills, Hyderabad',
        ward: 'Ward 2',
        zone_id: 'zone2',
        created_at: h(24),
        updated_at: h(12),
        dept_id: 'dept-sewage',
        channel: 'mobile',
        _source: 'demo',
      },
      {
        id: 'demo-003',
        ticket_no: 'GS-D003',
        category: 'roads',
        sub_category: 'Pothole',
        priority: 'medium',
        status: 'resolved',
        description: 'Large pothole causing accidents',
        lat: 17.420,
        lng: 78.440,
        address: 'Jubilee Hills, Hyderabad',
        ward: 'Ward 3',
        zone_id: 'zone3',
        created_at: h(72),
        updated_at: h(1),
        dept_id: 'dept-roads',
        channel: 'web',
        _source: 'demo',
      },
    ]
  }

  getDemoWards() {
    return [
      { id: 'zone1', name: 'Zone 1 - Madhapur', nameTE: 'జోన్ 1 - మాధాపూర్', nameHI: 'क्षेत्र 1 - माधापुर', lat: 17.44, lng: 78.38, dept: 'dept-roads' },
      { id: 'zone2', name: 'Zone 2 - Banjara Hills', nameTE: 'జోన్ 2 - బంజారా హిల్స్', nameHI: 'क्षेत्र 2 - बंजारा हिल्स', lat: 17.42, lng: 78.44, dept: 'dept-water' },
      { id: 'zone3', name: 'Zone 3 - Jubilee Hills', nameTE: 'జోన్ 3 - జూబ్లీ హిల్స్', nameHI: 'क्षेत्र 3 - जुबली हिल्स', lat: 17.43, lng: 78.41, dept: 'dept-sewage' },
      { id: 'zone4', name: 'Zone 4 - Kukatpally', nameTE: 'జోన్ 4 - కూకట్‌పల్లి', nameHI: 'क्षेत्र 4 - कुकटपल्ली', lat: 17.49, lng: 78.39, dept: 'dept-sewage' },
      { id: 'zone5', name: 'Zone 5 - Secunderabad', nameTE: 'జోన్ 5 - సికింద్రాబాద్', nameHI: 'क्षेत्र 5 - सिकंदराबाद', lat: 17.44, lng: 78.50, dept: 'dept-electricity' },
    ]
  }

  /**
   * Event listeners for UI updates
   */
  subscribe(callback) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  notifyListeners(event) {
    this.listeners.forEach(cb => cb(event))
  }

  /**
   * Clear all caches
   */
  clearCache() {
    open311Client.clearCache()
    osmClient.clearCache()
    this.notifyListeners({ type: 'cache_cleared' })
  }
}

// Singleton instance
export const apiManager = new APIManager()

export default APIManager
