/**
 * OpenStreetMap Overpass API Client
 * Fetch real ward/zone boundaries, landmarks, civic infrastructure
 * 
 * Overpass API docs: https://wiki.openstreetmap.org/wiki/Overpass_API
 * Overpass Turbo (query builder): https://overpass-turbo.eu/
 */

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

class OSMClient {
  constructor() {
    this.endpoint = OVERPASS_ENDPOINTS[0]
    this.cache = new Map()
    this.cacheExpiry = 60 * 60 * 1000 // 1 hour (ward boundaries don't change often)
  }

  /**
   * Get administrative boundaries (wards/zones) for a city
   * @param {string} cityName - City name (e.g., "Hyderabad", "Bengaluru")
   * @param {number} adminLevel - Admin level (10 = ward in India)
   * @returns {Promise<Array>}
   */
  async getWardBoundaries(cityName, adminLevel = 10) {
    const cacheKey = `wards_${cityName}_${adminLevel}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      // Overpass QL query for ward boundaries
      const query = `
        [out:json][timeout:25];
        area["name"="${cityName}"]->.city;
        (
          relation["boundary"="administrative"]["admin_level"="${adminLevel}"](area.city);
        );
        out geom;
      `

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      })

      if (!response.ok) {
        throw new Error(`OSM API error: ${response.status}`)
      }

      const data = await response.json()
      const normalized = this.normalizeWards(data.elements)
      
      this.setCache(cacheKey, normalized)
      return normalized

    } catch (error) {
      console.error('OSM Overpass API error:', error)
      return this.getFallbackWards(cityName)
    }
  }

  /**
   * Get civic infrastructure (government offices, hospitals, etc.)
   * @param {Object} bbox - Bounding box {south, west, north, east}
   * @returns {Promise<Array>}
   */
  async getCivicInfrastructure(bbox) {
    const cacheKey = `civic_${JSON.stringify(bbox)}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const { south, west, north, east } = bbox
      
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"~"townhall|community_centre|social_facility"](${south},${west},${north},${east});
          node["office"="government"](${south},${west},${north},${east});
          node["amenity"="hospital"](${south},${west},${north},${east});
        );
        out body;
      `

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      })

      if (!response.ok) {
        throw new Error(`OSM API error: ${response.status}`)
      }

      const data = await response.json()
      const normalized = this.normalizePOIs(data.elements)
      
      this.setCache(cacheKey, normalized)
      return normalized

    } catch (error) {
      console.error('OSM Infrastructure API error:', error)
      return []
    }
  }

  /**
   * Geocode address to coordinates
   * Uses Nominatim (OSM's geocoding service)
   * @param {string} address
   * @returns {Promise<Object>}
   */
  async geocode(address) {
    const cacheKey = `geocode_${address}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'GramSeva/1.0', // Nominatim requires User-Agent
        },
      })

      if (!response.ok) {
        throw new Error(`Nominatim error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.length === 0) {
        return null
      }

      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        display_name: data[0].display_name,
        boundingbox: data[0].boundingbox,
      }
      
      this.setCache(cacheKey, result)
      return result

    } catch (error) {
      console.error('Geocoding error:', error)
      return null
    }
  }

  /**
   * Reverse geocode coordinates to address
   * @param {number} lat
   * @param {number} lng
   * @returns {Promise<Object>}
   */
  async reverseGeocode(lat, lng) {
    const cacheKey = `reverse_${lat}_${lng}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'GramSeva/1.0',
        },
      })

      if (!response.ok) {
        throw new Error(`Nominatim reverse error: ${response.status}`)
      }

      const data = await response.json()
      
      const result = {
        display_name: data.display_name,
        address: data.address,
        ward: data.address?.suburb || data.address?.neighbourhood || 'Unknown Ward',
      }
      
      this.setCache(cacheKey, result)
      return result

    } catch (error) {
      console.error('Reverse geocoding error:', error)
      return null
    }
  }

  /**
   * Normalize OSM ward data to GramSeva format
   */
  normalizeWards(elements) {
    return elements.map(ward => ({
      id: `ward-${ward.id}`,
      osm_id: ward.id,
      name: ward.tags?.name || `Ward ${ward.id}`,
      nameTE: ward.tags?.['name:te'] || ward.tags?.name,
      nameHI: ward.tags?.['name:hi'] || ward.tags?.name,
      admin_level: ward.tags?.admin_level,
      geometry: ward.geometry || ward.bounds,
      bounds: ward.bounds,
      center: this.calculateCenter(ward.geometry || []),
    }))
  }

  /**
   * Normalize POIs
   */
  normalizePOIs(elements) {
    return elements.map(poi => ({
      id: `poi-${poi.id}`,
      osm_id: poi.id,
      name: poi.tags?.name || 'Unnamed',
      type: poi.tags?.amenity || poi.tags?.office,
      lat: poi.lat,
      lng: poi.lon,
      address: poi.tags?.['addr:full'] || poi.tags?.['addr:street'],
    }))
  }

  /**
   * Calculate center point from geometry
   */
  calculateCenter(geometry) {
    if (!geometry || geometry.length === 0) {
      return { lat: 0, lng: 0 }
    }

    const lats = geometry.map(p => p.lat)
    const lngs = geometry.map(p => p.lon)
    
    return {
      lat: lats.reduce((a, b) => a + b, 0) / lats.length,
      lng: lngs.reduce((a, b) => a + b, 0) / lngs.length,
    }
  }

  /**
   * Fallback wards when API fails
   */
  getFallbackWards(cityName) {
    // Return synthetic wards based on city
    const baseWards = [
      { id: 'ward-1', name: 'Ward 1 - Central', lat: 17.385, lng: 78.486 },
      { id: 'ward-2', name: 'Ward 2 - North', lat: 17.450, lng: 78.450 },
      { id: 'ward-3', name: 'Ward 3 - South', lat: 17.350, lng: 78.450 },
      { id: 'ward-4', name: 'Ward 4 - East', lat: 17.400, lng: 78.550 },
      { id: 'ward-5', name: 'Ward 5 - West', lat: 17.400, lng: 78.400 },
    ]

    return baseWards.map(w => ({
      ...w,
      nameTE: w.name,
      nameHI: w.name,
      _fallback: true,
    }))
  }

  /**
   * Cache management
   */
  getFromCache(key) {
    const item = this.cache.get(key)
    if (!item) return null
    
    if (Date.now() - item.timestamp > this.cacheExpiry) {
      this.cache.delete(key)
      return null
    }
    
    return item.data
  }

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
  }

  clearCache() {
    this.cache.clear()
  }
}

// Singleton instance
export const osmClient = new OSMClient()

export default OSMClient
