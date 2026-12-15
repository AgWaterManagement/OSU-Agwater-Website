import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import { useParams } from "react-router";
import * as locator from '@arcgis/core/rest/locator';


const API_BASE = 'https://agwater.org:5556';

const VegFilterStrips = lazy(() => import('./VegFilterStrips'));
//import VegFilterStrips from './VegFilterStrips';
import Title from 'antd/es/skeleton/Title';

const decodeParam = (value) => {
    if (!value) return value;

    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};


const Guide = ({guide, latitude, longitude}) => {

    const geocodeRequestId = useRef(0);
    const [localAddress, setLocalAddress] = useState(null);

	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);
	const requestController = useRef(null);
	//const geocodeRequestId = useRef(0);

	const [soilData, setSoilData] = useState(null);
	const [precipEventsData, setPrecipEventsData] = useState(null);

	useEffect(() => () => requestController.current?.abort(), []);

    const params = useParams();
    let _guide = guide || decodeParam(params.guide);
    let _latitude = latitude ?? decodeParam(params.latitude);
    let _longitude = longitude ?? decodeParam(params.longitude);

	const reverseGeocode = useCallback(async (lat, lng) => {
		const requestId = ++geocodeRequestId.current;
		setLocalAddress(null);

		if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
			return;
		}

		try {
			const result = await locator.locationToAddress(
				'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer',
				{ location: { latitude: lat, longitude: lng } },
			);
			if (geocodeRequestId.current === requestId) {
				const address = result?.address;
				const matchAddress = result?.attributes?.Match_addr;
				setLocalAddress(
					typeof address === 'string'
						? address
						: typeof matchAddress === 'string'
							? matchAddress
							: null,
				);
			}
		} catch (geocodeError) {
			if (geocodeRequestId.current === requestId) {
				console.error('Error reverse-geocoding selected location:', geocodeError);
			}
		}
	}, []);

	const handleLocationUpdate = useCallback(async (_location) => {
		requestController.current?.abort();
		const controller = new AbortController();
		requestController.current = controller;
		setSoilData(null);
		setError(null);
		setIsLoading(true);

		reverseGeocode(_location.lat, _location.lng);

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
			//setMapOpen(false); // Automatically close the map when data is successfully loaded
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
			//setMapOpen(false); // Automatically close the map when data is successfully loaded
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
	}, [reverseGeocode]);

	useEffect(() => {
		const lat = Number(latitude);
		const lng = Number(longitude);
		if (latitude == null || longitude == null || latitude === '' || longitude === '') {
			setLocalAddress(null);
			geocodeRequestId.current += 1;
			return;
		}

		reverseGeocode(lat, lng);
		return () => {
			geocodeRequestId.current += 1;
		};
	}, [latitude, longitude, reverseGeocode]);

    /*
                <Suspense fallback={<div role="status">Loading guide...</div>}>
                    <VegFilterStrips latitude={_latitude} longitude={_longitude} localAddress={localAddress}
                         soilData={soilData} precipEventsData={precipEventsData} handleLocationUpdate={handleLocationUpdate} />
                </Suspense>
                */


    return (
        <>
            {_guide === 'VegFilterStrips' && (
                <Suspense fallback={<div role="status">Loading guide...</div>}>
                    <VegFilterStrips latitude={_latitude} longitude={_longitude} localAddress={localAddress}
                         soilData={soilData} precipEventsData={precipEventsData} handleLocationUpdate={handleLocationUpdate} />
                </Suspense>
            )}
            {!_guide && <div>Guide not found</div>}
        </>
    );
};

Guide.propTypes = {
    guide: PropTypes.string,
    latitude: PropTypes.string,
    longitude: PropTypes.string,
};

export default Guide;