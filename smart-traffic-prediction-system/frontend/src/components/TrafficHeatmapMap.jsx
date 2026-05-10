import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

const intensityColor = (intensity) => {
  if (intensity === "high") return "#f43f5e";
  if (intensity === "medium") return "#f59e0b";
  return "#22c55e";
};

const TrafficHeatmapMap = ({ points = [], incidents = [] }) => {
  const center = points.length ? [points[0].lat, points[0].lng] : [17.385, 78.4867];
  return (
    <div className="h-[500px] w-full overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700">
      <MapContainer center={center} zoom={11} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((point) => (
          <CircleMarker
            key={`point-${point.id}`}
            center={[point.lat, point.lng]}
            radius={point.intensity === "high" ? 12 : point.intensity === "medium" ? 9 : 7}
            pathOptions={{
              color: intensityColor(point.intensity),
              fillColor: intensityColor(point.intensity),
              fillOpacity: 0.5
            }}
          >
            <Popup>
              <div className="space-y-1 text-sm">
                <div className="font-bold">{point.segment}</div>
                <div>Intensity: {point.intensity}</div>
                <div>Speed: {point.speed} km/h</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {incidents.filter(i => i.is_active).map((inc) => (
          <Marker key={`inc-${inc.id}`} position={[inc.latitude, inc.longitude]}>
            <Popup>
              <div className="space-y-1 text-sm">
                <div className="font-bold text-rose-600">{inc.title}</div>
                <div className="capitalize">Type: {inc.incident_type}</div>
                <div className="capitalize">Severity: {inc.severity}</div>
                <div>ETA Clear: {inc.expected_clearance_minutes}m</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default TrafficHeatmapMap;
