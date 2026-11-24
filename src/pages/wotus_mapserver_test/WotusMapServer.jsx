import { useEffect, useState } from "react";
import { GeoJSON, MapContainer, TileLayer } from "react-leaflet";
import { Alert, Card, Checkbox, Typography } from "antd";
import "leaflet/dist/leaflet.css";
import { parseGml2FeatureCollection } from "./gmlToGeoJson";

const MAPSERVER_URL = "https://localhost:6001/mapserver/mapserv";
//const MAPSERVER_URL = "https://agwater.org:5556/cgi-bin/wfs";
//const MAP_FILE = "D:/MapServer/apps/tutorial/htdocs/example4.map";
const MAP_FILE = "D:/MapServer/apps/WOTUS/WOTUS_test.map";

function mapServerRequest(params) {
  const url = new URL(MAPSERVER_URL);
  url.searchParams.set("map", MAP_FILE);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url;
}

function getFeatureTypeNames(capabilitiesText) {
  const document = new DOMParser().parseFromString(capabilitiesText, "text/xml");
  if (document.querySelector("parsererror")) {
    throw new Error("MapServer returned invalid WFS capabilities XML.");
  }

  const featureTypeElements = Array.from(document.getElementsByTagName("*"))
    .filter((element) => (element.localName || element.nodeName.split(":").pop()) === "FeatureType");
  const names = featureTypeElements
    .map((element) => Array.from(element.children).find(
      (child) => (child.localName || child.nodeName.split(":").pop()) === "Name"
    )?.textContent.trim())
    .filter(Boolean);

  if (names.length === 0) {
    const exception = Array.from(document.getElementsByTagName("*"))
      .find((element) => (element.localName || element.nodeName.split(":").pop()) === "ServiceException");
    throw new Error(exception?.textContent.trim() || "MapServer advertises no WFS feature types.");
  }

  return names;
}

export default function WotusMapServer() {
  const [wotusLayerVisible, setWotusLayerVisible] = useState(true);
  const [wotusFeatures, setWotusFeatures] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadWotusFeatures() {
      try {
        const capabilitiesResponse = await fetch(mapServerRequest({
          service: "WFS",
          version: "1.0.0",
          request: "GetCapabilities",
        }), { headers: {"X-API-Key": "agwater-web-app"}, signal: controller.signal });
        if (!capabilitiesResponse.ok) {
          throw new Error(`WFS GetCapabilities failed (${capabilitiesResponse.status}).`);
        }

        const featureTypeNames = getFeatureTypeNames(await capabilitiesResponse.text());
        const featureResponse = await fetch(mapServerRequest({
          service: "WFS",
          version: "1.0.0",
          request: "GetFeature",
          typename: featureTypeNames.join(","),
          outputFormat: "GML2",
        }), { headers: {"X-API-Key": "agwater-web-app"}, signal: controller.signal });
        if (!featureResponse.ok) {
          throw new Error(`WFS GetFeature failed (${featureResponse.status}).`);
        }

        setWotusFeatures(parseGml2FeatureCollection(await featureResponse.text()));
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Unable to load WFS features.");
        }
      }
    }

    loadWotusFeatures();
    return () => controller.abort();
  }, []);

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%" }}>
      <div style={{ flex: 1, height: "100%" }}>
        <MapContainer
          center={[39.8, -98.5]}
          zoom={4}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {wotusLayerVisible && wotusFeatures && (
            <GeoJSON
              data={wotusFeatures}
              style={{ color: "#287a3d", weight: 1, fillColor: "#68ad6c", fillOpacity: 0.35 }}
            />
          )}
        </MapContainer>
      </div>
      <div style={{ width: 280, padding: 16, overflowY: "auto" }}>
        <Card title="Map Layers" size="small">
          <Checkbox
            checked={wotusLayerVisible}
            onChange={(e) => setWotusLayerVisible(e.target.checked)}
          >
            WOTUS
          </Checkbox>
        </Card>
        <Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>
          Toggle layers to show or hide them on the map.
        </Typography.Paragraph>
        {loadError && (
          <Alert
            type="error"
            showIcon
            message="Unable to load WOTUS WFS data"
            description={loadError}
          />
        )}
      </div>
    </div>
  );
}
