// Mock salesmen data
export const mockSalesmen = [
  {
    id: "1",
    name: "John Smith",
    email: "john.smith@company.com",
    phone: "+1-555-0101",
    territory: "North District",
    isActive: true,
    avatar: "https://randomuser.me/api/portraits/men/1.jpg",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    phone: "+1-555-0102",
    territory: "South District",
    isActive: true,
    avatar: "https://randomuser.me/api/portraits/women/2.jpg",
  },
  {
    id: "3",
    name: "Mike Davis",
    email: "mike.davis@company.com",
    phone: "+1-555-0103",
    territory: "East District",
    isActive: false,
    avatar: "https://randomuser.me/api/portraits/men/3.jpg",
  },
    {
      id: "4",
      name: "Priya Patel",
      email: "priya.patel@company.com",
      phone: "+1-555-0104",
      territory: "West District",
      isActive: true,
      avatar: "https://randomuser.me/api/portraits/women/4.jpg",
    },
    {
      id: "5",
      name: "Carlos Martinez",
      email: "carlos.martinez@company.com",
      phone: "+1-555-0105",
      territory: "Central District",
      isActive: true,
      avatar: "https://randomuser.me/api/portraits/men/5.jpg",
    },
    {
      id: "6",
      name: "Emily Chen",
      email: "emily.chen@company.com",
      phone: "+1-555-0106",
      territory: "Uptown District",
      isActive: true,
      avatar: "https://randomuser.me/api/portraits/women/6.jpg",
    },
]

const landBasedLocations = [
  { lat: 40.7589, lng: -73.9851, name: "Times Square Office" },
  { lat: 40.7505, lng: -73.9934, name: "Herald Square" },
  { lat: 40.7614, lng: -73.9776, name: "Central Park South" },
  { lat: 40.7282, lng: -73.7949, name: "Financial District" },
  { lat: 40.7549, lng: -73.984, name: "Theater District" },
  { lat: 40.6892, lng: -73.9442, name: "Brooklyn Heights" },
  { lat: 40.6782, lng: -73.9442, name: "Downtown Brooklyn" },
  { lat: 40.7282, lng: -73.9942, name: "Park Slope" },
  { lat: 40.7282, lng: -73.7949, name: "Long Island City" },
  { lat: 40.7505, lng: -73.837, name: "Astoria" },
  { lat: 40.8448, lng: -73.8648, name: "Yankee Stadium Area" },
  { lat: 40.8176, lng: -73.8782, name: "Bronx Business District" },
  { lat: 40.7831, lng: -73.9712, name: "Upper West Side" },
  { lat: 40.7794, lng: -73.9632, name: "Upper East Side" },
  { lat: 40.7505, lng: -73.9934, name: "Midtown West" },
  { lat: 40.7549, lng: -73.984, name: "Midtown East" },
  { lat: 40.7282, lng: -73.9942, name: "Greenwich Village" },
  { lat: 40.7223, lng: -74.0048, name: "Tribeca" },
  { lat: 40.7505, lng: -74.0048, name: "SoHo" },
  { lat: 40.7282, lng: -73.9776, name: "East Village" },
]

const generateDayRoute = (salesmanId, date) => {
  const points = []
  const baseTime = new Date(date)
  baseTime.setHours(9, 0, 0, 0)

  let currentLocationIndex = Math.floor(Math.random() * landBasedLocations.length)
  let currentLocation = landBasedLocations[currentLocationIndex]

  for (let i = 0; i < 50; i++) {
    if (i % 8 === 0) {
      const nearbyLocations = landBasedLocations.filter((loc, index) => {
        const distance = Math.sqrt(
          Math.pow(loc.lat - currentLocation.lat, 2) + Math.pow(loc.lng - currentLocation.lng, 2)
        )
        return distance < 0.05 && index !== currentLocationIndex
      })

      if (nearbyLocations.length > 0) {
        currentLocation = nearbyLocations[Math.floor(Math.random() * nearbyLocations.length)]
        currentLocationIndex = landBasedLocations.findIndex(
          (loc) => loc.lat === currentLocation.lat && loc.lng === currentLocation.lng
        )
      }
    }

    const latVariation = (Math.random() - 0.5) * 0.002
    const lngVariation = (Math.random() - 0.5) * 0.002
    const timestamp = new Date(baseTime.getTime() + i * 15 * 60 * 1000)

    points.push({
      id: `${salesmanId}-${date.toISOString().split("T")[0]}-${i}`,
      salesmanId,
      latitude: currentLocation.lat + latVariation,
      longitude: currentLocation.lng + lngVariation,
      timestamp,
      address: `${currentLocation.name} - Stop ${i + 1}`,
      activity: i % 5 === 0 ? "client_visit" : "travel",
    })
  }

  return points
}

export const generateMockLocationHistory = () => {
  const history = []
  const today = new Date()

  mockSalesmen.forEach((salesman) => {
    for (let i = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      if (salesman.isActive) {
        history.push({
          salesmanId: salesman.id,
          date: date.toISOString().split("T")[0],
          points: generateDayRoute(salesman.id, date),
        })
      }
    }
  })

  return history
}

export const getCurrentLocations = () => {
  const now = new Date()
  return mockSalesmen
    .filter((s) => s.isActive)
    .map((salesman, index) => {
      const location = landBasedLocations[index % landBasedLocations.length]
      return {
        id: `current-${salesman.id}`,
        salesmanId: salesman.id,
        latitude: location.lat + (Math.random() - 0.5) * 0.001,
        longitude: location.lng + (Math.random() - 0.5) * 0.001,
        timestamp: now,
        address: `${location.name} - Current`,
        activity: "active",
      }
    })
}
