import { useState, useEffect, useMemo, useRef } from "react";
import { Card, Grid, Input, Typography, Select, Spin } from "antd";

const FARM_OPERATION_KEYS = [
  { key: "livestock", label: "Livestock" },
  { key: "annualCrops", label: "Annual Crops" },
  { key: "specialtyCrops", label: "Specialty Crops" },
  { key: "forageHayPasture", label: "Forage / Hay / Pasture" },
  { key: "forestry", label: "Forestry / Agroforestry" },
  { key: "irrigatedPerennial", label: "Irrigated Perennial" },
  { key: "mixedOperations", label: "Mixed Operations" },
];

//const SUPPORT_TYPES = [...new Set(programData.map(p => p.supportType).filter(Boolean))].sort();

// Minimal inline styles mimicking antd without importing the full CSS
const styles = {
  app: { minHeight: "100vh", padding: "4px" },
  headerTitle: { fontSize: 22, fontWeight: 700, margin: 0 },
  headerSub: { fontSize: 13, marginTop: 4, opacity: 0.8 },
  card: { borderRadius: 8, marginTop: 8, marginBottom: 16, overflow: "hidden" },
  filterRow: { display: "flex", flexWrap: "wrap", gap: 12, padding: "16px 20px", borderBottom: "1px solid", alignItems: "flex-end" },
  filterLabel: { fontSize: 12, fontWeight: 600, marginBottom: 4 },
  input: { border: "1px solid", borderRadius: 6, padding: "7px 12px", fontSize: 14, width: 240, outline: "none" },
  select: { border: "1px solid", borderRadius: 6, padding: "7px 10px", fontSize: 14, outline: "none" },
  checkboxGroup: { display: "flex", flexWrap: "wrap", gap: 8 },
  checkboxLabel: { display: "flex", alignItems: "center", gap: 5, fontSize: 13, cursor: "pointer", padding: "4px 10px", borderRadius: 16, border: "1px solid", userSelect: "none" },
  resultCount: { padding: "8px 20px", fontSize: 13, borderBottom: "1px solid" },
  listItem: { padding: "14px 20px", borderBottom: "1px solid", cursor: "pointer" },
  listItemSelected: { borderLeft: "0px solid" },
  programName: { fontSize: 15, fontWeight: 600,  marginBottom: 4 },
  metaTags: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 },
  tag: { fontSize: 11, padding: "2px 8px", borderRadius: 10, fontWeight: 500 },
  detailPane: { padding: "24px", overflowY: "auto", maxHeight: "calc(100vh - 160px)" },
  detailTitle: { fontSize: 18, fontWeight: 700, marginBottom: 4 },
  detailOrg: { fontSize: 13, marginBottom: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, borderBottom: "2px solid", paddingBottom: 4 },
  sectionText: { fontSize: 14,lineHeight: 1.7, whiteSpace: "pre-line" },
  linkList: { listStyle: "none", padding: 0, margin: 0 },
  link: { fontSize: 13, wordBreak: "break-all" },
  noSelection: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 300 },
  grid: { display: "grid", gridTemplateColumns: "360px 1fr", gap: 0 },
  listPane: { overflowY: "auto", maxHeight: "calc(100vh - 160px)", borderRight: "1px solid" },
  operationChip: { fontSize: 11, padding: "2px 7px", borderRadius: 10, border: "1px solid" },
  clearBtn: { fontSize: 12, cursor: "pointer", border: "none", padding: "0 6px", textDecoration: "underline" },
};

function DroughtBadge({ score }) {
  const DROUGHT_LABELS = {
    0: "Not drought-focused",
    1: "Indirectly relevant",
    2: "Directly drought-focused",
  };

  return <span style={styles.tag}>{DROUGHT_LABELS[score] || DROUGHT_LABELS[0]}</span>;
}

function SupportTypeBadge({ type }) {
  return <span style={styles.tag}>{type}</span>;
}

function extractUrls(text) {
  if (!text) return [];
  const urlRegex = /https?:\/\/[^\s\n]+/g;
  return [...new Set(text.match(urlRegex) || [])];
}

function DetailSection({ title, content }) {
  if (!content || content.trim() === "") return null;
  const urls = extractUrls(content);
  const cleanText = content.replace(/https?:\/\/[^\s\n]+/g, "").trim();
  return (
    <div style={styles.section}>
      <div style={styles.sectionTitle}>{title}</div>
      {cleanText && <div style={styles.sectionText}>{cleanText}</div>}
      {urls.length > 0 && (
        <ul style={{ ...styles.linkList, marginTop: cleanText ? 8 : 0 }}>
          {urls.map((url, i) => (
            <li key={i} style={{ marginBottom: 4 }}>
              <Typography.Link href={url} target="_blank" rel="noopener noreferrer" style={styles.link}>{url}</Typography.Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OperationChips({ program }) {
  return (
    <div style={styles.metaTags}>
      {FARM_OPERATION_KEYS.filter(op => program[op.key]).map(op => (
        <span key={op.key} style={styles.operationChip}>{op.label}</span>
      ))}
    </div>
  );
}

export default function FundingSources() {
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [programData, setProgramData] = useState([]);
  const [search, setSearch] = useState("");
  const [supportTypeFilter, setSupportTypeFilter] = useState("all");
  const [farmOpFilters, setFarmOpFilters] = useState([]);
  const [droughtFilter, setDroughtFilter] = useState("all");
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const detailPaneRef = useRef(null);

  const SUPPORT_TYPES = [...new Set(programData.map(p => p.supportType).filter(Boolean))].sort();

    // Load keyword dictionary once
    useEffect(() => {
        const jsonUrl = 'https://agwater.org:5556/json?path=funding_sources&file=FundingSources';
      setIsLoading(true);

        fetch(jsonUrl, {
            headers: {
                //'Content-Type': 'application/json',
                //'Accept': 'application/json',
                //'X-API-Key': secrets.agwater_api_key
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }
                return response.json();
            })
            .then(json => {
                if (json.success !== true || !json.data) {
                    throw new Error('Invalid response format');
                }

                setProgramData(json.data);
            })
            .catch(err => console.error('Error loading program data JSON:', err))
            .finally(() => setIsLoading(false));
    }, []);


  const toggleOp = (key) => {
    setFarmOpFilters(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const filtered = useMemo(() => {
    return programData.filter(p => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
          !(p.notes && p.notes.toLowerCase().includes(search.toLowerCase())) &&
          !(p.details?.introduction && p.details.introduction.toLowerCase().includes(search.toLowerCase()))) return false;
      if (supportTypeFilter !== "all" && p.supportType !== supportTypeFilter) return false;
      if (droughtFilter !== "all" && p.droughtScore !== Number(droughtFilter)) return false;
      if (farmOpFilters.length > 0 && !farmOpFilters.some(op => p[op])) return false;
      return true;
    });
  }, [programData, search, supportTypeFilter, droughtFilter, farmOpFilters]);

  useEffect(() => {
    // Keep the detail card in sync with newly fetched data and active filters.
    if (filtered.length === 0) {
      setSelectedProgram(null);
      return;
    }

    if (!selectedProgram) {
      setSelectedProgram(filtered[0]);
      return;
    }

    const stillVisible = filtered.some(p => p.name === selectedProgram.name);
    if (!stillVisible) {
      setSelectedProgram(filtered[0]);
    }
  }, [filtered, selectedProgram]);

  const clearAll = () => {
    setSearch(""); setSupportTypeFilter("all"); setFarmOpFilters([]); setDroughtFilter("all");
  };

  const handleProgramSelect = (program) => {
    setSelectedProgram(program);
    requestAnimationFrame(() => {
      detailPaneRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const hasFilters = search || supportTypeFilter !== "all" || farmOpFilters.length > 0 || droughtFilter !== "all";

  return (

    <div className='content-container' >
      <div style={styles.header}>
      <Typography.Title level={2}>Agricultural Financial Program Directory</Typography.Title>
        <Typography.Paragraph>Below is information on {programData.length} programs across conservation,
          insurance, loans, disaster assistance & more that may provide financial support to agricultural
          producers in Oregon. Search for specific programs, or filter programs by the types of support, drought focus,
          and/or farm operation type</Typography.Paragraph>
      </div>

      <Spin spinning={isLoading} size="large" tip="Loading funding program data...">
      <Card style={styles.card} styles={{ body: { padding: 0 } }}>
        {/* Filters */}
        <div style={styles.filterRow}>
          <div>
            <div style={styles.filterLabel}>Search</div>
            <Input
              style={{ width: 240 }}
              placeholder="Search programs..."
              value={search}
              allowClear
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div>
            <div style={styles.filterLabel}>Support Type</div>
            <Select
              style={{ width: 220 }}
              value={supportTypeFilter}
              onChange={value => setSupportTypeFilter(value)}
              options={[
                { value: "all", label: "All types" },
                ...SUPPORT_TYPES.map(t => ({ value: t, label: t }))
              ]}
            />
          </div>
          <div>
            <div style={styles.filterLabel}>Drought Focus</div>
            <Select
              style={{ width: 220 }}
              value={droughtFilter}
              onChange={value => setDroughtFilter(value)}
              options={[
                { value: "all", label: "All levels" },
                { value: "0", label: "Not drought-focused" },
                { value: "1", label: "Indirectly relevant" },
                { value: "2", label: "Directly drought-focused" }
              ]}
            />
          </div>
          {hasFilters && (
            <button style={styles.clearBtn} onClick={clearAll}>Clear all filters</button>
          )}
        </div>

        <div style={{ padding: "10px 20px 10px", borderBottom: "1px solid" }}>
          <div style={styles.filterLabel}>Farm Operation Types (select all that apply)</div>
          <div style={styles.checkboxGroup}>
            {FARM_OPERATION_KEYS.map(op => {
              const active = farmOpFilters.includes(op.key);
              return (
                <label
                  key={op.key}
                  style={{ ...styles.checkboxLabel, ...(active ? styles.checkboxLabelActive : {}) }}
                  onClick={() => toggleOp(op.key)}
                >
                  {op.label}
                </label>
              );
            })}
          </div>
        </div>

        <div style={styles.resultCount}>
          Showing <strong>{filtered.length}</strong> of {programData.length} programs
        </div>

        <div
          style={{
            ...styles.grid,
            gridTemplateColumns: isMobile ? "1fr" : styles.grid.gridTemplateColumns,
          }}
        >
          {/* List pane */}
          <div
            style={{
              ...styles.listPane,
              maxHeight: isMobile ? "none" : styles.listPane.maxHeight,
              borderRight: isMobile ? "none" : styles.listPane.borderRight,
              borderBottom: isMobile ? "1px solid" : "none",
            }}
          >
            {filtered.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center" }}>No programs match your filters.</div>
            ) : isMobile ? (
              <div style={{ padding: "14px 20px" }}>
                <div style={styles.filterLabel}>Select Program</div>
                <Select
                  showSearch
                  style={{ width: "100%" }}
                  placeholder="Choose a program"
                  value={selectedProgram?.name}
                  optionFilterProp="label"
                  onChange={value => {
                    const program = filtered.find(p => p.name === value);
                    if (program) {
                      handleProgramSelect(program);
                    }
                  }}
                  options={filtered.map(p => ({ value: p.name, label: p.name }))}
                />

                {selectedProgram && (
                  <div style={{ marginTop: 12 }}>
                    <div style={styles.metaTags}>
                      <SupportTypeBadge type={selectedProgram.supportType} />
                      <DroughtBadge score={selectedProgram.droughtScore} />
                    </div>
                    {selectedProgram.details?.organization && (
                      <div style={{ fontSize: 12, marginTop: 6 }}>
                        {selectedProgram.details.organization}
                      </div>
                    )}
                    <div style={{ marginTop: 6 }}>
                      <OperationChips program={selectedProgram} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              filtered.map((prog, idx) => {
                const isSelected = selectedProgram?.name === prog.name;
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={prog.name}
                    style={{
                      ...styles.listItem,
                      ...(isHovered && !isSelected ? styles.listItemHovered : {}),
                      ...(isSelected ? styles.listItemSelected : {}),
                    }}
                    onClick={() => handleProgramSelect(prog)}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <div style={styles.programName}>{prog.name}</div>
                    <div style={styles.metaTags}>
                      <SupportTypeBadge type={prog.supportType} />
                      <DroughtBadge score={prog.droughtScore} />
                    </div>
                    {prog.details?.organization && (
                      <div style={{ fontSize: 12, marginTop: 4 }}>{prog.details.organization}</div>
                    )}
                    <OperationChips program={prog} />
                  </div>
                );
              })
            )}
          </div>

          {/* Detail pane */}
          <div
            ref={detailPaneRef}
            style={{
              ...styles.detailPane,
              maxHeight: isMobile ? "none" : styles.detailPane.maxHeight,
            }}
          >
            {!selectedProgram ? (
              <div style={styles.noSelection}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 15 }}>Select a program to view details</div>
              </div>
            ) : (
              <>
                <div style={styles.detailTitle}>{selectedProgram.name}</div>
                {selectedProgram.details?.organization && (
                  <div style={styles.detailOrg}>🏢 {selectedProgram.details.organization}</div>
                )}
                <div style={{ ...styles.metaTags, marginBottom: 16 }}>
                  <SupportTypeBadge type={selectedProgram.supportType} />
                  <DroughtBadge score={selectedProgram.droughtScore} />
                </div>

                {selectedProgram.notes && (
                  <div style={{ ...styles.section, border: "1px solid", borderRadius: 6, padding: "10px 14px" }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>💡 Notes</div>
                  <div style={{ fontSize: 13 }}>{selectedProgram.notes}</div>
                  </div>
                )}

                {/* Farm operation eligibility */}
                <div style={styles.section}>
                  <div style={styles.sectionTitle}>Eligible Farm Operations</div>
                  <div style={styles.checkboxGroup}>
                    {FARM_OPERATION_KEYS.map(op => (
                      <span key={op.key} style={{
                        ...styles.tag,
                        border: "1px solid",
                      }}>
                        {selectedProgram[op.key] ? "✓" : "✗"} {op.label}
                      </span>
                    ))}
                  </div>
                </div>

                {Object.keys(selectedProgram.details || {}).length > 0 ? (
                  <>
                    <DetailSection title="Introduction" content={selectedProgram.details.introduction} />
                    <DetailSection title="Eligibility" content={selectedProgram.details.eligibility} />
                    <DetailSection title="Terms & Payments" content={selectedProgram.details.terms} />
                    <DetailSection title="How to Apply" content={selectedProgram.details.applicationInstructions} />
                    <DetailSection title="Resources" content={selectedProgram.details.resources} />
                    {selectedProgram.details.factSheet && (
                      <div style={styles.section}>
                        <div style={styles.sectionTitle}>Fact Sheet</div>
                        {extractUrls(selectedProgram.details.factSheet).map((url, i) => (
                          <Typography.Link key={i} href={url} target="_blank" rel="noopener noreferrer" style={{ ...styles.link, display: "block", marginBottom: 4 }}>📄 {url}</Typography.Link>
                        ))}
                      </div>
                    )}
                    {selectedProgram.details.programWebpage && (
                      <div style={styles.section}>
                        <div style={styles.sectionTitle}>Program Webpage</div>
                        {extractUrls(selectedProgram.details.programWebpage).map((url, i) => (
                          <Typography.Link key={i} href={url} target="_blank" rel="noopener noreferrer" style={{ ...styles.link, display: "block", marginBottom: 4 }}>🌐 {url}</Typography.Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ fontStyle: "italic", fontSize: 14 }}>Detailed information not available for this program.</div>
                )}
              </>
            )}
          </div>
        </div>
      </Card>
      </Spin>
      <div><span style={{fontStyle: 'italic'}}>Contact: Dr. Yu Lu,
         Department of Biological & Ecological Engineering, Oregon State University.</span></div>

    </div>
  );
}
