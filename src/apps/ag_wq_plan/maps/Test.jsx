import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Alert, Card, Checkbox, Spin, Typography } from 'antd';
import { GeoJSON, MapContainer, TileLayer, WMSTileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { parseGml2FeatureCollection } from '../../../pages/wotus_mapserver_test/gmlToGeoJson';

const { Text, Title } = Typography;

const DEFAULT_MAPSERVER_URL = 'https://agwater.oregonstate.edu:6001/mapserver/mapserv';
const DEFAULT_MAP_FILE = 'D:/MapServer/apps/WOTUS/WOTUS_test.map';
const DEFAULT_WMS_URL = 'https://agwater.oregonstate.edu:6001/mapserver/mapserv';
const DEFAULT_WMS_LAYER = 'WOTUS_test';


//https://localhost:6001/mapserver/mapserv?map=test&SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=country_bounds&STYLES=&CRS=EPSG:4326&BBOX=-180,-90,180,90&WIDTH=400&HEIGHT=300&FORMAT=image/png

function createMapServerUrl(mapServerUrl, mapFile, params) {
  const url = new URL(mapServerUrl);
  url.searchParams.set('map', mapFile);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  });
  return url.toString();
}

function getFeatureTypeNames(xmlText) {
  const document = new DOMParser().parseFromString(xmlText, 'text/xml');
  if (document.querySelector('parsererror')) {
    throw new Error('MapServer returned invalid WFS capabilities XML.');
  }

  const names = Array.from(document.getElementsByTagName('*'))
    .filter((element) => (element.localName || element.nodeName.split(':').pop()) === 'FeatureType')
    .map((element) => Array.from(element.children).find((child) =>
      (child.localName || child.nodeName.split(':').pop()) === 'Name'))
    .filter((nameElement) => nameElement?.textContent?.trim())
    .map((nameElement) => nameElement.textContent.trim());

  if (names.length === 0) {
    throw new Error('MapServer WFS capabilities contain no feature types.');
  }
  return names;
}

function FitGeoJsonBounds({ geoJson }) {
  const map = useMap();

  useEffect(() => {
    if (!geoJson?.features?.length) return;

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default || leafletModule;
      const layer = L.geoJSON(geoJson);
      const bounds = layer.getBounds();
      if (bounds.isValid()) map.fitBounds(bounds.pad(0.1));
    });
  }, [geoJson, map]);

  return null;
}

FitGeoJsonBounds.propTypes = {
  geoJson: PropTypes.object,
};

export default function Test({
  mapServerUrl = DEFAULT_MAPSERVER_URL,
  mapFile = DEFAULT_MAP_FILE,
  wmsUrl = DEFAULT_WMS_URL,
  wmsLayer = DEFAULT_WMS_LAYER,
}) {
  const [features, setFeatures] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [wmsVisible, setWmsVisible] = useState(true);

  const requestHeaders = useMemo(() => ({
    'X-API-Key': 'agwater-web-app',
  }), []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWfsLayer() {
      setLoading(true);
      setLoadError('');

      try {
        const capabilitiesResponse = await fetch(createMapServerUrl(mapServerUrl, mapFile, {
          service: 'WFS',
          version: '1.0.0',
          request: 'GetCapabilities',
        }), { headers: requestHeaders, signal: controller.signal });

        console.log('capabilitiesResponse', capabilitiesResponse);
        console.log('capabilitiesResponse.text()', await capabilitiesResponse.text());

        if (!capabilitiesResponse.ok) {
          throw new Error(`WFS GetCapabilities failed (${capabilitiesResponse.status}).`);
        }

        const featureTypeNames = getFeatureTypeNames(await capabilitiesResponse.text());
        const featureResponse = await fetch(createMapServerUrl(mapServerUrl, mapFile, {
          service: 'WFS',
          version: '1.0.0',
          request: 'GetFeature',
          typename: featureTypeNames.join(','),
          outputFormat: 'GML2',
        }), { headers: requestHeaders, signal: controller.signal });

        console.log('featureResponse', featureResponse);
        console.log('featureResponse.text()', await featureResponse.text());

        if (!featureResponse.ok) {
          throw new Error(`WFS GetFeature failed (${featureResponse.status}).`);
        }

        setFeatures(parseGml2FeatureCollection(await featureResponse.text()));
      } catch (error) {
        if (error.name !== 'AbortError') {
          setLoadError(error.message || 'Unable to load MapServer WFS layer.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadWfsLayer();
    return () => controller.abort();
  }, [mapFile, mapServerUrl, requestHeaders]);

  const onEachFeature = (feature, layer) => {
    const properties = feature.properties || {};
    const rows = Object.entries(properties)
      .filter(([, value]) => value !== null && value !== '')
      .map(([key, value]) => `<strong>${key}:</strong> ${value}`)
      .join('<br />');

    if (rows) layer.bindPopup(rows);
  };

  return (
    <Card>
      <Title level={4}>MapServer WFS Test</Title>
      <Text type="secondary">
        Map file: {mapFile}
      </Text>

      {loading && <Spin style={{ margin: '16px 0' }} />}
      {wmsUrl && wmsLayer && (
        <Checkbox
          checked={wmsVisible}
          onChange={(event) => setWmsVisible(event.target.checked)}
          style={{ marginBottom: 16 }}
        >
          WMS: {wmsLayer}
        </Checkbox>
      )}

      {loadError && (
        <Alert
          type="error"
          showIcon
          message="Unable to load WFS layer"
          description={loadError}
          style={{ marginBottom: 16 }}
        />
      )}

      <MapContainer
        center={[44.05, -120.55]}
        zoom={7}
        style={{ height: 600, width: '100%', marginTop: 16 }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {wmsVisible && wmsUrl && wmsLayer && (
          <WMSTileLayer
            url={`${wmsUrl}?map=${encodeURIComponent(mapFile)}`}
            layers={wmsLayer}
            format="image/png"
            transparent
            version="1.3.0"
            opacity={0.65}
          />
        )}
        {features && (
          <>
            <GeoJSON
              data={features}
              style={{ color: '#287a3d', weight: 2, fillColor: '#68ad6c', fillOpacity: 0.35 }}
              onEachFeature={onEachFeature}
            />
            <FitGeoJsonBounds geoJson={features} />
          </>
        )}
      </MapContainer>
    </Card>
  );
}

Test.propTypes = {
  mapServerUrl: PropTypes.string,
  mapFile: PropTypes.string,
  wmsUrl: PropTypes.string,
  wmsLayer: PropTypes.string,
};
