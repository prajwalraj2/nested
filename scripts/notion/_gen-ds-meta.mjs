/**
 * scripts/notion/_gen-ds-meta.mjs — generates datascience-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in ' +
  'datascience. Written for what a DATA SCIENTIST or ANALYST types into search — a tool ' +
  'category plus "tools", "libraries" or "compared". ' +
  'Counts are KEPT here even though the page descriptions drop them. ' +
  'No ROW FLOOR exclusions were needed: every table in this domain has at least 5 rows, ' +
  'unlike blockchain where 38 of 70 fell below 6. ' +
  'EXCLUDED: the generic career and community pages that other domains already hold ' +
  'snippets for (resumebuilders, internships, facebookgroups, linkedingroups, networking, ' +
  'slackcommunities, medium, portfoliobuilding, freelanceplatforms), and the two empty ' +
  'pages (interviewprep, monetization). ' +
  '⚠️ The §5.3 Generative AI snippets are written for a data scientist adding an LLM to a ' +
  'pipeline. When /gen-ai is built, check these for competing phrasing.';

const rows = [
  // Data & data management — strong, uncontested queries
  ['datasources', '27 data sources and providers for finding the dataset your project needs.'],
  ['datasetplatforms', '12 dataset platforms hosting curated, versioned data you can search and download.'],
  ['opendata', '24 open and public data portals from governments, research bodies and NGOs.'],
  ['dataapis', '21 data APIs for pulling live information into an analysis programmatically.'],
  ['datacollection', '18 data collection tools for gathering your own data through forms and surveys.'],
  ['syntheticdata', '20 synthetic data generators for when real data is scarce, private or imbalanced.'],
  ['webscraping', '13 web scraping tools for extracting structured data from pages with no API.'],

  // Databases — high intent
  ['relationaldb', '6 relational databases and SQL engines most analytical work still runs on.'],
  ['nosqldb', '9 NoSQL databases compared for document, key-value and wide-column models.'],
  ['vectordb', '10 vector databases compared for storing embeddings and similarity search.'],
  ['graphdb', '9 graph databases for data where relationships matter more than rows.'],
  ['timeseriesdb', '9 time-series databases built for metrics, sensor data and anything timestamped.'],
  ['clouddb', '14 managed cloud databases and database services you do not have to operate.'],
  ['dbclients', '12 database clients and GUIs for querying without the command line.'],

  // Warehousing & lakehouse
  ['datawarehouses', '11 cloud data warehouses compared for analytical queries at scale.'],
  ['lakehouse', '10 lakehouse platforms combining warehouse performance with data lake flexibility.'],
  ['datalakes', '13 data lakes and storage layers for keeping raw data before it is modelled.'],
  ['warehousemodeling', '11 warehouse modelling tools for turning raw tables into analyst-ready data.'],
  ['datamarts', '10 data mart tools for giving a team the slice of the warehouse it needs.'],
  ['semanticlayers', '11 semantic and metrics layers so every dashboard defines revenue the same way.'],

  // Processing & transformation
  ['etl', '14 ETL tools for extracting and transforming data before it hits the warehouse.'],
  ['elt', '12 ELT tools for loading raw data first and transforming it where it sits.'],
  ['datapipelines', '13 data pipeline frameworks for moving data between systems reliably.'],
  ['orchestration', '12 workflow orchestration tools for scheduling pipelines and handling failure.'],
  ['batchprocessing', '11 batch processing engines for transforming large datasets on a schedule.'],
  ['streamprocessing', '12 stream processing tools for data that must be handled as it arrives.'],
  ['datatransformation', '13 transformation tools for cleaning, reshaping and joining data.'],

  // Analytics & EDA
  ['eda', '12 exploratory data analysis tools for understanding a dataset before modelling.'],
  ['automatededa', '11 automated EDA tools that profile a dataset and surface obvious problems.'],
  ['datasetexploration', '10 interactive dataset explorers for clicking through data rather than querying.'],
  ['missingdata', '10 missing data tools for finding gaps and deciding how to handle them.'],
  ['outlierdetection', '11 outlier detection tools for finding values that will distort your model.'],
  ['dataprofiling', '11 data profiling tools for checking quality, types and distributions up front.'],
  ['largedatasets', '11 tools for exploring datasets too large to open in memory.'],

  // Visualisation — very strong search terms
  ['pythonviz', '12 Python visualisation libraries compared — matplotlib, seaborn, plotly and more.'],
  ['rviz', '10 R visualisation libraries, led by ggplot2 and the grammar of graphics.'],
  ['jsviz', '6 JavaScript visualisation libraries for charts that live in the browser.'],
  ['interactivecharts', '5 interactive charting tools for plots a reader can filter and drill into.'],
  ['statgraphics', '5 statistical graphics tools for distributions, uncertainty and diagnostics.'],
  ['geoviz', '6 geospatial visualisation tools for mapping data that has a location.'],
  ['datastorytelling', '6 data storytelling tools for turning an analysis into something people act on.'],

  // BI
  ['biplatforms', '6 BI platforms and dashboard builders compared for daily business reporting.'],
  ['selfserviceanalytics', '7 self-service analytics tools so non-analysts can answer their own questions.'],
  ['sqlanalytics', '9 SQL analytics and query interfaces for working against the warehouse.'],
  ['productanalytics', '5 product analytics tools for understanding how people use what you built.'],
  ['webanalytics', '8 web and digital analytics platforms for traffic, funnels and attribution.'],

  // Machine learning
  ['mllibraries', '11 classical machine learning libraries for the algorithms most problems need.'],
  ['supervised', '9 supervised learning tools for regression and classification on labelled data.'],
  ['unsupervised', '10 unsupervised learning and clustering tools for finding structure without labels.'],
  ['featureengineering', '8 feature engineering tools for building the inputs that decide model quality.'],
  ['featureselection', '7 feature selection tools for cutting inputs down to the ones that matter.'],
  ['hyperparameter', '7 hyperparameter tuning tools for squeezing the last points out of a model.'],
  ['ranking', '12 learning-to-rank libraries for search, recommendation and ordered results.'],

  // Deep learning
  ['dlframeworks', '10 deep learning frameworks compared for taking a model from prototype to trained.'],
  ['nndevelopment', '9 neural network development tools for building and iterating on architectures.'],
  ['gputraining', '10 GPU-accelerated training tools for making model training finish this week.'],
  ['distributedtraining', '10 distributed training frameworks for models too large for one machine.'],
  ['modelarchitectures', '10 model architecture libraries with components and reference implementations.'],
  ['transferlearning', '10 transfer learning tools for adapting a pretrained model to your own data.'],
  ['reinforcement', '11 reinforcement learning libraries and environments for agents that learn by acting.'],
  ['dlresearch', '12 research tools for tracking experiments, papers and reproducing results.'],

  // Generative AI & LLMs — framed for a data scientist, not an AI product builder
  ['foundationmodels', '10 foundation models and model hubs for finding a pretrained model to start from.'],
  ['llmapis', '14 LLM APIs and providers compared for calling a hosted model from your pipeline.'],
  ['opensourcellms', '12 open-source LLMs you can run yourself, with no per-token cost.'],
  ['llmframeworks', '12 frameworks for building applications on top of language models.'],
  ['rag', '11 RAG tools for grounding a language model in your own documents.'],
  ['vectorsearch', '12 vector search and retrieval tools for finding the right context by meaning.'],
  ['aiagents', '12 AI agent frameworks for models that plan, call tools and act over several steps.'],

  // Computer vision
  ['imageprocessing', '10 image processing libraries for the transforms that precede any vision model.'],
  ['cvlibraries', '11 computer vision libraries covering detection, tracking and understanding.'],
  ['imageclassification', '10 image classification tools and pretrained models for labelling a frame.'],
  ['objectdetection', '10 object detection frameworks for finding and boxing things in an image.'],
  ['imagesegmentation', '10 image segmentation tools for labelling an image pixel by pixel.'],
  ['ocr', '11 OCR and document vision tools for pulling text out of scans and PDFs.'],
  ['imageembeddings', '10 image similarity and embedding tools for visual search and deduplication.'],

  // Time series
  ['timeseries', '10 time-series analysis libraries for data where order and seasonality matter.'],
  ['forecasting', '10 forecasting frameworks for projecting a series forward with honest intervals.'],
  ['classicalforecasting', '8 classical forecasting models like ARIMA and exponential smoothing.'],
  ['mlforecasting', '10 machine learning forecasting tools for series classical models miss.'],
  ['anomalydetection', '10 anomaly detection tools for spotting where behaviour changed.'],
  ['changepoint', '10 change-point detection tools for finding where a series structurally shifted.'],

  // Spreadsheets
  ['spreadsheets', '10 spreadsheet applications — still where most real-world analysis starts.'],
  ['spreadsheetanalytics', '10 analytics add-ons that push a spreadsheet further than formulas go.'],
  ['spreadsheetautomation', '12 spreadsheet automation tools for work you should not do by hand.'],
  ['aispreadsheets', '9 AI spreadsheet tools for querying and transforming a sheet in plain language.'],
  ['pythonspreadsheets', '10 tools for running Python against spreadsheet data.'],
  ['sqlspreadsheets', '8 tools for querying spreadsheets with SQL instead of nested formulas.'],

  // Utilities
  ['fileutilities', '10 CSV, JSON and XML utilities for inspecting and fixing data files fast.'],
  ['regex', '10 regex builders and text processing tools for cleaning messy string data.'],
  ['sqlutilities', '10 SQL formatters, validators and query builders for writing better queries.'],
  ['formatconversion', '10 data format converters for CSV, JSON, Parquet and the rest.'],
  ['datetimeutils', '10 date and time utilities for timezones, parsing and the arithmetic that breaks.'],
  ['unitconversion', '10 unit and measurement conversion tools for reconciling mismatched data.'],
  ['uuidhash', '10 UUID, hash and identifier generators for keys, checksums and anonymisation.'],

  // Programming & notebooks
  ['proglanguages', '6 programming languages used in data work — Python, R, SQL and others.'],
  ['pythonenvs', '7 Python environment managers for keeping project dependencies from colliding.'],
  ['packagemanagers', '9 package managers for installing and pinning the libraries a project needs.'],
  ['apitools', '15 API development tools for building and testing services around your models.'],
  ['notebookplatforms', '12 notebook platforms for running analysis interactively, cell by cell.'],
  ['interactivecomputing', '9 interactive computing tools for exploring data and seeing results at once.'],
  ['collabnotebooks', '11 collaborative notebooks for working through an analysis with other people.'],
  ['notebookextensions', '16 notebook extensions adding widgets, linting and quality-of-life fixes.'],
  ['notebookmanagement', '13 notebook management tools for versioning, diffing and reviewing notebooks.'],
  ['jupyternotebook', '12 cloud notebook environments with compute and GPUs you do not have to own.'],

  // Learning & community where the data science framing wins
  ['ytube', 'The best YouTube channels to learn data science — 33 channels on stats, ML and SQL.'],
  ['courses', '21 data science courses and bootcamps compared, from fundamentals to specialism.'],
  ['books', '22 best data science books covering statistics, machine learning and practice.'],
  ['podcasts', '24 data science podcasts — working practitioners on craft, tooling and career.'],
  ['blogs', '25 publications covering data science practice, technique and industry news.'],
  ['newsletters', '16 newsletters for data scientists — tooling, papers and industry shifts.'],
  ['subreddits', '33 subreddits for data scientists, covering tooling, career and project critique.'],
  ['job-boards', '25 job boards listing data science and analytics roles, remote and on-site.'],
  ['hackathons', '9 data science competitions and hackathons, including Kaggle and analytics challenges.'],
  ['opensource', '14 open source programs for contributing to data and ML codebases.'],
  ['events', '12 data science conferences, meetups and summits worldwide.'],
  ['forums', '12 forums for data science discussion, debugging and methodology debate.'],
  ['discordservers', '12 Discord servers for data scientists, with live help on code and models.'],
  ['references', '6 data science roadmaps and reference docs for working through the path.'],
  ['ides', '7 IDEs and code editors suited to data analysis and modelling.'],
  ['testing', '6 testing and debugging tools for code that has to produce a correct number.'],
  ['versioncontrol', '6 version control and Git platforms for tracking code and notebook changes.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/datascience-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'datascience-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

const desc = JSON.parse(fs.readFileSync(`${BASE}/datascience-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
console.log('snippet on an empty page:',
  ks.filter((k) => ['interviewprep', 'monetization'].includes(k)).join(', ') || 'none');
