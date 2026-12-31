import PropTypes from 'prop-types';
import { Card, Carousel, Checkbox, Col, Descriptions, Divider, Grid, Input, InputNumber, Row, Select, Space, Spin, Tag, Typography } from 'antd';
import ComplianceInfo from './ComplianceInfo';

import { LocatorMap, ModalLocatorMap } from './LocatorMap';

const { Paragraph, Text, Title } = Typography;

const Practice = ({
	practice,
	selected,
	userRole,
	images,
	loadingImages,
	onExpandImage,
	updatePracticeDetails,
}) => {
	const concerns_addressed = Array.isArray(practice?.concerns_addressed) ? practice.concerns_addressed : [];
	//const links = Array.isArray(practice?.links) ? practice.links : [];
	const tags = Array.isArray(practice?.tags) ? practice.tags : [];
	const tmdls = Array.isArray(practice?.tmdls) ? practice.tmdls : [];
	const shortTitle = practice?.short_title || practice?.title;
	//const images = practiceImages[shortTitle] || [];
	const screens = Grid.useBreakpoint();
	const slidesToShow = screens.lg ? 4 : screens.md ? 2 : 1;

	const getPracticeDescription = (practice, camelKey, snakeKey) => {
		return practice?.[camelKey] ?? practice?.[snakeKey] ?? '';
	};


	const displayValue = (value, fallback = 'Not provided') => {
		if (value === null || value === undefined || value === '') return fallback;
		if (typeof value === 'string' || typeof value === 'number') return String(value);
		if (Array.isArray(value)) return value.map((item) => displayValue(item)).join(', ');
		if (typeof value === 'object') return JSON.stringify(value);
		return String(value);
	};


	return (
		<>
			<div style={{ width: '100%', marginBottom: 0, paddingBottom: 0 }}>
				<Paragraph>
					<Text strong>Category:</Text> {displayValue(practice.category)}
				</Paragraph>

				{concerns_addressed.length > 0 && (
					<Paragraph style={{ marginBottom: 8 }}>
						<Text strong>Concerns Addressed:</Text>{' '}
						<Space wrap>
							{concerns_addressed.map((item) => (
								<Tag color="green" key={item}>{item}</Tag>
							))}
						</Space>
					</Paragraph>
				)}

				{tags.length > 0 && (
					<Paragraph style={{ marginBottom: 8 }}>
						<Text strong>Tags:</Text>{' '}
						<Space wrap>
							{tags.map((item) => (
								<Tag color="blue" key={item}>{item}</Tag>
							))}
						</Space>
					</Paragraph>
				)}

				{tmdls.length > 0 && (
					<Paragraph style={{ marginBottom: 8 }}>
						<Text strong>TMDLs:</Text>{' '}
						<Space wrap>
							{tmdls.map((item) => (
								<Tag color="geekblue" key={item}>{item}</Tag>
							))}
						</Space>
					</Paragraph>
				)}


				<br />
				<Row>
					<Col sm={12} md={6} style={{ padding: 8 }}>
						<Card size="small" title="How it helps" style={{ padding: 0, marginBottom: 8 }}>
							{getPracticeDescription(practice, 'ecosystemBenefits', 'ecosystem_benefits') || 'No description available.'}
						</Card>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<Card size="small" title="Costs" style={{ padding: 0, marginBottom: 8 }}>
							{practice?.costs || 'No cost details available.'}
						</Card>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<Card size="small" title="Benefits" style={{ padding: 0, marginBottom: 8 }}>
							{practice?.benefits || 'No benefit details available.'}
						</Card>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<Card size="small" title="Compliance notes" style={{ padding: 0, marginBottom: 8 }}>
							{practice?.compliance_notes || 'No compliance notes available.'}
						</Card>
					</Col>
				</Row>

				<Spin spinning={loadingImages}>
					{images.length > 0 ? (
						<>
							<Text strong>Images:</Text>
							<Carousel
								key={`${shortTitle}-${slidesToShow}-${images.map((image) => image.id || image.filename).join('-')}`}
								arrows={images.length > slidesToShow}
								dots={images.length > slidesToShow}
								slidesToShow={Math.min(slidesToShow, images.length)}
								slidesToScroll={1}
								infinite
								dotPosition="bottom"
								style={{ width: '100%', minHeight: 440 }}
							>
								{images.map((image, index) => (
									<div key={image.id || image.filename}>
										<div style={{ margin: '0.25em' }}>
											<img
												src={image.url}
												alt={image.title || `${displayValue(practice.title)} image ${index + 1}`}
												style={{ width: '100%', cursor: 'zoom-in', verticalAlign: 'initial' }}
												role="button"
												tabIndex={0}
												aria-label={`View ${image.title || `${displayValue(practice.title)} image ${index + 1}`} larger`}
												onClick={() => onExpandImage(image)}
												onKeyDown={(event) => {
													if (event.key === 'Enter' || event.key === ' ') {
														event.preventDefault();
														onExpandImage(image);
													}
												}}
											/>
											{(image.title || image.description) && (
												<div style={{ padding: '8px 0', textAlign: 'center' }}>
													<Text strong>{image.title}</Text>
													{image.description && <Paragraph style={{ marginBottom: 0 }}>{image.description}</Paragraph>}
												</div>
											)}
										</div>
									</div>
								))}
							</Carousel>
						</>
					) : (!loadingImages && (
						<Text type="secondary">No images are associated with this practice.</Text>
					))}
				</Spin>

				<Paragraph>
					<Text strong>References:</Text>
					<ul style={{ paddingLeft: 20, margin: 0 }}>
						{(practice.links || []).map((link, index) => (
							<li key={link.url || `${practice.id}-link-${index}`}>
								<a href={typeof link.url === 'string' ? link.url : '#'} target="_blank" rel="noreferrer">
									{displayValue(link.label)}
								</a>
							</li>
						))}
					</ul>
				</Paragraph>
				<ComplianceInfo practice={practice} userRole={userRole} />

			</div>

			{selected >= 0 && (
				<>
					<Divider />
							<Descriptions
								title="Implementation Details"
								bordered
								column={{ xs: 1, sm: 2 }}
								size="small"
								style={{ maxWidth: 800,marginBottom: 16 }}
								layout="vertical"
							>
								<Descriptions.Item label="Planned Extent" span={1}>
									<InputNumber
										min={0}
										precision={2}
										style={{ width: '16em' }}
										aria-label={`Planned extent for ${practice.short_title || practice.title}`}
										placeholder="Enter extent amount"
										value={null}
										onChange={(quantity) => updatePracticeDetails(practice.id, { quantity })}
									/>
								</Descriptions.Item>

								<Descriptions.Item label="Unit of Measure" span={1}>
									<Select
										style={{ width: '10em', marginLeft: 8 }}
										defaultValue={practice.unit_of_measure || undefined}
										aria-label={`Unit of measure for ${practice.short_title || practice.title}`}
										placeholder="Select unit"
										options={['acres', 'hectares', 'sq. feet', 'feet', 'meters'].map((unit) => ({
											value: unit,
											label: unit,
										}))}
										onChange={(unit_of_measure) => updatePracticeDetails(practice.id, { unit_of_measure })}
									/>
								</Descriptions.Item>
								
								{practice.implementation_options?.length > 0 && (
									<>
										<Descriptions.Item label="Implementation Options">
											<Text>Select all that apply:</Text>
											{practice.implementation_options.map((option, index) => (
												<div key={`${practice.id}-option-${index}`}>
													<Checkbox>{option}</Checkbox>
												</div>
											))}
										</Descriptions.Item>
									</>
								)}
								<Descriptions.Item label="Intentions / Notes" span='filled'>
									<Input.TextArea
										aria-label={`Intentions and notes for ${practice.short_title || practice.title}`}
										placeholder="Describe how this practice may fit into the operation..."
										rows={3}
										value=""
										onChange={(event) => updatePracticeDetails(practice.id, { description: event.target.value })}
									/>
								</Descriptions.Item>
								<Descriptions.Item label="Site Location" span='filled'>
									<LocatorMap handleLocationUpdate={(location) => updatePracticeDetails(practice.id, { location })}
												mode="polygon" />
								</Descriptions.Item>
							</Descriptions>
				</>
			)}
		</>
	);
};

Practice.propTypes = {
	practice: PropTypes.shape({
		id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
		title: PropTypes.string,
		short_title: PropTypes.string,
		category: PropTypes.string,
		helps: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
		ecosystem_benefits: PropTypes.string,
		costs: PropTypes.string,
		benefits: PropTypes.string,
		links: PropTypes.arrayOf(PropTypes.shape({
			url: PropTypes.string,
			label: PropTypes.string,
		})),
		unit_of_measure: PropTypes.string,
		implementation_options: PropTypes.arrayOf(PropTypes.string),
		compliance_notes: PropTypes.string,
	}).isRequired,
	selected: PropTypes.bool.isRequired,
	userRole: PropTypes.string,
	images: PropTypes.arrayOf(PropTypes.shape({
		id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
		filename: PropTypes.string,
		url: PropTypes.string.isRequired,
		title: PropTypes.string,
		description: PropTypes.string,
	})).isRequired,
	loadingImages: PropTypes.bool.isRequired,
	onExpandImage: PropTypes.func.isRequired,
	updatePracticeDetails: PropTypes.func.isRequired,
};

export default Practice;
