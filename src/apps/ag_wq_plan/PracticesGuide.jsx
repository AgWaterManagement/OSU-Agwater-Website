import { useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Row, Col, Card, Collapse, Carousel, Empty, Grid, Input, Select, Space, Tag, Typography, Divider, Spin } from 'antd';
import { secrets } from '../../secrets.js';

import Practice from './Practice.jsx';

const { Search } = Input;
const { Paragraph, Text, Title } = Typography;



const normalizeText = (value) => String(value ?? '').toLowerCase();

const flattenPracticeText = (practice) => {
	if (!practice || typeof practice !== 'object') {
		return '';
	}

	const parts = [
		practice.id,
		practice.title,
		practice.short_title,
		practice.category,
		practice.ecosystemBenefits,
		practice.ecosystem_benefits,
		practice.costs,
		practice.benefits,
		practice.complianceNotes,
		practice.compliance_notes,
		...(Array.isArray(practice.concerns_addressed) ? practice.concerns_addressed : []),
		...(Array.isArray(practice.tags) ? practice.tags : []),
		...(Array.isArray(practice.tmdls) ? practice.tmdls : []),
	];

	return parts.map(normalizeText).join(' ');
};

const getPracticeDescription = (practice, camelKey, snakeKey) => {
	return practice?.[camelKey] ?? practice?.[snakeKey] ?? '';
};

const PracticesGuide = ({ practicesData, title = 'Practices Guide', description }) => {
	const [searchText, setSearchText] = useState('');
	const [selectedCategory, setSelectedCategory] = useState('all');
	const [practiceImages, setPracticeImages] = useState({});
	const [loadingPracticeImages, setLoadingPracticeImages] = useState({});
	const practiceImageCache = useRef({});

	const categoryOptions = useMemo(() => {
		const categories = new Set();
		(Array.isArray(practicesData) ? practicesData : []).forEach((practice) => {
			if (practice?.category) {
				categories.add(practice.category);
			}
		});
		return Array.from(categories).sort((a, b) => a.localeCompare(b));
	}, [practicesData]);

	const filteredPractices = useMemo(() => {
		const source = Array.isArray(practicesData) ? practicesData : [];
		const query = normalizeText(searchText).trim();

		return source.filter((practice) => {
			const matchesCategory = selectedCategory === 'all' || practice?.category === selectedCategory;
			if (!matchesCategory) {
				return false;
			}

			if (!query) {
				return true;
			}

			return flattenPracticeText(practice).includes(query);
		});
	}, [practicesData, searchText, selectedCategory]);

	const fetchPracticeImages = async (practice) => {
		const shortTitle = practice.short_title || practice.title;
		if (!shortTitle) return;

		if (practiceImageCache.current[shortTitle]) {
			setPracticeImages((current) => ({
				...current,
				[shortTitle]: practiceImageCache.current[shortTitle],
			}));
			return;
		}

		setLoadingPracticeImages((current) => ({ ...current, [shortTitle]: true }));
		try {
			const response = await fetch(
				`https://agwater.org:5556/agwqplan/images?keywords=${encodeURIComponent(shortTitle)}`,
				{ headers: { 'X-API-Key': secrets.agwater_api_key } },
			);
			const body = await response.json();
			if (!response.ok || body.success === false) {
				throw new Error(body.error || 'Unable to load practice images.');
			}

			const images = (body.images || body.data || [])
				.map((image) => {
					const filename = image.filename || image.file_name || image.name || '';
					return {
						...image,
						filename,
						url: image.url || (filename
							? `https://agwater.org:5556/image?path=ag_wqplan/practice_images&file=${encodeURIComponent(filename)}`
							: ''),
					};
				})
				.filter((image) => Boolean(image.url));

			practiceImageCache.current[shortTitle] = images;
			setPracticeImages((current) => ({ ...current, [shortTitle]: images }));
		} catch (error) {
			console.error('Error loading practice images:', error);
			practiceImageCache.current[shortTitle] = [];
			setPracticeImages((current) => ({ ...current, [shortTitle]: [] }));
		} finally {
			setLoadingPracticeImages((current) => ({ ...current, [shortTitle]: false }));
		}
	};

	/*
	const renderPracticeBody = (practice) => {
		const concerns_addressed = Array.isArray(practice?.concerns_addressed) ? practice.concerns_addressed : [];
		const links = Array.isArray(practice?.links) ? practice.links : [];
		const tags = Array.isArray(practice?.tags) ? practice.tags : [];
		const tmdls = Array.isArray(practice?.tmdls) ? practice.tmdls : [];
		const shortTitle = practice?.short_title || practice?.title;
		const images = practiceImages[shortTitle] || [];
		const screens = Grid.useBreakpoint();
		const slidesToShow = screens.lg ? 4 : screens.md ? 2 : 1;
		

		return (
			<Card size="small" style={{ marginTop: 8 }}>
				<Paragraph style={{ marginBottom: 8 }}>
					<Text strong>Category:</Text> {practice?.category || 'Uncategorized'}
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
						<div> <Title level={5}>How it helps</Title> </div>
						<div>{getPracticeDescription(practice, 'ecosystemBenefits', 'ecosystem_benefits') || 'No description available.'}</div>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<div><Title level={5}>Costs</Title></div>
						<div> {practice?.costs || 'No cost details available.'}</div>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<div><Title level={5}>Benefits</Title></div>
						<div> {practice?.benefits || 'No benefit details available.'}</div>
					</Col>

					<Col sm={12} md={6} style={{ padding: 8 }}>
						<div><Title level={5}>Compliance notes</Title></div>
						<div> {practice?.complianceNotes ?? practice?.compliance_notes}</div>
					</Col>
				</Row>

				<Divider />
				<Title level={5}>Images</Title>
				<div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
					<Spin spinning={Boolean(loadingPracticeImages[shortTitle])}>
						{images.length > 0 ? (
							<>
								<Text strong>Images:</Text>
								<Carousel
									key={`${shortTitle}-${slidesToShow}-${images.map((image) => image.id || image.filename).join('-')}`}
									arrows={images.length > slidesToShow}
									dots={images.length > slidesToShow}
									slidesToShow={Math.min(slidesToShow, images.length)}
									slidesToScroll={1}
									infinite={true}
									dotPosition="bottom"
									style={{ width: '100%', minHeight: 440 }}
								>
									{images.map((image, index) => (
										<div key={image.id || image.filename} >
											<div key={index} style={{ margin: '0.25em' }}>
												<img
													src={image.url}
													alt={image.title || `${displayValue(p.title)} image ${index + 1}`}
													style={{
														width: '100%', cursor: 'zoom-in',
														verticalAlign: 'initial'
													}}
													role="button"
													tabIndex={0}
													aria-label={`View ${image.title || `${displayValue(p.title)} image ${index + 1}`} larger`}
													onClick={() => setExpandedImage(image)}
													onKeyDown={(event) => {
														if (event.key === 'Enter' || event.key === ' ') {
															event.preventDefault();
															setExpandedImage(image);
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
						) : (!loadingPracticeImages[shortTitle] && (
							<Text type="secondary">No images are associated with this practice.</Text>
						))}
					</Spin>
				</div>


				{/*				<Spin spinning={Boolean(loadingPracticeImages[shortTitle])}>
				{images.length > 0 ? (
					<Carousel
							key={`${shortTitle}-${images.map((image) => image.id || image.filename).join('-')}`}
							arrows={images.length > 1}
							dots={images.length > 1}
							infinite={false}
							slidesToShow={1}
							slidesToScroll={1}
							style={{ width: '100%', maxWidth: 600, minHeight: 440 }}
						>
							{images.map((image, index) => (
								<div key={image.id || image.filename || index}>
									<div key={index} style={{margin: '3em'}}>

									<img
										src={image.url}
										alt={image.title || `${practice.title || 'Practice'} image ${index + 1}`}
										style={{ width: '100%', height: 400, objectFit: 'contain' }}
									/>
									{(image.title || image.description) && (
										<div style={{ padding: '8px 0', textAlign: 'center' }}>
											{image.title && <Text strong>{image.title}</Text>}
											{image.description && <Paragraph style={{ marginBottom: 0 }}>{image.description}</Paragraph>}
										</div>
									)}
									</div>
								</div>
							))}
						</Carousel>
					) : (!loadingPracticeImages[shortTitle] && (
						<Text type="secondary">No images are available for this practice.</Text>
					)
					)}
				</Spin>
					  

				{
			links.length > 0 && (
				<Paragraph style={{ marginBottom: 0 }}>
					<Divider />
					<Text strong>References:</Text>
					<ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 18 }}>
						{links.map((link) => (
							<li key={link.url}>
								<a href={link.url} target="_blank" rel="noreferrer">
									{link.label || link.url}
								</a>
							</li>
						))}
					</ul>
				</Paragraph>
			)
		}
			</Card >
		); 
	};

	*/

return (
	<div style={{ width: '100%' }}>
		<Space direction="vertical" size="middle" style={{ width: '100%' }}>
			<div>
				<Typography.Title level={3} style={{ marginBottom: 8 }}>
					{title}
				</Typography.Title>
				<Paragraph style={{ marginBottom: 0 }}>
					{description || 'Search and filter agricultural water quality practices to find the right fit for a plan or recommendation.'}
				</Paragraph>
			</div>

			<Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
				<Search
					allowClear
					placeholder="Search practices, tags, benefits, or TMDLs"
					value={searchText}
					onChange={(event) => setSearchText(event.target.value)}
					onSearch={(value) => setSearchText(value)}
					style={{ width: 'min(32rem, 100%)' }}
				/>

				<span>Context Category:&nbsp;
					<Select
						value={selectedCategory}
						onChange={setSelectedCategory}
						style={{ width: 280 }}
						options={[
							{ label: 'All categories', value: 'all' },
							...categoryOptions.map((category) => ({ label: category, value: category })),
						]}
					/></span>
			</Space>

			<Paragraph style={{ marginBottom: 0 }}>
				<Text strong>{filteredPractices.length}</Text> practice{filteredPractices.length === 1 ? '' : 's'} match your search.
			</Paragraph>

			{filteredPractices.length === 0 ? (
				<Empty description="No practices match your search." />
			) : (
				<Collapse
					accordion={false}
					onChange={(activeKeys) => {
						const keys = Array.isArray(activeKeys) ? activeKeys : [activeKeys];
						keys.forEach((practiceId) => {
							const practice = filteredPractices.find((item) => String(item.id) === String(practiceId));
							if (practice) fetchPracticeImages(practice);
						});
					}}
					items={filteredPractices.map((practice) => ({
						key: practice.id,
						label: (
							<span>
								<Text style={{ fontWeight: 'bold' }}>{practice.short_title}: </Text>
								<Text>{practice.title} </Text>
								{practice.category ? (
									<Tag style={{ marginLeft: 12 }}>{practice.category}</Tag>
								) : null}
							</span>
						),
						children: (<Practice practice={practice}
							selected={-1}
							userRole={null}
							images={practiceImages[practice.short_title || practice.title] || []}
							loadingImages={Boolean(loadingPracticeImages[practice.short_title || practice.title])}
							onExpandImage={() => fetchPracticeImages(practice)}	
							updatePracticeDetails={() => {}}						
							
							/>),
					}))}
				/>
			)}
		</Space>
	</div>
);
};

PracticesGuide.propTypes = {
	practicesData: PropTypes.arrayOf(PropTypes.shape({
		id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
		title: PropTypes.string,
		short_title: PropTypes.string,
		category: PropTypes.string,
		concerns_addressed: PropTypes.arrayOf(PropTypes.string),
		ecosystemBenefits: PropTypes.string,
		ecosystem_benefits: PropTypes.string,
		costs: PropTypes.string,
		benefits: PropTypes.string,
		complianceNotes: PropTypes.string,
		compliance_notes: PropTypes.string,
		links: PropTypes.arrayOf(PropTypes.shape({
			label: PropTypes.string,
			url: PropTypes.string,
		})),
		tags: PropTypes.arrayOf(PropTypes.string),
		tmdls: PropTypes.arrayOf(PropTypes.string),
	})),
	title: PropTypes.string,
	description: PropTypes.string,
};



export default PracticesGuide;
