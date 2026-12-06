import { useState } from 'react';
import PropTypes from 'prop-types';
import { Card, Button, Select, Space, Row, Col, Typography } from 'antd';
import { DoubleLeftOutlined, DoubleRightOutlined } from '@ant-design/icons';

import LocatorMap from './LocatorMap';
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
    const [isMapHidden, setIsMapHidden] = useState(false);
    const selectedOption = calculatorOptions.find(({ value }) => value === selectedCalculator);
    const Calculator = selectedOption?.component;

    return (
        <Space direction="vertical" size="large" style={{ display: 'flex' }}>
            <Card>
                <Title level={4}>Water Quality Calculators</Title>

                <Row gutter={16}>
                    {isMapHidden ? (
                        <Col xs={2} sm={2} md={1} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Button
                                type="text"
                                icon={<DoubleRightOutlined />}
                                onClick={() => setIsMapHidden(false)}
                                aria-label="Show map"
                                title="Show map"
                            />
                        </Col>
                    ) : (
                        <Col xs={24} md={12} style={{ padding: '1em' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
                                <Button
                                    type="default"
                                    icon={<DoubleLeftOutlined />}
                                    onClick={() => setIsMapHidden(true)}
                                    aria-label="Hide map"
                                    title="Hide map"
                                >
                                    Hide Map
                                </Button>
                            </div>
                            <LocatorMap />
                        </Col>
                    )}
                    <Col
                        xs={isMapHidden ? 22 : 24}
                        md={isMapHidden ? 23 : 12}
                        style={{ padding: '1em' }}
                    >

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

                    </Col>
                </Row>

            </Card>

        </Space>
    );
}

WQCalculators.propTypes = {
    apiBase: PropTypes.string,
};
