import {  useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Alert, Button, Modal, Typography} from 'antd';
//const { Search } = Input;
const { Text } = Typography;

import Map from "@arcgis/core/Map.js";
import Point from "@arcgis/core/geometry/Point.js";
import MapView from "@arcgis/core/views/MapView.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import "@arcgis/core/assets/esri/themes/light/main.css";
import '@arcgis/map-components/components/arcgis-basemap-gallery';
import '@arcgis/map-components/components/arcgis-expand';
import '@arcgis/map-components/components/arcgis-locate';
import '@arcgis/map-components/components/arcgis-search';
import Graphic from "@arcgis/core/Graphic.js";
//import * as locator from "@arcgis/core/rest/locator.js";

import Zoom from "@arcgis/core/widgets/Zoom.js";

//const API_BASE = 'https://agwater.org:5556';

export const LocatorMap = ({ handleLocationUpdate, mode='point' }) => {

	const mapDiv = useRef(null);
	const mapViewRef = useRef(null);
	const graphicsLayerRef = useRef(null);
	const basemapGalleryRef = useRef(null);
	const basemapExpandRef = useRef(null);
	const locateRef = useRef(null);
	const searchRef = useRef(null);
	const [latLong, setLatLong] = useState(null);
	const [polygonPoints, setPolygonPoints] = useState([]);
	const polygonPointsRef = useRef([]);
	const modeRef = useRef(mode);
	const handleLocationUpdateRef = useRef(handleLocationUpdate);
	modeRef.current = mode;
	handleLocationUpdateRef.current = handleLocationUpdate;

	useEffect(() => {
		const basemapGallery = basemapGalleryRef.current;
		const basemapExpand = basemapExpandRef.current;
		if (!mapDiv.current || !basemapGallery || !basemapExpand) return;

		// Create map with initial basemap
		const map = new Map({
			basemap: "topo-vector"
		});
		const graphicsLayer = new GraphicsLayer();
		map.add(graphicsLayer);
		graphicsLayerRef.current = graphicsLayer;

		// Initialize map view centered on Oregon
		const view = new MapView({
			container: mapDiv.current,
			map: map,
			center: [-120.5542, 43.8041],
			zoom: 6,
			constraints: {
				minZoom: 4,
				maxZoom: 19
			}
		});
		mapViewRef.current = view;
		basemapGallery.view = view;
		basemapExpand.view = view;
		const handleBasemapChange = (event) => {
			if (event.detail?.name === 'activeBasemap') {
				basemapExpand.collapse();
			}
		};
		basemapGallery.addEventListener('arcgisPropertyChange', handleBasemapChange);

		const setSelectedLocation = (point) => {
			if (!point || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return;

			setLatLong({ lat: point.latitude, lng: point.longitude });
			graphicsLayer.removeAll();
			graphicsLayer.add(new Graphic({
				geometry: point,
				symbol: {
					type: 'simple-marker',
					color: '#1677ff',
					size: 12,
					outline: { color: '#ffffff', width: 2 },
				},
			}));
			view.goTo({ center: [point.longitude, point.latitude], zoom: 14 });
			handleLocationUpdateRef.current({ lat: point.latitude, lng: point.longitude });
		};

		const drawPolygon = (points) => {
			graphicsLayer.removeAll();

			const coordinates = points.map(({ lat, lng }) => [lng, lat]);
			if (coordinates.length > 1) {
				graphicsLayer.add(new Graphic({
					geometry: { type: 'polyline', paths: [coordinates], spatialReference: { wkid: 4326 } },
					symbol: { type: 'simple-line', color: '#1677ff', width: 3 },
				}));
			}
			if (coordinates.length > 2) {
				const ring = [...coordinates, coordinates[0]];
				graphicsLayer.add(new Graphic({
					geometry: { type: 'polygon', rings: [ring], spatialReference: { wkid: 4326 } },
					symbol: {
						type: 'simple-fill',
						color: [22, 119, 255, 0.15],
						outline: { color: '#1677ff', width: 2 },
					},
				}));
			}

			graphicsLayer.addMany(points.map(({ lat, lng }, index) => new Graphic({
				geometry: { type: 'point', latitude: lat, longitude: lng },
				symbol: {
					type: 'simple-marker',
					color: '#1677ff',
					size: 12,
					outline: { color: '#ffffff', width: 2 },
				},
				attributes: { vertex: index + 1 },
			})));
		};

		const addPolygonPoint = (point) => {
			if (!point || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return;

			const nextPoints = [...polygonPointsRef.current, { lat: point.latitude, lng: point.longitude }];
			polygonPointsRef.current = nextPoints;
			setPolygonPoints(nextPoints);
			setLatLong(null);
			drawPolygon(nextPoints);
			handleLocationUpdateRef.current(nextPoints);
		};

		const handlePointInput = (point) => {
			if (modeRef.current === 'polygon') {
				addPolygonPoint(point);
			} else {
				setSelectedLocation(point);
			}
		};

		const clickHandle = view.on('click', (event) => {
			const point = view.toMap(event);
			handlePointInput(point);
		});

		let draggedVertexIndex = null;
		const dragHandle = view.on('drag', (event) => {
			if (modeRef.current !== 'polygon') return;

			if (event.action === 'start') {
				draggedVertexIndex = null;
				const nearestVertex = polygonPointsRef.current
					.map(({ lat, lng }, index) => {
						const screenPoint = view.toScreen(new Point({
							latitude: lat,
							longitude: lng,
							spatialReference: { wkid: 4326 },
						}));
						if (!screenPoint) return { index, distance: Infinity };
						return {
							index,
							distance: Math.hypot(screenPoint.x - event.x, screenPoint.y - event.y),
						};
					})
					.filter(({ distance }) => distance <= 16)
					.sort((a, b) => a.distance - b.distance)[0];

				if (nearestVertex) {
					draggedVertexIndex = nearestVertex.index;
					event.stopPropagation();
				}
			} else if (draggedVertexIndex !== null) {
				event.stopPropagation();
				if (event.action === 'update') {
					const point = view.toMap(event);
					if (!point || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return;

					const nextPoints = polygonPointsRef.current.map((vertex, index) => (
						index === draggedVertexIndex
							? { lat: point.latitude, lng: point.longitude }
							: vertex
					));
					polygonPointsRef.current = nextPoints;
					setPolygonPoints(nextPoints);
					drawPolygon(nextPoints);
					handleLocationUpdateRef.current(nextPoints);
				} else if (event.action === 'end') {
					draggedVertexIndex = null;
				}
			}
		});

		// Search component (addresses and places).
		const search = searchRef.current;
		const handleSearchResult = (event) => {
			const geometry = event.detail?.result?.feature?.geometry;
			const point = geometry?.latitude != null && geometry?.longitude != null
				? geometry
				: geometry?.extent?.center;
			if (point && modeRef.current === 'point') handlePointInput(point);
		};
		search?.addEventListener('arcgisSelectResult', handleSearchResult);
		if (search) {
			search.view = view;
			search.allPlaceholder = 'Search address or place...';
		}

		// Use the Locate web component; the legacy Locate widget is deprecated.
		const locate = locateRef.current;
		const handleLocateSuccess = (event) => {
			const position = event.detail?.position;
			if (position && modeRef.current === 'point') {
				handlePointInput({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
				});
			}
		};
		locate?.addEventListener('arcgisSuccess', handleLocateSuccess);
		if (locate) locate.view = view;

		// Zoom controls
		const zoom = new Zoom({
			view: view
		});

		// Add widgets to map
		if (search) {
			view.ui.add(search, {
				position: "top-left",
				index: 0
			});
		}

		if (locate) {
			view.ui.add(locate, {
				position: "bottom-left"
			});
		}

		view.ui.add(zoom, {
			position: "bottom-right"
		});

		// Cleanup
		return () => {
			clickHandle.remove();
			dragHandle.remove();
			basemapGallery.removeEventListener('arcgisPropertyChange', handleBasemapChange);
			search?.removeEventListener('arcgisSelectResult', handleSearchResult);
			locate?.removeEventListener('arcgisSuccess', handleLocateSuccess);
			basemapGallery.view = null;
			basemapExpand.view = null;
			if (locate) locate.view = null;
			if (search) search.view = null;
			if (search) view.ui.remove(search);
			if (locate) view.ui.remove(locate);
			view.ui.remove(zoom);
			zoom.destroy();
			view.destroy();
			mapViewRef.current = null;
			graphicsLayerRef.current = null;
		};

	}, []);

	const clearPolygon = () => {
		polygonPointsRef.current = [];
		setPolygonPoints([]);
		graphicsLayerRef.current?.removeAll();
		mapViewRef.current?.graphics.removeAll();
		handleLocationUpdateRef.current([]);
	};

	return (
		<>
			<div style={{ position: 'relative', width: '100%', height: 400, minHeight: 400 }}>

				<div ref={mapDiv} style={{ width: '100%', height: '100%' }} />
				<arcgis-locate ref={locateRef} />
				<arcgis-search ref={searchRef} />
				
				<arcgis-expand
					ref={basemapExpandRef}
					label="Basemap gallery"
					expand-icon="basemap"
					expand-tooltip="Show basemap gallery"
					collapse-tooltip="Hide basemap gallery"
					style={{
						position: 'absolute',
						top: 10,
						right: 10,
						zIndex: 1,
						'--calcite-popover-width': '360px',
					}}
				>
					<arcgis-basemap-gallery
						ref={basemapGalleryRef}
						style={{ width: 'min(360px, 80vw)', maxWidth: '80vw' }}
					/>
				</arcgis-expand>
			</div>
			{mode === 'polygon' && (
				<div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
					<Alert message={`Click on the map to add polygon vertices. Click 'Clear points' to remove all vertices.  ${polygonPoints.length} points are currently selected`} type="info" showIcon />
					<Button	onClick={clearPolygon} disabled={polygonPoints.length === 0}>
						Clear points
					</Button>
				</div>
			)}
			{latLong && (
				<Text type="secondary">
					Selected location: {latLong.lat.toFixed(5)}, {latLong.lng.toFixed(5)}
				</Text>
			)}
		</>
	);
};

LocatorMap.propTypes = {
	handleLocationUpdate: PropTypes.func.isRequired,
	mode: PropTypes.oneOf(['point', 'polygon']),
};



export const ModalLocatorMap = ({ isOpen, setIsOpen, handleLocationUpdate, mode = 'point' }) => {

	const handleOk = () => {
		setIsOpen(false);
	};

	const handleCancel = () => {
		setIsOpen(false);
	};

	return (
		<>
			<Modal
				title="Select Location"
		        closable={{ 'aria-label': 'Custom Close Button' }}
        		open={isOpen}
    		    onOk={handleOk}
        		onCancel={handleCancel}
				width={{
			        xs: '90%',
			        sm: '80%',
			        md: '70%',
			        lg: '60%',
			        xl: '50%',
			        xxl: '40%',
			    }}			>
				<Text type="secondary">Click on the map to select a location, or use the
					 search tool to find an address or place.</Text>
				<LocatorMap handleLocationUpdate={handleLocationUpdate} mode={mode} />
			</Modal>
		</>
	);
};

ModalLocatorMap.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	handleLocationUpdate: PropTypes.func.isRequired,
	mode: PropTypes.oneOf(['point', 'polygon']),
};

export default ModalLocatorMap;
