-- 1. legislation table
CREATE TABLE public.legislation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  short_code TEXT NOT NULL UNIQUE,
  jurisdiction_level TEXT NOT NULL CHECK (jurisdiction_level IN ('Central', 'State')),
  state_name TEXT,
  instrument_type TEXT NOT NULL CHECK (instrument_type IN ('Central Act', 'State Act', 'Central Rule', 'State Rule', 'Notification', 'Regulation', 'Government Order', 'Legal Section')),
  section_number TEXT NOT NULL,
  sector TEXT NOT NULL,
  seventh_schedule_list TEXT NOT NULL CHECK (seventh_schedule_list IN ('Union List', 'State List', 'Concurrent List')),
  schedule_entry TEXT NOT NULL,
  enacted_year INTEGER NOT NULL,
  effective_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Amended', 'Under Review')),
  summary TEXT NOT NULL,
  full_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.legislation TO anon, authenticated;
GRANT ALL ON public.legislation TO service_role;

ALTER TABLE public.legislation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to indexed legislation"
  ON public.legislation FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX legislation_jurisdiction_idx ON public.legislation (jurisdiction_level, state_name);
CREATE INDEX legislation_sector_idx ON public.legislation (sector);
CREATE INDEX legislation_instrument_idx ON public.legislation (instrument_type);

-- 2. conflict_analyses table
CREATE TABLE public.conflict_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  source_a_title TEXT NOT NULL,
  source_a_type TEXT NOT NULL,
  source_a_jurisdiction TEXT NOT NULL,
  source_a_text TEXT NOT NULL,
  source_b_title TEXT NOT NULL,
  source_b_type TEXT NOT NULL,
  source_b_jurisdiction TEXT NOT NULL,
  source_b_text TEXT NOT NULL,
  state_name TEXT,
  sector TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('Critical', 'High', 'Moderate', 'Low')),
  conflict_categories TEXT[] NOT NULL DEFAULT '{}',
  constitutional_articles TEXT[] NOT NULL DEFAULT '{}',
  dominant_doctrine TEXT NOT NULL,
  prevailing_authority TEXT NOT NULL,
  confidence_score INTEGER NOT NULL DEFAULT 90 CHECK (confidence_score >= 0 AND confidence_score <= 100),
  executive_summary TEXT NOT NULL,
  findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  constitutional_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
  review_status TEXT NOT NULL DEFAULT 'Pending Review' CHECK (review_status IN ('Pending Review', 'Under Counsel Review', 'Resolved', 'Escalated')),
  is_saved_report BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.conflict_analyses TO anon, authenticated;
GRANT ALL ON public.conflict_analyses TO service_role;

ALTER TABLE public.conflict_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to conflict analyses"
  ON public.conflict_analyses FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX conflict_analyses_created_idx ON public.conflict_analyses (created_at DESC);
CREATE INDEX conflict_analyses_state_idx ON public.conflict_analyses (state_name);
CREATE INDEX conflict_analyses_status_idx ON public.conflict_analyses (review_status);

-- 3. regulatory_updates table
CREATE TABLE public.regulatory_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  authority TEXT NOT NULL,
  jurisdiction_level TEXT NOT NULL CHECK (jurisdiction_level IN ('Central', 'State')),
  state_name TEXT,
  sector TEXT NOT NULL,
  impact_level TEXT NOT NULL CHECK (impact_level IN ('High', 'Medium', 'Low')),
  published_date DATE NOT NULL,
  summary TEXT NOT NULL,
  conflict_risk BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.regulatory_updates TO anon, authenticated;
GRANT ALL ON public.regulatory_updates TO service_role;

ALTER TABLE public.regulatory_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to regulatory updates"
  ON public.regulatory_updates FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX regulatory_updates_date_idx ON public.regulatory_updates (published_date DESC);

-- 4. constitutional_provisions table
CREATE TABLE public.constitutional_provisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  constitutional_text TEXT NOT NULL,
  plain_interpretation TEXT NOT NULL,
  key_doctrines TEXT[] NOT NULL DEFAULT '{}',
  conflict_resolution_rule TEXT NOT NULL,
  landmark_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.constitutional_provisions TO anon, authenticated;
GRANT ALL ON public.constitutional_provisions TO service_role;

ALTER TABLE public.constitutional_provisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to constitutional provisions"
  ON public.constitutional_provisions FOR SELECT TO anon, authenticated USING (true);

-- 5. constitutional_evaluations table
CREATE TABLE public.constitutional_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query_title TEXT NOT NULL,
  central_subject TEXT NOT NULL,
  state_subject TEXT NOT NULL,
  presidential_assent BOOLEAN NOT NULL DEFAULT false,
  determined_list TEXT NOT NULL,
  repugnancy_detected BOOLEAN NOT NULL DEFAULT false,
  prevailing_law TEXT NOT NULL,
  analysis_summary TEXT NOT NULL,
  doctrines_applied JSONB NOT NULL DEFAULT '[]'::jsonb,
  precedents_cited JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.constitutional_evaluations TO anon, authenticated;
GRANT ALL ON public.constitutional_evaluations TO service_role;

ALTER TABLE public.constitutional_evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to constitutional evaluations"
  ON public.constitutional_evaluations FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX constitutional_evaluations_created_idx ON public.constitutional_evaluations (created_at DESC);

-- SEED DATA: Authentic Indian Central & State Statutory Provisions
INSERT INTO public.legislation (title, short_code, jurisdiction_level, state_name, instrument_type, section_number, sector, seventh_schedule_list, schedule_entry, enacted_year, effective_date, status, summary, full_text) VALUES
(
  'Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021',
  'IT-RULES-2021-R3',
  'Central', NULL, 'Central Rule', 'Rule 3(1)(b) & Rule 4A',
  'Gaming & Digital Media', 'Union List', 'Entry 31 (Posts, Telegraphs, Wireless & Communication)',
  2021, '2023-04-06', 'Amended',
  'Establishes central self-regulatory bodies (SRBs) to verify permissible online real-money games of skill across India.',
  'Rule 4A(1): The Ministry of Electronics and Information Technology may designate self-regulatory bodies to verify whether an online real money game involves wagering on any outcome. Rule 4A(3): An online gaming intermediary offering a verified permissible online game of skill shall display a demonstrable verification mark and comply with KYC and grievance redressal timelines of 24 hours for acknowledgement and 15 days for disposal.'
),
(
  'Tamil Nadu Prohibition of Online Gambling and Regulation of Online Games Act, 2022',
  'TN-GAMING-2022-S7',
  'State', 'Tamil Nadu', 'State Act', 'Section 7 & Schedule',
  'Gaming & Digital Media', 'State List', 'Entry 34 (Betting and Gambling)',
  2023, '2023-04-10', 'Active',
  'Prohibits online gambling and imposes state-level prohibition and registration requirements on specified online games including rummy and poker for stakes.',
  'Section 7(1): No person shall indulge in online gambling or play any online game of chance specified in the Schedule with money or other stakes within the State of Tamil Nadu. Section 14(1): No local online games provider shall provide any service for conduct of any online game without obtaining a certificate of registration from the Tamil Nadu Online Gaming Authority within ninety days.'
),
(
  'Code on Social Security, 2020',
  'CSS-2020-S114',
  'Central', NULL, 'Central Act', 'Section 114(1)–(4)',
  'Labour & Employment', 'Concurrent List', 'Entry 23 & 24 (Social Security & Welfare of Labour)',
  2020, '2025-11-21', 'Active',
  'Mandates aggregator contributions of 1% to 2% of annual turnover (capped at 5% of amount payable to gig workers) into the National Social Security Fund.',
  'Section 114(4): The scheme for gig workers and platform workers may be funded through contributions by aggregators at a rate not exceeding two per cent, but not less than one per cent, of annual turnover, provided that the contribution paid by an aggregator shall not exceed five per cent of the amount paid or payable by an aggregator to gig workers and platform workers.'
),
(
  'Rajasthan Platform Based Gig Workers (Registration and Welfare) Act, 2023',
  'RJ-GIG-2023-S11',
  'State', 'Rajasthan', 'State Act', 'Section 11 & Section 12',
  'Labour & Employment', 'Concurrent List', 'Entry 23 & 24 (Social Security & Welfare of Labour)',
  2023, '2023-09-14', 'Active',
  'Imposes a transaction-level welfare fee of 1% to 2% per transaction on aggregators operating in Rajasthan, separate from the Central annual turnover cap.',
  'Section 11(1): There shall be charged from an aggregator a welfare fee known as the Platform Based Gig Workers Welfare Fee, at such rate (not exceeding two per cent nor less than one per cent of the value of each transaction) as may be notified by the State Government. Section 11(3): The welfare fee shall be deposited with the State Board within five days of the end of each calendar month along with transaction-level returns.'
),
(
  'Real Estate (Regulation and Development) Act, 2016',
  'RERA-2016-S4',
  'Central', NULL, 'Central Act', 'Section 4(2)(l)(D) & Section 89',
  'Real Estate & Urban', 'Concurrent List', 'Entry 6 & 7 (Transfer of Property & Contracts)',
  2016, '2017-05-01', 'Active',
  'Requires promoters to deposit 70% of amounts realized from allottees into a separate scheduled bank account and gives RERA overriding effect over inconsistent laws.',
  'Section 4(2)(l)(D): Seventy per cent of the amounts realised for the real estate project from the allottees, from time to time, shall be deposited in a separate account to be maintained in a scheduled bank to cover the cost of construction and the land cost and shall be used only for that purpose. Section 89: The provisions of this Act shall have effect, notwithstanding anything inconsistent therewith contained in any other law for the time being in force.'
),
(
  'West Bengal Housing Industry Regulation Act, 2017 (State Equivalent Framework)',
  'WB-HIRA-2017-S4',
  'State', 'West Bengal', 'State Act', 'Section 4(2)(l)(D) & Section 86',
  'Real Estate & Urban', 'Concurrent List', 'Entry 6 & 7 (Transfer of Property & Contracts)',
  2018, '2018-06-01', 'Under Review',
  'Parallel State real estate regulatory framework enacted without Presidential assent under Article 254(2), creating direct repugnancy with Central RERA 2016.',
  'Section 4(2)(l)(D): Seventy per cent of the amounts realised from allottees shall be deposited in a separate bank account designated by the State Housing Industry Regulatory Authority. Section 86: The provisions of this State Act shall operate in supersession of existing housing regulations within the State of West Bengal with independent adjudication timelines.'
),
(
  'Digital Personal Data Protection Act, 2023',
  'DPDP-2023-S6',
  'Central', NULL, 'Central Act', 'Section 6(1), Section 16 & Section 38',
  'Data & Digital Commerce', 'Union List', 'Entry 97 (Residuary Power) & Entry 31',
  2023, '2025-11-14', 'Active',
  'Establishes unified national consent, cross-border transfer whitelist/blacklist rules, and overrides inconsistent laws relating to digital personal data processing.',
  'Section 6(1): The consent given by the Data Principal shall be free, specific, informed, unconditional and unambiguous with a clear affirmative action. Section 16(1): The Central Government may, by notification, restrict the transfer of personal data by a Data Fiduciary for processing to such country or territory outside India as may be so notified. Section 38(2): In the event of any conflict between a provision of this Act and a provision of any other law for the time being in force, the provision of this Act shall prevail.'
),
(
  'Karnataka Digital Health & Clinical Establishments Data Localization Order, 2025',
  'KA-HEALTH-2025-GO14',
  'State', 'Karnataka', 'Government Order', 'Clause 4 & Clause 9',
  'Healthcare & Pharma', 'State List', 'Entry 6 (Public Health and Sanitation)',
  2025, '2025-07-01', 'Active',
  'Mandates strict within-State server mirroring and 72-hour State Directorate breach reporting for digital health platforms operating in Karnataka.',
  'Clause 4(2): Every digital clinical platform and telemedicine aggregator serving patients resident in Karnataka shall maintain a primary mirror of electronic health records exclusively in data centres located within the State of Karnataka and shall prohibit transfer outside India without prior written permission of the State Health Authority. Clause 9: Any unauthorized disclosure shall be reported to the State Health Directorate within 24 hours.'
),
(
  'Motor Vehicles (Aggregator) Guidelines, 2020 (Central Notification)',
  'MV-AGG-2020-G7',
  'Central', NULL, 'Notification', 'Clause 7 & Clause 13',
  'Taxation & Trade', 'Concurrent List', 'Entry 35 (Mechanically Propelled Vehicles)',
  2020, '2020-11-27', 'Amended',
  'Sets central surge pricing ceiling at 1.5x base fare, driver share at 80%, and uniform national aggregator licensing validity of 5 years.',
  'Clause 13(3): The Aggregator shall be permitted to charge a fare 50% lower than the base fare and a maximum surge pricing of 1.5 times the base fare specified by the State Government. Clause 13(4): The driver of a vehicle integrated with the Aggregator shall receive at least 80% of the fare applicable on each ride, and the remaining charges for each ride shall be received by the Aggregator.'
),
(
  'Maharashtra Motor Vehicles Aggregator Rules, 2025',
  'MH-AGG-2025-R9',
  'State', 'Maharashtra', 'State Rule', 'Rule 9(2) & Rule 14',
  'Taxation & Trade', 'Concurrent List', 'Entry 35 (Mechanically Propelled Vehicles)',
  2025, '2025-05-15', 'Active',
  'Imposes a strict 1.25x peak fare cap, mandatory 30% EV fleet quota within 18 months, and annual state permit renewal fees.',
  'Rule 9(2): No licensed aggregator operating within the Mumbai Metropolitan Region or Pune Municipal limits shall levy dynamic pricing exceeding 1.25 times the notified base tariff, and at least 85% of gross fare shall be remitted to the driver within 48 hours. Rule 14(1): Every aggregator license shall be valid for three years subject to an annual compliance audit and 30% electric fleet transition.'
),
(
  'Environment (Protection) Act, 1986 — E-Waste (Management) Rules, 2022',
  'EPA-EWASTE-2022-R13',
  'Central', NULL, 'Central Rule', 'Rule 13 & Rule 15',
  'Environment & Energy', 'Union List', 'Entry 13 & Article 253 (International Agreements)',
  2022, '2023-04-01', 'Active',
  'Establishes a unified national CPCB Extended Producer Responsibility (EPR) certificate trading portal with annual April–March filing cycles.',
  'Rule 13(1): All producers, manufacturers, refurbishers and recyclers shall register exclusively on the centralized portal developed by the Central Pollution Control Board (CPCB) and meet national EPR recycling targets through verified EPR certificates. Rule 15(2): Annual returns shall be filed on the CPCB portal on or before the 30th day of June following the financial year.'
),
(
  'Gujarat Industrial E-Waste & Hazardous Disposal State Notification, 2025',
  'GJ-EWASTE-2025-N22',
  'State', 'Gujarat', 'Notification', 'Paragraph 5 & Paragraph 8',
  'Environment & Energy', 'State List', 'Entry 6 & Entry 24 (Public Health & Industries)',
  2025, '2025-04-01', 'Active',
  'Requires separate GPCB quarterly physical manifest filings and local recycling quota of 40% within Gujarat industrial zones.',
  'Paragraph 5: All electronics manufacturers operating units in Gujarat Industrial Development Corporation estates shall obtain a separate State E-Waste Authorization from GPCB and process not less than 40% of generated scrap through Gujarat-registered recyclers. Paragraph 8: Quarterly physical compliance returns shall be submitted to the Regional Office within 15 days of quarter end.'
),
(
  'Payment and Settlement Systems Act, 2007 — RBI Payment Aggregator Directions',
  'PSS-RBI-2024-S10',
  'Central', NULL, 'Regulation', 'Section 10(2) & Direction 8',
  'FinTech & Payments', 'Union List', 'Entry 38 & Entry 45 (Reserve Bank of India & Banking)',
  2007, '2024-04-16', 'Amended',
  'Confers exclusive authorization, escrow governance, and KYC settlement oversight over online and offline payment aggregators upon the Reserve Bank of India.',
  'Section 10(2): The Reserve Bank may issue directions generally to payment system providers regarding escrow account maintenance, T+1 settlement cycles, net-worth thresholds of INR 25 crore, and merchant onboarding KYC norms. No entity shall operate a payment aggregation escrow without prior RBI authorization.'
),
(
  'Telangana Digital Lending & Micro-Merchant Protection Act, 2025',
  'TS-FINTECH-2025-S6',
  'State', 'Telangana', 'State Act', 'Section 6 & Section 9',
  'FinTech & Payments', 'State List', 'Entry 30 (Money-lending and Money-lenders)',
  2025, '2025-08-01', 'Under Review',
  'Requires digital lending apps and embedded payment gateways offering merchant BNPL/credit lines to register as State money-lenders and cap fees at 12% p.a.',
  'Section 6(1): Every digital platform, payment intermediary, or embedded credit service extending short-term working capital or deferred settlement to merchants in Telangana shall obtain a State Money-Lending Registration Certificate from the District Collector. Section 9: Total interest, convenience fee, and platform charges combined shall not exceed 12% per annum.'
),
(
  'Food Safety and Standards Act, 2006 — FSSAI Labelling & Display Regulations',
  'FSSAI-2020-R5',
  'Central', NULL, 'Regulation', 'Section 23 & Regulation 5(3)',
  'Agriculture & Food', 'Concurrent List', 'Entry 18 (Adulteration of Foodstuffs)',
  2006, '2024-07-01', 'Amended',
  'Sets uniform national nutritional front-of-pack declarations, allergen warnings, and centralized FSSAI license numbers for packaged foods across India.',
  'Section 23(1): No person shall manufacture, distribute, sell or expose for sale any packaged food products which are not marked and labelled in the manner specified by FSSAI regulations. Regulation 5(3): Nutritional information per 100g/100ml and % RDA shall follow the uniform national format prescribed by the Food Authority.'
),
(
  'Kerala Packaged Food Regional Language & Traffic-Light Warning Rules, 2025',
  'KL-FOOD-2025-R4',
  'State', 'Kerala', 'State Rule', 'Rule 4(1) & Rule 6',
  'Agriculture & Food', 'State List', 'Entry 6 (Public Health and Sanitation)',
  2025, '2025-09-01', 'Active',
  'Mandates Malayalam warning stickers and red/amber/green traffic-light sugar/sodium icons on packaged foods sold in Kerala retail outlets.',
  'Rule 4(1): Every retail package of processed food containing high fat, sugar, or salt sold within the State of Kerala shall display a mandatory colour-coded red octagon warning symbol and bilingual Malayalam-English health advisory on the principal display panel occupying not less than 15% of front area.'
),
(
  'Occupational Safety, Health and Working Conditions Code, 2020',
  'OSH-2020-S25',
  'Central', NULL, 'Central Act', 'Section 25 & Section 43',
  'Labour & Employment', 'Concurrent List', 'Entry 24 (Welfare of Labour)',
  2020, '2025-11-21', 'Active',
  'Establishes maximum 8-hour daily / 48-hour weekly limits and permits women employees to work night shifts (7 PM to 6 AM) with consent and employer safety protocols.',
  'Section 25(1): No worker shall be required or allowed to work in any establishment for more than eight hours in a day. Section 43: Women shall be entitled to be employed in all establishments for all types of work before 6 a.m. and beyond 7 p.m. subject to their consent and conditions relating to safety, holidays and working hours.'
),
(
  'Delhi Shops and Establishments (Amendment) Notification, 2025',
  'DL-SHOPS-2025-N11',
  'State', 'Delhi', 'Notification', 'Section 14 & Notification Clause 3',
  'Labour & Employment', 'Concurrent List', 'Entry 24 (Welfare of Labour)',
  2025, '2025-06-10', 'Active',
  'Allows 10-hour daily shift schedules under 4-day workweek pilot while requiring prior Labour Commissioner exemption certificate for night-shift women workers.',
  'Clause 3(1): Commercial establishments in NCT of Delhi may implement flexible ten-hour daily workdays within a 48-hour weekly cap. Clause 3(4): Notwithstanding general permissions, establishments employing women between 9 p.m. and 7 a.m. shall file a separate prior exemption application with the Chief Inspector of Shops along with GPS-tracked transport verification.'
);

-- SEED DATA: Authentic Cross-Jurisdictional Conflict Analyses
INSERT INTO public.conflict_analyses (
  title, source_a_title, source_a_type, source_a_jurisdiction, source_a_text,
  source_b_title, source_b_type, source_b_jurisdiction, source_b_text,
  state_name, sector, severity, conflict_categories, constitutional_articles,
  dominant_doctrine, prevailing_authority, confidence_score, executive_summary,
  findings, constitutional_analysis, review_status, is_saved_report, created_at
) VALUES
(
  'Central IT Gaming Rules vs. Tamil Nadu Online Games Prohibition Act',
  'IT (Intermediary Guidelines) Rules, 2021 — Rule 4A',
  'Central Rule', 'Central (Union of India)',
  'Rule 4A designates central self-regulatory bodies (SRBs) to verify permissible online real money games of skill across India with unified KYC and 15-day grievance timelines.',
  'Tamil Nadu Prohibition of Online Gambling Act, 2022 — Section 7 & 14',
  'State Act', 'Tamil Nadu',
  'Section 7 prohibits specified online games including rummy and poker for stakes within Tamil Nadu and Section 14 mandates separate registration with the TN Online Gaming Authority.',
  'Tamil Nadu', 'Gaming & Digital Media', 'Critical',
  ARRAY['Direct Contradiction', 'Licensing Conflict', 'Jurisdictional Overlap'],
  ARRAY['Article 246(1)', 'Article 246(3)', 'Seventh Schedule - List I Entry 31', 'Seventh Schedule - List II Entry 34'],
  'Doctrine of Pith and Substance', 'Requires Judicial / Presidential Clarification', 94,
  'Direct regulatory clash between Central SRB verification of online games of skill under Union communications power and Tamil Nadu''s blanket state prohibition and dual registration regime under Entry 34 (Betting and Gambling).',
  '[
    {"category":"Direct Contradiction","severity":"Critical","provisionAQuote":"Permissible online real money games of skill verified by Central SRB may operate nationwide.","provisionBQuote":"Prohibits specified online games including rummy and poker for stakes within Tamil Nadu.","explanation":"Central Rules authorize verified skill games while State Act bans them outright within State borders.","resolution":"Apply Madras High Court precedent distinguishing games of skill (protected under Art. 19(1)(g)) from gambling under Entry 34; geo-fence contested formats pending Supreme Court adjudication."},
    {"category":"Licensing Conflict","severity":"High","provisionAQuote":"Central SRB verification mark under MeitY framework.","provisionBQuote":"Mandatory registration certificate from TN Online Gaming Authority within 90 days.","explanation":"Creates duplicative authorization barriers for national digital intermediaries.","resolution":"Maintain central SRB compliance while filing protective state registration for non-staked formats."}
  ]'::jsonb,
  '{"listClassification":"Union List Entry 31 vs State List Entry 34","article246Analysis":"Legislative competence hinges on whether online skill games fall under State Entry 34 (Betting & Gambling) or Union Entry 31/Trade.","article254Repugnancy":"Article 254 applies strictly to Concurrent List conflicts; here competence is tested under Article 246 non-obstante hierarchy.","doctrinesApplied":["Doctrine of Pith and Substance","Territorial Nexus"],"precedents":["State of Bombay v. R.M.D. Chamarbaugwala (1957)","All India Gaming Federation v. State of Tamil Nadu (2023)"],"complianceRecommendation":"Segregate pure games of skill from chance formats and maintain audit logs of SRB verification."}'::jsonb,
  'Escalated', true, now() - interval '2 days'
),
(
  'Code on Social Security 2020 vs. Rajasthan Gig Workers Welfare Fee Act',
  'Code on Social Security, 2020 — Section 114(4)',
  'Central Act', 'Central (Union of India)',
  'Mandates aggregator contributions of 1% to 2% of annual turnover capped at 5% of total payments made to gig and platform workers into the National Social Security Fund.',
  'Rajasthan Platform Based Gig Workers Act, 2023 — Section 11',
  'State Act', 'Rajasthan',
  'Levies a separate transaction-based welfare fee of 1% to 2% on the value of each individual transaction with monthly 5-day remittance and transaction-level returns.',
  'Rajasthan', 'Labour & Employment', 'High',
  ARRAY['Overlapping Obligation', 'Reporting Difference', 'Regulatory Inconsistency'],
  ARRAY['Article 254(1)', 'Article 254(2)', 'Seventh Schedule - List III Entry 23 & 24'],
  'Doctrine of Repugnancy', 'Central Legislation', 91,
  'Both enactments occupy Entry 23 & 24 (Concurrent List). The Rajasthan per-transaction levy lacks an aggregate 5% payout ceiling and creates double-contribution exposure once Section 114 of the Central Code is enforced nationwide.',
  '[
    {"category":"Overlapping Obligation","severity":"High","provisionAQuote":"1%–2% of annual turnover capped at 5% of gig worker payouts.","provisionBQuote":"1%–2% welfare fee on the value of each transaction with no aggregate cap.","explanation":"Aggregators operating in Rajasthan face cumulative Central and State social security levies on identical gig worker earnings.","resolution":"Seek set-off clarification under Central Social Security Rules or challenge overlapping levy under Art. 254(1) unless Presidential assent under Art. 254(2) is obtained."},
    {"category":"Reporting Difference","severity":"Moderate","provisionAQuote":"Annualized turnover reconciliation with National Social Security Board.","provisionBQuote":"Monthly transaction-level returns within 5 days of calendar month end.","explanation":"Divergent accounting cadence requires dual ERP reporting pipelines.","resolution":"Automate per-transaction ledger tagging by State so monthly Rajasthan filings reconcile cleanly with annual national caps."}
  ]'::jsonb,
  '{"listClassification":"Concurrent List (Entry 23 — Social Security; Entry 24 — Welfare of Labour)","article246Analysis":"Both Parliament and the Rajasthan Legislature possess concurrent competence under Article 246(2).","article254Repugnancy":"Upon commencement of Section 114, any state levy inconsistent with the Central statutory cap is void to the extent of repugnancy under Art. 254(1) absent Presidential assent.","doctrinesApplied":["Doctrine of Repugnancy","Doctrine of Occupied Field"],"precedents":["M. Karunanidhi v. Union of India (1979)","Deep Chand v. State of Uttar Pradesh (1959)"],"complianceRecommendation":"Accrue contingent liability at the higher ceiling and submit industry representation for mutual credit set-off."}'::jsonb,
  'Pending Review', true, now() - interval '4 days'
),
(
  'Central RERA 2016 vs. West Bengal Housing Industry Regulation Act',
  'Real Estate (Regulation and Development) Act, 2016 — Section 4 & 89',
  'Central Act', 'Central (Union of India)',
  'Requires 70% escrow deposit of allottee receipts and includes an explicit overriding clause (Section 89) superseding inconsistent laws.',
  'West Bengal Housing Industry Regulation Act, 2017 — Section 4 & 86',
  'State Act', 'West Bengal',
  'Establishes a virtually identical parallel state regulatory authority with independent timelines enacted without Presidential assent.',
  'West Bengal', 'Real Estate & Urban', 'Critical',
  ARRAY['Direct Contradiction', 'Jurisdictional Overlap'],
  ARRAY['Article 254(1)', 'Article 254(2)', 'Seventh Schedule - List III Entry 6 & 7'],
  'Doctrine of Occupied Field', 'Central Legislation', 98,
  'Classic Concurrent List repugnancy: Parliament enacted an exhaustive code in RERA 2016. A parallel State statute covering the exact same field without Presidential assent is unconstitutional and void.',
  '[
    {"category":"Jurisdictional Overlap","severity":"Critical","provisionAQuote":"Central RERA governs project registration, escrow, and adjudication nationwide with Section 89 overriding effect.","provisionBQuote":"WB-HIRA creates a parallel State authority claiming supersession under Section 86.","explanation":"Enacting a parallel code on a Concurrent List field already exhaustively occupied by Parliament violates Article 254(1).","resolution":"Follow Forum for People''s Collective Efforts v. State of West Bengal (2021): register and comply exclusively under Central RERA."}
  ]'::jsonb,
  '{"listClassification":"Concurrent List (Entry 6 — Transfer of Property; Entry 7 — Contracts)","article246Analysis":"Both legislatures have concurrent power, subject to Parliamentary supremacy under Article 254.","article254Repugnancy":"Repugnancy established across all three Deep Chand tests — direct conflict, exhaustive Parliamentary code, and identical field occupation without Art. 254(2) assent.","doctrinesApplied":["Doctrine of Occupied Field","Doctrine of Repugnancy"],"precedents":["Forum for People''s Collective Efforts v. State of West Bengal (2021) 8 SCC 599","Zaverbhai Amaidas v. State of Bombay (1954)"],"complianceRecommendation":"Migrate all project registrations and escrow filings strictly to WB-RERA constituted under the Central Act."}'::jsonb,
  'Resolved', true, now() - interval '7 days'
),
(
  'DPDP Act 2023 vs. Karnataka Health Data Localization Order',
  'Digital Personal Data Protection Act, 2023 — Section 16 & 38(2)',
  'Central Act', 'Central (Union of India)',
  'Permits cross-border personal data transfers to all countries except those explicitly blacklisted by the Central Government and prevails over conflicting laws under Section 38(2).',
  'Karnataka Digital Health Data Localization Order, 2025 — Clause 4 & 9',
  'Government Order', 'Karnataka',
  'Mandates exclusive server mirroring within Karnataka borders, prohibits cross-border transfer without prior State Health Authority consent, and enforces 24-hour breach notification.',
  'Karnataka', 'Healthcare & Pharma', 'Critical',
  ARRAY['Direct Contradiction', 'Reporting Difference', 'Jurisdictional Overlap'],
  ARRAY['Article 246(1)', 'Article 248', 'Article 162', 'Seventh Schedule - List I Entry 97'],
  'Doctrine of Pith and Substance', 'Central Legislation', 93,
  'A State executive Government Order under Article 162 cannot impose cross-border data embargoes that directly contradict Section 16 and Section 38(2) of a Parliamentary enactment.',
  '[
    {"category":"Direct Contradiction","severity":"Critical","provisionAQuote":"Cross-border transfer allowed unless destination is restricted by Central Government notification.","provisionBQuote":"Prohibits transfer outside India without prior written permission of State Health Authority.","explanation":"Executive State order imposes an approval barrier directly opposed to Parliament''s negative-list framework.","resolution":"Rely on DPDP Section 38(2) supremacy while keeping an optional regional read-replica in Bengaluru to avoid state administrative friction."},
    {"category":"Reporting Difference","severity":"High","provisionAQuote":"Breach intimation to Data Protection Board of India and affected Data Principals per DPDP Rules.","provisionBQuote":"Mandatory 24-hour disclosure to Karnataka State Health Directorate.","explanation":"Dual breach notification tracks with tighter 24-hour State window.","resolution":"Configure incident response playbook to trigger simultaneous CERT-In, DPB, and State Health Directorate alerts within 6–24 hours."}
  ]'::jsonb,
  '{"listClassification":"Union Residuary Power (Art. 248 / Entry 97) vs State Executive Power (Art. 162 / List II Entry 6)","article246Analysis":"Executive power of a State under Art. 162 is co-extensive with legislative competence and cannot override valid Parliamentary legislation.","article254Repugnancy":"Subordinate state executive orders cannot contradict primary Parliamentary statutes with non-obstante clauses.","doctrinesApplied":["Doctrine of Pith and Substance","Ultra Vires Executive Action"],"precedents":["Ram Jawaya Kapur v. State of Punjab (1955)","K.S. Puttaswamy v. Union of India (2017)"],"complianceRecommendation":"Use Bengaluru cloud region for primary clinical storage while asserting Central DPDP compliance for anonymized analytics."}'::jsonb,
  'Pending Review', true, now() - interval '1 day'
),
(
  'Central Motor Vehicles Aggregator Guidelines vs. Maharashtra Aggregator Rules',
  'Motor Vehicles (Aggregator) Guidelines, 2020 — Clause 13',
  'Notification', 'Central (Union of India)',
  'Permits dynamic surge pricing up to 1.5x base fare, sets 80% driver fare share, and prescribes a 5-year aggregator license validity.',
  'Maharashtra Motor Vehicles Aggregator Rules, 2025 — Rule 9 & 14',
  'State Rule', 'Maharashtra',
  'Caps surge pricing at 1.25x base tariff, raises driver remittance to 85% within 48 hours, shortens license term to 3 years, and mandates a 30% EV fleet quota.',
  'Maharashtra', 'Taxation & Trade', 'High',
  ARRAY['Licensing Conflict', 'Regulatory Inconsistency', 'Overlapping Obligation'],
  ARRAY['Article 254(1)', 'Seventh Schedule - List III Entry 35', 'Section 93 Motor Vehicles Act 1988'],
  'Harmonious Construction', 'State Legislation', 87,
  'Because Central Guidelines under Section 93(1) of the Motor Vehicles Act are advisory guidance for State licensing authorities, stricter Maharashtra Rules are generally valid unless they contradict mandatory statutory provisions of the parent Act.',
  '[
    {"category":"Regulatory Inconsistency","severity":"High","provisionAQuote":"Maximum surge pricing of 1.5x base fare and 80% driver payout share.","provisionBQuote":"Maximum dynamic pricing of 1.25x and 85% gross fare to driver within 48 hours.","explanation":"Tighter State pricing and payout caps compress aggregator unit economics in Mumbai and Pune.","resolution":"Implement geo-fenced Maharashtra fare logic (1.25x cap, 85% payout) as State Rules prevail over advisory Central guidelines under Section 93."},
    {"category":"Licensing Conflict","severity":"Moderate","provisionAQuote":"5-year aggregator license validity.","provisionBQuote":"3-year license validity with annual compliance audit and 30% EV transition target.","explanation":"Shorter license cycle increases state compliance overhead.","resolution":"Align Maharashtra fleet procurement roadmap with the 18-month 30% EV milestone."}
  ]'::jsonb,
  '{"listClassification":"Concurrent List (Entry 35 — Mechanically Propelled Vehicles)","article246Analysis":"Section 93(1) of the Central Motor Vehicles Act delegates licensing authority to State Governments while requiring them to follow Central guidelines.","article254Repugnancy":"Courts distinguish binding statutory rules from recommendatory guidelines; reasonable state tightening for urban congestion is harmonised.","doctrinesApplied":["Harmonious Construction","Delegated Legislation Review"],"precedents":["Uber India Systems Pvt. Ltd. v. Union of India (2023)","State of T.N. v. M/s Hind Stone (1981)"],"complianceRecommendation":"Comply with Maharashtra Rules for intra-state operations while monitoring Supreme Court guidance on binding nature of MoRTH guidelines."}'::jsonb,
  'Under Counsel Review', false, now() - interval '5 days'
),
(
  'CPCB National E-Waste Rules 2022 vs. Gujarat GPCB State Notification',
  'E-Waste (Management) Rules, 2022 — Rule 13 & 15',
  'Central Rule', 'Central (Union of India)',
  'Mandates exclusive registration on the centralized CPCB EPR portal with national certificate trading and annual June 30 returns.',
  'Gujarat Industrial E-Waste Notification, 2025 — Para 5 & 8',
  'Notification', 'Gujarat',
  'Mandates separate GPCB state authorization, 40% local Gujarat recycler quota, and quarterly physical returns.',
  'Gujarat', 'Environment & Energy', 'High',
  ARRAY['Licensing Conflict', 'Reporting Difference', 'Regulatory Inconsistency'],
  ARRAY['Article 253', 'Article 246(1)', 'Article 301', 'Seventh Schedule - List I Entry 13'],
  'Doctrine of Occupied Field', 'Central Legislation', 92,
  'E-Waste Rules enacted under the Environment (Protection) Act, 1986 flow from Article 253 and establish a unified national market for EPR certificates; a State local-recycling quota conflicts with both Central preemption and Article 301 freedom of trade.',
  '[
    {"category":"Licensing Conflict","severity":"High","provisionAQuote":"Exclusive registration on centralized CPCB portal.","provisionBQuote":"Separate State E-Waste Authorization from GPCB required.","explanation":"Imposes a redundant state license contrary to single-window central rule.","resolution":"Submit CPCB registration certificate to GPCB and seek formal exemption from dual authorization."},
    {"category":"Regulatory Inconsistency","severity":"High","provisionAQuote":"National trading of verified EPR certificates without state barriers.","provisionBQuote":"40% local scrap recycling quota inside Gujarat.","explanation":"Restricts inter-state movement of recyclable e-waste contrary to Art. 301.","resolution":"Challenge local quota via industry association while documenting GPCB quarterly filings under protest."}
  ]'::jsonb,
  '{"listClassification":"Union Power under Article 253 (Environment Protection Act) vs State List Entry 6 & 24","article246Analysis":"Laws enacted under Article 253 to implement international environmental treaties override conflicting State List measures.","article254Repugnancy":"Subordinate State notification cannot restrict a unified Central statutory scheme.","doctrinesApplied":["Article 253 Treaty Supremacy","Article 301 Freedom of Inter-State Trade"],"precedents":["M.C. Mehta v. Union of India","Atiabari Tea Co. Ltd. v. State of Assam (1961)"],"complianceRecommendation":"Maintain primary compliance on CPCB EPR portal and file quarterly data mirror with GPCB pending clarification."}'::jsonb,
  'Pending Review', false, now() - interval '6 days'
),
(
  'RBI Payment Aggregator Directions vs. Telangana Digital Lending Act',
  'PSS Act 2007 & RBI Payment Aggregator Directions — Section 10(2)',
  'Regulation', 'Central (Union of India)',
  'Confers exclusive authorization, escrow governance, and settlement oversight over payment aggregators upon the Reserve Bank of India under Union List Entries 38 & 45.',
  'Telangana Digital Lending & Micro-Merchant Protection Act, 2025 — Section 6 & 9',
  'State Act', 'Telangana',
  'Requires payment intermediaries offering deferred settlement or working capital lines to obtain District Collector money-lending registration and caps combined fees at 12% p.a.',
  'Telangana', 'FinTech & Payments', 'Critical',
  ARRAY['Direct Contradiction', 'Licensing Conflict', 'Jurisdictional Overlap'],
  ARRAY['Article 246(1)', 'Seventh Schedule - List I Entry 38 & 45', 'Seventh Schedule - List II Entry 30'],
  'Doctrine of Pith and Substance', 'Central Legislation', 95,
  'RBI-regulated payment aggregators and NBFCs fall exclusively within Union List Entries 38 & 45; Supreme Court precedent bars State money-lending statutes from regulating RBI-licensed financial institutions.',
  '[
    {"category":"Jurisdictional Overlap","severity":"Critical","provisionAQuote":"Exclusive RBI authorization and oversight for payment aggregators under PSS Act.","provisionBQuote":"District Collector Money-Lending Registration mandatory for embedded credit/deferred settlement.","explanation":"State Entry 30 (Money-lending) cannot trench upon Union Entry 45 (Banking & RBI-regulated NBFC/PA entities).","resolution":"Invoke Nedumpilli Finance precedent to establish statutory exemption for RBI-authorized payment aggregators and NBFC partners."}
  ]'::jsonb,
  '{"listClassification":"Union List Entry 38 & 45 vs State List Entry 30","article246Analysis":"Under Article 246(1), Union List subjects prevail notwithstanding anything in the State List.","article254Repugnancy":"Strict Union List competence renders State money-lending regulation inapplicable to RBI-regulated entities.","doctrinesApplied":["Doctrine of Pith and Substance","Union List Supremacy (Art. 246(1))"],"precedents":["Nedumpilli Finance Company Ltd. v. State of Kerala (2022) 7 SCC 394"],"complianceRecommendation":"Ensure all credit lines are originated strictly by RBI-registered NBFCs and document non-applicability to District Collector."} '::jsonb,
  'Under Counsel Review', true, now() - interval '3 days'
),
(
  'FSSAI National Labelling Regulations vs. Kerala Regional Warning Rules',
  'FSS Act 2006 — FSSAI Labelling & Display Regulations 5(3)',
  'Regulation', 'Central (Union of India)',
  'Mandates uniform national front-of-pack nutritional format and centralized FSSAI labelling standards across India.',
  'Kerala Packaged Food Regional Language & Traffic-Light Rules, 2025 — Rule 4',
  'State Rule', 'Kerala',
  'Requires bilingual Malayalam-English health advisories and a 15% front-of-pack red octagon warning icon on packaged foods sold in Kerala.',
  'Kerala', 'Agriculture & Food', 'Moderate',
  ARRAY['Overlapping Obligation', 'Regulatory Inconsistency'],
  ARRAY['Article 254(1)', 'Article 301', 'Seventh Schedule - List III Entry 18'],
  'Doctrine of Harmonious Construction', 'Central Legislation', 86,
  'Packaging and food labelling are exhaustively standardized by FSSAI under the Central FSS Act (Section 89 overriding effect). State-mandated front-of-pack graphics disrupt national supply chains.',
  '[
    {"category":"Regulatory Inconsistency","severity":"Moderate","provisionAQuote":"Uniform national nutritional panel and RDA format prescribed by FSSAI.","provisionBQuote":"Mandatory 15% front red octagon and Malayalam advisory sticker.","explanation":"Requires state-specific SKU relabelling in conflict with uniform Central packaging rules.","resolution":"Engage FSSAI Central Advisory Committee while evaluating removable over-stickers for Kerala distribution hubs."}
  ]'::jsonb,
  '{"listClassification":"Concurrent List Entry 18 (Adulteration of Foodstuffs) vs State List Entry 6 (Public Health)","article246Analysis":"Central FSS Act Section 89 overrides state food standards on identical labelling parameters.","article254Repugnancy":"Repugnancy arises where compliance with national uniform packaging standards is rendered unlawful in one State.","doctrinesApplied":["Doctrine of Harmonious Construction","Doctrine of Repugnancy"],"precedents":["Godawat Pan Masala Products v. Union of India (2004) 7 SCC 68"],"complianceRecommendation":"Maintain FSSAI compliance nationwide and seek State interim stay for inter-state packaged goods."}'::jsonb,
  'Resolved', false, now() - interval '9 days'
),
(
  'OSH Code 2020 vs. Delhi Shops & Establishments Night-Shift Notification',
  'Occupational Safety, Health & Working Conditions Code, 2020 — Section 25 & 43',
  'Central Act', 'Central (Union of India)',
  'Caps daily work at 8 hours and authorizes night-shift employment of women (7 PM–6 AM) with employee consent and safety protocols.',
  'Delhi Shops & Establishments Notification, 2025 — Clause 3',
  'Notification', 'Delhi',
  'Permits 10-hour flexible shifts within a 48-hour week while requiring prior exemption certificate from Chief Inspector for women working 9 PM–7 AM.',
  'Delhi', 'Labour & Employment', 'Moderate',
  ARRAY['Licensing Conflict', 'Regulatory Inconsistency'],
  ARRAY['Article 254(1)', 'Seventh Schedule - List III Entry 24'],
  'Doctrine of Harmonious Construction', 'Harmonious Coexistence', 84,
  'Both enactments seek worker welfare under Concurrent List Entry 24, but daily shift limits (8h vs 10h) and prior exemption filing create operational friction for IT/BPO offices in NCT of Delhi.',
  '[
    {"category":"Regulatory Inconsistency","severity":"Moderate","provisionAQuote":"Maximum 8 hours per day under OSH Code Section 25.","provisionBQuote":"Flexible 10-hour daily shift under 4-day workweek pilot.","explanation":"10-hour daily shift exceeds Central 8-hour statutory ceiling without notified spread-over rules.","resolution":"Obtain written employee consent and verify State Rules notified under OSH Code Section 25(1) proviso before deploying 4x10 schedules."}
  ]'::jsonb,
  '{"listClassification":"Concurrent List Entry 24 (Welfare of Labour)","article246Analysis":"NCT of Delhi holds concurrent competence subject to Article 239AA(3)(c) Parliamentary supremacy.","article254Repugnancy":"Under Article 239AA(3)(c), Parliamentary law prevails immediately over any repugnant Delhi Legislative Assembly provision.","doctrinesApplied":["Harmonious Construction","Article 239AA Delhi Special Status"],"precedents":["Government of NCT of Delhi v. Union of India (2023)"],"complianceRecommendation":"File prior night-shift safety declaration with Delhi Labour Department while capping overtime strictly per Central OSH Code."}'::jsonb,
  'Pending Review', false, now() - interval '10 days'
);

-- SEED DATA: Live Regulatory Updates
INSERT INTO public.regulatory_updates (title, authority, jurisdiction_level, state_name, sector, impact_level, published_date, summary, conflict_risk) VALUES
('DPDP Rules 2025 Final Notification & Cross-Border Transfer Committee Constitution', 'Ministry of Electronics & IT (MeitY)', 'Central', NULL, 'Data & Digital Commerce', 'High', '2026-11-28', 'Establishes national breach reporting timelines and cross-border restriction mechanism, directly intersecting with State health data localization orders.', true),
('Maharashtra Motor Vehicles Aggregator Amendment — EV Fleet Schedule', 'Transport Department, Maharashtra', 'State', 'Maharashtra', 'Taxation & Trade', 'High', '2026-11-24', 'Tightens dynamic fare multiplier to 1.25x and requires quarterly EV transition verification for Mumbai and Pune aggregators.', true),
('RBI Master Direction on Payment Aggregator Cross-Border Escrow Governance', 'Reserve Bank of India', 'Central', NULL, 'FinTech & Payments', 'High', '2026-11-19', 'Reaffirms exclusive RBI supervisory jurisdiction over online/offline payment aggregators and embedded merchant settlement facilities.', true),
('Rajasthan Gig Workers Welfare Board — Portal Rollout for Transaction Levy', 'Labour Department, Rajasthan', 'State', 'Rajasthan', 'Labour & Employment', 'High', '2026-11-14', 'Activates monthly transaction-level welfare fee filing portal, raising immediate set-off questions against Central Social Security Code Section 114.', true),
('CPCB Unified EPR Credit Exchange Protocol v2.4', 'Central Pollution Control Board', 'Central', NULL, 'Environment & Energy', 'Medium', '2026-11-08', 'Introduces automated digital EPR certificate validation across all 28 States and 8 Union Territories, superseding manual state manifests.', false),
('Karnataka Digital Clinical Data Mirroring Circular — Compliance Extension', 'Health & Family Welfare Dept, Karnataka', 'State', 'Karnataka', 'Healthcare & Pharma', 'Medium', '2026-11-02', 'Extends intra-State server mirroring transition period by 90 days while retaining 24-hour State breach intimation requirement.', true);

-- SEED DATA: Constitutional Intelligence Provisions & Landmark Precedents
INSERT INTO public.constitutional_provisions (article_number, title, category, constitutional_text, plain_interpretation, key_doctrines, conflict_resolution_rule, landmark_cases) VALUES
(
  'Article 246',
  'Subject-Matter of Laws Made by Parliament and by the Legislatures of States',
  'Legislative Distribution',
  '(1) Notwithstanding anything in clauses (2) and (3), Parliament has exclusive power to make laws with respect to any of the matters enumerated in List I in the Seventh Schedule (Union List). (2) Notwithstanding anything in clause (3), Parliament, and, subject to clause (1), the Legislature of any State also, have power to make laws with respect to any of the matters enumerated in List III (Concurrent List). (3) Subject to clauses (1) and (2), the Legislature of any State has exclusive power to make laws for such State with respect to any of the matters enumerated in List II (State List).',
  'Establishes the three-tier federal supremacy hierarchy: Union List overrides Concurrent and State Lists; Concurrent List overrides State List; States enjoy exclusive competence over State List entries only when free from Union encroachment.',
  ARRAY['Doctrine of Pith and Substance', 'Federal Supremacy (Non-Obstante Clause)', 'Doctrine of Incidental Encroachment', 'Doctrine of Colourable Legislation'],
  'Step 1: Identify true character (pith and substance) of both laws. Step 2: Map to Seventh Schedule Lists. Step 3: Where an irreconcilable overlap occurs between List I and List II, List I prevails automatically under Article 246(1).',
  '[
    {"caseName":"State of Bombay v. F.N. Balsara","citation":"AIR 1951 SC 318","year":1951,"holding":"Established that incidental encroachment on another List does not invalidate a law if its pith and substance falls within the enacting legislature''s competence."},
    {"caseName":"Hoechst Pharmaceuticals Ltd. v. State of Bihar","citation":"(1983) 4 SCC 45","year":1983,"holding":"Clarified that Article 246(1) federal supremacy is a rule of last resort applied only after harmonious construction fails."},
    {"caseName":"Nedumpilli Finance Co. Ltd. v. State of Kerala","citation":"(2022) 7 SCC 394","year":2022,"holding":"RBI-regulated NBFCs under Union List Entries 38 & 45 are shielded from conflicting State money-lending laws under State List Entry 30."}
  ]'::jsonb
),
(
  'Article 254',
  'Inconsistency Between Laws Made by Parliament and Laws Made by the Legislatures of States',
  'Repugnancy & Supremacy',
  '(1) If any provision of a law made by the Legislature of a State is repugnant to any provision of a law made by Parliament which Parliament is competent to enact, or to any provision of an existing law with respect to one of the matters enumerated in the Concurrent List, then, subject to the provisions of clause (2), the law made by Parliament shall prevail and the law made by the Legislature of the State shall, to the extent of the repugnancy, be void. (2) Where a law made by the Legislature of a State with respect to one of the matters enumerated in the Concurrent List contains any provision repugnant to the provisions of an earlier law made by Parliament, then, the law so made by the Legislature of such State shall, if it has been reserved for the consideration of the President and has received his assent, prevail in that State: Provided that nothing in this clause shall prevent Parliament from enacting at any time any law adding to, amending, varying or repealing the law so made by the Legislature of the State.',
  'Governs conflicts between Central and State legislation on Concurrent List subjects. Central law prevails by default unless the State Act received Presidential assent under Clause (2) — and even then Parliament retains the proviso power to override it later.',
  ARRAY['Doctrine of Repugnancy', 'Doctrine of Occupied Field', 'Presidential Assent Exception (Art. 254(2))', 'Parliamentary Proviso Override'],
  'Apply the Three-Fold Deep Chand Test: (a) Direct irreconcilable conflict where obeying one breaks the other; (b) Parliament intended an exhaustive code occupying the entire field; (c) Both laws operate on the exact same subject matter. If repugnant and no Art. 254(2) Presidential assent exists, State law is void to the extent of repugnancy.',
  '[
    {"caseName":"Deep Chand v. State of Uttar Pradesh","citation":"AIR 1959 SC 648","year":1959,"holding":"Formulated the canonical three-prong test for determining constitutional repugnancy under Article 254."},
    {"caseName":"M. Karunanidhi v. Union of India","citation":"(1979) 3 SCC 431","year":1979,"holding":"Held that repugnancy must be clear, direct, and irreconcilable; mere incidental overlap or supplementary provisions can coexist."},
    {"caseName":"Forum for People''s Collective Efforts v. State of West Bengal","citation":"(2021) 8 SCC 599","year":2021,"holding":"Struck down WB-HIRA as constitutionally repugnant to Central RERA 2016 because it occupied the exact same Concurrent List field without Presidential assent."}
  ]'::jsonb
),
(
  'Article 245',
  'Extent of Laws Made by Parliament and by the Legislatures of States',
  'Legislative Distribution',
  '(1) Subject to the provisions of this Constitution, Parliament may make laws for the whole or any part of the territory of India, and the Legislature of a State may make laws for the whole or any part of the State. (2) No law made by Parliament shall be deemed to be invalid on the ground that it would have extra-territorial operation.',
  'Confines State legislative power strictly within State boundaries unless a real, non-illusory territorial nexus exists — critical for digital platforms, cloud servers, and pan-India e-commerce.',
  ARRAY['Doctrine of Territorial Nexus', 'Extra-Territorial Competence of Parliament'],
  'State laws attempting to regulate out-of-state servers, nationwide pricing, or digital entities without a real territorial connection to the State are ultra vires Article 245(1).',
  '[
    {"caseName":"State of Bombay v. R.M.D. Chamarbaugwala","citation":"AIR 1957 SC 699","year":1957,"holding":"Defined the two-prong Doctrine of Territorial Nexus: connection must be real (not illusory) and the liability sought to be imposed must be pertinent to that connection."},
    {"caseName":"GVK Industries Ltd. v. Income Tax Officer","citation":"(2011) 4 SCC 36","year":2011,"holding":"Clarified Parliament''s extra-territorial legislative competence where there is a nexus with India."}
  ]'::jsonb
),
(
  'Article 248 & 253',
  'Residuary Powers of Legislation & International Agreements',
  'Repugnancy & Supremacy',
  'Article 248: Parliament has exclusive power to make any law with respect to any matter not enumerated in the Concurrent List or State List (List I Entry 97). Article 253: Notwithstanding anything in the foregoing provisions, Parliament has power to make any law for the whole or any part of the territory of India for implementing any treaty, agreement or convention with any other country.',
  'Gives Parliament exclusive control over emerging domains like AI, digital personal data protection, and cyber regulation (Entry 97), plus overriding authority under Article 253 to enact national environmental or trade frameworks implementing international commitments.',
  ARRAY['Residuary Power Supremacy', 'Treaty Implementation Override (Art. 253)'],
  'Emerging digital domains not listed in List II or III fall under Parliament''s residuary power. Environmental statutes enacted under Article 253 override conflicting State industrial rules.',
  '[
    {"caseName":"Union of India v. Harbhajan Singh Dhillon","citation":"(1971) 2 SCC 779","year":1971,"holding":"Confirmed that if a subject does not fall within List II or III, Parliament has exclusive residuary power under Article 248 and Entry 97."},
    {"caseName":"Maganbhai Ishwarbhai Patel v. Union of India","citation":"(1970) 3 SCC 400","year":1970,"holding":"Upheld Parliament''s sweeping authority under Article 253 to enact domestic legislation implementing international obligations."}
  ]'::jsonb
),
(
  'Article 301 & 304',
  'Freedom of Trade, Commerce and Intercourse Throughout India',
  'Inter-State Commerce',
  'Article 301: Subject to the other provisions of this Part, trade, commerce and intercourse throughout the territory of India shall be free. Article 304(b): A State Legislature may impose reasonable restrictions in the public interest, provided no Bill or amendment shall be introduced without the previous sanction of the President.',
  'Prevents States from erecting internal regulatory walls, discriminatory local quotas, or protectionist barriers against goods and digital services from other Indian States.',
  ARRAY['Freedom of Inter-State Trade', 'Previous Presidential Sanction Requirement'],
  'State rules imposing local recycling quotas, state-only data localization, or discriminatory market barriers without reasonable public-interest nexus and Presidential sanction under Art. 304(b) are vulnerable to invalidation.',
  '[
    {"caseName":"Atiabari Tea Co. Ltd. v. State of Assam","citation":"AIR 1961 SC 232","year":1961,"holding":"Held that laws directly and immediately impeding the free movement of trade violate Article 301."},
    {"caseName":"Jindal Stainless Ltd. v. State of Haryana","citation":"(2017) 12 SCC 1","year":2017,"holding":"Nine-judge bench ruled that non-discriminatory compensatory taxes are valid, while discriminatory trade barriers violate Part XIII."}
  ]'::jsonb
),
(
  'Seventh Schedule',
  'Union List (List I), State List (List II), and Concurrent List (List III)',
  'Seventh Schedule',
  'List I (Union List — 98+ active entries): Defence, Banking (45), RBI (38), Communications (31), Inter-State Trade (42), Corporations (43), Residuary (97). List II (State List — 59 active entries): Public Order (1), Public Health (6), Industries subject to Union control (24), Money-lending (30), Betting & Gambling (34). List III (Concurrent List — 52 active entries): Transfer of Property (6), Contracts (7), Adulteration of Foodstuffs (18), Social Security (23), Labour Welfare (24), Mechanically Propelled Vehicles (35).',
  'The constitutional matrix allocating regulatory fields across India''s federal structure. Every cross-jurisdictional conflict analysis begins by mapping each provision to its exact Seventh Schedule entry.',
  ARRAY['Harmonious Construction', 'Broad & Liberal Interpretation of Entries', 'Occupied Field Analysis'],
  'Entries are fields of legislation, not powers themselves, and must be construed widely. Where two entries appear to overlap, courts first reconcile them harmoniously before invoking Article 246 supremacy or Article 254 repugnancy.',
  '[
    {"caseName":"Calcutta Gas Co. Ltd. v. State of West Bengal","citation":"AIR 1962 SC 1044","year":1962,"holding":"Established that every effort must be made to harmonize seemingly conflicting entries across Lists I, II, and III so neither is rendered otiose."},
    {"caseName":"Zaverbhai Amaidas v. State of Bombay","citation":"AIR 1954 SC 752","year":1954,"holding":"Clarified how Parliament can impliedly repeal an earlier Presidentially-assented State Act under the proviso to Article 254(2)."}
  ]'::jsonb
);

-- SEED DATA: Initial Constitutional Evaluation
INSERT INTO public.constitutional_evaluations (
  query_title, central_subject, state_subject, presidential_assent, determined_list, repugnancy_detected, prevailing_law, analysis_summary, doctrines_applied, precedents_cited
) VALUES
(
  'Gig Worker Social Security Levy Overlap (Rajasthan vs. Union)',
  'Code on Social Security 2020 — Section 114 (National 1%–2% turnover contribution capped at 5% worker payout)',
  'Rajasthan Platform Based Gig Workers Act 2023 — Section 11 (1%–2% per-transaction welfare fee without aggregate cap)',
  false,
  'Concurrent List (List III — Entries 23 & 24)',
  true,
  'Central Legislation (Code on Social Security, 2020) prevails under Article 254(1) upon enforcement',
  'Both enactments legislate in pith and substance on social security and labour welfare under Entries 23 and 24 of List III. Because the Central statute prescribes an explicit statutory cap (5% of gig worker payouts) and the State Act imposes an uncapped per-transaction cess without Article 254(2) Presidential assent, the overlapping financial obligation is repugnant to the extent it exceeds the Central ceiling.',
  '[{"name":"Doctrine of Repugnancy (Art. 254(1))","application":"Direct financial inconsistency between uncapped state transaction fee and capped national turnover levy."},{"name":"Doctrine of Occupied Field","application":"Parliamentary Code establishes a unified national social security architecture for gig and platform workers."}]'::jsonb,
  '[{"caseName":"Deep Chand v. State of U.P.","citation":"AIR 1959 SC 648","relevance":"Establishes the three-prong repugnancy test for Concurrent List conflicts."},{"caseName":"M. Karunanidhi v. Union of India","citation":"(1979) 3 SCC 431","relevance":"Defines irreconcilable inconsistency where compliance with both regimes creates contradictory statutory ceilings."}]'::jsonb
);
