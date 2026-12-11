/**
 * scripts/notion/_gen-ds.mjs — generates datascience-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 133 pages in datascience navigation — the largest domain ' +
  'in ATNO. 40-155 chars so each clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the eight domains before it. ' +
  '⚠️ THIS DOMAIN OVERLAPS THREE OTHERS AND THE WORDING MUST KEEP THEM APART:\n' +
  '  /aimldl    — ML and DL libraries. Here the angle is the PRACTITIONER APPLYING them to ' +
  'a dataset, there it is the library landscape itself.\n' +
  '  /gen-ai    — §5.3 Generative AI & LLMs was imported here deliberately. Those seven ' +
  'lines are written for a DATA SCIENTIST adding an LLM to a pipeline, not for someone ' +
  'building an AI product.\n' +
  '  /devops    — databases, warehousing, orchestration and cloud appear in both. Here the ' +
  'reader is querying and analysing data; there they are running the infrastructure.\n' +
  'Terminology is what practitioners type: EDA, ETL vs ELT, lakehouse, RAG, retopology of ' +
  'schemas, embeddings — named directly.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching data science, from first notebook to deployed model.'],
  ['courses', 'Data science courses and bootcamps, free and paid, from fundamentals to specialism.'],
  ['ytubeplaylists', 'Full-length data science courses and playlists, beginner to advanced.'],
  ['books', 'Books on data science, statistics and machine learning, theory through practice.'],
  ['podcasts', 'Podcasts and interviews with working data scientists on craft and career.'],
  ['newsletters', 'Newsletters for data scientists, covering tooling, papers and industry shifts.'],
  ['blogs', 'Publications covering data science practice, technique and industry news.'],
  ['references', 'Roadmaps and reference documentation for working through the data science path.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['job-boards', 'Job boards listing data science and analytics roles, remote and on-site.'],
  ['internships', 'Platforms listing data science internships and entry-level analyst roles.'],
  ['resumebuilders', 'Resume builders and ATS checkers for a CV built around projects and metrics.'],
  ['portfoliobuilding', 'Platforms for hosting a data science portfolio: notebooks, dashboards and writeups.'],
  ['interviewprep', 'Interview preparation for data roles, from SQL and stats to case studies.'],
  ['opensource', 'Open source contribution programs for getting into data and ML codebases.'],
  ['hackathons', 'Data science competitions and hackathons, including Kaggle and analytics challenges.'],
  ['freelanceplatforms', 'Freelance marketplaces for data analysis, dashboards and modelling work.'],
  ['monetization', 'Ways to earn from data science skills beyond a salaried role.'],

  // [1.3] Community Building
  ['events', 'Data science conferences, meetups and summits worldwide.'],
  ['facebookgroups', 'Facebook groups for data scientists, covering help, tooling and job leads.'],
  ['linkedingroups', 'LinkedIn groups for data science and analytics professionals.'],
  ['subreddits', 'Subreddits for data scientists, covering tooling, career and project critique.'],
  ['slackcommunities', 'Slack communities for data science and analytics practitioners.'],
  ['discordservers', 'Discord servers for data scientists, with live help on code and models.'],
  ['medium', 'Medium publications and writers covering data science practice and tutorials.'],
  ['forums', 'Forums for data science discussion, debugging and methodology debate.'],
  ['networking', 'Platforms for finding local data science and analytics meetups near you.'],

  // [2.1] Data & Data Management
  ['datasources', 'Data sources and providers for finding the dataset a project actually needs.'],
  ['datasetplatforms', 'Dataset platforms hosting curated, versioned data you can search and download.'],
  ['opendata', 'Open and public data portals from governments, research bodies and NGOs.'],
  ['dataapis', 'Data APIs for pulling live information into an analysis programmatically.'],
  ['datacollection', 'Data collection tools for gathering your own data through forms and surveys.'],
  ['syntheticdata', 'Synthetic data generators for when real data is scarce, private or imbalanced.'],
  ['webscraping', 'Web scraping tools for extracting structured data from pages that have no API.'],

  // [2.2] Programming & Development
  ['proglanguages', 'Programming languages used in data work, led by Python, R and SQL.'],
  ['ides', 'IDEs and code editors suited to data analysis and modelling.'],
  ['pythonenvs', 'Python environment managers for keeping project dependencies from colliding.'],
  ['packagemanagers', 'Package managers for installing and pinning the libraries a project depends on.'],
  ['testing', 'Testing and debugging tools for code that has to produce a correct number.'],
  ['versioncontrol', 'Version control and Git platforms for tracking changes to code and notebooks.'],
  ['apitools', 'API development tools for building and testing the services around your models.'],

  // [2.3] Notebooks & Interactive Computing
  ['notebookplatforms', 'Notebook platforms for running analysis interactively, cell by cell.'],
  ['interactivecomputing', 'Interactive computing tools for exploring data and seeing results immediately.'],
  ['collabnotebooks', 'Collaborative notebooks for working through an analysis with other people.'],
  ['notebookextensions', 'Notebook extensions that add widgets, linting and quality-of-life improvements.'],
  ['notebookmanagement', 'Notebook management tools for versioning, diffing and reviewing notebooks.'],
  ['jupyternotebook', 'Cloud-hosted notebooks with compute and GPUs you do not have to own.'],

  // [3.1] Databases & Data Storage
  ['relationaldb', 'Relational databases and the SQL engines most analytical work still runs on.'],
  ['nosqldb', 'NoSQL databases for document, key-value and wide-column data models.'],
  ['vectordb', 'Vector databases for storing embeddings and running similarity search.'],
  ['graphdb', 'Graph databases for data where the relationships matter more than the rows.'],
  ['timeseriesdb', 'Time-series databases built for metrics, sensor data and anything timestamped.'],
  ['clouddb', 'Managed cloud databases and database services you do not have to operate.'],
  ['dbclients', 'Database clients and GUIs for querying and browsing without the command line.'],

  // [3.2] Data Warehousing & Lakehouse
  ['datawarehouses', 'Cloud data warehouses for analytical queries over large, structured data.'],
  ['lakehouse', 'Lakehouse platforms combining warehouse query performance with lake flexibility.'],
  ['datalakes', 'Data lakes and storage layers for keeping raw data before it is modelled.'],
  ['warehousemodeling', 'Warehouse modelling tools for turning raw tables into something analysts can use.'],
  ['datamarts', 'Data mart tools for giving a team the slice of the warehouse it actually needs.'],
  ['semanticlayers', 'Semantic and metrics layers so every dashboard defines revenue the same way.'],

  // [3.3] Data Processing & Transformation
  ['etl', 'ETL tools for extracting and transforming data before it lands in the warehouse.'],
  ['elt', 'ELT tools for loading raw data first and transforming it where it sits.'],
  ['datapipelines', 'Data pipeline frameworks for moving data between systems reliably.'],
  ['orchestration', 'Workflow orchestration tools for scheduling pipelines and handling failure.'],
  ['batchprocessing', 'Batch processing engines for transforming large datasets on a schedule.'],
  ['streamprocessing', 'Stream processing tools for data that has to be handled as it arrives.'],
  ['datatransformation', 'Transformation tools for cleaning, reshaping and joining data into usable form.'],

  // [4.1] Analytics & Exploratory Analysis
  ['eda', 'Exploratory data analysis tools for understanding a dataset before modelling it.'],
  ['automatededa', 'Automated EDA tools that profile a dataset and surface the obvious problems.'],
  ['datasetexploration', 'Interactive dataset explorers for clicking through data rather than querying it.'],
  ['missingdata', 'Missing data analysis tools for finding gaps and deciding how to handle them.'],
  ['outlierdetection', 'Outlier detection tools for finding the values that will distort your model.'],
  ['dataprofiling', 'Data profiling tools for checking quality, types and distributions up front.'],
  ['largedatasets', 'Tools for exploring datasets too large to open in memory.'],

  // [4.2] Data Visualization
  ['pythonviz', 'Python visualisation libraries, from matplotlib and seaborn to plotly.'],
  ['rviz', 'R visualisation libraries, led by ggplot2 and the grammar of graphics.'],
  ['jsviz', 'JavaScript visualisation libraries for charts that live in the browser.'],
  ['interactivecharts', 'Interactive charting tools for plots a reader can filter and drill into.'],
  ['statgraphics', 'Statistical graphics tools for distributions, uncertainty and model diagnostics.'],
  ['geoviz', 'Geospatial visualisation tools for mapping data that has a location.'],
  ['datastorytelling', 'Data storytelling tools for turning an analysis into something people act on.'],

  // [4.3] Business Intelligence & Analytics
  ['biplatforms', 'BI platforms and dashboard builders for reporting the business reads daily.'],
  ['selfserviceanalytics', 'Self-service analytics tools so non-analysts can answer their own questions.'],
  ['sqlanalytics', 'SQL analytics and query interfaces for working directly against the warehouse.'],
  ['productanalytics', 'Product analytics tools for understanding how people use what you built.'],
  ['webanalytics', 'Web and digital analytics platforms for traffic, funnels and attribution.'],

  // [5.1] Machine Learning Resources
  ['mllibraries', 'Classical machine learning libraries for the algorithms most problems need.'],
  ['supervised', 'Supervised learning tools for regression and classification on labelled data.'],
  ['unsupervised', 'Unsupervised learning and clustering tools for finding structure without labels.'],
  ['featureengineering', 'Feature engineering tools for building the inputs that decide model quality.'],
  ['featureselection', 'Feature selection tools for cutting inputs down to the ones that matter.'],
  ['hyperparameter', 'Model selection and hyperparameter tuning tools for squeezing out the last points.'],
  ['ranking', 'Learning-to-rank libraries for search, recommendation and ordered results.'],

  // [5.2] Deep Learning & Neural Networks Resources
  // ⚠️ aimldl/dlframeworks uses the "PyTorch, TensorFlow and JAX" phrasing. This domain's
  // angle is the data scientist choosing a framework for a project, not the DL landscape.
  ['dlframeworks', 'Deep learning frameworks for taking a model from prototype to trained.'],
  ['nndevelopment', 'Neural network development tools for building and iterating on architectures.'],
  ['gputraining', 'GPU-accelerated training tools for making model training finish this week.'],
  ['distributedtraining', 'Distributed training frameworks for models too large for a single machine.'],
  ['modelarchitectures', 'Model architecture libraries with components and reference implementations.'],
  ['transferlearning', 'Transfer learning tools for adapting a pretrained model to your own data.'],
  ['reinforcement', 'Reinforcement learning libraries and environments for agents that learn by acting.'],
  ['dlresearch', 'Research tools for tracking experiments, papers and reproducing published results.'],

  // [5.3] Generative AI & LLMs  (written for a data scientist, not an AI product builder)
  ['foundationmodels', 'Foundation models and model hubs for finding a pretrained model to start from.'],
  ['llmapis', 'LLM APIs and providers for calling a hosted model from your pipeline.'],
  ['opensourcellms', 'Open-source LLMs you can run yourself, with no per-token cost or data leaving.'],
  ['llmframeworks', 'Frameworks for building applications on top of language models.'],
  ['rag', 'Retrieval-augmented generation tools for grounding a model in your own documents.'],
  ['vectorsearch', 'Vector search and retrieval tools for finding the right context by meaning.'],
  ['aiagents', 'Agent frameworks for models that plan, call tools and act over several steps.'],

  // [6.1] Computer Vision & Multimodal AI
  ['imageprocessing', 'Image processing libraries for the transforms that precede any vision model.'],
  ['cvlibraries', 'Computer vision libraries covering detection, tracking and image understanding.'],
  ['imageclassification', 'Image classification tools and pretrained models for labelling what is in a frame.'],
  ['objectdetection', 'Object detection frameworks for finding and boxing things within an image.'],
  ['imagesegmentation', 'Image segmentation tools for labelling an image pixel by pixel.'],
  ['ocr', 'OCR and document vision tools for pulling structured text out of scans and PDFs.'],
  ['imageembeddings', 'Image similarity and embedding tools for visual search and deduplication.'],

  // [6.2] Time Series, Forecasting & Optimization
  ['timeseries', 'Time-series analysis libraries for data where order and seasonality matter.'],
  ['forecasting', 'Forecasting frameworks for projecting a series forward with honest intervals.'],
  ['classicalforecasting', 'Classical forecasting models like ARIMA and exponential smoothing.'],
  ['mlforecasting', 'Machine learning approaches to forecasting, for series classical models miss.'],
  ['anomalydetection', 'Anomaly detection tools for spotting the point where behaviour changed.'],
  ['changepoint', 'Change-point detection tools for finding where a series structurally shifted.'],

  // [6.3] Spreadsheets & Lightweight Analytics
  ['spreadsheets', 'Spreadsheet applications, still where most real-world data analysis starts.'],
  ['spreadsheetanalytics', 'Analytics add-ons that push a spreadsheet further than formulas go.'],
  ['spreadsheetautomation', 'Spreadsheet automation tools for work you should not be doing by hand.'],
  ['aispreadsheets', 'AI spreadsheet tools for querying and transforming a sheet in plain language.'],
  ['pythonspreadsheets', 'Tools for running Python against spreadsheet data, in or out of the sheet.'],
  ['sqlspreadsheets', 'Tools for querying spreadsheets with SQL instead of nested formulas.'],

  // [7.1] Data Science Utilities & Reference
  ['fileutilities', 'CSV, JSON and XML utilities for inspecting and fixing data files quickly.'],
  ['regex', 'Regex builders and text processing tools for cleaning messy string data.'],
  ['sqlutilities', 'SQL formatters, validators and query builders for writing better queries faster.'],
  ['formatconversion', 'Data format converters for moving between CSV, JSON, Parquet and the rest.'],
  ['datetimeutils', 'Date and time utilities for timezones, parsing and the arithmetic that breaks.'],
  ['unitconversion', 'Unit and measurement conversion tools for reconciling mismatched data.'],
  ['uuidhash', 'UUID, hash and identifier generators for keys, checksums and anonymisation.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/datascience-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'datascience-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
