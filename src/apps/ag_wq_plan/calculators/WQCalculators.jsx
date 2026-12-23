import { useState } from 'react';
import PropTypes from 'prop-types';
import { Card, Button, Select, Space, Row, Col, Typography } from 'antd';

import ModalLocatorMap from '../LocatorMap';
import GrassedWaterwayCalc from './GrassedWaterwayCalc';
import FilterStripCalc from './FilterStripCalc';
import FilterStripEventCalc from './FilterStripEventCalc';

const { Text, Title } = Typography;



export default function WQCalculators({ apiBase = 'https://agwater.org:5556' }) {
    const calculatorOptions = [
        {
            label: 'Grassed Waterway',
            value: 'grassed_waterway',
            component: GrassedWaterwayCalc,
        },
        {
            label: 'Vegetated Filter Strip',
            value: 'filter_strip',
            component: FilterStripCalc,
        },
        {
            label: 'Event-Based Filter Strip',
            value: 'filter_strip_event',
            component: FilterStripEventCalc,
        },
    ];

    const [selectedCalculator, setSelectedCalculator] = useState();
    const selectedOption = calculatorOptions.find(({ value }) => value === selectedCalculator);
    const Calculator = selectedOption?.component;

    return (
        <Space direction="vertical" size="large" style={{ display: 'flex' }}>
            <Card>
                <Title level={4}>Water Quality Calculators</Title>

                <Text type="secondary">Select a calculator to begin.</Text>
                <Select
                            allowClear
                            placeholder="Select a calculator"
                            value={selectedCalculator}
                            onChange={setSelectedCalculator}
                            options={calculatorOptions.map(({ label, value }) => ({ label, value }))}
                            style={{ display: 'block', marginTop: 16, maxWidth: 360, width: '100%' }}
                        />
                {Calculator && <Calculator apiBase={apiBase} />}

            </Card>

        </Space>
    );
}

WQCalculators.propTypes = {
    apiBase: PropTypes.string,
};
