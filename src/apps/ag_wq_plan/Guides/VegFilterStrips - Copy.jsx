import { isValidElement, useCallback, useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Alert, Button, Card, Collapse, Col, Image, Input, List, Row, Space, Spin, Typography, Table, } from 'antd';
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
const { Paragraph, Text, Title, Link } = Typography;
const { Search } = Input;

import SSURGOTable from '../maps/SSURGOTable';
import FilterStripCalc from '../calculators/FilterStripCalc';
import FilterStripEventCalc from '../calculators/FilterStripEventCalc';

import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import "@arcgis/core/assets/esri/themes/light/main.css";
import '@arcgis/map-components/components/arcgis-basemap-gallery';
import '@arcgis/map-components/components/arcgis-expand';
import Graphic from "@arcgis/core/Graphic.js";
import * as locator from "@arcgis/core/rest/locator.js";

import ArcGISSearch from "@arcgis/core/widgets/Search.js";

import Locate from "@arcgis/core/widgets/Locate.js";
import Zoom from "@arcgis/core/widgets/Zoom.js";

const API_BASE = 'https://agwater.org:5556';

import ModalLocatorMap from '../LocatorMap';



import figure1 from './assets/vegetated-filter-strips-figure-1.jpg';
import figure2 from './assets/vegetated-filter-strips-figure-2.png';
import figure3 from './assets/vegetated-filter-strips-figure-3.png';
import figure4 from './assets/vegetated-filter-strips-figure-4.png';
import figure5 from './assets/vegetated-filter-strips-figure-5.png';
import figure6 from './assets/vegetated-filter-strips-figure-6.png';
import figure7 from './assets/vegetated-filter-strips-figure-7.png';
import figure10 from './assets/vegetated-filter-strips-figure-10.png';

const Figure = ({ src, alt, caption }) => (
	<figure style={{ margin: '24px 0', textAlign: 'center' }}>
		<Image src={src} alt={alt} style={{ maxWidth: '100%', maxHeight: 520, objectFit: 'contain' }} />
		{caption && (
			<figcaption style={{ marginTop: 8, fontSize: 13 }}>
				{caption}
			</figcaption>
		)}
	</figure>
);

Figure.propTypes = {
	src: PropTypes.string.isRequired,
	alt: PropTypes.string.isRequired,
	caption: PropTypes.string,
};

/*

const OregonMap = ({ updateLocation }) => {

	const mapDiv = useRef(null);
	const basemapGalleryRef = useRef(null);
	const basemapExpandRef = useRef(null);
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
			updateLocation({ lat: point.latitude, lng: point.longitude });
		};

		const clickHandle = view.on('click', (event) => {
			const point = view.toMap(event);
			setSelectedLocation(point);
		});

		// Search widget (addresses and places)
		const search = new ArcGISSearch({
			view: view,
			placeholder: "Search address or place...",
			includeDefaultSources: true
		});
		const searchHandle = search.on('select-result', (event) => {
			const geometry = event.result?.feature?.geometry;
			const point = geometry?.latitude != null && geometry?.longitude != null
				? geometry
				: geometry?.extent?.center;
			if (point) setSelectedLocation(point);
		});

		// Locate the user's current device location.
		const locate = new Locate({ view });
		const locateHandle = locate.on('locate', (event) => {
			setSelectedLocation(event.position);
		});

		// Zoom controls
		const zoom = new Zoom({
			view: view
		});

		// Add widgets to map
		view.ui.add(search, {
			position: "top-left",
			index: 0
		});

		view.ui.add(locate, {
			position: "bottom-left"
		});

		view.ui.add(zoom, {
			position: "bottom-right"
		});

		// Cleanup
		return () => {
			clickHandle.remove();
			searchHandle.remove();
			locateHandle.remove();
			basemapGallery.view = null;
			basemapExpand.view = null;
			view.ui.remove(search);
			view.ui.remove(locate);
			view.ui.remove(zoom);
			search.destroy();
			locate.destroy();
			zoom.destroy();
			view.destroy();
		};

	}, [updateLocation]);

	return (
		<>
			<div style={{ position: 'relative', width: '100%', height: 400, minHeight: 400 }}>
				<div ref={mapDiv} style={{ width: '100%', height: '100%' }} />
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

OregonMap.propTypes = {
	updateLocation: PropTypes.func.isRequired,
};
*/


/*
const OregonMapPanel = ({cardTitle, cardDescription, cardContent, data, isLoading, mapOpen, setMapOpen, handleLocationUpdate, error}) => {
	return (
		<div style={{ width: '100%' }}>
			<Button
				aria-expanded={mapOpen}
				onClick={() => setMapOpen((open) => !open)}
				style={{
					display: 'block',
					marginBottom: 0,
					borderRadius: '6px 6px 0 0',
					borderBottom: 0,
				}}
			>
				{mapOpen ? 'Hide map' : 'Show map'}
			</Button>
			<div style={{ display: 'flex', alignItems: 'stretch', width: '100%' }}>
				<div
					aria-hidden={!mapOpen}
					style={{
						flexBasis: mapOpen ? '100%' : '0%',
						flexGrow: mapOpen ? 1 : 0,
						flexShrink: 1,
						minWidth: 0,
						overflow: 'hidden',
						borderRadius: '0 6px 6px 6px',
						transition: 'flex-basis 300ms ease',
					}}
				>
					<LocatorMap updateLocation={handleLocationUpdate} />
				</div>
				<div
					aria-hidden={mapOpen}
					style={{
						flexBasis: !mapOpen ? '0%' : '100%',
						flexGrow: !mapOpen ? 1 : 0,
						flexShrink: 1,
						minWidth: 0,
						overflow: 'hidden',
						borderRadius: '0 6px 6px 6px',
						transition: 'flex-basis 300ms ease',
					}}
				>
					<Card style={{ height: '100%', borderRadius: '0 6px 6px 6px' }}>
						<Title level={4}>{cardTitle}</Title>
						<Paragraph>
							{cardDescription}
						</Paragraph>
						{error && <Alert type="error" showIcon message={error} />}
						<Spin spinning={isLoading} tip="Loading data...">
							{data ? (
								cardContent
							) : (
								!isLoading && <Text type="secondary">Select a location on the map to load soil data.</Text>
							)}
						</Spin>
					</Card>
				</div>
			</div>
		</div>
	);
}


OregonMapPanel.propTypes = {
	cardTitle: PropTypes.string.isRequired,
	cardDescription: PropTypes.string.isRequired,
	cardContent: PropTypes.node.isRequired,
	data: PropTypes.object,
	isLoading: PropTypes.bool.isRequired,
	mapOpen: PropTypes.bool.isRequired,
	setMapOpen: PropTypes.func.isRequired,
	handleLocationUpdate: PropTypes.func.isRequired,
	error: PropTypes.string,
	precipEventsData: PropTypes.object,
};

*/



const OregonMapPanel = ({ cardTitle, cardDescription, cardContent, data, isLoading, mapOpen, setMapOpen, handleLocationUpdate, error }) => {
	return (
		<div style={{ width: '100%' }}>
			<Card style={{ height: '100%', borderRadius: '0 6px 6px 6px' }}>
				<Title level={4}>{cardTitle}</Title>
				<Paragraph>
					{cardDescription}
				</Paragraph>
				{error && <Alert type="error" showIcon message={error} />}
				<Spin spinning={isLoading} tip="Loading data...">
					{data ? (
						cardContent
					) : (
						!isLoading && <Text type="secondary">Select a location on the map to load soil data.</Text>
					)}
				</Spin>
			</Card>
		</div>
	);
}





const getPrecipitationByPeriod = (precipEventsData) => {
	if (!precipEventsData) {
		return [];
	}

	const periods = precipEventsData.return_period_years;
	const precipitation = precipEventsData.precipitation_mm;
	const data = [];
	periods.forEach((period, index) => {
		data.push({ 'period': Number(period), 'precip': Number(precipitation[index]) });
	});

	return data;
};

const PrecipEventsData = ({ precipEventsData }) => {
	const chartData = getPrecipitationByPeriod(precipEventsData);
	return (
		<div>
			<Title level={5}>Climate Data</Title>
			<Paragraph>
				Precipitation by period for the selected location.
			</Paragraph>
			{chartData.length > 0 ? (
				<div style={{ width: '100%', height: 300 }}>
					<ResponsiveContainer width="100%" height="100%">
						<LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 20, left: 16 }}>
							<CartesianGrid strokeDasharray="3 3" />
							<XAxis
								dataKey="period"
								label={{ value: 'Design Period (Years)', position: 'insideBottom', offset: -12 }}
							/>
							<YAxis
								dataKey="precip"
								label={{ value: 'Design 24 hour Storm (mm)', angle: -90, position: 'insideLeft' }} />
							<Tooltip
								labelFormatter={(period) => `Period: ${period}`}
								formatter={(value) => [value.toFixed(1) + " mm", 'Design 24 hour Storm']}
							/>
							<Line
								type="monotone"
								dataKey="precip"
								name="Precip"
								stroke="#1890ff"
								strokeWidth={2}
								dot={{ r: 4 }}
								activeDot={{ r: 6 }}
							/>
						</LineChart>
					</ResponsiveContainer>
				</div>
			) : (
				<Text type="secondary">
					{precipEventsData
						? 'No precipitation-by-period data was returned.'
						: 'Climate data is not available for the selected location.'}
				</Text>
			)}
		</div>
	);
}

PrecipEventsData.propTypes = {
	precipEventsData: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};

/*
const LocalData = ({ soilData, precipEventsData, isLoading, mapOpen, setMapOpen, handleLocationUpdate, error, localAddress }) => {

	let cardDescription = "";
	if (localAddress)
		cardDescription = `Local data for the selected location: ${localAddress}`;
	else
		cardDescription = (<>Use the map to select a location in Oregon. The selected location will be used to determine local data for the selected area, including soil erodibility, slope, and other factors that may influence the design of a vegetated filter strip."; <Button>Set Location</Button></>);

	return (
		<OregonMapPanel
			cardTitle="Local Data"
			cardDescription={cardDescription}
			cardContent={(
				<Collapse
					accordion
					defaultActiveKey={['ssurgo']}
					items={[
						{
							key: 'ssurgo',
							label: 'SSURGO Soil Data',
							children: <SSURGOTable soilData={soilData} />,
						},
						{
							key: 'precip_events',
							label: 'Design Storm Precipitation Events',
							children: <PrecipEventsData precipEventsData={precipEventsData} />,
						}]}
				/>
			)}
			data={soilData}
			isLoading={isLoading}
			mapOpen={mapOpen}
			setMapOpen={setMapOpen}
			handleLocationUpdate={handleLocationUpdate}
			error={error}
		/>
	);
}

LocalData.propTypes = {
	soilData: PropTypes.object,
	precipEventsData: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
	isLoading: PropTypes.bool.isRequired,
	mapOpen: PropTypes.bool.isRequired,
	setMapOpen: PropTypes.func.isRequired,
	handleLocationUpdate: PropTypes.func.isRequired,
	error: PropTypes.string,
	localAddress: PropTypes.string,
};
*/
const DesignTools = ({ soilData, isLoading, mapOpen, setMapOpen, handleLocationUpdate, error, localAddress }) => {
	return (
		<OregonMapPanel
			cardTitle="Design Tools for Vegetative Filter Strips"
			cardDescription={localAddress ?
				`The selected location is: ${localAddress}` :
				"Use the map to select a location in Oregon. The selected location will be used to determine local data input into the design tools"
			}
			cardContent={(
				<Collapse
					accordion
					defaultActiveKey={['filter_strip_design']}
					items={[
						{
							key: 'filter_strip',
							label: 'Simple Filter Strip Designer',
							children: <FilterStripCalc soilData={soilData} />,
						},
						{
							key: 'filter_strip_events',
							label: 'Advanced Filter Strip Designer',
							children: <FilterStripEventCalc soilData={soilData} />,
						},
					]}
				/>
			)}
			data={soilData}
			isLoading={isLoading}
			mapOpen={mapOpen}
			setMapOpen={setMapOpen}
			handleLocationUpdate={handleLocationUpdate}
			error={error}
		/>
	);
}

DesignTools.propTypes = {
	soilData: PropTypes.object,
	isLoading: PropTypes.bool.isRequired,
	mapOpen: PropTypes.bool.isRequired,
	setMapOpen: PropTypes.func.isRequired,
	handleLocationUpdate: PropTypes.func.isRequired,
	error: PropTypes.string,
	localAddress: PropTypes.string,
};

const getSearchableText = (value) => {
	if (value == null || typeof value === 'boolean' || typeof value === 'function') {
		return '';
	}
	if (typeof value === 'string' || typeof value === 'number') {
		return String(value);
	}
	if (Array.isArray(value)) {
		return value.map(getSearchableText).join(' ');
	}
	if (isValidElement(value)) {
		return getSearchableText(value.props);
	}
	if (typeof value === 'object') {
		return Object.entries(value)
			.filter(([key]) => !['key', 'ref', 'src', 'style'].includes(key))
			.map(([, item]) => getSearchableText(item))
			.join(' ');
	}
	return '';
};


const VegFilterStrips = () => {
	const [searchText, setSearchText] = useState('');
	const [activeKeys, setActiveKeys] = useState([]); //sections.map(({ key }) => key));

	const [mapOpen, setMapOpen] = useState(true);

	// data management for soil data retrieval, design tools, etc
	const [soilData, setSoilData] = useState(null);
	const [precipEventsData, setPrecipEventsData] = useState(null);
	const localAddress = useRef(null);
	const [location, setLocation] = useState(null); // lat.lng. object

	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);
	const requestController = useRef(null);

	useEffect(() => () => requestController.current?.abort(), []);

	const handleLocationUpdate = useCallback(async (_location) => {
		requestController.current?.abort();
		const controller = new AbortController();
		requestController.current = controller;
		setSoilData(null);
		localAddress.current = null;
		setError(null);
		setIsLoading(true);

		setLocation({ "latitude": _location.lat, "longitude": _location.lng });
		// reverse-geococde the selected location to get a human-readable address
		try {
			const result = await locator.locationToAddress(
				"https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer",
				{
					location: {
						longitude: _location.lng,
						latitude: _location.lat,
					},
				},
			);
			if (requestController.current === controller) {
				localAddress.current = result?.address
					?? result?.attributes?.Match_addr
					?? null;
				console.log("Reverse-geocoded address:", localAddress.current);
			}
		} catch (geocodeError) {
			if (requestController.current === controller && geocodeError.name !== "AbortError") {
				console.error("Error reverse-geocoding selected location:", geocodeError);
			}
		}

		try {
			const params = new URLSearchParams({
				latitude: String(_location.lat),
				longitude: String(_location.lng),
			});
			const response = await fetch(
				`${API_BASE}/data/soils/ssurgo/point?${params}`,
				{ signal: controller.signal },
			);
			if (!response.ok) {
				throw new Error(`Soil data request failed (${response.status}).`);
			}
			setSoilData(await response.json());
			setMapOpen(false); // Automatically close the map when data is successfully loaded
		} catch (fetchError) {
			if (fetchError.name !== 'AbortError') {
				console.error('Error retrieving soil data:', fetchError);
				setError('Unable to retrieve soil data for this location.');
			}
		} finally {
			if (!controller.signal.aborted) {
				setIsLoading(false);
			}
		}
		// get climate data for the location
		try {
			const params = new URLSearchParams({
				latitude: String(_location.lat),
				longitude: String(_location.lng),

			});
			const response = await fetch(
				`${API_BASE}/data/weather/precip/event?${params}`,
				{ signal: controller.signal },
			);
			if (!response.ok) {
				throw new Error(`Climate data request failed (${response.status}).`);
			}
			setPrecipEventsData(await response.json());
			setMapOpen(false); // Automatically close the map when data is successfully loaded
		} catch (fetchError) {
			if (fetchError.name !== 'AbortError') {
				console.error('Error retrieving climate data:', fetchError);
				setError('Unable to retrieve climate data for this location.');
			}
		} finally {
			if (!controller.signal.aborted) {
				setIsLoading(false);
			}
		}


	}, []);



	const sections = [
		{
			key: 'description',
			title: 'Description',
			searchText: 'vegetated filter strip VFS herbaceous vegetation sediment nutrients pollutants runoff waterway wetland erosion infiltration storm events',
			content: (
				<>
					<Row gutter={[16, 16]}>
						<Col xs={24} md={12}>
							<Paragraph>
								A Vegetated Filter Strip (VFS) is an area of herbaceous vegetation, located on the outer edges of fields in farm production, designed to filter sediment, nutrients, and other pollutants from surface water runoff before reaching a waterway or wetland. A VFS may be used in combination with vegetated stream buffers and other erosion prevention and control practices. The VFS’s vegetation slows the velocity of surface water runoff causing the sediment, and pollutants bound to sediment, to deposit. The vegetation and root structure also help prevent erosion and increase infiltration of surface water runoff into VFS soils to capture and slow the movement of dissolved nutrients and pollutants from reaching the waterway.  A VFS is designed to treat overland flow from 80 to 90% of all storm events on average
							</Paragraph>

						</Col>
						<Col xs={24} md={12}>
							<Figure
								src={figure1}
								alt="Vegetated filter strip between an agricultural field and a waterway."
								caption="Figure 1. A vegetative filter strip provides a buffer between the edge of a tilled field and a stream. Photo by the U.S. Department of Agriculture."
							/>
						</Col>
					</Row>
				</>
			),
		},
		{
			key: 'design-components',
			title: 'Design Components and Considerations',
			searchText: 'climate soil erodibility R factor RUSLE2 K factor slope width vegetation rainfall runoff Oregon Coast Range Willamette Valley Eastern Oregon Central Oregon',
			content: (
				<>
					<Paragraph>
						VFS designs vary in width and vegetation based on the interaction of inherent site conditions, such as climate, soil erodibility, slope steepness, and slope length, with farm management practices, preferences, and availability of seed and vegetation to be established.
					</Paragraph>


					<Title level={4}>Slope and width</Title>
					<Paragraph>
						VFS slopes should be designed to filter sediment and infiltrate surface runoff while
						allowing overland flow during larger events. The VFS slope and width should vary,
						based on site conditions, to improve treatment. Figure 2 illustrates naming conventions for
						width, length, and general direction of flow.
					</Paragraph>
					<ul>
						<li>The VFS slope should be ½ or less than the contributing field slope, yet no greater than 5% or less than 1% (Figure 3). </li>
						<li>The USDA NRCS minimum width for a VFS is 20 ft for capturing total suspended solids (TSS) and 30 feet for capturing dissolved contaminants (e.g. nitrogen, phosphorous) and pathogens (e.g. bacteria) in runoff. However, VFS widths and slopes should be adjusted for site conditions</li>
					</ul>

					<Row gutter={[16, 16]}>
						<Col xs={24} md={12}>
							<Figure
								style={{ maxWidth: '50%' }}
								src={figure2}
								alt="Design diagram showing the width and length of a vegetated filter strip."
								caption="Figure 2. A design diagram illustrating the convention for VFS width, length, and runoff flow direction."
							/>
						</Col>
						<Col xs={24} md={12}>
							<Figure
								style={{ maxWidth: '50%' }}
								src={figure3}
								alt="Vegetated filter strip design scenarios showing slope relationships."
								caption="Figure 3. Scenario 1 shows the maximum recommendation for
									VFS slope (5%). This recommendation remains even if the slope
									of the contributing field is greater than 10%. Scenario 2 shows the
									minimum slopes (1%) of both the VFS and the contributing field."
							/>
						</Col>
					</Row>

					<Paragraph>
						Infiltrating surface water runoff into the VFS improves the efficiency of capturing and holding sediment and nutrients. Runoff
						velocities increase from low (1-2%) to high slopes (4%-5%) reducing the time to infiltrate the soil. Therefore:
						<br /><br />

						<ul>
							<li>VFS widths should increase with increasing slope to maintain effectiveness (Figure 4).</li>
							<li>Similarly, VFS widths should increase when contributing fields have slopes greater than 10% due to increased flow
								velocity and sediment deposits</li>
						</ul>
						<Figure
							src={figure4}
							alt="Vegetated filter strip design scenarios showing slope relationships."
							caption="Figure 4. Example of expanding VFS widths due to steeper slopes to improve surface water runoff treatment."
						/>

					</Paragraph>

					<Alert
						type="info"
						showIcon
						message="Slope and width should be selected for site conditions."
						description="Higher slopes generally call for wider filter strips. Highly erodible soils, contributing fields steeper than 10%, and wildlife habitat goals may require additional width or other erosion-control practices."
						style={{ marginBottom: 16 }}
					/>



					<Title level={4}>Climate and soil erodibility</Title>
					<Paragraph>
						Rainfall, surface water runoff, and soil characteristics influence erosion potential
						across the state. A site with higher erosion potential than another site with the
						same slope can deliver more sediment to the VFS and waterway.
					</Paragraph>

					<Alert
						type="info"
						showIcon
						message="Erosion Potential"
						description="VFS widths should be increased and slopes decreased to expand sediment filtering capacity for sites with higher erosion potential."
					/>
					<br />

					<Paragraph>
						The USDA NRCS uses
						an R factor to quantify the erosivity of rainfall and runoff, and a K factor to
						represent soil erodibility based on texture, permeability, organic matter,
						structure, and mineralogy. Comparing these values helps determine whether local
						conditions are more prone to erosion.
					</Paragraph>

					<Title level={5}>Typical R Factor Ranges</Title>
					<Table
						size="small"
						pagination={false}
						rowKey="location"
						scroll={{ x: 'max-content' }}
						columns={[
							{ title: 'Location', dataIndex: 'location', key: 'location' },
							{ title: 'Typical Range', dataIndex: 'range', key: 'range' },
						]}
						dataSource={[
							{
								location: 'Coast Range and Willamette Valley',
								range: '200 to 600, with higher values in wetter areas.',
							},
							{
								location: 'Eastern Oregon, desert and high-desert regions',
								range: '100 to 200, reflecting drier conditions.',
							},
							{
								location: 'Mountain and high-elevation areas',
								range: 'Can exceed 800 to 1,000 in the wettest, storm-prone zones.',
							},
						]}
					/>

					<Title level={5}>Typical K Value Ranges</Title>
					<Table
						size="small"
						pagination={false}
						rowKey="soilType"
						scroll={{ x: 'max-content' }}
						columns={[
							{ title: 'Soil Type', dataIndex: 'soilType', key: 'soilType' },
							{ title: 'Typical Range', dataIndex: 'range', key: 'range' },
							{ title: 'Description', dataIndex: 'description', key: 'description' },
						]}
						dataSource={[
							{
								soilType: 'Clay soils',
								range: '0.05–0.15',
								description: 'Low erodibility; strong cohesion.',
							},
							{
								soilType: 'Sandy soils',
								range: '0.05–0.20',
								description: 'Low to moderate erodibility; low runoff but easily detached.',
							},
							{
								soilType: 'Silt loam soils',
								range: '0.25–0.40',
								description: 'Moderate erodibility.',
							},
							{
								soilType: 'High-silt soils',
								range: 'Greater than 0.40',
								description: 'Most erodible; prone to crusting and high runoff.',
							},
						]}
					/>


					<Title level={4}>Additional Considerations</Title>
					<Row gutter={[16, 16]}>
						<Col xs={24} md={12}>
							<Paragraph>
								<strong>Sheet Flow Requirement</strong> - Runoff must enter and move
								through the VFS as sheet flow, not as concentrated flow.
								Concentrated flow does not allow for effective sediment
								filtering and water infiltration, and it could lead to erosion
								that forms small rills and gullies (Dillaha, 1989).
								Incorporating a level spreader or check dam to correct
								the flow before entering the VFS may be necessary in
								some cases (Figure 6).
							</Paragraph>
						</Col>
						<Col xs={24} md={12}>

							<Figure
								src={figure10}
								alt="Vegetated filter strip design scenarios showing slope relationships."
								caption="Figure 6. A drawing showing concentrated flow on the left and correcting concentrated flow to sheet flow on the right using a berm."
							/>
						</Col>
					</Row>

					<Paragraph>
						<strong>Slow Infiltration Rates</strong> - Soils with high clay content may cause water to drain more slowly and pool within the VFS. The
						width may need to be larger to increase infiltration.
					</Paragraph>
					<Paragraph>
						<strong>Location and Protection</strong> - VFSs are placed around the edges of fields between the contributing field and waterway. The VFS should be
						protected from equipment and livestock to prevent vegetation damage, soil compaction, and rills and gullies from forming.
						<br /><br />
						If the contributing field is subject to activities that may increase soil erosion, such as converting crops or deep tilling, a wider
						VFS may be needed to accommodate the potential increase in sediment loading from erosion.
					</Paragraph>
					<Paragraph>
						<strong>Variable Soil Types</strong> - Soil types of the contributing field and VFS may be different. The width of the VFS may need to be
						wider to accommodate a greater influx of runoff if the contributing field has low permeability or shallow depth to a restrictive
						layer.
					</Paragraph>
					<Paragraph>
						<strong>Additional Benefits</strong> - VFS areas provide benefits to aquatic and terrestrial wildlife, including pollinators. Increasing VFS width
						enhances these benefits in addition to retaining sediment, nutrients, and other potential pollutants from entering waterways
						(see Pollutant Removal section)
					</Paragraph>

					<Title level={4}>Vegetation</Title>
					<Paragraph>
						VFS vegetation should include stiff-stemmed, perennial grasses, sedges,
						and rushes, that are able to withstand partial burial from sediment
						deposition and periodic flooding, provide high percentage cover over the
						VFS, and are suited to current site conditions (Douglas-Mankin et al. 2021).
						Vegetation reduces overland flow velocities and erosive capacity, while enhancing
						soil structure, porosity, and water infiltration (Kumwimba et al. 2024). Multiple
						lists of plants providing these functions are available for the U.S.;
						however, these plants and seeds may not be available for purchase or do not grow
						well in the local climate and site conditions. Therefore, alternative
						plants with similar growth habits for the local conditions must be considered.
					</Paragraph>

					<Paragraph>
						The USDA provides a <Link href="https://planthardiness.ars.usda.gov/" target="_blank" rel="noreferrer">
							Plant Hardiness Zone Map
						</Link> to help choose plants
						appropriate to site conditions.
						VFS plant lists and seeding rates are provided ……..as examples.
						(Need plant list and seeding rates based on geographic areas).
					</Paragraph>
				</>
			),
		},
		{
			key: 'maintenance',
			title: 'Maintenance Considerations',
			searchText: 'maintenance weeding repair storm events mowing vegetation nutrients supplemental sediment accumulation slope gullies channels plowing reseed',
			content: (
				<>
					<List
						dataSource={[
							{
								title: 'Weeding',
								description: 'Periodically inspect and remove unwanted species to maintain the vegetation within the VFS.',
							},
							{
								title: 'Repair after storm events',
								description: 'Check the VFS after major storm events for signs of erosion or soil movement. Heavy runoff can wash soil away and create rills and gullies within the VFS. If soil has been moved or has been disturbed, redistribute the soil and reseed those areas as needed (NRCS, 2024).',
							},
							{
								title: 'Mowing vegetation',
								description: 'Vegetation within the VFS can help remove nutrients from runoff by capturing and storing them in its roots. Regularly removing above-ground vegetation helps remove these captured nutrients from the VFS and is recommended at least once per year (NRCS, 2024).',
							},
							{
								title: 'Supplemental nutrients',
								description: 'Maintain healthy, dense vegetation within the VFS to support its effectiveness. If vegetation becomes sparse, supplemental nutrients can be applied as needed to maintain stand density (NRCS, 2024).',
							},
							{
								title: 'Sediment accumulation over time',
								description: 'It is important to inspect the VFS periodically to prevent the formation of small channels, gullies, and changes in slope. Over time, accumulation of sediment within the VFS might gradually change its slope. Activities in the contributing field, such as plowing, may also form a small ditch or channel between the field and the VFS (Dillaha, 1989). Figure 5 shows a drawing of the initial design of the VFS and the potential impacts on a VFS with minimal maintenance over time.',
							},
						]}
						renderItem={(item) => (
							<List.Item>
								<div>
									<Text strong>{item.title}. </Text>
									{item.description}
								</div>
							</List.Item>
						)}
					/>
					<Figure
						src={figure5}
						alt="Illustration of how sediment accumulation and limited maintenance can change a filter strip over time."
						caption="Figure 7. An exaggerated drawing to show how minimal maintenance might impact the VFS."
					/>
				</>
			),
		},
		{
			key: 'pollutant-removal',
			title: 'Pollutant Removal',
			searchText: 'pollutant removal sediment organic materials total suspended solids TSS phosphorus nitrogen runoff infiltration dissolved contaminants retention width 70% 80%',
			content: (
				<>
					<Paragraph>
						VFSs filter Total Suspended Solids from runoff, including sediment, organic materials, and compounds attached to them, including nutrients (phosphorus and nitrogen). VFSs also infiltrate surface water runoff into the soil along with dissolved nutrients, such as nitrogen and phosphorus, and other compounds that become available for plant uptake, microbial degradation, leaching to groundwater, and loss to the atmosphere. VFSs tend to be more efficient in removing TSS from runoff compared to total phosphorus (Figure 9), total nitrogen, and surface water (Figure 10). This is due to not all overland flow being infiltrated and carrying dissolved nutrients through the VFS. Therefore, VFS buffer widths should be increased if removing nutrients and other compounds are the primary goals over TSS and sediment.
					</Paragraph>

					<Row gutter={[16, 16]}>
						<Col xs={24} md={12}>
							<Figure
								src={figure6}
								alt="Illustration accompanying the guide's discussion of pollutant removal by vegetated filter strips."
								caption="Figure 8. Percent removal rates of TSS and TP increase as filter width increases. This chart was created using data from Douglas-Mankin 2021 'Review of Filter Strip Performance and Function for Improving Water Quality from Agricultural Lands.'"
							/>
						</Col>
						<Col xs={24} md={12}>
							<Figure
								src={figure7}
								alt="Chart illustrating filter-strip width and pollutant removal."
								caption="Figure 9. . Percent removal rates of runoff and TN increase as filter width increases. This chart was created using data from Douglas-Mankin 2021 'Review of Filter Strip Performance and Function for Improving Water Quality from Agricultural Lands.'"
							/>
						</Col>
					</Row>
					<Paragraph>
						The NRCS VFS minimum width is 20ft for capturing Total Suspended Solids (TSS) and
						associated contaminants in runoff and 30ft for dissolved contaminants (e.g. nitrogen,
						phosphorous) and pathogens (e.g. bacteria). A comprehensive review of studies
						reports VFSs of 20ft have a 70% sediment retention while a 30ft width has
						an 80% sediment retention (Douglas-Mankin et al.)
					</Paragraph>
				</>
			),
		},
		{
			key: 'local_data',
			title: 'Relevant Local Data',
			searchText: 'data site sediment organic materials total suspended solids TSS phosphorus nitrogen runoff infiltration dissolved contaminants retention width 70% 80%',
			content: (
				<>
					<Title level={3}>Local Data</Title>

					{localAddress ? (
						<Paragraph>
							Local data for the selected location:
						</Paragraph>
					) : (
						<Paragraph>
							Set a location in Oregon to view local data.
							The selected location will be used to determine 
							local data for the selected area, including soil erodibility, slope, and other factors that 
							may influence the design of a vegetated filter strip.
							<Button type="primary" onClick={() => setMapOpen(true)}>
								Select Location
							</Button>
						</Paragraph>
					)}

					{ mapOpen && (
						<ModalLocatorMap />
					)}


					<Collapse
						accordion
						defaultActiveKey={['ssurgo']}
						items={[
							{
								key: 'ssurgo',
								label: 'SSURGO Soil Data',
								children: <SSURGOTable soilData={soilData} />,
							},
							{
								key: 'precip_events',
								label: 'Design Storm Precipitation Events',
								children: <PrecipEventsData precipEventsData={precipEventsData} />,
							}]}
					/>
				</>
			),
		},
		{
			key: 'design_tools',
			title: 'Design Tools',
			searchText: 'data design site sediment organic materials total suspended solids TSS phosphorus nitrogen runoff infiltration dissolved contaminants retention width 70% 80%',
			content: (
				<>
					<DesignTools
						soilData={soilData}
						isLoading={isLoading ? true : false}
						mapOpen={mapOpen}
						setMapOpen={setMapOpen}
						handleLocationUpdate={handleLocationUpdate}
						error={error}
						localAddress={localAddress.current}
					/>
				</>
			),
		},
		{
			key: 'resources',
			title: 'Additional Resources (OSU Publications, Other BMPs, Videos)',
			searchText: 'resources BMPs grassed waterways riparian buffer limited grazing cover crops video OSU soil physical assessment',
			content: (
				<>
					<Paragraph>
						Soil erosion prevention and control practices rarely stop 100% of soil and pollutants from leaving the site. Therefore, it is recommended to install multiple practices to maximize efficiency. The following conservation practices are often used with Vegetative Filter Strips and should be considered for application.
					</Paragraph>
					<ul>
						<li>Grassed or Vegetated Waterways</li>
						<li>Vegetated Riparian Buffer Zones</li>
						<li>Vegetated Filter Strips within the fields of production, such as between crop rows</li>
						<li>Field Borders</li>
						<li>Cover Crops</li>
					</ul>
					<Paragraph>
						Sources of Related Information
					</Paragraph>
					<ul>
						<li>USDA and NRCS informational video on Vegetated Filter Strips</li>
						<li>OSU’s Soil Health Lab for Soil Testing Soil Physical Assessment</li>
					</ul>
					<Paragraph>
						Related ODA publications and NRCS Conservation Practice Standards (CPS):
					</Paragraph>
					<ul>
						<li>
							<Link href="https://www.oregon.gov/oda/Documents/Publications/naturalresources/FieldBordersAgWaterQuality.pdf" target="_blank" rel="noreferrer">
								ODA 6 Field Borders
							</Link>
						</li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-09/Filter_Strip_393_CPS.pdf" target="_blank" rel="noreferrer">
								NRCS 393 Vegetated filter strip
							</Link>
						</li>
						<li>NRCS 386 Field borders: </li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-11/390-NHCP-CPS-Riparian-Herbaceous-Cover-2022.pdf" target="_blank" rel="noreferrer">
								NRCS 390 Riparian Herbaceous Cover
							</Link>
						</li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-09/Riparian_Forest_Buffer_391_CPS_10_2020.pdf" target="_blank" rel="noreferrer">
								NRCS 391 Riparian Forest Buffer
							</Link>
						</li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-09/Herbaceous_Weed_Treatment_315_CPS_10_2020.pdf" target="_blank" rel="noreferrer">
								NRCS 315 Herbaceous weed treatment
							</Link>
						</li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-10/Wildlife_Habitat_Planting_420_NHCP_CPS_2018.pdf" target="_blank" rel="noreferrer">
								NRCS 420 Wildlife habitat planting
							</Link>
						</li>
						<li>
							<Link href="https://www.nrcs.usda.gov/sites/default/files/2022-12/612-NHCP-CPS-Tree-Shrub-Establishment-2022.pdf" target="_blank" rel="noreferrer">
								NRCS 612 Tree-Shrub Establishment
							</Link>
						</li>
					</ul>
					<Paragraph>
						NRCS guidelines for adapting the VFS for Wildlife and beneficial insects and pollinators:
					</Paragraph>
					<ul>
						<li>When appropriate, use native grass species that fulfill the purpose(s) of the practice while also providing habitat for priority wildlife.</li>
						<li>Add herbaceous plant species (including native forbs) to the seeding mix that are beneficial to wildlife and pollinators and are compatible for one of the listed purposes. Changing the seeding mix should not detract from the purpose for which the filter strip is established</li>
						<li>Increase the width beyond the minimum required. The additional area can increase food and cover for wildlife and pollinators.</li>
						<li>Management activities on filter strips (mowing, burning, or light disking), should not be done more than every other year with frequency dependent on geographical location to maintain the purpose(s) of the practice.</li>
						<li>Management activities should be completed outside of the primary nesting, fawning, and calving seasons. Activities should be timed to allow for regrowth before the growing season ends.</li>
						<li>Organic producers should submit plans and specifications to their certifying agent for approval prior to installation, as part of the organic producer’s organic system plan.</li>
					</ul>
				</>
			),
		},
		{
			key: 'references',
			title: 'References',
			searchText: 'references Dillaha Reneau Mostaghimi Lee Douglas-Mankin Helmers Harmel Kumwimba Akter Li Dzakpasu Ifon Manirakiza Muyembe Zhang Huang Guadie NRCS 2024 Renard Foster Weesies McCool Yoder RUSLE',
			content: (
				<List
					dataSource={[
						'Dillaha, T. A., Reneau, R. B., Mostaghimi, S., & Lee, D. (1989). Vegetative Filter Strips for Agricultural Nonpoint Source Pollution Control. 32(2).',
						'Douglas-Mankin, K. R., Helmers, M. J., & Harmel, R. D. (2021). Review of Filter Strip Performance and Function for Improving Water Quality from Agricultural Lands.',
						'Kumwimba, M. N., Akter, S., Li, X., Dzakpasu, M., Ifon, B. E., Manirakiza, B., Muyembe, D. K., Zhang, Y., Huang, J., & Guadie, A. (2024). Nutrient and sediment retention by riparian vegetated buffer strips: Impacts of buffer length, vegetation type and season. 369.',
						'NRCS. (2024, February). Conservation Practice Standard: Filter strip (Practice code 393). National Handbook of Conservation Practices. U.S. Department of Agriculture, Natural Resources Conservation Service.',
						'Renard, K. G., Foster, G. R., Weesies, G. A., McCool, D. K., & Yoder, D. C. (1997). Predicting soil erosion by water: A guide to conservation planning with the revised universal soil loss equation (RUSLE) (Agriculture Handbook No. 703). U.S. Department of Agriculture, Agricultural Research Service.',
					]}
					renderItem={(item, index) => (
						<List.Item>
							{index === 1 ? (
								<>
									Douglas-Mankin, K. R., Helmers, M. J., & Harmel, R. D. (2021).{' '}
									<Link href="https://doi.org/10.13031/trans.14169" target="_blank" rel="noreferrer">
										Review of Filter Strip Performance and Function for Improving Water Quality from Agricultural Lands
									</Link>.
								</>
							) : item}
						</List.Item>
					)}
				/>
			),
		},
	];


	const query = searchText.trim().toLocaleLowerCase();
	const filteredSections = query
		? sections.filter(({ title, searchText: sectionText, content }) =>
			`${title} ${sectionText} ${getSearchableText(content)}`
				.toLocaleLowerCase()
				.includes(query),
		)
		: sections;

	const handleSearch = (value) => {
		setSearchText(value);
		const query = value.trim().toLocaleLowerCase();
		if (query) {
			setActiveKeys(
				sections
					.filter(({ title, searchText: sectionText, content }) =>
						`${title} ${sectionText} ${getSearchableText(content)}`
							.toLocaleLowerCase()
							.includes(query),
					)
					.map(({ key }) => key),
			);
		}
	};

	const tableOfContents = filteredSections.map(({ key, title }) => (
		<li key={key} style={{ marginBottom: 6 }}>
			<Link href={`#vfs-section-${key}`} onClick={() => setActiveKeys((current) => [...new Set([...current, key])])}>
				{title}
			</Link>
		</li>
	));

	return (
		<div style={{ maxWidth: 1200, margin: '0.5em auto', padding: '16px' }}>
			<Title level={2}>Vegetated Filter Strips</Title>
			<Paragraph type="secondary">
				Conservation Field Guide · Brenna Gunnell and Derek Godwin, Biological & Ecological Engineering Department, Oregon State University
			</Paragraph>
			<Paragraph>
				Vegetated filter strips slow runoff, trap sediment, and support infiltration before
				surface water reaches streams, wetlands, or other receiving waters. Design and
				maintenance depend on slope, soils, vegetation, and flow conditions.
			</Paragraph>

			<Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
				<Col xs={24} md={8}>
					<Card size="small" title="NRCS minimum width">
						<Text strong>20 ft</Text> for total suspended solids (TSS)
					</Card>
				</Col>
				<Col xs={24} md={8}>
					<Card size="small" title="Dissolved contaminants and pathogens">
						<Text strong>30 ft</Text> minimum width cited in this guide
					</Card>
				</Col>
				<Col xs={24} md={8}>
					<Card size="small" title="Suggested VFS slope">
						<Text strong>1–5%</Text> with site-specific limits
					</Card>
				</Col>
			</Row>

			<Card size="small" title="On this page" style={{ marginBottom: 16 }}>
				<ol style={{ marginBottom: 0, paddingLeft: 20 }}>{tableOfContents}</ol>
			</Card>

			<Space wrap style={{ marginBottom: 12 }}>
				<Button onClick={() => setActiveKeys(sections.map(({ key }) => key))}>
					Expand all sections
				</Button>
				<Button onClick={() => setActiveKeys([])}>Collapse all sections</Button>
				<Button onClick={() => window.print()}>Print / Save PDF</Button>
			</Space>
			<Search
				allowClear
				aria-label="Search guide sections"
				placeholder="Search across sections"
				value={searchText}
				onChange={(event) => handleSearch(event.target.value)}
				style={{ marginBottom: 16 }}
			/>
			{searchText.trim() && (
				<Paragraph type="secondary" aria-live="polite">
					{filteredSections.length} section(s) match
				</Paragraph>
			)}
			{filteredSections.length > 0 ? (
				<Collapse
					accordion
					activeKey={activeKeys}
					onChange={(keys) => setActiveKeys(Array.isArray(keys) ? keys : [keys])}
					items={filteredSections.map(({ key, title, content }) => ({
						key,
						label: <span id={`vfs-section-${key}`}>{title}</span>,
						children: content,
					}))}
				/>
			) : (
				<Alert
					type="info"
					showIcon
					message="No sections match your search."
					description="Try another word or clear the search to view the full guide."
				/>
			)}
		</div>
	);
};

export default VegFilterStrips;
