import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

export default function LeafletMap({
  salesmen = [],
  route = [],
  currentPosition,
  onSalesmanSelect,
  className = "w-full h-full",
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const routeLayerRef = useRef(null)
  const currentMarkerRef = useRef(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Ensure container is clean (StrictMode mounts twice)
    if (mapRef.current && mapRef.current._leaflet_id) {
      try { mapRef.current._leaflet_id = null } catch { }
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
    }

    mapInstanceRef.current = L.map(mapRef.current).setView([40.7128, -74.006], 11)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(mapInstanceRef.current)

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    markersRef.current.forEach((marker) => {
      mapInstanceRef.current.removeLayer(marker)
    })
    markersRef.current = []

    salesmen.forEach((salesman) => {
      if (salesman.currentLocation) {
        const { lat, lng } = salesman.currentLocation;
        let marker;
        if (salesman.avatar) {
          const icon = L.icon({
            iconUrl: salesman.avatar,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            className: "salesman-avatar-marker"
          });
          marker = L.marker([lat, lng], { icon }).addTo(mapInstanceRef.current);
        } else {
          marker = L.circleMarker([lat, lng], {
            radius: 6,
            color: "#2563eb",
            fillColor: "#3b82f6",
            fillOpacity: 0.9,
            weight: 2,
          }).addTo(mapInstanceRef.current);
        }

        const popupContent = `
          <div class="p-2 flex items-center gap-2">
            ${salesman.avatar ? `<img src='${salesman.avatar}' alt='${salesman.name}' style='width:32px;height:32px;border-radius:50%;border:1px solid #ccc;object-fit:cover;' />` : ""}
            <div>
              <h3 class="font-semibold text-sm">${salesman.name}</h3>
              <p class="text-xs text-gray-600">${salesman.currentLocation.activity}</p>
              <p class="text-xs text-gray-500">${new Date(salesman.currentLocation.timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSalesmanSelect) {
            onSalesmanSelect(salesman);
          }
        });

        markersRef.current.push(marker);
      }
    });
  }, [salesmen, onSalesmanSelect])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current)
      routeLayerRef.current = null
    }

    if (route.length > 1) {
      const latlngs = route.map((point) => [point.lat, point.lng])

      routeLayerRef.current = L.polyline(latlngs, {
        color: "#3b82f6",
        weight: 4,
        opacity: 0.8,
      }).addTo(mapInstanceRef.current)

      mapInstanceRef.current.fitBounds(routeLayerRef.current.getBounds(), { padding: [20, 20] })
    }
  }, [route])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    if (currentMarkerRef.current) {
      mapInstanceRef.current.removeLayer(currentMarkerRef.current)
      currentMarkerRef.current = null
    }

    if (currentPosition) {
      let markerIcon;
      if (currentPosition.avatar) {
        markerIcon = L.icon({
          iconUrl: currentPosition.avatar,
          iconSize: [40, 40],
          iconAnchor: [20, 40],
          className: "salesman-avatar-marker"
        });
      } else {
        markerIcon = L.divIcon({
          className: "custom-div-icon",
          html: `
            <div style="
              background-color: #ef4444;
              width: 20px;
              height: 20px;
              border-radius: 50%;
              border: 3px solid white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            "></div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
      }

      currentMarkerRef.current = L.marker([currentPosition.lat, currentPosition.lng], { icon: markerIcon }).addTo(
        mapInstanceRef.current,
      );

      const popupContent = `
        <div class="p-2 flex items-center gap-2">
          ${currentPosition.avatar ? `<img src='${currentPosition.avatar}' alt='Current' style='width:32px;height:32px;border-radius:50%;border:1px solid #ccc;object-fit:cover;' />` : ""}
          <div>
            <h3 class="font-semibold text-sm">Current Position</h3>
            <p class="text-xs text-gray-600">${currentPosition.activity}</p>
            <p class="text-xs text-gray-500">${new Date(currentPosition.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>
      `;

      currentMarkerRef.current.bindPopup(popupContent);
    }
  }, [currentPosition])

  return (
    <div className={className}>
      <div ref={mapRef} className="w-full h-full rounded-lg" />
    </div>
  )
}
