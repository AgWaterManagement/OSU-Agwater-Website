import { lazy, Suspense } from 'react';
import PropTypes from 'prop-types';

const VegFilterStrips = lazy(() => import('./VegFilterStrips'));

const Guide = ({ guide, localAddress }) => {
    return (
        <>
            {guide === 'VegFilterStrips' && (
                <Suspense fallback={<div role="status">Loading guide...</div>}>
                    <VegFilterStrips localAddress={localAddress} />
                </Suspense>
            )}
            {!guide && <div>Guide not found</div>}
        </>
    );
};

Guide.propTypes = {
    guide: PropTypes.string,
    localAddress: PropTypes.string,
};

export default Guide;