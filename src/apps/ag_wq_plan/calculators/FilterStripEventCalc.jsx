
import { useState } from 'react';
import PropTypes from 'prop-types';
import {
    Alert,
    Button,
    Card,
    Col,
    Collapse,
    Descriptions,
    Divider,
    Form,
    Input,
    InputNumber,
    Radio,
    Row,
    Space,
    Spin,
    Switch,
    Table,
    Tabs,
    Tag,
    Typography,
    message,
} from 'antd';
import { CalculatorOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { Paragraph, Text, Title } = Typography;
const { TextArea } = Input;

const inputDescriptionColumns = [
    { title: 'Variable', dataIndex: 'variable', key: 'variable', width: '22%' },
    { title: 'Description', dataIndex: 'description', key: 'description', width: '34%' },
    { title: 'Affects', dataIndex: 'affects', key: 'affects', width: '28%' },
    { title: 'Is Required', dataIndex: 'required', key: 'required', width: '16%' },
];

const inputDescriptionRows = [
    {
        key: 'field_area_ha',
        group: 'Field and soil',
        variable: 'Field Area (ha)',
        description: 'Contributing field area in hectares.',
        affects: 'Annual erosion and delivered sediment totals.',
        required: 'Yes',
    },
    {
        key: 'field_slope_pct',
        group: 'Field and soil',
        variable: 'Field Slope (percent)',
        description: 'Average field slope, in percent.',
        affects: 'RUSLE LS factor and field-slope screening.',
        required: 'Yes',
    },
    {
        key: 'field_slope_length_m',
        group: 'Field and soil',
        variable: 'Field Slope Length (m)',
        description: 'Field slope length, in meters.',
        affects: 'RUSLE LS factor.',
        required: 'Yes',
    },
    {
        key: 'C_factor',
        group: 'Field and soil',
        variable: 'C_factor',
        description: 'Cover-management factor (0–1).',
        affects: 'Annual RUSLE soil-loss estimate.',
        required: 'Yes',
    },
    {
        key: 'R_factor',
        group: 'Field and soil',
        variable: 'R_factor',
        description: 'Annual rainfall erosivity factor.',
        affects: 'Annual RUSLE soil-loss estimate.',
        required: 'Yes (API route)',
    },
    {
        key: 'r_factor_lookup',
        group: 'Field and soil',
        variable: 'r_factor_lookup',
        description: 'Service callback that can return annual R_factor from location/AOI data.',
        affects: 'Annual RUSLE soil-loss estimate when R_factor is not supplied.',
        required: 'No; callback is not accepted by this API route',
    },
    {
        key: 'K_factor',
        group: 'Field and soil',
        variable: 'K_factor',
        description: 'RUSLE soil erodibility factor.',
        affects: 'Annual RUSLE soil-loss estimate.',
        required: 'One of K_factor or soil_components',
    },
    {
        key: 'soil_components',
        group: 'Field and soil',
        variable: 'soil_components',
        description: 'Weighted list of soil components, each with k_factor and area_fraction.',
        affects: 'Calculates a weighted K_factor for annual RUSLE.',
        required: 'One of K_factor or soil_components',
    },
    {
        key: 'k_factor',
        group: 'Field and soil',
        variable: 'k_factor',
        description: 'RUSLE K value for an individual soil component.',
        affects: 'Weighted soil erodibility when soil_components are used.',
        required: 'Required per component',
    },
    {
        key: 'area_fraction',
        group: 'Field and soil',
        variable: 'area_fraction',
        description: 'Relative area weight for an individual soil component; fractions or percentages are accepted.',
        affects: 'Weight of each component in the combined K_factor.',
        required: 'Required per component',
    },
    {
        key: 'soil_lookup',
        group: 'Field and soil',
        variable: 'soil_lookup',
        description: 'Service callback that can retrieve soil properties for a location or AOI.',
        affects: 'Can supply K_factor, curve number, and hydraulic soil inputs.',
        required: 'No; callback is not accepted by this API route',
    },
    {
        key: 'curve_number',
        group: 'Event hydrology',
        variable: 'curve_number',
        description: 'SCS Curve Number (1–100).',
        affects: 'Event runoff depth and volume.',
        required: 'Required when event runoff is calculated',
    },
    {
        key: 'saturated_hydraulic_conductivity_mm_hr',
        group: 'Soil hydraulics',
        variable: 'saturated_hydraulic_conductivity_mm_hr',
        description: 'Saturated soil hydraulic conductivity, in mm/hour.',
        affects: 'Green-Ampt infiltration screening.',
        required: 'Optional; needed with other hydraulic inputs',
    },
    {
        key: 'wetting_front_suction_mm',
        group: 'Soil hydraulics',
        variable: 'wetting_front_suction_mm',
        description: 'Wetting-front suction, in millimeters.',
        affects: 'Green-Ampt infiltration screening.',
        required: 'Optional; needed with other hydraulic inputs',
    },
    {
        key: 'initial_moisture_content',
        group: 'Soil hydraulics',
        variable: 'initial_moisture_content',
        description: 'Initial soil moisture content.',
        affects: 'Can be used to derive moisture deficit for Green-Ampt.',
        required: 'No',
    },
    {
        key: 'saturated_moisture_content',
        group: 'Soil hydraulics',
        variable: 'saturated_moisture_content',
        description: 'Saturated soil moisture content.',
        affects: 'Can be used to derive moisture deficit for Green-Ampt.',
        required: 'No',
    },
    {
        key: 'moisture_deficit',
        group: 'Soil hydraulics',
        variable: 'moisture_deficit',
        description: 'Difference between saturated and initial moisture content.',
        affects: 'Green-Ampt infiltration screening.',
        required: 'Optional; needed with other hydraulic inputs',
    },
    {
        key: 'design_storm_mm',
        group: 'Event hydrology',
        variable: 'design_storm_mm',
        description: 'Design-storm precipitation depth, in millimeters.',
        affects: 'Event runoff and downstream event-based screening.',
        required: 'Required for event runoff unless a storm lookup is used',
    },
    {
        key: 'design_storm_lookup',
        group: 'Event hydrology',
        variable: 'design_storm_lookup',
        description: 'Service callback that returns precipitation depth for the requested location, recurrence interval, and duration.',
        affects: 'Supplies design_storm_mm when no direct depth is given.',
        required: 'No; callback is not accepted by this API route',
    },
    {
        key: 'latitude',
        group: 'Event hydrology',
        variable: 'latitude',
        description: 'Latitude in decimal degrees; supply together with longitude.',
        affects: 'Built-in NOAA Atlas 14 precipitation lookup.',
        required: 'No; required with longitude to request NOAA lookup',
    },
    {
        key: 'longitude',
        group: 'Event hydrology',
        variable: 'longitude',
        description: 'Longitude in decimal degrees; supply together with latitude.',
        affects: 'Built-in NOAA Atlas 14 precipitation lookup.',
        required: 'No; required with latitude to request NOAA lookup',
    },
    {
        key: 'field_aoi',
        group: 'Event hydrology',
        variable: 'field_aoi',
        description: 'Optional field polygon/area of interest for configured service callbacks.',
        affects: 'Location-based soil, R-factor, or storm lookups.',
        required: 'No; callback support only',
    },
    {
        key: 'design_storm_recurrence_years',
        group: 'Event hydrology',
        variable: 'design_storm_recurrence_years',
        description: 'Storm recurrence interval in years (defaults to 10).',
        affects: 'NOAA precipitation lookup and event characterization.',
        required: 'No',
    },
    {
        key: 'duration_hours',
        group: 'Event hydrology',
        variable: 'duration_hours',
        description: 'Storm duration passed to a configured design_storm_lookup callback.',
        affects: 'Requested precipitation depth from the callback.',
        required: 'No',
    },
    {
        key: 'storm_duration_hr',
        group: 'Event hydrology',
        variable: 'storm_duration_hr',
        description: 'Event storm duration in hours (defaults to 24).',
        affects: 'Average inflow rate and event runoff/hydraulic calculations.',
        required: 'No',
    },
];

const groupedInputDescriptionRows = inputDescriptionRows.reduce((groupedRows, row) => {
    const groupRows = groupedRows.get(row.group) || [];
    groupRows.push(row);
    groupedRows.set(row.group, groupRows);
    return groupedRows;
}, new Map());

const defaultValues = {
    field_area_ha: 8,
    field_slope_pct: 6,
    field_slope_length_m: 100,
    C_factor: 0.15,
    P_factor: 1,
    R_factor: 400,
    soil_mode: 'single',
    K_factor: 0.32,
    soil_components: [{ name: 'Soil component 1', k_factor: 0.32, area_fraction: 1 }],
    sediment_delivery_ratio: 0.5,
    target_sediment_removal: 0.7,
    dissolved_pollutants: false,
    design_storm_recurrence_years: 10,
    storm_duration_hr: 24,
    initial_abstraction_ratio: 0.2,
    manning_n: 0.24,
    vegetation_type: 'Dense perennial grasses/sedges',
    vegetation_cover_pct: 90,
    sheet_flow: true,
    dissolved_infiltration_removal_efficiency: 0.5,
    dissolved_vegetation_uptake_efficiency: 0.1,
    min_sediment_width_m: 6.096,
    min_dissolved_width_m: 9.144,
    min_vfs_slope_pct: 1,
    max_vfs_slope_pct: 5,
    minimum_vegetation_cover_pct: 80,
};

const fieldGroups = [
    {
        title: 'Field and soil',
        fields: [
            { name: 'field_area_ha', label: 'Field area (ha)', min: 0, step: 0.1, required: true },
            { name: 'field_slope_pct', label: 'Field slope (%)', min: 0, step: 0.1, required: true },
            { name: 'field_slope_length_m', label: 'Field slope length (m)', min: 0, step: 1, required: true },
            { name: 'C_factor', label: 'Cover-management factor (C)', min: 0, max: 1, step: 0.01, required: true },
            { name: 'P_factor', label: 'Support-practice factor (P)', min: 0, max: 1, step: 0.01, required: true },
            { name: 'R_factor', label: 'Annual rainfall erosivity factor (R)', min: 0, step: 1, required: true },
        ],
    },
    {
        title: 'Filter strip and sediment',
        fields: [
            { name: 'vfs_width_m', label: 'Proposed filter strip width (m; optional)', min: 0, step: 0.1 },
            { name: 'vfs_length_m', label: 'Filter strip length along contour (m)', min: 0, step: 1 },
            { name: 'vfs_slope_pct', label: 'Filter strip slope (%)', min: 0, step: 0.1 },
            { name: 'sediment_delivery_ratio', label: 'Sediment delivery ratio (0–1)', min: 0, max: 1, step: 0.01, required: true },
            { name: 'target_sediment_removal', label: 'Target sediment retention (0–1)', min: 0, max: 1, step: 0.01, required: true },
            { name: 'dissolved_pollutants', label: 'Include dissolved pollutant screening?', control: <Switch />, valuePropName: 'checked' },
        ],
    },
    {
        title: 'Event hydrology',
        fields: [
            { name: 'design_storm_mm', label: 'Design storm depth (mm; optional)', min: 0, step: 1 },
            { name: 'design_storm_recurrence_years', label: 'Storm recurrence interval (years)', min: 1, step: 1, required: true },
            { name: 'storm_duration_hr', label: 'Storm duration (hours)', min: 0, step: 0.5, required: true },
            { name: 'curve_number', label: 'SCS curve number (required for runoff)', min: 0, max: 100, step: 1 },
            { name: 'initial_abstraction_ratio', label: 'Initial abstraction ratio', min: 0, max: 1, step: 0.01, required: true },
            { name: 'latitude', label: 'Latitude (optional NOAA storm lookup)', min: -90, max: 90, step: 0.0001 },
            { name: 'longitude', label: 'Longitude (optional NOAA storm lookup)', min: -180, max: 180, step: 0.0001 },
        ],
    },
    {
        title: 'Soil hydraulics',
        fields: [
            { name: 'saturated_hydraulic_conductivity_mm_hr', label: 'Saturated hydraulic conductivity (mm/hr)', min: 0, step: 0.1 },
            { name: 'wetting_front_suction_mm', label: 'Wetting-front suction (mm)', min: 0, step: 1 },
            { name: 'moisture_deficit', label: 'Moisture deficit (fraction)', min: 0, max: 1, step: 0.01 },
            { name: 'initial_moisture_content', label: 'Initial moisture content (optional)', min: 0, max: 1, step: 0.01 },
            { name: 'saturated_moisture_content', label: 'Saturated moisture content (optional)', min: 0, max: 1, step: 0.01 },
        ],
    },
    {
        title: 'Vegetation and checks',
        fields: [
            { name: 'manning_n', label: 'Manning roughness coefficient', min: 0, step: 0.01, required: true },
            { name: 'vegetation_type', label: 'Vegetation type', control: <Input /> },
            { name: 'vegetation_cover_pct', label: 'Vegetation cover (%)', min: 0, max: 100, step: 1, required: true },
            { name: 'sheet_flow', label: 'Runoff enters as sheet flow?', control: <Switch />, valuePropName: 'checked' },
            { name: 'allowable_shear_stress_pa', label: 'Allowable shear stress (Pa)', min: 0, step: 0.1 },
            { name: 'max_hydraulic_loading_mm', label: 'Maximum hydraulic loading (mm)', min: 0, step: 1 },
            { name: 'min_sediment_width_m', label: 'Minimum sediment-treatment width (m)', min: 0, step: 0.1, required: true },
            { name: 'min_dissolved_width_m', label: 'Minimum dissolved-treatment width (m)', min: 0, step: 0.1, required: true },
            { name: 'min_vfs_slope_pct', label: 'Minimum strip slope (%)', min: 0, step: 0.1, required: true },
            { name: 'max_vfs_slope_pct', label: 'Maximum strip slope (%)', min: 0, step: 0.1, required: true },
            { name: 'minimum_vegetation_cover_pct', label: 'Minimum vegetation cover (%)', min: 0, max: 100, step: 1, required: true },
        ],
    },
    {
        title: 'Dissolved pollutant assumptions',
        fields: [
            { name: 'dissolved_infiltration_removal_efficiency', label: 'Infiltration removal efficiency (0–1)', min: 0, max: 1, step: 0.01, required: true },
            { name: 'dissolved_vegetation_uptake_efficiency', label: 'Vegetation uptake efficiency (0–1)', min: 0, max: 1, step: 0.01, required: true },
        ],
    },
];

function prettyLabel(value) {
    return value.replaceAll('_', ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function formatValue(value, digits = 3) {
    if (value === null || value === undefined || value === '') return 'Not provided';
    if (typeof value === 'number') return Number.isFinite(value) ? value.toFixed(digits) : String(value);
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

function ResultSection({ title, values }) {
    return (
        <Card size="small" title={title}>
            <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
                {Object.entries(values || {}).map(([key, value]) => (
                    <Descriptions.Item key={key} label={prettyLabel(key)}>
                        {typeof value === 'boolean'
                            ? <Tag color={value ? 'success' : 'error'}>{value ? 'Pass' : 'Fail'}</Tag>
                            : formatValue(value)}
                    </Descriptions.Item>
                ))}
            </Descriptions>
        </Card>
    );
}

ResultSection.propTypes = {
    title: PropTypes.string.isRequired,
    values: PropTypes.object,
};

export default function FilterStripEventCalc({ apiBase = 'https://agwater.org:5556' }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const soilMode = Form.useWatch('soil_mode', form);

    const handleSubmit = async (values) => {
        setLoading(true);
        setError('');
        setResult(null);

        if ((values.latitude == null) !== (values.longitude == null)) {
            setError('Enter both latitude and longitude for a NOAA precipitation lookup, or leave both blank.');
            setLoading(false);
            return;
        }
        if (
            (values.design_storm_mm != null || values.latitude != null)
            && values.curve_number == null
        ) {
            setError('Enter an SCS curve number when calculating event runoff from a storm depth or NOAA lookup.');
            setLoading(false);
            return;
        }

        let pollutantConcentrations;
        if (values.pollutant_concentrations_json?.trim()) {
            try {
                pollutantConcentrations = JSON.parse(values.pollutant_concentrations_json);
                if (!pollutantConcentrations || Array.isArray(pollutantConcentrations) || typeof pollutantConcentrations !== 'object') {
                    throw new Error('Pollutant concentrations must be a JSON object keyed by pollutant name.');
                }
            } catch (parseError) {
                setError(parseError.message || 'Pollutant concentrations must be valid JSON.');
                setLoading(false);
                return;
            }
        }

        const payload = { ...values };
        delete payload.pollutant_concentrations_json;
        if (values.soil_mode === 'components') {
            payload.soil_components = values.soil_components;
            delete payload.K_factor;
        } else {
            delete payload.soil_components;
        }
        delete payload.soil_mode;
        if (pollutantConcentrations) payload.pollutant_concentrations = pollutantConcentrations;
        for (const [key, value] of Object.entries(payload)) {
            if (value === undefined || value === '') payload[key] = null;
        }

        try {
            const response = await fetch(
                `${apiBase.replace(/\/$/, '')}/agwqplan/calc/filter_strip_event`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                },
            );
            const body = await response.json();
            if (!response.ok || !body.success) {
                throw new Error(body.error || 'Unable to calculate event-based filter strip design.');
            }
            setResult(body.result);
            message.success('Event-based filter strip screening completed');
        } catch (requestError) {
            const errorMessage = requestError.message || 'Unable to calculate event-based filter strip design.';
            setError(errorMessage);
            message.error('Calculation failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Space direction="vertical" size="large" style={{ display: 'flex' }}>
            <div>
                <Title level={3}>Event-Based Vegetated Filter Strip Calculator</Title>
                <Paragraph>
                    This design calculator estimates annual erosion and sediment delivery, then screens a
                    proposed filter strip for storm runoff, infiltration, hydraulics, and optional pollutant
                    mass balance.  The figure below illustrates the flow of water and pollutants through a
                    vegetated filter strip as conceptualized in this design tool.
                    Note that results are preliminary screening estimates, not a certified site design.
                </Paragraph>
                <figure style={{ textAlign: 'center', margin: '16px auto', width: '100%', maxWidth: 600 }}>
                    <img
                        style={{ width: '100%', height: 'auto', border: 'none', borderRadius: 4 }}
                        src="/images/AgWqPlan/Sediment_Flow_Through_Vegetated_Filter_Strips.png"
                        alt="Filter Strip Event Calculation Diagram"
                    />
                    <figcaption>Diagram of flow through a vegetated filter strip, showing sediment and
                         dissolved pollutant removal as conceptualized in the design tool.</figcaption>
                </figure>


                <Title level={4}>Input parameter definitions</Title>
                <Paragraph>
                    Input parameters for the design and evaluation of a vegetated filter strip are described below.
                </Paragraph>

                <Collapse
                    accordion
                    style={{ marginBottom: 16 }}
                    items={[...groupedInputDescriptionRows.entries()].map(([group, rows]) => ({
                        key: group,
                        label: group,
                        children: (
                            <Table
                                columns={inputDescriptionColumns}
                                dataSource={rows}
                                pagination={false}
                                size="small"
                                bordered
                            />
                        ),
                    }))}
                />
                <Title level={4}>Design algorithm</Title>
                <Paragraph>
                    The filter strip design algorithm evaluates the performance under two scenarios of a vegetated
                    filter strip:
                    <ul>
                        <li>Long-term average annual soil loss and sediment delivery using the Revised Universal Soil Loss Equation (RUSLE)</li>
                        <li>Runoff and pollutant retention under a 10-year, 24-hour design storm</li>
                    </ul>

                    These are described below:
                </Paragraph>

                <Collapse
                    accordion
                    style={{ marginBottom: 16 }}
                    items={[
                        {
                            key: 'soil_loss',
                            label: 'On-Site Soil Loss (RUSLE)',
                            children: (
                                <>
                                    <Paragraph>
                                        This vegetated filter strip (VFS) design algorithm combines long-term erosion assessment
                                        with event-based runoff and pollutant-retention analysis. It first estimates average annual
                                        sheet and rill soil loss using the Revised Universal Soil Loss Equation (RUSLE),
                                    </Paragraph>

                                    <Text code strong style={{ fontSize: 'large' }}>
                                        A = R * K * LS * C * P
                                    </Text>
                                    <Paragraph>
                                        In this equation:
                                        <ul>
                                            <li><strong>A</strong> is the estimated average annual soil loss per unit area.</li>
                                            <li><strong>R</strong> is the annual rainfall and runoff erosivity factor.</li>
                                            <li><strong>K</strong> is the soil erodibility factor, optionally calculated as a component-weighted value using SSURGO soil data.</li>
                                            <li><strong>LS</strong> is the combined slope-length and slope-steepness factor.</li>
                                            <li><strong>C</strong> is the cover-management factor.</li>
                                            <li><strong>P</strong> is the support-practice factor.</li>
                                        </ul>
                                        The algorithm then estimates sediment delivery to the filter strip and evaluates preliminary sediment
                                        retention based on the proposed filter-strip width. This provides an initial assessment of the
                                        sediment-control capacity of the proposed design.
                                    </Paragraph>
                                </>
                            )
                        }, {
                            key: 'storm_event',
                            label: '10-year Storm Event Assessment',
                            children: (
                                <>
                                    <Paragraph>
                                        The algorithm separately evaluates performance under a <strong>10-year, 24-hour design storm</strong>.
                                        It obtains the precipitation depth from NOAA Atlas 14 when latitude and longitude are provided,
                                        unless the user supplies a precipitation depth or a custom lookup function.
                                        The storm depth is used to estimate runoff with the SCS Curve Number method,
                                        evaluate infiltration using a Green-Ampt approach,
                                        and calculate flow depth and velocity using Manning&apos;s equation
                                        for shallow sheet flow.
                                    </Paragraph>

                                    <Paragraph>
                                        The resulting hydraulic conditions are used to estimate sediment and pollutant removal,
                                        distinguishing between dissolved and particulate pollutant fractions. The algorithm returns
                                        calculated design parameters, estimated removal efficiencies, warnings, and recommendations.
                                        Annual RUSLE erosion estimates and event-based storm calculations remain separate,
                                        since a design-storm precipitation depth is not a substitute for long-term rainfall erosivity.
                                    </Paragraph>

                                    <Paragraph>
                                        The result is a <strong>preliminary engineering screening tool</strong>, rather than a
                                        certified NRCS design procedure. Its estimates depend on simplified assumptions
                                        about runoff, infiltration, flow uniformity, sediment delivery, and pollutant
                                        retention. Also, NOAA Atlas 14 does not currently cover Oregon,
                                        so an appropriate Oregon precipitation-frequency data source or custom lookup
                                        must be provided for applications in that state.
                                    </Paragraph>
                                </>
                            )
                        },
                    ]}
                />

                <Title level={3}>The Design Calculator</Title>
                <Paragraph>
                    The design calculator below allow you to specify site-specific parameters for a vegetated filter strip
                    and evaluate its performance under both long-term erosion and a 10-year storm event.
                    Enter the required values, and click "Calculate screening" to see the results.
                </Paragraph>

                <Alert
                    type="info"
                    showIcon
                    message="Provide site-specific factors"
                    description="The starting values are illustrative only. Replace them with site-specific data. Enter annual R and K factors (or weighted soil components). For event runoff, enter a local design storm depth and curve number. Coordinates can request NOAA Atlas 14 precipitation, which does not cover Oregon; supply an authoritative local depth there."
                />
            </div>

            <Form form={form} layout="vertical" initialValues={defaultValues} onFinish={handleSubmit}>
                <Tabs
                    items={fieldGroups.map((group) => ({
                        key: group.title,
                        label: group.title,
                        children: (
                            <Card title={group.title}>
                                <Row gutter={[16, 0]}>
                                    {group.fields.map((field) => (
                                        <Col xs={24} sm={12} lg={8} key={field.name}>
                                            <Form.Item
                                                name={field.name}
                                                label={field.label}
                                                valuePropName={field.valuePropName}
                                                rules={field.required
                                                    ? [{ required: true, message: `${field.label} is required.` }]
                                                    : []}
                                            >
                                                {field.control || (
                                                    <InputNumber
                                                        min={field.min}
                                                        max={field.max}
                                                        step={field.step}
                                                        style={{ width: '100%' }}
                                                    />
                                                )}
                                            </Form.Item>
                                        </Col>
                                    ))}
                                </Row>
                            </Card>
                        ),
                    }))}
                />

                <Card title="Soil erodibility input" style={{ marginTop: 16 }}>
                    <Form.Item name="soil_mode" label="K factor input">
                        <Radio.Group
                            options={[
                                { value: 'single', label: 'Single K factor' },
                                { value: 'components', label: 'Weighted soil components' },
                            ]}
                            optionType="button"
                            buttonStyle="solid"
                        />
                    </Form.Item>
                    {soilMode === 'components' ? (
                        <Form.List
                            name="soil_components"
                            rules={[{
                                validator: async (_, components) => {
                                    if (!components?.length) throw new Error('Add at least one soil component.');
                                },
                            }]}
                        >
                            {(fields, { add, remove }, { errors }) => (
                                <>
                                    {fields.map(({ key, name, ...field }) => (
                                        <Row gutter={8} align="middle" key={key}>
                                            <Col xs={24} sm={8}>
                                                <Form.Item {...field} name={[name, 'name']} label="Component name">
                                                    <Input placeholder={`Component ${name + 1}`} />
                                                </Form.Item>
                                            </Col>
                                            <Col xs={24} sm={7}>
                                                <Form.Item
                                                    {...field}
                                                    name={[name, 'k_factor']}
                                                    label="RUSLE K factor"
                                                    rules={[{ required: true, message: 'Enter the component K factor.' }]}
                                                >
                                                    <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                                                </Form.Item>
                                            </Col>
                                            <Col xs={20} sm={7}>
                                                <Form.Item
                                                    {...field}
                                                    name={[name, 'area_fraction']}
                                                    label="Area fraction or percent"
                                                    rules={[{ required: true, message: 'Enter the component area weight.' }]}
                                                >
                                                    <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                                                </Form.Item>
                                            </Col>
                                            <Col xs={4} sm={2}>
                                                <Button
                                                    type="text"
                                                    danger
                                                    icon={<MinusCircleOutlined />}
                                                    aria-label={`Remove soil component ${name + 1}`}
                                                    onClick={() => remove(name)}
                                                />
                                            </Col>
                                        </Row>
                                    ))}
                                    <Form.ErrorList errors={errors} />
                                    <Button
                                        type="dashed"
                                        onClick={() => add({ k_factor: null, area_fraction: null })}
                                        icon={<PlusOutlined />}
                                    >
                                        Add soil component
                                    </Button>
                                </>
                            )}
                        </Form.List>
                    ) : (
                        <Form.Item
                            name="K_factor"
                            label="RUSLE soil erodibility factor (K)"
                            rules={[{ required: true, message: 'K factor is required.' }]}
                        >
                            <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                        </Form.Item>
                    )}
                </Card>

                <Card title="Optional pollutant concentrations" style={{ marginTop: 16 }}>
                    <Form.Item
                        name="pollutant_concentrations_json"
                        label="Event-mean concentrations as JSON"
                        extra={'Example: {"Total Nitrogen":{"concentration_mg_L":5,"dissolved_fraction":0.7},"TSS":{"concentration_mg_L":200,"dissolved_fraction":0}}'}
                    >
                        <TextArea rows={4} placeholder="Optional JSON object keyed by pollutant name" />
                    </Form.Item>
                </Card>
                <br />
                <Button type="primary" htmlType="submit" icon={<CalculatorOutlined />} loading={loading}>
                    Calculate screening
                </Button>
            </Form>

            {error && <Alert type="error" showIcon message="Calculation failed" description={error} />}
            {loading && <Spin tip="Calculating event-based design..." />}
            {result && (
                <div>
                    <Divider orientation="left">Screening results</Divider>
                    <Alert
                        type={result.overall_status?.startsWith('PASS') ? 'success' : 'warning'}
                        showIcon
                        message={result.overall_status || 'Review screening results'}
                        description={(
                            <Space direction="vertical">
                                <Text>
                                    Recommended width: {formatValue(result.design_outputs?.recommended_width_m)} m
                                    ({formatValue(result.design_outputs?.recommended_width_ft)} ft);
                                    selected width: {formatValue(result.design_outputs?.selected_width_m)} m.
                                </Text>
                                {result.warnings?.map((warning) => <Text key={warning}>• {warning}</Text>)}
                            </Space>
                        )}
                        style={{ marginBottom: 16 }}
                    />
                    <Tabs
                        items={[
                            {
                                key: 'design',
                                label: 'Design',
                                children: <ResultSection title="Design outputs" values={result.design_outputs} />,
                            },
                            {
                                key: 'erosion',
                                label: 'Erosion and sediment',
                                children: (
                                    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
                                        <ResultSection title="RUSLE" values={result.design_outputs?.rusle} />
                                        <ResultSection title="Sediment" values={result.design_outputs?.sediment} />
                                    </Space>
                                ),
                            },
                            {
                                key: 'event',
                                label: 'Runoff and infiltration',
                                children: (
                                    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
                                        <ResultSection title="Runoff" values={result.design_outputs?.runoff} />
                                        <ResultSection title="Infiltration" values={result.design_outputs?.infiltration} />
                                        <ResultSection title="Hydraulics" values={result.design_outputs?.hydraulics} />
                                        <ResultSection title="Pollutants" values={result.design_outputs?.pollutants} />
                                    </Space>
                                ),
                            },
                            {
                                key: 'checks',
                                label: 'Checks',
                                children: (
                                    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
                                        <ResultSection title="Design tests" values={result.design_tests} />
                                        {result.failed_tests?.length > 0 && (
                                            <Alert type="warning" message="Failed checks" description={result.failed_tests.join(', ')} />
                                        )}
                                    </Space>
                                ),
                            },
                            {
                                key: 'notes',
                                label: 'Notes',
                                children: (
                                    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
                                        <Card size="small" title="Recommendations">
                                            <ul>{result.recommendations?.map((item) => <li key={item}>{item}</li>)}</ul>
                                        </Card>
                                        <Card size="small" title="Calculation notes">
                                            <ul>{result.calculation_notes?.map((item) => <li key={item}>{item}</li>)}</ul>
                                        </Card>
                                    </Space>
                                ),
                            },
                        ]}
                    />
                </div>
            )}
        </Space>
    );
}

FilterStripEventCalc.propTypes = {
    apiBase: PropTypes.string,
};