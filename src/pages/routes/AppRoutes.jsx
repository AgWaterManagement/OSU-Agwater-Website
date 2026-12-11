import { lazy, Suspense, useMemo } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Home from '../home/Home';
import SearchPage from '../search_page/SearchPage';
import AgTAP from '../ag_tap/AgTAP';
import Tools from '../tools/Tools';
import Resources from '../resources/Resources';
import About from '../about/About';
import Feature from '../../components/articles/AWFeature';
import NotFound from './NotFound';

import Dashboards from '../../apps/dashboards/Dashboards';
import IrrigWaterUse from '../../apps/irrig_water_use/IrrigWaterUse';
import OregonCropWaterUse from '../../apps/oregon_crop_water_use/CropWaterUse';
import AgSNA from '../../apps/ag_sna/AgSNA';
import VegNutrientPlan from '../../apps/veg_nutrient_plan/VegNutrientPlan';
import Wotus from '../../apps/wotus/Wotus';
import Drought from '../../apps/drought/Drought';
import DroughtIndexViewer from '../../apps/drought/DroughtIndexViewer';
import CropCoeffCalculator from '../../apps/crop_coeff_calculator/CropCoeffCalculator';
import Agrivoltaics from '../../apps/agrivoltaics/agrivoltaics';
import OregonAgrivoltaics from '../../apps/oregon_agrivoltaics/OregonAgrivoltaics';
import IrrigationMeasurement from '../../apps/irrig_measurement/IrrigationMeasurement';


//import UserRegistration from '../../apps/crop_management_system/UserRegistration';

import Agrimet from '../../apps/agrimet/Agrimet';
import Calculators from '../../pages/calculators/Calculators';

import SubmitArticle from '../submit_article/SubmitArticle';
import SubmitSourceForm from '../../components/ollama_chat/SubmitSourceForm';
import ShowSources from '../../components/ollama_chat/ShowSources';
import Documentation from '../doc/Documentation';
import Chat from '../../pages/chat/Chat';
import EvalChat from '../../components/ollama_chat/EvalChat';

import FundingSources from '../funding_sources/FundingSources';
import Test from '../test/Test';

import RagLlmEval from '../../pages/rag_llm_eval/RagLlmEval';

import ExperimentCard from '../../pages/sensor_experiment_cards/SensorExperimentCards';

import GetSensorObservations from '../../pages/get_sensor_observations/GetSensorObservations';

import AgWqPlan from '../../apps/ag_wq_plan/AgWqPlan';
import Guide from '../../apps/ag_wq_plan/Guides/Guides';

import NewExperiment from '../../pages/new_experiment/NewExperiment';
import NeedsAssessment from '../../components/needs_assessment/NeedsAssessment';
import UploadObservations from '../../pages/upload_observations/UploadObservations';
// import SmartTAPPilot1 from '../../pages/Smart_TAP_Pilot_1/SmartTAPPilot1';
import SmartTAPPilot1 from '../../apps/smarttap/pilot1/Pilot1Workspace';
import SmartTAPPilot3 from '../../apps/smarttap/pilot3/Pilot3Workspace';
import AgWaterChat from '../../pages/ag_water_chat_v2/Chat_v2';

import DroughtSurvey from '../../pages/survey/DroughtSurvey';
import DroughtSurvey1 from '../../pages/survey/DroughtSurvey1';
import SurveyResults from '../../pages/survey/SurveyResults';
import Contact from '../../pages/contact_form/Contact';

// Wotus MapServer test page
import WotusMapServer from '../../pages/wotus_mapserver_test/WotusMapServer';

const appPages = import.meta.glob([
    '../../apps/**/*.jsx',
    '!../../apps/**/* - Copy.jsx',
    '!../../apps/irrig_water_use/StateIrrigUseMap.jsx',
    '!../../apps/irrig_water_use/USIrrigUseMap.jsx',
    '!../../apps/drought/DroughtMap.jsx',
    '!../../apps/oregon_crop_water_use/CropWaterUseMap.jsx',
    '!../../apps/layout/**',
]);

const AppPageRoute = () => {
    const { pathname } = useLocation();
    const normalizedPath = pathname.replace(/\/+$/, '').replace(/^\/+/, '');
    const loadPage = appPages[`../../${normalizedPath}.jsx`];
    console.log('Dynamic AppPageRoute: pathname:', pathname, 'normalizedPath:', normalizedPath, 'loadPage:', loadPage);
    const Page = useMemo(() => (loadPage ? lazy(loadPage) : null), [loadPage]);

    if (!Page) {
        return <NotFound />;
    }

    return (
        <Suspense fallback={<div>Loading page...</div>}>
            <Page />
        </Suspense>
    );
};

const AppRoutes = () => (
    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/agTap" element={<AgTAP />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/about" element={<About />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/feature/:id" element={<Feature />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/surveyResults" element={<SurveyResults />} >
            <Route path=":id" element={<SurveyResults />} />
        </Route>
        <Route path="/pages/calculators" element={<Calculators />} />
        <Route path="/apps/irrigWaterUse" element={<IrrigWaterUse />} />
        <Route path="/apps/oregonCropWaterUse" element={<OregonCropWaterUse />} />
        <Route path="/apps/vegNutrientPlan" element={<VegNutrientPlan />} />
        <Route path="/apps/irrigationMeasurement" element={<IrrigationMeasurement />} />

        <Route path="/apps/agWqPlan" element={<AgWqPlan />} >
            <Route path="guides" element={<Guide />} >
                <Route path=":guide/lat/:latitude/lng/:longitude" element={<Guide />} />
            </Route>
        </Route>

        <Route path="/apps/agSNA" element={<AgSNA />} />        
        <Route path="/apps/wotus" element={<Wotus />} />
        <Route path="/apps/wotusMapServer" element={<WotusMapServer />} />
        <Route path="/apps/drought" element={<Drought />} />
        <Route path="/apps/droughtIndexViewer" element={<DroughtIndexViewer />} />
        <Route path="/apps/agWaterChat" element={<AgWaterChat />} />
        <Route path="/droughtSurvey" element={<DroughtSurvey />} />
        <Route path="/droughtSurvey1" element={<DroughtSurvey1 />} />
        <Route path="/apps/cropCoeffCalculator" element={<CropCoeffCalculator />} />

        <Route path="/apps/agrimet" element={<Agrimet />} />
        <Route path="/apps/agrivoltaics" element={<Agrivoltaics />} />
        <Route path="/apps/oregonAgrivoltaics" element={<OregonAgrivoltaics />} />

        <Route path="/funding" element={<FundingSources />} />

        <Route path="/submitArticle/:id" element={<SubmitArticle />} />
        <Route path="/submitSource" element={<SubmitSourceForm />} />
        <Route path="/showSources" element={<ShowSources />} />

        <Route path="/login" element={<Home />} />
        <Route path="/dashboards" element={<Dashboards />} />
        <Route path="/doc" element={<Documentation />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/evalchat" element={<EvalChat />} />
        <Route path="/test" element={<Test />} />

        <Route path="/needs" element={<NeedsAssessment />} />

        <Route path="/ragLlmEval" element={<RagLlmEval />} />

        <Route path="/experimentCards" element={<ExperimentCard />} />

        <Route path="/getSensorObservations" element={<GetSensorObservations />} />

        <Route path="/newExperiment" element={<NewExperiment />} />

        <Route path="/uploadObservations" element={<UploadObservations />} />

        <Route path="/apps/smartTap/pilot1" element={<SmartTAPPilot1 />} />
        <Route path="/apps/smartTap/pilot3" element={<SmartTAPPilot3 />} />


        {/* Fall back to an app page matching its src/apps/ file path, then to 404. */}
        <Route path="*" element={<AppPageRoute />} />

    </Routes>
);

export default AppRoutes;
