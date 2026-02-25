import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import L from "leaflet";

// Routing Control with extracted instructions
const RoutingControl = ({ start, end, setInstructions }) => {
  const map = useMap();
  const routingRef = useRef(null);

  useEffect(() => {
    if (!map || !start || !end) return;

    if (routingRef.current) {
      map.removeControl(routingRef.current);
    }

    routingRef.current = L.Routing.control({
      waypoints: [L.latLng(start.lat, start.lng), L.latLng(end.lat, end.lng)],
      routeWhileDragging: true,
      show: false, // prevent built-in instructions panel
      createMarker: () => null,
    }).addTo(map);

    routingRef.current.on("routesfound", function (e) {
      const steps = e.routes[0].instructions.map((instr, idx) => `${idx + 1}. ${instr.text}`);
      setInstructions(steps);
    });

    return () => {
      if (routingRef.current) {
        map.removeControl(routingRef.current);
      }
    };
  }, [start, end, map, setInstructions]);

  return null;
};

// Floating 📍 button
const SnapToLocationButton = ({ userLocation, mapRef }) => {
  const map = useMap();

  useEffect(() => {
    if (!userLocation) return;

    const control = L.control({ position: "bottomright" });

    control.onAdd = function () {
      const btn = L.DomUtil.create("button", "leaflet-bar");
      btn.innerHTML = "📍";
      btn.title = "Snap to your location";
      btn.style.background = "#ffcc00";
      btn.style.padding = "6px 10px";
      btn.style.border = "none";
      btn.style.borderRadius = "50%";
      btn.style.cursor = "pointer";
      btn.onclick = () => {
        if (mapRef.current) {
          mapRef.current.setView([userLocation.lat, userLocation.lng], 14);
        }
      };
      return btn;
    };

    control.addTo(map);
    return () => control.remove();
  }, [map, userLocation, mapRef]);

  return null;
};

const Transport = () => {
  const [startInput, setStartInput] = useState("");
  const [endInput, setEndInput] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [nearbyStops, setNearbyStops] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const mapRef = useRef();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((position) => {
      const current = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setUserLocation(current);

      const simulatedStops = [
        { name: "Bus Stop A", lat: current.lat + 0.002, lng: current.lng + 0.0015 },
        { name: "Train Station B", lat: current.lat - 0.001, lng: current.lng - 0.002 },
        { name: "Bus Stop C", lat: current.lat + 0.001, lng: current.lng - 0.001 },
      ];
      setNearbyStops(simulatedStops);
    });
  }, []);

  const parseCoords = (str) => {
    const [lat, lng] = str.split(",").map(Number);
    return { lat, lng };
  };

  const handleRoute = () => {
    if (startInput && endInput) {
      setStart(parseCoords(startInput));
      setEnd(parseCoords(endInput));
    }
  };

  const handleSaveRoute = () => {
    if (start && end) {
      setSavedRoutes((prev) => [...prev, { start, end }]);
    }
  };

  const autofillStart = () => {
    if (userLocation) {
      const coords = `${userLocation.lat},${userLocation.lng}`;
      setStartInput(coords);
      setStart(userLocation);
      if (mapRef.current) {
        mapRef.current.setView([userLocation.lat, userLocation.lng], 14);
      }
    }
  };

  return (
    <div className="transport-page">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Transport Tools</h2>

        <label>Start (lat,lng)</label>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="23.7806,90.4074"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            onClick={autofillStart}
            title="Use my location"
            style={{
              backgroundColor: "#ffcc00",
              border: "none",
              borderRadius: "50%",
              width: "34px",
              height: "34px",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            📍
          </button>
        </div>

        <label>Destination (lat,lng)</label>
        <input
          type="text"
          placeholder="23.7506,90.3933"
          value={endInput}
          onChange={(e) => setEndInput(e.target.value)}
        />

        <button className="btn-find" onClick={handleRoute}>Find Route</button>
        <button className="btn-save" onClick={handleSaveRoute}>Save This Route</button>

        <h3>Saved Routes</h3>
        <ul>
          {savedRoutes.map((route, idx) => (
            <li key={idx}>
              {route.start.lat},{route.start.lng} → {route.end.lat},{route.end.lng}
            </li>
          ))}
        </ul>

        <h3>Nearby Public Transport</h3>
        <ul>
          {nearbyStops.map((stop, idx) => (
            <li key={idx}>{stop.name}</li>
          ))}
        </ul>

        <h3>Fare Estimation</h3>
        <p className="text-sm text-gray-400">Coming soon...</p>

        {/* 📜 Directions */}
        {instructions.length > 0 && (
          <div className="directions-box">
            <h2>Directions</h2>
            <ol>
              {instructions.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* Map Area */}
      <div className="map-container">
        {userLocation && (
          <MapContainer
            center={[userLocation.lat, userLocation.lng]}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
            whenCreated={(mapInstance) => (mapRef.current = mapInstance)}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>You are here</Popup>
            </Marker>

            {nearbyStops.map((stop, idx) => (
              <Marker key={idx} position={[stop.lat, stop.lng]}>
                <Popup>{stop.name}</Popup>
              </Marker>
            ))}

            {start && end && (
              <RoutingControl
                start={start}
                end={end}
                setInstructions={setInstructions}
              />
            )}

            <SnapToLocationButton userLocation={userLocation} mapRef={mapRef} />
          </MapContainer>
        )}
      </div>
    </div>
  );
};

export default Transport;
