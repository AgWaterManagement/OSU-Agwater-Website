import { lazy, Suspense } from 'react';
import PropTypes from 'prop-types';


import { useParams } from "react-router";




const VegFilterStrips = lazy(() => import('./VegFilterStrips'));

const decodeParam = (value) => {
    if (!value) return value;

    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const Guide = ({guide, latitude, longitude}) => {


    const params = useParams();
    let _guide = guide || decodeParam(params.guide);
    let _latitude = latitude ?? decodeParam(params.latitude);
    let _longitude = longitude ?? decodeParam(params.longitude);

    return (
        <>
            {_guide === 'VegFilterStrips' && (
                <Suspense fallback={<div role="status">Loading guide...</div>}>
                    <VegFilterStrips latitude={_latitude} longitude={_longitude} />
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