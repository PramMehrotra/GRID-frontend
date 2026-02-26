import { useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";

/* ---------- Fix Leaflet Resize (for flex layout) ---------- */
function FixMapSize() {
  const map = useMap();

  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);

  return null;
}

/* ---------- Heat Layer ---------- */
function HeatLayer({ data }) {
  const map = useMap();

  useEffect(() => {
    if (!data.length) return;

    const heatPoints = data.map((point) => [
      point.lat,
      point.lng,
      point.intensity,
    ]);

    const heatLayer = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 6,
    });

    heatLayer.addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [data, map]);

  return null;
}

/* ---------- Main Component ---------- */
export default function HeatmapMap() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/incidents/heatmap/2021")
      .then((res) => res.json())
      .then((result) => setData(result))
      .catch((err) => console.error("Heatmap fetch error:", err));

    fetch("http://localhost:8080/incidents/stats/risk")
      .then((res) => res.json())
      .then((result) => setStats(result.slice(0, 5)))
      .catch((err) => console.error("Stats fetch error:", err));
  }, []);

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw" }}>
      {/* Sidebar */}
      <div
        style={{
          width: "300px",
          background: "#111",
          color: "#fff",
          padding: "20px",
          overflowY: "auto",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Risk Dashboard</h2>
        <h3>Top Risk Countries</h3>

        {stats.map((item, index) => (
          <div
            key={index}
            style={{
              marginBottom: "12px",
              padding: "12px",
              background: "#1e1e1e",
              borderRadius: "8px",
            }}
          >
            <strong>{item.country}</strong>
            <div>Risk Score: {item.riskScore}</div>
          </div>
        ))}
      </div>

      {/* Map Section */}
      <div style={{ flex: 1 }}>
        <MapContainer
          center={[20, 0]}
          zoom={3}
          minZoom={2}
          maxZoom={8}
          maxBounds={[
            [-85, -180],
            [85, 180],
          ]}
          maxBoundsViscosity={1.0}
          style={{ height: "100%", width: "100%" }}
        >
          <FixMapSize />

          <TileLayer
            attribution="© OpenStreetMap contributors © CARTO"
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          <HeatLayer data={data} />
        </MapContainer>
      </div>
    </div>
  );
}
