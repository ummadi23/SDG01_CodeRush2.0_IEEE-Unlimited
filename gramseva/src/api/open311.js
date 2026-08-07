/**
 * Open311 API Client
 * GeoReport v2 standard for civic issue reporting
 * 
 * Supports multiple jurisdictions:
 * - Baltimore, MD (SeeClickFix)
 * - San Francisco, CA
 * - Toronto, Canada
 * - Indian cities with Open311 endpoints
 * 
 * Spec: http://wiki.open311.org/GeoReport_v2/
 */

const ENDPOINTS = {
  // US Cities
  baltimore: {
    base: 'https://seeclickfix.com/api/v2',
    jurisdiction: 'baltimore',
    format: 'json',
  },
  san_francisco: {
    base: 'https://mobile311.sfgov.org/open311/v2',
    jurisdiction: 'sfgov.org',
    format: 'json',
  },
  
  // Fallback - demo endpoint (uses Baltimore's public API)
  demo: {
    base: 'https://seeclickfix.com/api/v2',
    jurisdiction: 'baltimore',
    format: 'json',
  },
}

class Open311Client {
  constructor(endpoint = 'demo') {
    const config = ENDPOINTS[endpoint] || ENDPOINTS.demo
    this.baseURL = config.base
    this.jurisdiction = config.jurisdiction
    this.format = config.format
    this.cache = new Map()
    this.cacheExpiry = 5 * 60 * 1000 // 5 minutes
  }

  /**
   * Get service requests (complaints)
   * @param {Object} options - Query parameters
   * @returns {Promise<Array>}
   */
  async getServiceRequests(options = {}) {
    const cacheKey = `requests_${JSON.stringify(options)}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const params = new URLSearchParams({
        jurisdiction_id: this.jurisdiction,
        ...options,
      })

      // SeeClickFix uses /issues endpoint instead of /requests
      const url = `${this.baseURL}/issues.json?${params}`
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Open311 API error: ${response.status}`)
      }

      const data = await response.json()
      
      // Normalize to GramSeva format
      const normalized = this.normalizeRequests(data.issues || data)
      
      this.setCache(cacheKey, normalized)
      return normalized

    } catch (error) {
      console.error('Open311 API error:', error)
      return []
    }
  }

  /**
   * Get service types/categories
   * @returns {Promise<Array>}
   */
  async getServices() {
    const cacheKey = 'services'
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const url = `${this.baseURL}/services.${this.format}?jurisdiction_id=${this.jurisdiction}`
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Open311 Services API error: ${response.status}`)
      }

      const data = await response.json()
      const normalized = this.normalizeServices(data)
      
      this.setCache(cacheKey, normalized)
      return normalized

    } catch (error) {
      console.error('Open311 Services API error:', error)
      return this.getFallbackServices()
    }
  }

  /**
   * Normalize Open311/SeeClickFix response to GramSeva format
   */
  normalizeRequests(issues) {
    return issues.map((issue, idx) => ({
      id: issue.id || issue.service_request_id || `api-${idx}`,
      ticket_no: issue.service_request_id || `API-${String(issue.id).padStart(4, '0')}`,
      
      // Category mapping
      category: this.mapCategory(issue.service_name || issue.issue_type),
      sub_category: issue.service_name || issue.issue_type || 'general',
      
      // Priority inference
      priority: this.inferPriority(issue),
      
      // Status mapping
      status: this.mapStatus(issue.status),
      
      // Description
      description: issue.description || issue.summary || 'No description provided',
      
      // Location
      lat: issue.lat || issue.latitude || null,
      lng: issue.long || issue.longitude || null,
      address: issue.address || issue.location?.address || 'Location not specified',
      ward: issue.ward || 'Unknown Ward',
      zone_id: issue.ward || 'zone1',
      
      // Timestamps
      created_at: new Date(issue.created_at || issue.requested_datetime).getTime(),
      updated_at: new Date(issue.updated_at || issue.updated_datetime || issue.created_at).getTime(),
      
      // Department
      dept_id: this.mapDepartment(issue.service_name || issue.issue_type),
      
      // Source
      channel: issue.device_type === 'mobile' ? 'mobile' : 'web',
      
      // Media
      media: issue.media || issue.media_url ? [{
        url: issue.media?.[0]?.image_full || issue.media_url,
        type: 'image'
      }] : [],
      
      // Metadata
      _source: 'open311',
      _raw: issue,
    }))
  }

  /**
   * Map Open311 categories to GramSeva categories
   */
  mapCategory(serviceName) {
    if (!serviceName) return 'other'
    
    const name = serviceName.toLowerCase()
    
    if (name.includes('water') || name.includes('leak')) return 'water'
    if (name.includes('sewer') || name.includes('drain') || name.includes('overflow')) return 'sewage'
    if (name.includes('electric') || name.includes('power') || name.includes('light')) return 'electricity'
    if (name.includes('road') || name.includes('pothole') || name.includes('pavement')) return 'roads'
    if (name.includes('garbage') || name.includes('trash') || name.includes('waste')) return 'garbage'
    if (name.includes('health') || name.includes('sanitation')) return 'health'
    if (name.includes('park') || name.includes('tree') || name.includes('environment')) return 'environment'
    
    return 'other'
  }

  /**
   * Map Open311 department based on service type
   */
  mapDepartment(serviceName) {
    const category = this.mapCategory(serviceName)
    const deptMap = {
      water: 'dept-water',
      sewage: 'dept-sewage',
      electricity: 'dept-electricity',
      roads: 'dept-roads',
      garbage: 'dept-garbage',
      health: 'dept-health',
      environment: 'dept-parks',
    }
    return deptMap[category] || 'dept-other'
  }

  /**
   * Map Open311 status to GramSeva status
   */
  mapStatus(status) {
    if (!status) return 'submitted'
    
    const s = status.toLowerCase()
    
    if (s.includes('closed') || s.includes('resolved') || s.includes('fixed')) return 'resolved'
    if (s.includes('acknowledged') || s.includes('in_progress') || s.includes('assigned')) return 'in_progress'
    if (s.includes('open') || s.includes('submitted') || s.includes('new')) return 'submitted'
    
    return 'submitted'
  }

  /**
   * Infer priority from Open311 data
   */
  inferPriority(issue) {
    // Check for keywords in description
    const text = `${issue.description || ''} ${issue.summary || ''}`.toLowerCase()
    
    if (text.includes('urgent') || text.includes('emergency') || text.includes('dangerous')) {
      return 'critical'
    }
    
    if (text.includes('severe') || text.includes('major') || text.includes('significant')) {
      return 'high'
    }
    
    // Default to medium
    return 'medium'
  }

  /**
   * Normalize services/categories
   */
  normalizeServices(data) {
    const services = data.services || data
    return services.map(svc => ({
      id: svc.service_code || svc.id,
      name: svc.service_name,
      description: svc.description,
      category: this.mapCategory(svc.service_name),
    }))
  }

  /**
   * Fallback services when API fails
   */
  getFallbackServices() {
    return [
      { id: 'water', name: 'Water Supply', category: 'water' },
      { id: 'sewage', name: 'Sewage & Drainage', category: 'sewage' },
      { id: 'roads', name: 'Roads & Infrastructure', category: 'roads' },
      { id: 'electricity', name: 'Electricity', category: 'electricity' },
      { id: 'garbage', name: 'Garbage Collection', category: 'garbage' },
      { id: 'health', name: 'Health & Sanitation', category: 'health' },
    ]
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
export const open311Client = new Open311Client('demo')

export default Open311Client
