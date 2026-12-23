import { useMemo, useRef, useState } from 'react';

import PropTypes from 'prop-types';
import { Alert, Button, Card, Collapse, Descriptions, Divider, Typography, Checkbox, Carousel, Tag, Input, InputNumber, Spin, Grid, Space, Modal } from 'antd';
import ComplianceInfo from './ComplianceInfo';
import ValidationError from './ValidationError';
import ChatResponse from '../../components/chat_response/ChatReponse';
import { secrets } from '../../secrets.js';
const { Title, Paragraph, Text } = Typography;

const displayValue = (value, fallback = 'Not provided') => {
	if (value === null || value === undefined || value === '') return fallback;
	if (typeof value === 'string' || typeof value === 'number') return String(value);
	if (Array.isArray(value)) return value.map((item) => displayValue(item)).join(', ');
	if (typeof value === 'object') return JSON.stringify(value);
	return String(value);
};


// Step 4: Select and review recommended agricultural water quality practices
// Props:
//   - userRole: Current user role (for compliance/TMDL display)
//   - recommendedPractices: Array of Practice objects recommended based on conditions
//   - selectedPracticeIds: Array of selected practice IDs
//   - setSelectedPracticeIds: Function to update selected practice IDs
const StepPractices = ({
	userName,
	currentPlan,
	setCurrentPlan,
	userRole,
	areaRulesData,
	concernQuestionsData,
	practicesData,
	setError,
	savePlan,
	isDirty,
}) => {

	const [showSummary, setShowSummary] = useState(false);
	const [expandedImage, setExpandedImage] = useState(null);
	const [practiceImages, setPracticeImages] = useState({});
	const [loadingPracticeImages, setLoadingPracticeImages] = useState({});
	const practiceImageCache = useRef({});
	const prompt = useRef('');
	const screens = Grid.useBreakpoint();
	const slidesToShow = screens.lg ? 4 : screens.md ? 2 : 1;


	// Recommend practices based on selected questions
	const recommendedPractices = useMemo(() => {
		const questionTags = new Set(
			concernQuestionsData
				.filter((q) => currentPlan?.report_data?.selected_questions.includes(q.id))
				.map((q) => q.concern),
		);
		return practicesData.filter((p) =>
			p.tags.some((t) =>
				questionTags.has(t)));
	}, [currentPlan, concernQuestionsData, practicesData]);



	// Toggle a practice's selection state
	const togglePractice = (id) => {
		setCurrentPlan((previousPlan) => {
			const selectedPractices = previousPlan?.report_data?.selected_practices || [];
			const isSelected = selectedPractices.some((practiceId) => String(practiceId) === String(id));
			const nextSelectedPractices = isSelected
				? selectedPractices.filter((practiceId) => String(practiceId) !== String(id))
				: [...selectedPractices, id];
			const selectedPracticeDetails = {
				...(previousPlan?.report_data?.selected_practice_details || {}),
			};
			if (isSelected) {
				delete selectedPracticeDetails[id];
			}

			return {
				...previousPlan,
				report_data: {
					...previousPlan.report_data,
					selected_practices: nextSelectedPractices,
					selected_practice_details: selectedPracticeDetails,
				},
			};
		});
		isDirty.current = true;
	};

	const updatePracticeDetails = (id, changes) => {
		isDirty.current = true;
		setCurrentPlan((previousPlan) => {
			const currentDetails = previousPlan?.report_data?.selected_practice_details || {};
			return {
				...previousPlan,
				report_data: {
					...previousPlan.report_data,
					selected_practice_details: {
						...currentDetails,
						[id]: {
							...(currentDetails[id] || {}),
							...changes,
						},
					},
				},
			};
		});
	};

	const selectedPracticeDetails = currentPlan?.report_data?.selected_practice_details || {};
	const selectedPractices = currentPlan?.report_data?.selected_practices || [];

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

	async function generatePlainLanguageSummary(matchingRules) {
		let _prompt = 'Generate a plain language summary of the following agricultural water quality rules. ';
		_prompt += 'Do not include any additional information or commentary.  Only summarize the rules in plain language.  Do not pose any followup questions.  Rules are\n:';

		for (const rule of matchingRules) {
			_prompt += displayValue(rule.CATEGORY);
			_prompt += ': ';
			_prompt += displayValue(rule['Oregon Administrative Rules (OAR)']);
			_prompt += '\n';
		}

		prompt.current = _prompt;
		setShowSummary(true);
	};

	const applicableAreaRules = () => {
		if (!areaRulesData || areaRulesData.length === 0) {
			return null;
		}
		const matchingRules = areaRulesData.filter((rule) => {
			return rule.MA_Index && rule.MA_Index === currentPlan?.report_data?.agwqm_area;
		});
		return matchingRules.length > 0 ? (
			<>
				<Paragraph>
					{"Area-specific rules or TMDL requirements may apply in this management area (" + currentPlan?.report_data?.agwqm_area
						+ "). Please review the information for each practice carefully."}
					<Button type="primary" style={{ marginTop: '0.5em', marginLeft: '4em' }}
						onClick={() => generatePlainLanguageSummary(matchingRules)} >
						Plain Language Summary (AI generated)
					</Button>
				</Paragraph>
				{showSummary && (
					<>
						<ChatResponse prompt={prompt.current} />
						<br />
					</>
				)}
				<Collapse items={matchingRules.map((rule, index) => ({
					key: "rule_" + index,
					label: displayValue(rule.CATEGORY),
					children: <p>{displayValue(rule['Oregon Administrative Rules (OAR)'])}</p>
				}))} />
			</>
		) : null;
	};

	if (currentPlan?.report_data?.selected_practices?.length === 0) {
		setError('error');
	}

	if (currentPlan?.report_data?.selected_practices?.length > 0) {
		setError('finish');
	}

	return (
		<>
			{applicableAreaRules() && (<>
				<Title level={5}>Area Specific Rules Apply</Title>
				<Alert
					style={{ marginBottom: 16 }}
					title={"Area-specific rules or TMDL requirements may apply in this management area (" + currentPlan?.report_data?.agwqm_area + "). Please review the information for each practice carefully."}
					description={applicableAreaRules()}
					type="info"
					showIcon
					closable={{ closeIcon: true, 'aria-label': 'close' }}
				/>
			</>
			)}

			{/* Accordion list of API-backed recommended practices with detailed information */}

			<Title level={3}>Recommended practices</Title>
			<Paragraph>
				Based on your conditions, these practices may help protect water quality and meet
				rules and TMDL expectations. Select any that you are interested in implementing to see more details and
				to include them in your plan.
			</Paragraph>

			{currentPlan?.report_data?.selected_practices?.length === 0 && (
				<Paragraph style={{ marginTop: 16 }}>
					<ValidationError message="Please select at least one practice to proceed." />
				</Paragraph>
			)}

			<Collapse
				accordion 
				onChange={(activeKey) => {
					const practiceId = Array.isArray(activeKey) ? activeKey[0] : activeKey;
					const practice = recommendedPractices.find((item) => String(item.id) === String(practiceId));
					if (practice) fetchPracticeImages(practice);
				}}
			>
				{recommendedPractices.map((p) => {
					const shortTitle = p.short_title || p.title;
					const images = practiceImages[shortTitle] || [];
					return (
						<Collapse.Panel
							key={p.id}
							header={
								<span>
									<span
										onClick={(event) => event.stopPropagation()}
										onKeyDown={(event) => event.stopPropagation()}
										role="presentation"
									>
										<Checkbox
											checked={currentPlan?.report_data?.selected_practices?.includes(p.id) || false}
											onChange={() => togglePractice(p.id)}
											style={{ marginRight: 8 }}
										/>
									</span>
									{/* <Text strong>{p.id}</Text> – {p.title} */}
									<Text strong>{displayValue(p.short_title)}: </Text>
									<Text>{displayValue(p.title)}</Text>
								</span>
							}
						>
							<div style={{ width: '100%', marginBottom:0, paddingBottom: 0 }}>
								<Paragraph>
									<Text strong>Category:</Text> {displayValue(p.category)}
								</Paragraph>
								<Paragraph>
									<Text strong>Helps water quality:</Text>{' '}
									{(p.helps || []).map((help, index) => (
										<Tag key={`${p.id}-help-${index}`}>{displayValue(help)}</Tag>
									))}
								</Paragraph>
								<Paragraph>
									<Text strong>How it helps (ecosystem benefit):</Text> {displayValue(p.ecosystem_benefits)}
								</Paragraph>
								<Paragraph>
									<Text strong>Costs (potential):</Text> {displayValue(p.costs)}
								</Paragraph>
								<Paragraph>
									<Text strong>Benefits (potential):</Text> {displayValue(p.benefits)}
								</Paragraph>
								<Paragraph>
									<Text strong>References:</Text>
									<ul style={{ paddingLeft: 20, margin: 0 }}>
										{(p.links || []).map((link, index) => (
											<li key={link.url || `${p.id}-link-${index}`}>
												<a href={typeof link.url === 'string' ? link.url : '#'} target="_blank" rel="noreferrer">
													{displayValue(link.label)}
												</a>
											</li>
										))}
									</ul>
								</Paragraph>
								<ComplianceInfo practice={p} userRole={userRole} />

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
													<div key={image.id || image.filename } >
														<div  key={index} style={{  margin:'0.25em' }}>
														<img
															src={image.url}
															alt={image.title || `${displayValue(p.title)} image ${index + 1}`}
															style={{ width: '100%', cursor: 'zoom-in',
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

							{currentPlan?.report_data?.selected_practices?.includes(p.id) && (
								<>
									<Descriptions title="Implementation Details" bordered 
										column={{ xs: 1, sm: 2, }}
										size="small" style={{ marginBottom: 16 }}>
								  		<Descriptions.Item label="Planned Extent">
											<InputNumber
												min={0}
												precision={2}
												style={{ width: '16em' }}
												aria-label={`Planned extent for ${p.short_title || p.title}`}
												placeholder="Enter extent amount"
												value={null}
												onChange={(quantity) => updatePracticeDetails(p.id, { quantity })}
											/>
								  		</Descriptions.Item>
								  		<Descriptions.Item label="Unit of Measure">
											<Input value={p.unit_of_measure || ''} 
												aria-label={`Unit of measure for ${p.short_title || p.title}`}
												placeholder="Enter unit of measure (e.g. acres, feet, etc.)"
											/>
										</Descriptions.Item>
										{p.implementation_options && p.implementation_options.length > 0 && (
											<>
											<Descriptions.Item label="Implementation Options">
												<Text>Select all that apply:</Text>
													{p.implementation_options.map((option, index) => (
													<div key={'cb_imp_opt_' + index}>
														<Checkbox>{option}</Checkbox>
													</div>
													))}
											</Descriptions.Item>
											</>
										)}

										<Descriptions.Item label="Intentions / Notes">
											<Input.TextArea
												aria-label={`Intentions and notes for ${p.short_title || p.title}`}
												placeholder="Describe how this practice may fit into the operation..."
												rows={3}
												value={''}
												onChange={(event) => updatePracticeDetails(p.id, { description: event.target.value })}
											/>
										</Descriptions.Item>
									</Descriptions>
								</>
							)}

						</Collapse.Panel>
					);
				})}
			</Collapse>

			<Divider />

			<Title level={4}>Practices Notes</Title>
			<Paragraph>
				<Input.TextArea
					aria-label="Practices Notes"
					placeholder="Add notes about the selected practices..."
					rows={5}
					value={currentPlan?.report_data?.practice_notes || ''}
					onChange={(event) => {
						isDirty.current = true;
						setCurrentPlan((previousPlan) => ({
							...previousPlan,
							report_data: {
								...previousPlan.report_data,
								practice_notes: event.target.value,
							},
						}));
					}}
				/>
			</Paragraph>
			<Divider />

			<Button type="primary" style={{ marginBottom: 16, marginLeft: 16 }}
				onClick={() => { savePlan(); }}
				disabled={(currentPlan === null || userName === null || userName === 'Guest'
					|| (currentPlan?.report_data?.selected_practices.length === 0)
					|| isDirty.current === false)}
			>
				Save Plan Updates
			</Button>
			<Modal
				open={Boolean(expandedImage)}
				title={expandedImage?.title || 'Practice image'}
				centered
				width="100vw"
				closable
				onCancel={() => setExpandedImage(null)}
				style={{ maxWidth: '100vw', top: 0, paddingBottom: 0 }}
				bodyStyle={{ padding: 0 }}
				footer={(
					<Button onClick={() => setExpandedImage(null)}>
						Close
					</Button>
				)}
			>
				{expandedImage && (
					<img
						src={expandedImage.url}
						alt={expandedImage.title || 'Expanded practice image'}
						style={{ display: 'block', width: '100%', maxHeight: '75vh', margin: '0 auto', objectFit: 'contain' }}
					/>
				)}
			</Modal>
		</>
	);
};

StepPractices.propTypes = {
	userName: PropTypes.string,
	currentPlan: PropTypes.shape({
		report_data: PropTypes.shape({
			selected_questions: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
			selected_practices: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
			selected_practice_details: PropTypes.objectOf(PropTypes.shape({
				quantity: PropTypes.number,
				selected_options: PropTypes.arrayOf(PropTypes.string),
				description: PropTypes.string,
			})),
			practice_notes: PropTypes.string,
			agwqm_area: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
		}).isRequired,
	}).isRequired,
	setCurrentPlan: PropTypes.func.isRequired,
	userRole: PropTypes.string,
	areaRulesData: PropTypes.arrayOf(PropTypes.object),
	concernQuestionsData: PropTypes.arrayOf(
		PropTypes.shape({
			id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
			concern: PropTypes.string,
		}),
	),
	practicesData: PropTypes.arrayOf(
		PropTypes.shape({
			id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
			title: PropTypes.string,
			short_title: PropTypes.string,
			tags: PropTypes.arrayOf(PropTypes.string),
			help: PropTypes.arrayOf(PropTypes.string),
			helps: PropTypes.arrayOf(PropTypes.string),
			category: PropTypes.string,
			unit_of_measure: PropTypes.string,
			implementation_options: PropTypes.arrayOf(PropTypes.string),
			ecosystem_benefits: PropTypes.string,
			costs: PropTypes.string,
			benefits: PropTypes.string,
			links: PropTypes.arrayOf(PropTypes.object),
		}),
	),
	setError: PropTypes.func.isRequired,
	savePlan: PropTypes.func.isRequired,
	isDirty: PropTypes.shape({ current: PropTypes.bool }).isRequired,
};

export default StepPractices;
