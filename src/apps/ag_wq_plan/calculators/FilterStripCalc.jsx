import { useState } from 'react';
import PropTypes from 'prop-types';
import {
	Alert,
	Button,
	Card,
	Col,
	Descriptions,
	Divider,
	Form,
	InputNumber,
	Radio,
	Row,
	Space,
	Spin,
	Switch,
	Tag,
	Tabs,
	Typography,
	message,
} from 'antd';
import { CalculatorOutlined } from '@ant-design/icons';

const { Paragraph, Text, Title } = Typography;

const defaultValues = {
	sediment_delivery_rate_t_ac_yr: 2,
	contributing_area_ac: 10,
	filter_strip_length_ft: 100,
	trapping_mode: 'efficiency',
	trapping_efficiency: 0.8,
	entering_slope_percent: 1,
	vegetation_stem_spacing_in: 0.9,
	has_concentrated_flow: false,
	concentrated_flow_converted: false,
	leading_edge_on_contour: true,
	target_life_years: 10,
	max_sediment_accumulation_in: 6,
};

const fieldGroups = [
	{
		title: 'Site and sediment',
		fields: [
			{
				name: 'sediment_delivery_rate_t_ac_yr',
				label: 'Sediment delivery to strip (tons/acre/year)',
				min: 0,
				step: 0.01,
				required: true,
			},
			{
				name: 'contributing_area_ac',
				label: 'Contributing area (acres)',
				min: 0,
				step: 0.1,
				required: true,
			},
			{
				name: 'filter_strip_length_ft',
				label: 'Filter strip length along contour (ft)',
				min: 0,
				step: 1,
				required: true,
			},
			{
				name: 'filter_strip_width_ft',
				label: 'Existing/proposed strip width (ft, optional)',
				min: 0,
				step: 1,
			},
		],
	},
	{
		title: 'Vegetation and flow',
		fields: [
			{
				name: 'entering_slope_percent',
				label: 'Entering slope (%)',
				min: 0,
				step: 0.1,
				required: true,
			},
			{
				name: 'vegetation_stem_spacing_in',
				label: 'Vegetation stem spacing (in)',
				min: 0,
				step: 0.1,
				required: true,
			},
			{
				name: 'has_concentrated_flow',
				label: 'Is concentrated flow present?',
				control: <Switch />,
				valuePropName: 'checked',
			},
			{
				name: 'concentrated_flow_converted',
				label: 'Has concentrated flow been converted to sheet flow?',
				control: <Switch />,
				valuePropName: 'checked',
			},
			{
				name: 'leading_edge_on_contour',
				label: 'Is the leading edge near contour?',
				control: <Switch />,
				valuePropName: 'checked',
			},
		],
	},
	{
		title: 'Design criteria',
		fields: [
			{
				name: 'target_life_years',
				label: 'Target design life (years; minimum 10)',
				min: 10,
				step: 1,
				required: true,
			},
			{
				name: 'max_sediment_accumulation_in',
				label: 'Maximum sediment accumulation (in; maximum 6)',
				min: 0,
				max: 6,
				step: 0.1,
				required: true,
			},
		],
	},
];

function formatValue(value, digits = 3) {
	if (value === null || value === undefined || value === '') return 'Not provided';
	if (typeof value === 'number') return value.toFixed(digits);
	return String(value);
}

function ResultSection({ title, values, digits = 3 }) {
	return (
		<Card size="small" title={title}>
			<Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
				{Object.entries(values || {}).map(([key, value]) => (
					<Descriptions.Item key={key} label={key.replaceAll('_', ' ')}>
						{typeof value === 'boolean'
							? <Tag color={value ? 'success' : 'error'}>{value ? 'Pass' : 'Fail'}</Tag>
							: formatValue(value, digits)}
					</Descriptions.Item>
				))}
			</Descriptions>
		</Card>
	);
}

ResultSection.propTypes = {
	title: PropTypes.string.isRequired,
	values: PropTypes.object,
	digits: PropTypes.number,
};

export default function FilterStripCalc({ apiBase = 'https://agwater.org:5556' }) {
	const [form] = Form.useForm();
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState(null);
	const [error, setError] = useState('');
	const trappingMode = Form.useWatch('trapping_mode', form);

	const handleSubmit = async (values) => {
		setLoading(true);
		setError('');
		setResult(null);

		const inputValues = { ...values };
		delete inputValues.trapping_mode;
		const payload = Object.fromEntries(
			Object.entries(inputValues).map(([key, value]) => [
				key,
				value === undefined ? null : value,
			]),
		);
		if (values.trapping_mode === 'efficiency') {
			payload.sediment_leaving_rate_t_ac_yr = null;
		} else {
			payload.trapping_efficiency = null;
		}

		try {
			const response = await fetch(
				`${apiBase.replace(/\/$/, '')}/agwqplan/calc/filter_strip`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload),
				},
			);
			const body = await response.json();
			if (!response.ok || !body.success) {
				throw new Error(body.error || 'Unable to calculate filter strip design.');
			}
			setResult(body.result);
			message.success('Filter strip design calculated');
		} catch (requestError) {
			const errorMessage = requestError.message || 'Unable to calculate filter strip design.';
			setError(errorMessage);
			message.error('Calculation failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<Space direction="vertical" size="large" style={{ display: 'flex' }}>
			<div>
				<Title level={3}>Simple Vegetated Filter Strip Design Calculator</Title>
				<Paragraph type="secondary">
					This tool estimates the filter strip width needed to meet a sediment accumulation design life,
					or check a proposed width. The calculation is based on USDA-NRCS Agronomy Technical
					Note No. 2 and reports sediment-related criteria; it does not quantify pollutant removal.
				</Paragraph>
                <Paragraph type="secondary">
                    The processes considered in this calculator are based on the USDA-NRCS 
                    Agronomy Technical Note No. 2, which provides guidance for designing 
                    vegetated filter strips to reduce sediment and pollutant transport 
                    from agricultural fields, and are depicted in the diagram below. 
                    These processes include sediment delivery to the filter strip, trapping efficiency,
                    and the contributing-area-to-strip-area ratio. The calculator also
                    checks site conditions such as slope, vegetation density, and flow characteristics
                    and alerts the user to any potential issues.
                </Paragraph>
                
                <figure style={{ textAlign: 'center', margin: '16px auto', width: '100%', maxWidth: 600 }}>
                    <img
                        style={{ width: '100%', height: 'auto', border: 'none', borderRadius: 4 }}
                        src="/images/AgWqPlan/Vegetated_Filter_Strip_Design_Algorithm.png"
                        alt="Filter Strip Calculation Diagram"
                    />
                    <figcaption>Diagram of flow through a vegetated filter strip, showing sediment and
                         dissolved pollutant removal as conceptualized in the design tool.</figcaption>
                </figure>

                <Paragraph type="secondary">
                    Sediment accumulation is estimated from sediment delivery at the strip's
                    upslope edge, trapping efficiency, and the contributing-area-to-strip-area
                    ratio. If a strip width is supplied, its life span is evaluated; otherwise,
                    the minimum width needed to meet the target life span is calculated.
                    Sediment delivery is in tons/acre/year, areas are in acres, and all
                    dimensions are in feet unless otherwise noted. Trapping efficiency is a
                    fraction from 0 to 1. It may be calculated from the sediment rate leaving
                    the strip instead.
                </Paragraph>
                <Paragraph type="secondary">
                    The guide also requires at least a 1 percent entering slope, dense
                    vegetation with stems less than 1 inch apart, a leading edge near contour,
                    and no untreated concentrated flow. The guide does not provide a
                    quantitative pollutant-removal model; this function reports sediment
                    trapping and applicable design checks only.  Nor does the model consider
                    event-based sediment delivery, which may be significant in some areas. 
                </Paragraph>
                <Paragraph type="secondary">
                    The calculator is intended for preliminary screening and planning of a
                    vegetated filter strip as conceptualized in this design tool. Note that
                    results are preliminary screening estimates, not a certified site design.
                </Paragraph>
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

				<Card title="Sediment trapping input" style={{ marginTop: 16 }}>
					<Form.Item name="trapping_mode" label="How will trapping be specified?">
						<Radio.Group
							options={[
								{ value: 'efficiency', label: 'Trapping efficiency' },
								{ value: 'leaving_rate', label: 'Sediment leaving rate' },
							]}
							optionType="button"
							buttonStyle="solid"
						/>
					</Form.Item>
					{trappingMode === 'leaving_rate' ? (
						<Form.Item
							name="sediment_leaving_rate_t_ac_yr"
							label="Sediment leaving strip (tons/acre/year)"
							rules={[{ required: true, message: 'Sediment leaving rate is required.' }]}
						>
							<InputNumber min={0} step={0.01} style={{ width: '100%' }} />
						</Form.Item>
					) : (
						<Form.Item
							name="trapping_efficiency"
							label="Trapping efficiency (fraction, greater than 0 and up to 1)"
							rules={[{ required: true, message: 'Trapping efficiency is required.' }]}
						>
							<InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} />
						</Form.Item>
					)}
				</Card>
				<br />
				<Button type="primary" htmlType="submit" icon={<CalculatorOutlined />} loading={loading}>
					Calculate design
				</Button>
			</Form>

			{error && <Alert type="error" showIcon message="Calculation failed" description={error} />}
			{loading && <Spin tip="Calculating design..." />}
			{result && (
				<div>
					<Divider orientation="left">Design results</Divider>
					<Alert
						type={result.checks?.design_ok ? 'success' : 'warning'}
						showIcon
						message={result.checks?.design_ok ? 'Design checks passed' : 'Review the design checks'}
						description={(
							<Text>
								Recommended minimum width: {formatValue(result.design?.minimum_filter_strip_width_ft)} ft;
								designed width: {formatValue(result.design?.filter_strip_width_ft)} ft;
								estimated life: {formatValue(result.design?.estimated_life_years, 1)} years.
							</Text>
						)}
						style={{ marginBottom: 16 }}
					/>
					<Tabs
						items={[
							{ key: 'design', label: 'Design', children: <ResultSection title="Design" values={result.design} /> },
							{ key: 'checks', label: 'Checks', children: <ResultSection title="Checks" values={result.checks} digits={0} /> },
							{ key: 'inputs', label: 'Inputs', children: <ResultSection title="Inputs" values={result.inputs} /> },
							{
								key: 'notes',
								label: 'Notes',
								children: (
									<Card size="small" title="Calculation notes">
										<ul>{result.notes?.map((note) => <li key={note}>{note}</li>)}</ul>
									</Card>
								),
							},
						]}
					/>
				</div>
			)}
		</Space>
	);
}

FilterStripCalc.propTypes = {
	apiBase: PropTypes.string,
};