import {  useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Modal, Typography} from 'antd';
//const { Search } = Input;
const { Text } = Typography;

import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import "@arcgis/core/assets/esri/themes/light/main.css";
import '@arcgis/map-components/components/arcgis-basemap-gallery';
import '@arcgis/map-components/components/arcgis-expand';
import '@arcgis/map-components/components/arcgis-locate';
import '@arcgis/map-components/components/arcgis-search';
import Graphic from "@arcgis/core/Graphic.js";
//import * as locator from "@arcgis/core/rest/locator.js";

import Zoom from "@arcgis/core/widgets/Zoom.js";

//const API_BASE = 'https://agwater.org:5556';

const LocatorMap = ({ handleLocationUpdate }) => {

	const mapDiv = useRef(null);
	const basemapGalleryRef = useRef(null);
	const basemapExpandRef = useRef(null);
	const locateRef = useRef(null);
	const searchRef = useRef(null);
	const [latLong, setLatLong] = useState(null);

	useEffect(() => {
		const basemapGallery = basemapGalleryRef.current;
		const basemapExpand = basemapExpandRef.current;
		if (!mapDiv.current || !basemapGallery || !basemapExpand) return;

		// Create map with initial basemap
		const map = new Map({
			basemap: "topo-vector"
		});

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
		basemapGallery.view = view;
		basemapExpand.view = view;

		const setSelectedLocation = (point) => {
			if (!point || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return;

			setLatLong({ lat: point.latitude, lng: point.longitude });
			view.graphics.removeAll();
			view.graphics.add(new Graphic({
				geometry: point,
				symbol: {
					type: 'simple-marker',
					color: '#1677ff',
					size: 12,
					outline: { color: '#ffffff', width: 2 },
				},
			}));
			view.goTo({ center: [point.longitude, point.latitude], zoom: 14 });
			handleLocationUpdate({ lat: point.latitude, lng: point.longitude });
		};

		const clickHandle = view.on('click', (event) => {
			const point = view.toMap(event);
			setSelectedLocation(point);
		});

		// Search component (addresses and places).
		const search = searchRef.current;
		const handleSearchResult = (event) => {
			const geometry = event.detail?.result?.feature?.geometry;
			const point = geometry?.latitude != null && geometry?.longitude != null
				? geometry
				: geometry?.extent?.center;
			if (point) setSelectedLocation(point);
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
			if (position) {
				setSelectedLocation({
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
		};

	}, [handleLocationUpdate]);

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
};



const ModalLocatorMap = ({ isOpen, setIsOpen, handleLocationUpdate }) => {

	const handleOk = () => {

		setIsOpen(false);
	};

	const handleCancel = () => {
		setIsOpen(false);
	};

	return (
		<>
			<Modal
				title="Select LocateLocation"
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
				<LocatorMap handleLocationUpdate={handleLocationUpdate} />
			</Modal>
		</>
	);
};

ModalLocatorMap.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	handleLocationUpdate: PropTypes.func.isRequired,
};

export default ModalLocatorMap;
