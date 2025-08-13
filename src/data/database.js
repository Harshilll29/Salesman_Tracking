import { mockSalesmen, generateMockLocationHistory, getCurrentLocations } from "./mockData.js"

export class SalesmanDatabase {
  static instance
  salesmen = mockSalesmen
  locationHistory = generateMockLocationHistory()

  constructor() {}

  static getInstance() {
    if (!SalesmanDatabase.instance) {
      SalesmanDatabase.instance = new SalesmanDatabase()
    }
    return SalesmanDatabase.instance
  }

  getSalesmen() {
    return this.salesmen
  }

  getActiveSalesmen() {
    return this.salesmen.filter((s) => s.isActive)
  }

  getSalesmanById(id) {
    return this.salesmen.find((s) => s.id === id)
  }

  getCurrentLocations() {
    return getCurrentLocations()
  }

  getLocationHistory(salesmanId, startDate, endDate) {
    const history = this.locationHistory.filter(
      (h) => h.salesmanId === salesmanId && h.date >= startDate && h.date <= endDate
    )

    return history.flatMap((h) => h.points).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  }

  getLocationHistoryByDate(salesmanId, date) {
    const history = this.locationHistory.find((h) => h.salesmanId === salesmanId && h.date === date)
    return history ? history.points : []
  }

  addLocationPoint(point) {
    const dateStr = point.timestamp.toISOString().split("T")[0]
    let dayHistory = this.locationHistory.find(
      (h) => h.salesmanId === point.salesmanId && h.date === dateStr
    )

    if (!dayHistory) {
      dayHistory = {
        salesmanId: point.salesmanId,
        date: dateStr,
        points: [],
      }
      this.locationHistory.push(dayHistory)
    }

    dayHistory.points.push(point)
    dayHistory.points.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  }
}

export const db = SalesmanDatabase.getInstance()
