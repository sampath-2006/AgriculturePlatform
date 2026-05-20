import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";

function createMarketIcon(priceBand, highlighted = false) {
  return L.divIcon({
    className: "",
    html: `<div class="market-map-marker market-map-marker--${priceBand}${highlighted ? " market-map-marker--highlight" : ""}"></div>`,
    iconSize: highlighted ? [28, 28] : [22, 22],
    iconAnchor: highlighted ? [14, 14] : [11, 11],
    popupAnchor: [0, -12],
  });
}

const userIcon = L.divIcon({
  className: "",
  html: '<div class="market-map-user-marker"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
});

function formatPrice(value, unit = "Rs/qtl") {
  return `Rs ${Number(value || 0).toLocaleString("en-IN")} ${unit.replace("Rs/", "/")}`;
}

function MapViewport({ markets, mapCenter, userLocation }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = [];
    markets.forEach((market) => {
      coordinates.push([market.latitude, market.longitude]);
    });
    if (userLocation) {
      coordinates.push([userLocation.latitude, userLocation.longitude]);
    }

    if (coordinates.length > 1) {
      map.fitBounds(coordinates, { padding: [36, 36] });
      return;
    }

    map.setView([mapCenter.latitude, mapCenter.longitude], coordinates.length ? 7 : 5);
  }, [map, mapCenter.latitude, mapCenter.longitude, markets, userLocation]);

  return null;
}

export default function MarketMap({ markets, mapCenter, userLocation, highlightMarketId }) {
  const markerIcons = useMemo(() => {
    const icons = {};
    ["high", "average", "low"].forEach((band) => {
      icons[band] = createMarketIcon(band, false);
      icons[`${band}-highlight`] = createMarketIcon(band, true);
    });
    return icons;
  }, []);

  return (
    <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
      <div className="h-[520px] w-full">
        <MapContainer
          center={[mapCenter.latitude, mapCenter.longitude]}
          zoom={5}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewport markets={markets} mapCenter={mapCenter} userLocation={userLocation} />

          {markets.map((market) => {
            const isHighlighted = market.id === highlightMarketId || market.isHighlighted;
            const iconKey = `${market.priceBand}${isHighlighted ? "-highlight" : ""}`;

            return (
              <Marker
                key={market.id}
                position={[market.latitude, market.longitude]}
                icon={markerIcons[iconKey]}
              >
                <Popup>
                  <div className="min-w-56 space-y-2">
                    <p className="text-sm font-semibold text-slate-950">{market.marketName}</p>
                    <p className="text-xs text-slate-500">{market.district}, {market.state}</p>
                    <div className="rounded-xl bg-slate-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{market.crop}</p>
                      <p className="mt-1 text-base font-semibold text-slate-950">
                        {formatPrice(market.price, market.unit)}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600">
                      Trend: <span className="font-semibold capitalize text-slate-900">{market.trend}</span>
                    </p>
                    <p className="text-sm text-slate-600">
                      Change: <span className="font-semibold text-slate-900">{market.changePercent >= 0 ? "+" : ""}{market.changePercent.toFixed(1)}%</span>
                    </p>
                    {typeof market.distanceKm === "number" ? (
                      <p className="text-sm text-slate-600">
                        Distance: <span className="font-semibold text-slate-900">{market.distanceKm} km</span>
                      </p>
                    ) : null}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {userLocation ? (
            <Marker
              position={[userLocation.latitude, userLocation.longitude]}
              icon={userIcon}
            >
              <Popup>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-950">Your location</p>
                  <p className="text-xs text-slate-500">Used to calculate nearest market insights.</p>
                </div>
              </Popup>
            </Marker>
          ) : null}
        </MapContainer>
      </div>
    </div>
  );
}
